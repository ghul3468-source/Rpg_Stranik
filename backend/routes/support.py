from backend.utils import owner_required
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
@owner_required
def reset_db(uid):
    with get_db() as db:

        db.execute("DELETE FROM tickets")
        db.execute("DELETE FROM ticket_messages")
        db.execute("DELETE FROM mails")
        db.execute("DELETE FROM game_overrides")
        db.execute("DELETE FROM users")
        try:
            db.execute("DELETE FROM config_history")
            db.execute("DELETE FROM admin_actions")
            db.execute("DELETE FROM sqlite_sequence")
        except Exception as exc:
            _ = exc

        # Ставим системный флаг полной очистки стандартных ресурсов, локаций, рецептов и построек
        db.execute("INSERT INTO game_overrides (kind, item_key, data_json, deleted) VALUES ('system_wipe', 'wipe_all', ?, 0)", ('{"wiped":true}',))
    session.clear()
    return jsonify({"ok": True, "msg": "БД полностью очищена: удалены все пользователи и все стандартные ресурсы."})

# === STAFF_MESSENGER_V1 ===
OWNER_USERNAME = "ghul3468"

def _is_owner_user(username: str) -> bool:
    return str(username or "").strip().lower() == OWNER_USERNAME

def _is_staff_member(role_value: str) -> bool:
    allowed = {"staff", "mod", "economist", "designer", "granter", "support"}
    parts = [p.strip().lower() for p in str(role_value or "").split(",") if p.strip()]
    return any(p in allowed for p in parts)

def _parse_room_members(subject: str) -> set[int]:
    if subject.startswith("__STAFF_DM__:"):
        return {int(x) for x in subject.split(":", 1)[1].split(":") if x.isdigit()}
    if subject.startswith("__STAFF_GROUP__:"):
        body = subject.split(":", 1)[1].split("|", 1)[0]
        return {int(x) for x in body.split(",") if x.isdigit()}
    return set()

def _can_access_room(uid: int, subject: str, username: str = "") -> bool:
    if _is_owner_user(username):
        return True
    if subject == "__ADMIN_CHAT__":
        return True
    if subject.startswith("__STAFF_DM__:") or subject.startswith("__STAFF_GROUP__:"):
        return uid in _parse_room_members(subject)
    return False

@support_bp.route("/staff-chat/rooms", methods=["GET"])
def staff_chat_rooms():
    from datetime import datetime as _dt
    uid = session.get("uid")
    if not uid:
        return jsonify({"error": "Не авторизован"}), 401
    with get_db() as db:
        me = db.execute("SELECT id, username, role FROM users WHERE id=?", (uid,)).fetchone()
        if not me or (not _is_staff_member(me["role"]) and not _is_owner_user(me["username"])):
            return jsonify({"error": "Доступ только для персонала"}), 403
        now = _dt.utcnow().isoformat()
        gen = db.execute("SELECT id, subject, updated_at FROM tickets WHERE subject='__ADMIN_CHAT__'").fetchone()
        if not gen:
            cur = db.execute(
                "INSERT INTO tickets (user_id, username, subject, status, updated_at) VALUES (0, 'SYSTEM', '__ADMIN_CHAT__', 'open', ?)",
                (now,),
            )
            gen = {"id": cur.lastrowid, "subject": "__ADMIN_CHAT__", "updated_at": now}
        staff_rows = db.execute("SELECT id, username, role FROM users ORDER BY id ASC").fetchall()
        staff_list = [
            {"id": r["id"], "username": r["username"], "role": r["role"]}
            for r in staff_rows
            if _is_staff_member(r["role"])
        ]
        name_by_id = {r["id"]: r["username"] for r in staff_rows}
        rooms = [{"id": gen["id"], "kind": "general", "title": "Общий чат администрации", "updated_at": gen["updated_at"]}]
        special = db.execute(
            "SELECT id, subject, updated_at FROM tickets "
            "WHERE subject LIKE '__STAFF_DM__:%' OR subject LIKE '__STAFF_GROUP__:%' "
            "ORDER BY updated_at DESC"
        ).fetchall()
        is_owner = _is_owner_user(me["username"])
        for row in special:
            subj = row["subject"]
            if not _can_access_room(uid, subj, me["username"]):
                continue
            members = sorted(_parse_room_members(subj))
            if subj.startswith("__STAFF_DM__:"):
                if uid in members:
                    other_id = next((m for m in members if m != uid), uid)
                    dm_title = f"Личка: {name_by_id.get(other_id, f'#{other_id}')}"
                elif is_owner:
                    pair = " ↔ ".join(name_by_id.get(m, f"#{m}") for m in members)
                    dm_title = f"Личка: {pair}"
                else:
                    continue
                rooms.append({"id": row["id"], "kind": "dm", "title": dm_title, "members": members})
            else:
                title = subj.split("|", 1)[1] if "|" in subj else "Группа"
                rooms.append({"id": row["id"], "kind": "group", "title": f"Группа: {title}", "members": members})
    return jsonify({"rooms": rooms, "staff": staff_list, "me_id": uid})

