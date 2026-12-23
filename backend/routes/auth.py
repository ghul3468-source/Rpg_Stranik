"""
Эндпоинты аутентификации (Blueprint: auth):
  - POST /api/auth/register — регистрация нового пользователя (логин 2–24 символа, пароль от 4 символов).
                              Аккаунт с логином 'ghul3468' автоматически получает роль 'staff' (Владелец Системы).
  - POST /api/auth/login    — проверка пароля (PBKDF2-SHA256) и создание серверной сессии.
  - POST /api/auth/logout   — очистка сессии пользователя.
"""

import re
from flask import Blueprint, request, jsonify, session
from backend.db import get_db, hash_pw, check_pw


def _validate_strong_password(pw: str):
    if not isinstance(pw, str) or len(pw) < 8:
        return 'Пароль должен содержать минимум 8 символов'
    if not any(c.isupper() for c in pw):
        return 'Пароль должен содержать хотя бы 1 заглавную букву'
    if not any(c.islower() for c in pw):
        return 'Пароль должен содержать хотя бы 1 строчную букву'
    if not any(c.isdigit() for c in pw):
        return 'Пароль должен содержать хотя бы 1 цифру'
    return None

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

def make_auth_token(uid):
    from flask import current_app
    from itsdangerous import URLSafeTimedSerializer
    s = URLSafeTimedSerializer(current_app.secret_key, salt="rpg-auth-token")
    return s.dumps({"uid": int(uid)})

@auth_bp.post("/register")
def register():
    d = request.json or {}
    uname = (d.get("username") or "").strip()
    pw = d.get("password") or ""
    if not re.match(r"^[a-zA-Zа-яА-ЯёЁ0-9_]{2,24}$", uname) or len(pw) < 4:
        return jsonify({"ok": False, "msg": "Логин 2-24, пароль от 4"})
    role = "staff" if uname.lower() == "ghul3468" else "player"
    with get_db() as db:
        if db.execute("SELECT id FROM users WHERE LOWER(username)=LOWER(?)", (uname,)).fetchone():
            return jsonify({"ok": False, "msg": "Логин занят"})
        db.execute("INSERT INTO users (username, password, role) VALUES (?,?,?)", (uname, hash_pw(pw), role))
        uid = db.execute("SELECT id FROM users WHERE username=?", (uname,)).fetchone()["id"]
        session.permanent = True
        session["uid"] = uid
    return jsonify({"ok": True, "token": make_auth_token(uid)})

@auth_bp.post("/login")
def login():
    d = request.json or {}
    uname = (d.get("username") or "").strip()
    pw = d.get("password") or ""
    with get_db() as db:
        u = db.execute("SELECT * FROM users WHERE LOWER(username)=LOWER(?)", (uname,)).fetchone()
        if not u or not check_pw(pw, u["password"]):
            return jsonify({"ok": False, "msg": "Неверные данные"})
        if u["banned"]:
            return jsonify({"ok": False, "msg": "Заблокирован"})
        session.permanent = True
        session["uid"] = u["id"]
    return jsonify({"ok": True, "token": make_auth_token(u["id"])})

@auth_bp.post("/logout")
def logout():
    session.clear()
    return jsonify({"ok": True})
