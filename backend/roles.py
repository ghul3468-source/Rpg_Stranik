ROLE_WEIGHTS = {
    "player": 0,
    "support": 10,
    "designer": 20,
    "economist": 30,
    "mod": 50,
    "staff": 100
}

def parse_roles(role_str):
    if not role_str:
        return ["player"]
    roles = [r.strip() for r in str(role_str).split(",") if r.strip() in ROLE_WEIGHTS]
    return roles or ["player"]

def get_weight(role_str):
    return max(ROLE_WEIGHTS.get(r, 0) for r in parse_roles(role_str))

def can_manage(actor, target):
    if not actor or not target:
        return False
    if actor["id"] == target["id"]:
        return False
    if target["username"].lower() == "ghul3468":
        return False
    return get_weight(actor["role"]) > get_weight(target["role"])

from functools import wraps
from flask import session, jsonify
from backend.db import get_db

def login_required(f):
    """Декоратор: проверяет наличие активной сессии пользователя."""
    @wraps(f)
    def decorated(*args, **kwargs):
        uid = session.get("uid") or session.get("user_id")
        if not uid:
            return jsonify({"ok": False, "msg": "Требуется авторизация"}), 401
        return f(*args, **kwargs)
    return decorated

def role_required(allowed_roles):
    """Декоратор: ограничивает доступ к эндпоинту списком ролей пользователя из БД."""
    def decorator(f):
        @wraps(f)
        def decorated(*args, **kwargs):
            uid = session.get("uid") or session.get("user_id")
            if not uid:
                return jsonify({"ok": False, "msg": "Требуется авторизация"}), 401
            with get_db() as db:
                u = db.execute("SELECT role, banned FROM users WHERE id=?", (uid,)).fetchone()
            if not u or u["banned"]:
                return jsonify({"ok": False, "msg": "Требуется авторизация"}), 401
            user_roles = parse_roles(u["role"])
            if not any(r in allowed_roles for r in user_roles):
                return jsonify({"ok": False, "msg": "Недостаточно прав"}), 403
            return f(*args, **kwargs)
        return decorated
    return decorator