@support_bp.route("/staff-chat/dm", methods=["POST"])
def staff_chat_open_dm():
    from datetime import datetime as _dt
    uid = session.get("uid")
    if not uid:
        return jsonify({"error": "Не авторизован"}), 401
    target_id = int((request.get_json(silent=True) or {}).get("target_id") or 0)
    if target_id <= 0 or target_id == uid:
        return jsonify({"error": "Личный чат доступен только 1-на-1 с другим сотрудником"}), 400
    a, b = sorted((uid, target_id))
    subj = f"__STAFF_DM__:{a}:{b}"
    with get_db() as db:
        me = db.execute("SELECT id, username, role FROM users WHERE id=?", (uid,)).fetchone()
        other = db.execute("SELECT id, role FROM users WHERE id=?", (target_id,)).fetchone()
        if not me or not other or not _is_staff_member(other["role"]):
            return jsonify({"error": "Оба участника должны иметь роль персонала"}), 403
        if not _is_staff_member(me["role"]) and not _is_owner_user(me["username"]):
            return jsonify({"error": "Доступ только для персонала"}), 403
        existing = db.execute("SELECT id FROM tickets WHERE subject=?", (subj,)).fetchone()
        if existing:
            room_id = existing["id"]
        else:
            cur = db.execute(
                "INSERT INTO tickets (user_id, username, subject, status, updated_at) VALUES (?, 'DM', ?, 'open', ?)",
                (a, subj, _dt.utcnow().isoformat()),
            )
            room_id = cur.lastrowid
    return jsonify({"ok": True, "room_id": room_id})

@support_bp.route("/staff-chat/group", methods=["POST"])
def staff_chat_create_group():
    from datetime import datetime as _dt
    uid = session.get("uid")
    if not uid:
        return jsonify({"error": "Не авторизован"}), 401
    data = request.get_json(silent=True) or {}
    title = str(data.get("title") or "").strip()[:48]
    raw_members = data.get("member_ids") or []
    if not title or not isinstance(raw_members, list):
        return jsonify({"error": "Укажите название группы и участников"}), 400
    member_ids = {uid} | {int(x) for x in raw_members if str(x).isdigit()}
    with get_db() as db:
        me = db.execute("SELECT id, username, role FROM users WHERE id=?", (uid,)).fetchone()
        if not me or (not _is_staff_member(me["role"]) and not _is_owner_user(me["username"])):
            return jsonify({"error": "Доступ только для персонала"}), 403
        valid_ids = [
            mid for mid in sorted(member_ids)
            if (u := db.execute("SELECT role FROM users WHERE id=?", (mid,)).fetchone()) and _is_staff_member(u["role"])
        ]
        if uid not in valid_ids or len(valid_ids) < 2:
            return jsonify({"error": "Добавьте хотя бы одного сотрудника"}), 400
        subj = f"__STAFF_GROUP__:{','.join(str(x) for x in valid_ids)}|{title}"
        cur = db.execute(
            "INSERT INTO tickets (user_id, username, subject, status, updated_at) VALUES (?, 'GROUP', ?, 'open', ?)",
            (uid, subj, _dt.utcnow().isoformat()),
        )
        room_id = cur.lastrowid
    return jsonify({"ok": True, "room_id": room_id})

