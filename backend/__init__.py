import secrets
from flask import Flask
from backend.db import init_db
from backend.routes.auth import auth_bp
from backend.routes.game import game_bp
from backend.routes.support import support_bp
from backend.routes.admin import admin_bp

def create_app():
    app = Flask(__name__)
    import os as _os, secrets as _secrets
    _key_file = _os.path.join(_os.path.dirname(__file__), "instance", ".secret_key")
    if _os.environ.get("SECRET_KEY"):
        app.secret_key = _os.environ["SECRET_KEY"]
    elif _os.path.exists(_key_file):
        with open(_key_file, "rb") as _kf:
            app.secret_key = _kf.read()
    else:
        _os.makedirs(_os.path.dirname(_key_file), exist_ok=True)
        app.secret_key = _secrets.token_bytes(32)
        with open(_key_file, "wb") as _kf:
            _kf.write(app.secret_key)
    from datetime import timedelta as _td
    app.config.update(SESSION_COOKIE_HTTPONLY=True, SESSION_COOKIE_SAMESITE="Lax", PERMANENT_SESSION_LIFETIME=_td(days=30), SESSION_REFRESH_EACH_REQUEST=True)
    init_db()
    app.register_blueprint(auth_bp)
    app.register_blueprint(game_bp)
    app.register_blueprint(support_bp)
    app.register_blueprint(admin_bp)

    @app.before_request
    def restore_session_from_token():
        from flask import request, session
        if not session.get("uid"):
            tok = request.headers.get("X-Auth-Token") or request.args.get("_tok")
            if tok:
                from itsdangerous import URLSafeTimedSerializer
                s = URLSafeTimedSerializer(app.secret_key, salt="rpg-auth-token")
                try:
                    data = s.loads(tok, max_age=30 * 86400)
                    if isinstance(data, dict) and data.get("uid"):
                        session.permanent = True
                        session["uid"] = int(data["uid"])
                except (KeyError, TypeError, ValueError):
                    return None

    @app.after_request
    def add_security_headers(response):
        response.headers.setdefault("X-Content-Type-Options", "nosniff")
        response.headers.setdefault("X-Frame-Options", "SAMEORIGIN")
        response.headers.setdefault("Referrer-Policy", "strict-origin-when-cross-origin")
        return response

    return app
