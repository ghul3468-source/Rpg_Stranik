import json
import time
from flask import Blueprint, request, jsonify, session
from backend.db import get_db

game_bp = Blueprint("game", __name__, url_prefix="/api")

@game_bp.get("/me")
def me():
    uid = session.get("uid")
    if not uid:
        return jsonify({"auth": False})
    with get_db() as db:
        u = db.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone()
        if not u or u["banned"]:
            session.clear()
            return jsonify({"auth": False})

        overrides = {"items": {}, "locs": {}, "recipes": {}, "quests": {}, "daily_quests": {}, "weekly_quests": {}}
        for r in db.execute("SELECT * FROM game_overrides"):
            k = r["kind"]
            if k in overrides:
                overrides[k][r["item_key"]] = {
                    "data": json.loads(r["data_json"] or "{}"),
                    "deleted": bool(r["deleted"])
                }

        th_row = db.execute("SELECT config_json FROM theme_config WHERE id=1").fetchone()
        theme_cfg = json.loads(th_row["config_json"] or "{}") if th_row else {}

        mails = []
        for m in db.execute("SELECT * FROM mails WHERE user_id=? ORDER BY claimed ASC, id DESC LIMIT 50", (uid,)):
            mails.append({
                "id": m["id"], "sender": m["sender"] or "Система",
                "title": m["title"], "body": m["body"] or "", "coins": m["coins"], "gems": m["gems"] or 0,
                "levels": m["levels"], "points": m["points"],
                "items": json.loads(m["items_json"] or "{}"), "claimed": bool(m["claimed"])
            })

    return jsonify({
        "auth": True,
        "username": u["username"],
        "role": u["role"],
        "state": json.loads(u["state_json"] or "{}"),
        "overrides": overrides,
        "theme_cfg": theme_cfg,
        "mails": mails
    })

@game_bp.post("/save")
def save():
    uid = session.get("uid")
    if not uid:
        return jsonify({"ok": False})
    with get_db() as db:
        db.execute("UPDATE users SET state_json=? WHERE id=?",
                   (json.dumps(request.json or {}, ensure_ascii=False), uid))
    return jsonify({"ok": True})

@game_bp.post("/mail/claim/<int:mid>")
def claim_mail(mid):
    uid = session.get("uid")
    if not uid:
        return jsonify({"ok": False}), 401
    with get_db() as db:
        m = db.execute("SELECT * FROM mails WHERE id=? AND user_id=? AND claimed=0", (mid, uid)).fetchone()
        if not m:
            return jsonify({"ok": False, "msg": "Письмо не найдено"})
        db.execute("UPDATE mails SET claimed=1 WHERE id=?", (mid,))
    return jsonify({
        "ok": True,
        "payload": {
            "coins": m["coins"], "gems": m["gems"] or 0, "levels": m["levels"], "points": m["points"],
            "items": json.loads(m["items_json"] or "{}"), "claimed": bool(m["claimed"])
        }
    })


@game_bp.post("/reset")
def reset_account():
    uid = session.get("uid")
    if not uid:
        return jsonify({"ok": False}), 401
    with get_db() as db:
        db.execute("DELETE FROM mails WHERE user_id=?", (uid,))
        db.execute("UPDATE users SET state_json='{}' WHERE id=?", (uid,))
    return jsonify({"ok": True})

@game_bp.post("/mail/clear_archive")
def clear_mail_archive():
    uid = session.get("uid")
    if not uid:
        return jsonify({"ok": False}), 401
    with get_db() as db:
        db.execute("DELETE FROM mails WHERE user_id=? AND claimed=1", (uid,))
    return jsonify({"ok": True})
