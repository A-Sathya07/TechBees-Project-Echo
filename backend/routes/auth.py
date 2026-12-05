from flask import Blueprint, request, jsonify, session
from config import supabase
from database.queries import get_user_by_id

auth_bp = Blueprint("auth", __name__)
@auth_bp.route("/api/auth/login", methods=["POST","OPTIONS"])
@auth_bp.route("/login", methods=["POST", "OPTIONS"])
def login():
  
    if request.method == "OPTIONS":
        return jsonify({"status": "ok"}), 200
        
  
    data = request.get_json() or {}

    email = data.get("email", "").strip()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "Email and password are required"}), 400

    try:
        result = supabase.auth.sign_in_with_password({
            "email": email,
            "password": password
        })

        if not result.session:
            return jsonify({"error": "Login failed"}), 401

        access_token = result.session.access_token
        user_id = supabase.table("users").select("id").eq("email", email).execute().data[0]["id"]

        user = get_user_by_id(user_id)

        if not user:
            return jsonify({"error": "User profile not found"}), 404

        session["user_id"] = user_id

        return jsonify({
            "message": "Login successful",
            "access_token": access_token,
            "user": {
                "id": result.user.id,
                "email": result.user.email
            }
        }), 200

    except Exception as e:
        print("LOGIN ERROR:", repr(e))
        return jsonify({"error": "Invalid email or password"}), 401