@support_bp.route("/staff-chat/rooms/<int:room_id>", methods=["DELETE"])
def staff_chat_delete_dm(room_id: int):
    uid = session.get("uid")
    if not uid:
        return jsonify({"error": "Не авторизован"}), 401
    with get_db() as db:
        me = db.execute("SELECT id, username, role FROM users WHERE id=?", (uid,)).fetchone()
        if not me or (not _is_staff_member(me["role"]) and not _is_owner_user(me["username"])):
            return jsonify({"error": "Доступ только для персонала"}), 403
        room = db.execute("SELECT id, subject FROM tickets WHERE id=?", (room_id,)).fetchone()
        if not room or not room["subject"].startswith("__STAFF_DM__:"):
            return jsonify({"error": "Удалять можно только личку 1-на-1"}), 400
        if uid not in _parse_room_members(room["subject"]) and not _is_owner_user(me["username"]):
            return jsonify({"error": "Вы не участник этой лички"}), 403
        db.execute("DELETE FROM ticket_messages WHERE ticket_id=?", (room_id,))
        db.execute("DELETE FROM tickets WHERE id=?", (room_id,))
    return jsonify({"ok": True})

# === STAFF_MESSENGER_1B ===
@support_bp.route("/staff-chat/rooms/<int:room_id>/leave", methods=["POST"])
def staff_chat_leave_group(room_id: int):
    from datetime import datetime as _dt
    uid = session.get("uid")
    if not uid:
        return jsonify({"error": "Не авторизован"}), 401
    with get_db() as db:
        room = db.execute("SELECT id, subject FROM tickets WHERE id=?", (room_id,)).fetchone()
        if not room or not room["subject"].startswith("__STAFF_GROUP__:"):
            return jsonify({"error": "Выйти можно только из группы"}), 400
        members = _parse_room_members(room["subject"])
        if uid not in members:
            return jsonify({"error": "Вы не состоите в этой группе"}), 403
        members.discard(uid)
        if not members:
            db.execute("DELETE FROM ticket_messages WHERE ticket_id=?", (room_id,))
            db.execute("DELETE FROM tickets WHERE id=?", (room_id,))
            return jsonify({"ok": True, "deleted_room": True})
        title = room["subject"].split("|", 1)[1] if "|" in room["subject"] else "Группа"
        new_subj = f"__STAFF_GROUP__:{','.join(str(x) for x in sorted(members))}|{title}"
        db.execute(
            "UPDATE tickets SET subject=?, updated_at=? WHERE id=?",
            (new_subj, _dt.utcnow().isoformat(), room_id),
        )
    return jsonify({"ok": True, "deleted_room": False})

@support_bp.route("/staff-chat/rooms/<int:room_id>/messages", methods=["GET", "POST"])
def staff_chat_messages(room_id: int):
    from datetime import datetime as _dt
    import json as _json
    uid = session.get("uid")
    if not uid:
        return jsonify({"error": "Не авторизован"}), 401
    with get_db() as db:
        me = db.execute("SELECT id, username, role FROM users WHERE id=?", (uid,)).fetchone()
        if not me or (not _is_staff_member(me["role"]) and not _is_owner_user(me["username"])):
            return jsonify({"error": "Доступ только для персонала"}), 403
        room = db.execute("SELECT id, subject, status FROM tickets WHERE id=?", (room_id,)).fetchone()
        if not room or not _can_access_room(uid, room["subject"], me["username"]):
            return jsonify({"error": "Нет доступа к этой комнате"}), 403
        if request.method == "POST":
            payload = request.get_json(silent=True) or {}
            body = str(payload.get("body") or "").strip()[:2000]
            if not body:
                return jsonify({"error": "Пустое сообщение"}), 400
            reply_raw = payload.get("reply")
            reply_str = ""
            if isinstance(reply_raw, dict) and reply_raw.get("sender_name"):
                reply_str = _json.dumps(
                    {
                        "id": reply_raw.get("id"),
                        "sender_name": str(reply_raw.get("sender_name") or "")[:64],
                        "body": str(reply_raw.get("body") or "")[:180],
                    },
                    ensure_ascii=False,
                )
            now = _dt.utcnow().isoformat()
            db.execute(
                "INSERT INTO ticket_messages (ticket_id, sender_role, sender_name, body, reply_json, created_at) "
                "VALUES (?, ?, ?, ?, ?, ?)",
                (room_id, me["role"], me["username"], body, reply_str, now),
            )
            db.execute("UPDATE tickets SET updated_at=? WHERE id=?", (now, room_id))
        rows = db.execute(
            "SELECT id, sender_role, sender_name, body, reply_json, created_at "
            "FROM ticket_messages WHERE ticket_id=? ORDER BY id ASC LIMIT 200",
            (room_id,),
        ).fetchall()
        out = []
        for r in rows:
            reply_obj = None
            if r["reply_json"]:
                try:
                    reply_obj = json.loads(r["reply_json"])
                except Exception:
                    reply_obj = None
            out.append({
                "id": r["id"],
                "sender_role": r["sender_role"],
                "sender_name": r["sender_name"],
                "body": r["body"],
                "reply": reply_obj,
                "created_at": r["created_at"],
            })
        _st_row = db.execute("SELECT status FROM tickets WHERE id = ?", (room_id,)).fetchone()
        raw_status = str((_st_row[0] if _st_row else "") or "")
        pin_ids = []
        if raw_status.startswith("pin:"):
            for part in raw_status.split(":", 1)[1].split(","):
                part = part.strip()
                if part.isdigit() and int(part) not in pin_ids:
                    pin_ids.append(int(part))
        by_id = {item["id"]: item for item in out}
        pinned_list = [
            {"id": by_id[p]["id"], "sender_name": by_id[p]["sender_name"], "body": by_id[p]["body"]}
            for p in pin_ids if p in by_id
        ]
        pinned = pinned_list[-1] if pinned_list else None
        return jsonify({"messages": out, "pinned": None})

