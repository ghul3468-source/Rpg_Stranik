"""
Основные игровые эндпоинты (Blueprint: game):
  - GET  /api/me   — загрузка профиля игрока, состояния, почты и активных серверных оверрайдов.
  - POST /api/save — сохранение прогресса (уровень, ресурсы, инвентарь, квесты, казармы) в SQLite.
"""

import json
from flask import Blueprint, request, jsonify, session
from backend.db import get_db
from backend.utils import login_required
from backend.config_cache import get_cached_config

game_bp = Blueprint("game", __name__, url_prefix="/api")

@game_bp.get("/me")
def me():
    """Возвращает профиль, состояние, закешированные оверрайды (с ETag) и почту."""
    uid = session.get("uid")
    if not uid:
        return jsonify({"auth": False})
    with get_db() as db:
        u = db.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
        if not u or u["banned"]:
            session.clear()
            return jsonify({"auth": False})
        mails = [{
            "id": m["id"], "sender": m["sender"] or "Система", "title": m["title"],
            "body": m["body"] or "", "coins": m["coins"], "gems": m["gems"] or 0,
            "levels": m["levels"], "points": m["points"],
            "items": json.loads(m["items_json"] or "{}"), "claimed": bool(m["claimed"])
        } for m in db.execute("SELECT * FROM mails WHERE user_id=? ORDER BY claimed ASC, id DESC LIMIT 50", (uid,))]

    cfg = get_cached_config()
    client_etag = request.args.get("etag") or request.headers.get("If-None-Match", "")
    not_modified = (client_etag == cfg["etag"])

    return jsonify({
        "auth": True, "username": u["username"], "role": u["role"],
        "state": json.loads(u["state_json"] or "{}"),
        "etag": cfg["etag"],
        "overrides": {} if not_modified else cfg["overrides"],
        "theme_cfg": {} if not_modified else cfg["theme_cfg"],
        "mails": mails
    })

@game_bp.post("/save")
@login_required
def save(uid):
    """Сохраняет JSON-состояние игрока в транзакции."""
    with get_db() as db:
        db.execute("UPDATE users SET state_json=? WHERE id=?", (json.dumps(request.json or {}, ensure_ascii=False), uid))
    return jsonify({"ok": True})

@game_bp.post("/mail/claim/<int:mid>")
@login_required
def claim_mail(uid, mid):
    """Идемпотентное получение вложения из письма."""
    with get_db() as db:
        m = db.execute("SELECT * FROM mails WHERE id=? AND user_id=? AND claimed=0", (mid, uid)).fetchone()
        if not m:
            return jsonify({"ok": False, "msg": "Письмо уже получено"})
        db.execute("UPDATE mails SET claimed=1 WHERE id=?", (mid,))
    return jsonify({
        "ok": True,
        "payload": {
            "coins": m["coins"], "gems": m["gems"] or 0, "levels": m["levels"],
            "points": m["points"], "items": json.loads(m["items_json"] or "{}"), "claimed": True
        }
    })

@game_bp.post("/reset")
@login_required
def reset_account(uid):
    with get_db() as db:
        db.execute("DELETE FROM mails WHERE user_id=?", (uid,))
        db.execute("UPDATE users SET state_json='{}' WHERE id=?", (uid,))
    return jsonify({"ok": True})

@game_bp.post("/mail/clear_archive")
@login_required
def clear_mail_archive(uid):
    with get_db() as db:
        db.execute("DELETE FROM mails WHERE user_id=? AND claimed=1", (uid,))
    return jsonify({"ok": True})
