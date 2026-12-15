import time
import json
from flask import Blueprint, request, jsonify, session
from backend.db import get_db

support_bp = Blueprint("support", __name__, url_prefix="/api/support")
SUPPORT_ROLES = ("support", "mod", "staff")

# Вспомогательная функция: есть ли у пользователя доступ к админ-чату
def has_admin_access(user_role):
    if not user_role:
        return False
    # Разбиваем "player,economist" на список и проверяем, есть ли хоть одна роль не player
    roles = [r.strip() for r in str(user_role).split(",") if r.strip()]
    return any(r != "player" for r in roles)

@support_bp.post("/create")
def support_create():
    uid = session.get("uid")
    if not uid:
        return jsonify({"ok": False}), 401
    d = request.json or {}
    subj = (d.get("subject") or "").strip()[:80]
    body = (d.get("message") or "").strip()[:1000]
    if not subj or not body:
        return jsonify({"ok": False, "msg": "Заполните поля"})
    now = time.time()
    with get_db() as db:
        u = db.execute("SELECT username, role FROM users WHERE id=?", (uid,)).fetchone()
        cur = db.execute(
            "INSERT INTO tickets (user_id, username, subject, status, updated_at) VALUES (?,?,?,'open',?)",
            (uid, u["username"], subj, now)
        )
        tid = cur.lastrowid
        db.execute(
            "INSERT INTO ticket_messages (ticket_id, sender_role, sender_name, body, reply_json, created_at) VALUES (?,?,?,?,?,?)",
            (tid, u["role"], u["username"], body, "", now)
        )
    return jsonify({"ok": True, "ticket_id": tid})

@support_bp.get("/list")
def support_list():
    uid = session.get("uid")
    if not uid:
        return jsonify({"tickets": []})
    with get_db() as db:
        u = db.execute("SELECT role FROM users WHERE id=?", (uid,)).fetchone()
        if has_admin_access(u["role"]):
            rows = db.execute("SELECT * FROM tickets WHERE subject != '__ADMIN_CHAT__' ORDER BY updated_at DESC").fetchall()
        else:
            rows = db.execute("SELECT * FROM tickets WHERE user_id=? AND subject != '__ADMIN_CHAT__' ORDER BY updated_at DESC", (uid,)).fetchall()
    return jsonify({"tickets": [dict(r) for r in rows]})

@support_bp.get("/admin_chat")
def admin_chat():
    uid = session.get("uid")
    if not uid:
        return jsonify({"ok": False}), 401
    with get_db() as db:
        u = db.execute("SELECT role FROM users WHERE id=?", (uid,)).fetchone()
        if not has_admin_access(u["role"]):
            return jsonify({"ok": False, "msg": "Нет доступа"}), 403
        
        # Ищем тикет с темой __ADMIN_CHAT__
        t = db.execute("SELECT id FROM tickets WHERE subject='__ADMIN_CHAT__'").fetchone()
        if not t:
            now = time.time()
            cur = db.execute("INSERT INTO tickets (user_id, username, subject, status, updated_at) VALUES (0, 'SYSTEM', '__ADMIN_CHAT__', 'open', ?)", (now,))
            tid = cur.lastrowid
        else:
            tid = t["id"]
    return jsonify({"ok": True, "ticket_id": tid})

@support_bp.get("/chat/<int:tid>")
def support_chat(tid):
    uid = session.get("uid")
    if not uid:
        return jsonify({"ok": False}), 401
    with get_db() as db:
        u = db.execute("SELECT role, username FROM users WHERE id=?", (uid,)).fetchone()
        t = db.execute("SELECT * FROM tickets WHERE id=?", (tid,)).fetchone()
        if not t:
            return jsonify({"ok": False}), 404
        
        # Проверка доступа: либо это админ-чат и есть админ-доступ, либо это свой тикет, либо сотрудник поддержки
        is_admin_chat = t["subject"] == "__ADMIN_CHAT__"
        if is_admin_chat:
            if not has_admin_access(u["role"]):
                return jsonify({"ok": False, "msg": "Нет доступа"}), 403
        else:
            if t["user_id"] != uid and not has_admin_access(u["role"]):
                return jsonify({"ok": False}), 403
                
        msgs = db.execute("SELECT * FROM ticket_messages WHERE ticket_id=? ORDER BY id ASC", (tid,)).fetchall()
    return jsonify({"ok": True, "ticket": dict(t), "messages": [dict(m) for m in msgs]})

