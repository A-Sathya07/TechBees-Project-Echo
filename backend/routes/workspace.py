from datetime import datetime, timezone

from flask import Blueprint, jsonify, request

from config import supabase


workspace_bp = Blueprint("workspace", __name__, url_prefix="/api/workspace")


class WorkspaceError(Exception):
    def __init__(self, message, status=400):
        self.message = message
        self.status = status


def _current_profile():
    authorization = request.headers.get("Authorization", "")
    token = authorization[7:].strip() if authorization.lower().startswith("bearer ") else ""
    if not token:
        raise WorkspaceError("Sign in to use your team workspace.", 401)

    try:
        auth_response = supabase.auth.get_user(token)
    except Exception:
        raise WorkspaceError("Your session has expired. Sign in again.", 401)

    auth_user = auth_response.user
    if not auth_user:
        raise WorkspaceError("Your session has expired. Sign in again.", 401)

    profiles = (
        supabase.table("users")
        .select("id,tenant_id,email,full_name,role")
        .eq("id", auth_user.id)
        .limit(1)
        .execute()
        .data
    )
    if not profiles:
        raise WorkspaceError("Your workspace profile could not be found.", 403)
    return profiles[0]


def _require_admin(profile):
    if (profile.get("role") or "member").lower() != "admin":
        raise WorkspaceError("Only this organization’s admin can do that.", 403)


def _team_member(profile, member_id):
    members = (
        supabase.table("users")
        .select("id,tenant_id,full_name,email,role")
        .eq("id", member_id)
        .eq("tenant_id", profile["tenant_id"])
        .limit(1)
        .execute()
        .data
    )
    if not members:
        raise WorkspaceError("That person is not in your organization.", 404)
    return members[0]


def _notification(tenant_id, user_id, actor_id, title, detail):
    try:
        supabase.table("camo_notifications").insert(
            {
                "tenant_id": tenant_id,
                "user_id": user_id,
                "actor_id": actor_id,
                "title": title,
                "detail": detail,
            }
        ).execute()
    except Exception as error:
        print("WORKSPACE NOTIFICATION ERROR:", repr(error))


def _error_response(error):
    if isinstance(error, WorkspaceError):
        return jsonify({"error": error.message}), error.status
    print("WORKSPACE API ERROR:", repr(error))
    return jsonify({"error": "The workspace request could not be completed."}), 500


@workspace_bp.route("/bootstrap", methods=["GET"])
def bootstrap():
    try:
        profile = _current_profile()
        is_admin = (profile.get("role") or "member").lower() == "admin"
        tenant_rows = (
            supabase.table("tenants")
            .select("id,organization_name,team_code")
            .eq("id", profile["tenant_id"])
            .limit(1)
            .execute()
            .data
        )
        tenant = tenant_rows[0] if tenant_rows else {}
        members = (
            supabase.table("users")
            .select("id,full_name,role" + (",email" if is_admin else ""))
            .eq("tenant_id", profile["tenant_id"])
            .order("full_name")
            .execute()
            .data
            or []
        )
        return jsonify(
            {
                "user": {
                    "id": profile["id"],
                    "name": profile.get("full_name") or profile.get("email", "Teammate"),
                    "email": profile.get("email"),
                    "role": "admin" if is_admin else "member",
                },
                "organization": {
                    "id": tenant.get("id"),
                    "name": tenant.get("organization_name") or "Team workspace",
                    "team_code": tenant.get("team_code") if is_admin else None,
                },
                "members": members,
            }
        ), 200
    except Exception as error:
        return _error_response(error)


@workspace_bp.route("/preferences", methods=["GET", "PUT"])
def preferences():
    try:
        profile = _current_profile()
        if request.method == "GET":
            rows = (
                supabase.table("camo_workspace_preferences")
                .select("layout")
                .eq("user_id", profile["id"])
                .limit(1)
                .execute()
                .data
            )
            return jsonify({"layout": rows[0]["layout"] if rows else {}}), 200

        layout = (request.get_json(silent=True) or {}).get("layout")
        if not isinstance(layout, dict):
            raise WorkspaceError("A valid workspace layout is required.")
        saved = (
            supabase.table("camo_workspace_preferences")
            .upsert(
                {
                    "user_id": profile["id"],
                    "tenant_id": profile["tenant_id"],
                    "layout": layout,
                    "updated_at": datetime.now(timezone.utc).isoformat(),
                },
                on_conflict="user_id",
            )
            .select("layout")
            .execute()
        )
        return jsonify({"layout": saved.data[0]["layout"] if saved.data else layout}), 200
    except Exception as error:
        return _error_response(error)


