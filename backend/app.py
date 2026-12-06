from flask import Flask
from flask_cors import CORS

from config import Config, supabase
from routes.documents import documents_bp
from routes.chat import chat_bp
from routes.auth import auth_bp
from routes.workspace import workspace_bp

const cors = require("cors");
app = Flask(__name__)

app.use(cors({
  origin: [
    "http://localhost:5173",
    "https://techbees-project-echo-01.vercel.app"
  ],
  credentials: true
}));

app.config.from_object(Config)

CORS(app, resources={r"/api/*": {"origins": "*"}}, 
     allow_headers=["Content-Type", "user_id", "Authorization"], 
     methods=["GET", "POST", "OPTIONS", "PUT", "PATCH", "DELETE"])


app.register_blueprint(documents_bp)
app.register_blueprint(chat_bp)
app.register_blueprint(auth_bp)
app.register_blueprint(workspace_bp)
if __name__ == "__main__":
    app.run(debug=True, port=5000,use_reloader=False)
