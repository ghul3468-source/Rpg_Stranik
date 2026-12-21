from functools import wraps
from flask import session, jsonify

def login_required(f):
    """Декоратор для защиты эндпоинтов: проверяет активную сессию пользователя."""
    @wraps(f)
    def decorated(*args, **kwargs):
        uid = session.get("uid")
        if not uid:
            return jsonify({"ok": False, "msg": "Требуется авторизация"}), 401
        return f(uid, *args, **kwargs)
    return decorated

from backend.db import get_db

def owner_required(f):
    """Декоратор DRY: проверяет сессию и права владельца (Ghul3468)."""
    @wraps(f)
    def decorated(*args, **kwargs):
        uid = session.get("uid")
        if not uid:
            return jsonify({"ok": False, "msg": "Требуется авторизация"}), 401
        with get_db() as db:
            u = db.execute("SELECT id, username, role FROM users WHERE id=?", (uid,)).fetchone()
        if not u or (u["username"] or "").lower() != "ghul3468":
            return jsonify({"ok": False, "msg": "Только для владельца"}), 403
        return f(uid, *args, **kwargs)
    return decorated

def role_required(*allowed_roles):
    """Декоратор DRY: проверяет сессию и наличие одной из разрешённых ролей (или прав владельца)."""
    def wrapper(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            uid = session.get("uid")
            if not uid:
                return jsonify({"ok": False, "msg": "Требуется авторизация"}), 401
            with get_db() as db:
                u = db.execute("SELECT id, username, role FROM users WHERE id=?", (uid,)).fetchone()
            if not u:
                return jsonify({"ok": False, "msg": "Пользователь не найден"}), 401
            user_roles = [r.strip() for r in (u["role"] or "").split(",") if r.strip()]
            is_owner = (u["username"] or "").lower() == "ghul3468"
            if not is_owner and not any(r in allowed_roles for r in user_roles):
                return jsonify({"ok": False, "msg": "Недостаточно прав"}), 403
            return f(uid, u, *args, **kwargs)
        return decorated
    return wrapper
