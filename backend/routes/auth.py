import uuid

from flask import Blueprint, jsonify, request
from supabase import create_client

from config import SUPABASE_PUBLISHABLE_KEY, SUPABASE_URL, supabase
from database.queries import get_user_by_id


auth_bp = Blueprint("auth", __name__)


def _json_body():
    return request.get_json(silent=True) or {}


def _session_payload(result):
    if not result.session:
        return None
    return {
        "access_token": result.session.access_token,
        "refresh_token": result.session.refresh_token,
        "expires_in": result.session.expires_in,
        "token_type": result.session.token_type,
    }


def _sign_in(email, password):
    # Use a request-local client so one user's session is never shared with another request.
    client = create_client(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY)
    return client.auth.sign_in_with_password({"email": email, "password": password})


@auth_bp.route("/login", methods=["POST"])
def login():
    data = _json_body()
    email = str(data.get("email", "")).strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    try:
        result = _sign_in(email, password)
        tokens = _session_payload(result)
        if not tokens:
            return jsonify({"error": "Email or password is incorrect"}), 401
        return jsonify({"session": tokens}), 200
    except Exception:
        return jsonify({"error": "Email or password is incorrect"}), 401


@auth_bp.route("/auth/username-login", methods=["POST"])
def username_login():
    data = _json_body()
    username = str(data.get("username", "")).strip().removeprefix("@").lower()
    password = data.get("password", "")

    if not username or not password:
        return jsonify({"error": "Username and password are required"}), 400

    try:
        profile_result = (
            supabase.table("users")
            .select("email")
            .eq("username", username)
            .limit(1)
            .execute()
        )
        profiles = profile_result.data or []
        # Send unknown usernames through Supabase Auth too, preserving its
        # password-attempt throttling and keeping responses indistinguishable.
        email = profiles[0]["email"] if profiles else f"missing-{uuid.uuid4()}@camo.invalid"
        result = _sign_in(email, password)
        tokens = _session_payload(result)
        if not profiles or not tokens:
            return jsonify({"error": "Email/username or password is incorrect"}), 401
        return jsonify({"session": tokens}), 200
    except Exception:
        # Keep unknown usernames and incorrect passwords indistinguishable.
        return jsonify({"error": "Email/username or password is incorrect"}), 401


@auth_bp.route("/auth/profile", methods=["GET"])
def profile():
    authorization = request.headers.get("Authorization", "")
    if not authorization.startswith("Bearer "):
        return jsonify({"error": "User not authenticated"}), 401

    access_token = authorization.split(" ", 1)[1].strip()
    if not access_token:
        return jsonify({"error": "User not authenticated"}), 401

    try:
        auth_result = supabase.auth.get_user(access_token)
        user = get_user_by_id(auth_result.user.id)
        if not user:
            return jsonify({"error": "User profile not found"}), 404

        return jsonify({
            "user": {
                "id": user["id"],
                "email": user["email"],
                "full_name": user.get("full_name") or "",
                "username": user.get("username"),
                "role": user["role"],
                "tenant_id": user["tenant_id"],
            }
        }), 200
    except Exception:
        return jsonify({"error": "Unable to load your workspace profile"}), 401
