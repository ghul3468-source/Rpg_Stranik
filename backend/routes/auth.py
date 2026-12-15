import re
from flask import Blueprint, request, jsonify, session
from backend.db import get_db, hash_pw, check_pw

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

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
        session["uid"] = uid
    return jsonify({"ok": True})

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
        session["uid"] = u["id"]
    return jsonify({"ok": True})

@auth_bp.post("/logout")
def logout():
    session.clear()
    return jsonify({"ok": True})
