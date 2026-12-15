import secrets
from flask import Flask
from backend.db import init_db
from backend.routes.auth import auth_bp
from backend.routes.game import game_bp
from backend.routes.support import support_bp
from backend.routes.admin import admin_bp

def create_app():
    app = Flask(__name__)
    app.secret_key = "core-game-secret-key-fixed"
    app.config.update(SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE="Lax")
    init_db()
    app.register_blueprint(auth_bp)
    app.register_blueprint(game_bp)
    app.register_blueprint(support_bp)
    app.register_blueprint(admin_bp)
    return app