@workspace_bp.route("/team/join", methods=["POST"])
def join_team():
    try:
        profile = _current_profile()
        code = ((request.get_json(silent=True) or {}).get("team_code") or "").strip().upper()
        if not code:
            raise WorkspaceError("Enter the organization’s team code.")
        tenants = (
            supabase.table("tenants")
            .select("id,organization_name")
            .eq("team_code", code)
            .limit(1)
            .execute()
            .data
        )
        if not tenants:
            raise WorkspaceError("That team code was not found.", 404)
        tenant = tenants[0]
        if str(tenant["id"]) != str(profile["tenant_id"]):
            if (profile.get("role") or "member").lower() == "admin":
                members = (
                    supabase.table("users")
                    .select("id")
                    .eq("tenant_id", profile["tenant_id"])
                    .execute()
                    .data
                    or []
                )
                if len(members) > 1:
                    raise WorkspaceError(
                        "Transfer your team’s admin role before joining another organization.",
                        409,
                    )
                supabase.table("tenants").update({"team_code": None}).eq(
                    "id", profile["tenant_id"]
                ).execute()
            (
                supabase.table("users")
                .update({"tenant_id": tenant["id"], "role": "member"})
                .eq("id", profile["id"])
                .execute()
            )
        return jsonify({"organization": tenant["organization_name"]}), 200
    except Exception as error:
        return _error_response(error)


@workspace_bp.route("/team/members/<member_id>", methods=["DELETE"])
def remove_member(member_id):
    try:
        profile = _current_profile()
        _require_admin(profile)
        if str(member_id) == str(profile["id"]):
            raise WorkspaceError("You cannot remove yourself as the organization admin.", 409)
        member = _team_member(profile, member_id)
        if (member.get("role") or "member").lower() == "admin":
            raise WorkspaceError("Another admin cannot be removed from this list.", 409)

        personal_workspace = (
            supabase.table("tenants")
            .insert({"organization_name": "Personal workspace", "team_code": None})
            .execute()
            .data[0]
        )
        (
            supabase.table("users")
            .update({"tenant_id": personal_workspace["id"], "role": "member"})
            .eq("id", member_id)
            .execute()
        )
        return jsonify({"removed_user_id": member_id}), 200
    except Exception as error:
        return _error_response(error)


@workspace_bp.route("/tasks", methods=["GET", "POST"])
def tasks():
    try:
        profile = _current_profile()
        if request.method == "GET":
            rows = (
                supabase.table("camo_tasks")
                .select("*")
                .eq("tenant_id", profile["tenant_id"])
                .order("created_at", desc=True)
                .execute()
                .data
                or []
            )
            return jsonify({"tasks": rows}), 200

        _require_admin(profile)
        body = request.get_json(silent=True) or {}
        title = (body.get("title") or "").strip()
        assignee_id = body.get("assignee_id")
        if not title or len(title) > 200:
            raise WorkspaceError("Enter a task title under 200 characters.")
        if not assignee_id:
            raise WorkspaceError("Choose an employee for this task.")
        assignee = _team_member(profile, assignee_id)
        due_at = body.get("due_at") or None
        task = (
            supabase.table("camo_tasks")
            .insert(
                {
                    "tenant_id": profile["tenant_id"],
                    "title": title,
                    "description": (body.get("description") or "").strip(),
                    "assignee_id": assignee["id"],
                    "due_at": due_at,
                    "status": "todo",
                    "created_by": profile["id"],
                }
            )
            .execute()
            .data[0]
        )
        _notification(
            profile["tenant_id"],
            assignee["id"],
            profile["id"],
            "A task was assigned to you",
            title,
        )
        return jsonify({"task": task}), 201
    except Exception as error:
        return _error_response(error)


@workspace_bp.route("/tasks/<task_id>", methods=["PATCH"])
def update_task(task_id):
    try:
        profile = _current_profile()
        task_rows = (
            supabase.table("camo_tasks")
            .select("id,tenant_id,assignee_id")
            .eq("id", task_id)
            .eq("tenant_id", profile["tenant_id"])
            .limit(1)
            .execute()
            .data
        )
        if not task_rows:
            raise WorkspaceError("Task not found.", 404)
        if (profile.get("role") or "member").lower() != "admin" and str(
            task_rows[0].get("assignee_id")
        ) != str(profile["id"]):
            raise WorkspaceError("Only the assigned employee or admin can change this task.", 403)
        status = (request.get_json(silent=True) or {}).get("status")
        if status not in {"todo", "in_progress", "done"}:
            raise WorkspaceError("Choose a valid task status.")
        updated = (
            supabase.table("camo_tasks")
            .update({"status": status, "updated_at": datetime.now(timezone.utc).isoformat()})
            .eq("id", task_id)
            .eq("tenant_id", profile["tenant_id"])
            .select("*")
            .execute()
            .data
        )
        return jsonify({"task": updated[0] if updated else {**task_rows[0], "status": status}}), 200
    except Exception as error:
        return _error_response(error)