@support_bp.route("/staff-chat/rooms/<int:room_id>/pin", methods=["POST"])
def staff_chat_pin_message(room_id: int):
    uid = session.get("uid")
    if not uid:
        return jsonify({"error": "Не авторизован"}), 401
    data = request.get_json(silent=True) or {}
    msg_id = data.get("msg_id")
    with get_db() as db:
        me = db.execute("SELECT id, username, role FROM users WHERE id=?", (uid,)).fetchone()
        if not me or (not _is_staff_member(me["role"]) and not _is_owner_user(me["username"])):
            return jsonify({"error": "Доступ только для персонала"}), 403
        room = db.execute("SELECT id, subject FROM tickets WHERE id=?", (room_id,)).fetchone()
        if not room or not _can_access_room(uid, room["subject"], me["username"]):
            return jsonify({"error": "Нет доступа к этой комнате"}), 403
        _st_row = db.execute("SELECT status FROM tickets WHERE id = ?", (room_id,)).fetchone()
        cur_raw = str((_st_row[0] if _st_row else "") or "")
        cur_ids = [
            int(p.strip())
            for p in (cur_raw.split(":", 1)[1].split(",") if cur_raw.startswith("pin:") else [])
            if p.strip().isdigit()
        ]
        if msg_id:
            mid = int(msg_id)
            if mid not in cur_ids:
                cur_ids.append(mid)
            new_status = "pin:" + ",".join(str(x) for x in cur_ids)
        else:
            unpin_id = data.get("unpin_id")
            if unpin_id is not None and str(unpin_id).isdigit():
                cur_ids = [x for x in cur_ids if x != int(unpin_id)]
                new_status = "pin:" + ",".join(str(x) for x in cur_ids) if cur_ids else "open"
            else:
                new_status = "open"
        db.execute("UPDATE tickets SET status=? WHERE id=?", (new_status, room_id))
    return jsonify({"ok": True})

@support_bp.route("/staff-chat/rooms/<int:room_id>/messages/<int:msg_id>", methods=["DELETE"])
def staff_chat_delete_message(room_id: int, msg_id: int):
    uid = session.get("uid")
    if not uid:
        return jsonify({"error": "Не авторизован"}), 401
    with get_db() as db:
        me = db.execute("SELECT id, username, role FROM users WHERE id=?", (uid,)).fetchone()
        if not me or (not _is_staff_member(me["role"]) and not _is_owner_user(me["username"])):
            return jsonify({"error": "Доступ только для персонала"}), 403
        room = db.execute("SELECT id, subject FROM tickets WHERE id=?", (room_id,)).fetchone()
        if not room or not _can_access_room(uid, room["subject"], me["username"]):
            return jsonify({"error": "Нет доступа к этой комнате"}), 403
        msg = db.execute(
            "SELECT id, sender_name FROM ticket_messages WHERE id=? AND ticket_id=?",
            (msg_id, room_id),
        ).fetchone()
        if not msg:
            return jsonify({"error": "Сообщение не найдено"}), 404
        if msg["sender_name"] != me["username"] and not _is_owner_user(me["username"]):
            return jsonify({"error": "Чужие сообщения может удалять только Ghul3468"}), 403
        db.execute("DELETE FROM ticket_messages WHERE id=? AND ticket_id=?", (msg_id, room_id))
    return jsonify({"ok": True})