@support_bp.post("/send/<int:tid>")
def support_send(tid):
    uid = session.get("uid")
    if not uid:
        return jsonify({"ok": False}), 401
    d = request.json or {}
    body = (d.get("body") or "").strip()[:1000]
    reply_obj = d.get("reply")
    reply_json = json.dumps(reply_obj, ensure_ascii=False)[:400] if isinstance(reply_obj, dict) else ""
    
    if not body:
        return jsonify({"ok": False, "msg": "Пусто"})
    now = time.time()
    with get_db() as db:
        u = db.execute("SELECT username, role FROM users WHERE id=?", (uid,)).fetchone()
        t = db.execute("SELECT * FROM tickets WHERE id=?", (tid,)).fetchone()
        if not t:
            return jsonify({"ok": False}), 404
            
        is_admin_chat = t["subject"] == "__ADMIN_CHAT__"
        if is_admin_chat:
            if not has_admin_access(u["role"]):
                return jsonify({"ok": False}), 403
        else:
            if t["user_id"] != uid and not has_admin_access(u["role"]):
                return jsonify({"ok": False}), 403

        new_status = "answered" if has_admin_access(u["role"]) else "open"
        db.execute(
            "INSERT INTO ticket_messages (ticket_id, sender_role, sender_name, body, reply_json, created_at) VALUES (?,?,?,?,?,?)",
            (tid, u["role"], u["username"], body, reply_json, now)
        )
        db.execute("UPDATE tickets SET status=?, updated_at=? WHERE id=?", (new_status, now, tid))
    return jsonify({"ok": True})

@support_bp.post("/close/<int:tid>")
def support_close(tid):
    uid = session.get("uid")
    if not uid:
        return jsonify({"ok": False}), 401
    with get_db() as db:
        u = db.execute("SELECT role, username FROM users WHERE id=?", (uid,)).fetchone()
        t = db.execute("SELECT * FROM tickets WHERE id=?", (tid,)).fetchone()
        if not t or (t["user_id"] != uid and not has_admin_access(u["role"])):
            return jsonify({"ok": False}), 403
        db.execute("UPDATE tickets SET status='closed' WHERE id=?", (tid,))
    return jsonify({"ok": True})

@support_bp.post("/clear/<int:tid>")
def support_clear(tid):
    uid = session.get("uid")
    if not uid:
        return jsonify({"ok": False}), 401
    with get_db() as db:
        u = db.execute("SELECT role, username FROM users WHERE id=?", (uid,)).fetchone()
        t = db.execute("SELECT * FROM tickets WHERE id=?", (tid,)).fetchone()
        if not t:
            return jsonify({"ok": False, "msg": "Тикет не найден"}), 404
        if u["username"].lower() != "ghul3468":
            return jsonify({"ok": False, "msg": "Только владелец может удалять тикеты"}), 403
        db.execute("DELETE FROM ticket_messages WHERE ticket_id=?", (tid,))
        db.execute("DELETE FROM tickets WHERE id=?", (tid,))
    return jsonify({"ok": True})

@support_bp.post("/reset_db")
def reset_db():
    uid = session.get("uid")
    if not uid:
        return jsonify({"ok": False}), 401
    with get_db() as db:
        u = db.execute("SELECT role, username FROM users WHERE id=?", (uid,)).fetchone()
        if not u or u["username"].lower() != "ghul3468":
            return jsonify({"ok": False, "msg": "Только владелец может очистить БД"}), 403
        
        # Удаляем ВСЕ данные кроме самого Ghul3468
        db.execute("DELETE FROM tickets")
        db.execute("DELETE FROM ticket_messages")
        db.execute("DELETE FROM mails")
        db.execute("DELETE FROM game_overrides")
        db.execute("DELETE FROM users WHERE LOWER(username) != 'ghul3468'")
        
        # Сбрасываем ID пользователей, оставляя только 1 (владелец)
        db.execute("UPDATE users SET id = 1 WHERE LOWER(username) = 'ghul3468'")
        db.execute("UPDATE sqlite_sequence SET seq = 1 WHERE name = 'users'")
    return jsonify({"ok": True, "msg": "База данных очищена. Все игроки удалены."})