@workspace_bp.route("/deadlines", methods=["GET", "POST"])
def deadlines():
    try:
        profile = _current_profile()
        if request.method == "GET":
            rows = (
                supabase.table("camo_deadlines")
                .select("*")
                .eq("tenant_id", profile["tenant_id"])
                .order("due_at")
                .execute()
                .data
                or []
            )
            return jsonify({"deadlines": rows}), 200

        _require_admin(profile)
        body = request.get_json(silent=True) or {}
        title = (body.get("title") or "").strip()
        due_at = body.get("due_at")
        if not title or len(title) > 200 or not due_at:
            raise WorkspaceError("Enter a deadline title and date.")
        deadline = (
            supabase.table("camo_deadlines")
            .insert(
                {
                    "tenant_id": profile["tenant_id"],
                    "title": title,
                    "description": (body.get("description") or "").strip(),
                    "due_at": due_at,
                    "created_by": profile["id"],
                }
            )
            .execute()
            .data[0]
        )
        recipients = (
            supabase.table("users")
            .select("id")
            .eq("tenant_id", profile["tenant_id"])
            .neq("id", profile["id"])
            .execute()
            .data
            or []
        )
        for recipient in recipients:
            _notification(
                profile["tenant_id"],
                recipient["id"],
                profile["id"],
                "A new team deadline was added",
                title,
            )
        return jsonify({"deadline": deadline}), 201
    except Exception as error:
        return _error_response(error)


@workspace_bp.route("/notifications", methods=["GET"])
def notifications():
    try:
        profile = _current_profile()
        rows = (
            supabase.table("camo_notifications")
            .select("*")
            .eq("tenant_id", profile["tenant_id"])
            .eq("user_id", profile["id"])
            .order("created_at", desc=True)
            .limit(100)
            .execute()
            .data
            or []
        )
        return jsonify({"notifications": rows}), 200
    except Exception as error:
        return _error_response(error)


@workspace_bp.route("/notifications/<notification_id>/read", methods=["POST"])
def mark_notification_read(notification_id):
    try:
        profile = _current_profile()
        updated = (
            supabase.table("camo_notifications")
            .update({"read_at": datetime.now(timezone.utc).isoformat()})
            .eq("id", notification_id)
            .eq("tenant_id", profile["tenant_id"])
            .eq("user_id", profile["id"])
            .select("*")
            .execute()
            .data
        )
        if not updated:
            raise WorkspaceError("Notification not found.", 404)
        return jsonify({"notification": updated[0]}), 200
    except Exception as error:
        return _error_response(error)


@workspace_bp.route("/conversations", methods=["GET", "POST"])
def conversations():
    try:
        profile = _current_profile()
        if request.method == "POST":
            body = request.get_json(silent=True) or {}
            member_ids = list(dict.fromkeys(body.get("member_ids") or []))
            member_ids = [member_id for member_id in member_ids if str(member_id) != str(profile["id"])]
            member_ids.append(profile["id"])
            conversation_type = body.get("type") or ("group" if len(member_ids) > 2 else "direct")
            if conversation_type not in {"direct", "group"}:
                raise WorkspaceError("Choose a direct or group conversation.")
            if conversation_type == "direct" and len(member_ids) != 2:
                raise WorkspaceError("Choose one teammate for a direct message.")
            if conversation_type == "group" and len(member_ids) < 3:
                raise WorkspaceError("Choose at least two teammates for a group message.")
            title = (body.get("title") or "").strip()
            if conversation_type == "group" and not title:
                title = "Team group"

            valid_members = (
                supabase.table("users")
                .select("id")
                .eq("tenant_id", profile["tenant_id"])
                .in_("id", member_ids)
                .execute()
                .data
                or []
            )
            if len(valid_members) != len(member_ids):
                raise WorkspaceError("Choose members from your organization only.", 403)

            conversation = (
                supabase.table("camo_conversations")
                .insert(
                    {
                        "tenant_id": profile["tenant_id"],
                        "type": conversation_type,
                        "title": title if conversation_type == "group" else None,
                        "created_by": profile["id"],
                    }
                )
                .execute()
                .data[0]
            )
            supabase.table("camo_conversation_members").insert(
                [
                    {"conversation_id": conversation["id"], "user_id": member_id}
                    for member_id in member_ids
                ]
            ).execute()
            return jsonify({"conversation": conversation}), 201

        memberships = (
            supabase.table("camo_conversation_members")
            .select("conversation_id")
            .eq("user_id", profile["id"])
            .execute()
            .data
            or []
        )
        conversation_ids = list(dict.fromkeys(item["conversation_id"] for item in memberships))
        if not conversation_ids:
            return jsonify({"conversations": []}), 200
        rows = (
            supabase.table("camo_conversations")
            .select("*")
            .eq("tenant_id", profile["tenant_id"])
            .in_("id", conversation_ids)
            .execute()
            .data
            or []
        )
        conversation_ids = [item["id"] for item in rows]
        if not conversation_ids:
            return jsonify({"conversations": []}), 200
        member_rows = (
            supabase.table("camo_conversation_members")
            .select("conversation_id,user_id")
            .in_("conversation_id", conversation_ids)
            .execute()
            .data
            or []
        )
        user_ids = list(dict.fromkeys(item["user_id"] for item in member_rows))
        user_rows = (
            supabase.table("users")
            .select("id,full_name")
            .in_("id", user_ids)
            .execute()
            .data
            if user_ids
            else []
        )
        name_by_id = {str(item["id"]): item.get("full_name") or "Teammate" for item in user_rows or []}
        members_by_conversation = {}
        for item in member_rows:
            members_by_conversation.setdefault(str(item["conversation_id"]), []).append(
                {
                    "id": item["user_id"],
                    "name": name_by_id.get(str(item["user_id"]), "Teammate"),
                }
            )
        latest_rows = (
            supabase.table("camo_messages")
            .select("conversation_id,body,sender_id,created_at")
            .in_("conversation_id", conversation_ids)
            .order("created_at", desc=True)
            .limit(1000)
            .execute()
            .data
            or []
        )
        latest_by_conversation = {}
        for item in latest_rows:
            latest_by_conversation.setdefault(str(item["conversation_id"]), item)

        result = []
        for row in rows:
            conversation_id = str(row["id"])
            members = members_by_conversation.get(conversation_id, [])
            other_names = [item["name"] for item in members if str(item["id"]) != str(profile["id"])]
            result.append(
                {
                    **row,
                    "members": members,
                    "display_name": row.get("title") or ", ".join(other_names) or "Direct message",
                    "last_message": latest_by_conversation.get(conversation_id),
                }
            )
        result.sort(
            key=lambda item: (item.get("last_message") or {}).get("created_at", item.get("created_at", "")),
            reverse=True,
        )
        return jsonify({"conversations": result}), 200
    except Exception as error:
        return _error_response(error)


