ROLE_WEIGHTS = {
    "staff": 100,
    "mod": 50,
    "economist": 30,
    "designer": 20,
    "granter": 15,
    "support": 10,
    "player": 0,
}

# Разрешения по вкладкам админки («Мой профиль», «Почта», «Квесты», «Редактор», «ID», «Люди»)
# и отдельное право `self_grant_items` (выдача предметов только самому себе).
ROLE_PERMISSIONS = {
    "staff": {"profile", "self_grant_items", "mail", "quests", "editor", "id", "people", "staff_chat"},
    "mod": {"mail", "quests", "people", "staff_chat"},
    "economist": {"mail", "editor", "id", "people", "staff_chat"},
    "designer": {"people", "staff_chat"},
    "granter": {"profile", "self_grant_items", "people", "staff_chat"},
    "support": {"mail", "quests", "people", "staff_chat"},
    "player": set(),
}


def has_permission(user_or_role, perm: str) -> bool:
    raw = user_or_role["role"] if isinstance(user_or_role, dict) or hasattr(user_or_role, "keys") else str(user_or_role or "")
    roles = parse_roles(raw) if "parse_roles" in globals() else [r.strip() for r in str(raw).split(",") if r.strip()]
    return any(perm in ROLE_PERMISSIONS.get(r, set()) for r in roles)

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

ADMIN_ROLES = ["staff", "mod", "economist", "designer", "granter", "support"]