def _conversation_for_member(profile, conversation_id):
    rows = (
        supabase.table("camo_conversations")
        .select("id,tenant_id,type,title")
        .eq("id", conversation_id)
        .eq("tenant_id", profile["tenant_id"])
        .limit(1)
        .execute()
        .data
    )
    if not rows:
        raise WorkspaceError("Conversation not found.", 404)
    member_rows = (
        supabase.table("camo_conversation_members")
        .select("user_id")
        .eq("conversation_id", conversation_id)
        .eq("user_id", profile["id"])
        .limit(1)
        .execute()
        .data
    )
    if not member_rows:
        raise WorkspaceError("You are not part of this conversation.", 403)
    return rows[0]


@workspace_bp.route("/conversations/<conversation_id>/messages", methods=["GET", "POST"])
def conversation_messages(conversation_id):
    try:
        profile = _current_profile()
        _conversation_for_member(profile, conversation_id)
        if request.method == "GET":
            messages = (
                supabase.table("camo_messages")
                .select("*")
                .eq("conversation_id", conversation_id)
                .order("created_at")
                .limit(300)
                .execute()
                .data
                or []
            )
            sender_ids = list(dict.fromkeys(item["sender_id"] for item in messages))
            senders = (
                supabase.table("users")
                .select("id,full_name")
                .in_("id", sender_ids)
                .execute()
                .data
                if sender_ids
                else []
            )
            names = {str(item["id"]): item.get("full_name") or "Teammate" for item in senders or []}
            for item in messages:
                item["sender_name"] = names.get(str(item["sender_id"]), "Teammate")
            return jsonify({"messages": messages}), 200

        body = request.get_json(silent=True) or {}
        message_body = (body.get("body") or "").strip()
        if not message_body or len(message_body) > 4000:
            raise WorkspaceError("Write a message under 4,000 characters.")
        message = (
            supabase.table("camo_messages")
            .insert(
                {
                    "conversation_id": conversation_id,
                    "sender_id": profile["id"],
                    "body": message_body,
                }
            )
            .execute()
            .data[0]
        )
        member_rows = (
            supabase.table("camo_conversation_members")
            .select("user_id")
            .eq("conversation_id", conversation_id)
            .neq("user_id", profile["id"])
            .execute()
            .data
            or []
        )
        for recipient in member_rows:
            _notification(
                profile["tenant_id"],
                recipient["user_id"],
                profile["id"],
                "New team message",
                message_body[:160],
            )
        message["sender_name"] = profile.get("full_name") or "Teammate"
        return jsonify({"message": message}), 201
    except Exception as error:
        return _error_response(error)
