from backend.config_cache import refresh_config_cache
import json
import time
from flask import Blueprint, request, jsonify, session
from backend.db import get_db
"""
Модуль административных маршрутов (/api/admin).
Обеспечивает получение списка игроков, управление ролями, рассылку почты
и сохранение серверных оверрайдов (баланс, предметы, квесты, лаборатория).
"""

from backend.roles import ROLE_WEIGHTS, ROLE_PERMISSIONS, has_permission, parse_roles, get_weight, can_manage, login_required, role_required

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")
ADMIN_ROLES = ("mod", "economist", "designer", "support", "staff", "granter")
VALID_ROLES = ("player", "support", "designer", "granter", "economist", "mod", "staff")

@admin_bp.get("/data")
@role_required(ADMIN_ROLES)
def admin_data():
    """Возвращает список зарегистрированных игроков, их роли, уровни и веса прав доступа."""
    uid = session.get("uid")
    with get_db() as db:
        me_u = db.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone() if uid else None
        if not me_u or not any(r in ADMIN_ROLES for r in parse_roles(me_u["role"])):
            return jsonify({"ok": False}), 403
        users = []
        for r in db.execute("SELECT id, username, role, banned, state_json FROM users ORDER BY id"):
            st = json.loads(r["state_json"] or "{}").get("user", {})
            users.append({
                "id": r["id"], "username": r["username"], "role": r["role"],
                "weight": get_weight(r["role"]), "banned": r["banned"],
                "level": st.get("level", 1),
                "can_manage": can_manage(me_u, r)
            })
    return jsonify({"ok": True, "users": users, "roles": ROLE_WEIGHTS})

@admin_bp.post("/action")
@login_required
def admin_action():
    """Единая точка обработки административных действий: выдача предметов, почта, баны, роли и оверрайды."""
    uid = session.get("uid")
    d = request.json or {}
    act = d.get("action")
    with get_db() as db:
        me_u = db.execute("SELECT * FROM users WHERE id=?", (uid,)).fetchone() if uid else None
        if not me_u:
            return jsonify({"ok": False}), 401
        roles = parse_roles(me_u["role"])

        if act == "give_item":
            if not any(r in ("mod", "granter", "staff") for r in roles):
                return jsonify({"ok": False, "msg": "Только mod/staff"}), 403
            target_mode = d.get("target_mode", "selected")
            if target_mode == "all":
                uids = [r["id"] for r in db.execute("SELECT id FROM users").fetchall()]
            elif target_mode == "selected":
                uids = [int(x) for x in d.get("user_ids", []) if str(x).strip()]
            else:
                raw_uid = d.get("user_id")
                uids = [int(raw_uid)] if raw_uid and str(raw_uid).strip().isdigit() else []
            if not uids:
                return jsonify({"ok": False, "msg": "Не выбраны игроки"})
            items_dict = {}
            raw_items = d.get("items")
            if isinstance(raw_items, dict):
                for k, v in raw_items.items():
                    try:
                        q = int(v or 0)
                    except (ValueError, TypeError):
                        q = 0
                    if k and q > 0:
                        items_dict[str(k)] = items_dict.get(str(k), 0) + q
            else:
                iid = d.get("item_id", "")
                cnt = int(d.get("count", 0) or 0)
                if iid and cnt > 0:
                    items_dict[str(iid)] = cnt

            coins = int(d.get("coins", 0) or 0)
            gems = int(d.get("gems", 0) or 0)
            levels = int(d.get("levels", 0) or 0)
            points = int(d.get("points", 0) or 0)
            sender = me_u["username"]
            now = time.time()
            items_json = json.dumps(items_dict, ensure_ascii=False)
            title = (d.get("title") or "Уведомление").strip()[:80]
            body = (d.get("body") or "").strip()[:3000]
            for tid in uids:
                db.execute(
                    "INSERT INTO mails (user_id, sender, title, body, coins, gems, levels, points, items_json, created_at) VALUES (?,?,?,?,?,?,?,?,?,?)",
                    (tid, sender, title, body, coins, gems, levels, points, items_json, now)
                )
            return jsonify({"ok": True, "msg": "Отправлено писем: " + str(len(uids))})

        if act == "save_override":
            kind = d["kind"]
            if kind in ("quests", "daily_quests", "weekly_quests", "ranks", "lab_roles", "gem_offers", "genes", "npc_names", "mutagens"):
                if not any(r in ("questmaker", "mod", "granter", "staff") for r in roles):
                    return jsonify({"ok": False, "msg": "Нет прав на квесты"}), 403
            else:
                if not any(r in ("economist", "designer", "granter", "mod", "staff") for r in roles):
                    return jsonify({"ok": False, "msg": "Нет прав на редактирование"}), 403
            db.execute(
                "INSERT OR REPLACE INTO game_overrides (kind, item_key, data_json, deleted) VALUES (?,?,?,0)",
                (kind, d["key"].strip(), json.dumps(d["data"], ensure_ascii=False))
            )
            return jsonify({"ok": True, "msg": "Сохранено: " + d["key"]})

        if act == "delete_override":
            kind = d["kind"]
            if kind in ("quests", "daily_quests", "weekly_quests", "ranks", "lab_roles", "gem_offers", "genes", "npc_names", "mutagens"):
                if not any(r in ("questmaker", "mod", "granter", "staff") for r in roles):
                    return jsonify({"ok": False, "msg": "Нет прав на квесты"}), 403
            else:
                if not any(r in ("economist", "designer", "granter", "mod", "staff") for r in roles):
                    return jsonify({"ok": False, "msg": "Нет прав на редактирование"}), 403
            db.execute(
                "INSERT OR REPLACE INTO game_overrides (kind, item_key, data_json, deleted) VALUES (?,?,'{}',1)",
                (kind, d["key"].strip())
            )
            refresh_config_cache()
            return jsonify({"ok": True, "msg": "Удалено"})

        if act == "save_theme":
            if not any(r in ("designer", "staff") for r in roles):
                return jsonify({"ok": False, "msg": "Нужен designer/staff"}), 403
            db.execute("UPDATE theme_config SET config_json=? WHERE id=1",
                       (json.dumps(d.get("theme", {}), ensure_ascii=False),))
            return jsonify({"ok": True, "msg": "Оформление обновлено"})

        if act in ("ban", "role", "delete"):
            tid = int(d["user_id"])
            target = db.execute("SELECT * FROM users WHERE id=?", (tid,)).fetchone()
            if not can_manage(me_u, target):
                return jsonify({"ok": False, "msg": "Недостаточный ранг"}), 403
            if act == "ban":
                if not any(r in ("mod", "granter", "staff") for r in roles):
                    return jsonify({"ok": False, "msg": "Нужен mod/staff"}), 403
                db.execute("UPDATE users SET banned=? WHERE id=?", (int(d["banned"]), tid))
                return jsonify({"ok": True, "msg": "Обновлено"})
            if act == "role":
                if not any(r in ("economist", "designer", "granter", "mod", "staff") for r in roles):
                    return jsonify({"ok": False, "msg": "Нет прав на редактирование"}), 403
                raw_roles = d.get("roles") if isinstance(d.get("roles"), list) else [d.get("role")]
                clean_roles = [r for r in raw_roles if r in VALID_ROLES and r != "player" and get_weight(r) < get_weight(me_u["role"])]
                final_role = ",".join(dict.fromkeys(clean_roles)) or "player"
                db.execute("UPDATE users SET role=? WHERE id=?", (final_role, tid))
                return jsonify({"ok": True, "msg": "Роли: " + final_role})
            if act == "delete":
                if not any(r in ("economist", "designer", "granter", "mod", "staff") for r in roles):
                    return jsonify({"ok": False, "msg": "Нет прав на редактирование"}), 403
                db.execute("DELETE FROM users WHERE id=?", (tid,))
                # Пересчитываем ID для всех пользователей, чтобы заполнить дырки
                users = db.execute("SELECT id FROM users ORDER BY id").fetchall()
                for new_id, user in enumerate(users, start=1):
                    if user["id"] != new_id:
                        db.execute("UPDATE users SET id=? WHERE id=?", (new_id, user["id"]))
                # Сбрасываем счетчик автоинкремента
                max_id = db.execute("SELECT MAX(id) FROM users").fetchone()[0] or 0
                db.execute("UPDATE sqlite_sequence SET seq = ? WHERE name = 'users'", (max_id,))
                return jsonify({"ok": True, "msg": "Удалён"})

        return jsonify({"ok": False, "msg": "Неизвестное действие"})

@admin_bp.route("/api/admin/permissions", methods=["GET"])
@login_required
def admin_my_permissions():
    uid = session.get("uid")
    with get_db() as db:
        me_u = db.execute("SELECT id, username, role FROM users WHERE id=?", (uid,)).fetchone()
    if not me_u:
        return jsonify({"error": "Не авторизован"}), 401
    perms = sorted({
        p
        for r in parse_roles(me_u["role"])
        for p in ROLE_PERMISSIONS.get(r, set())
    })
    return jsonify({
        "role": me_u["role"],
        "permissions": perms,
        "matrix": {k: sorted(v) for k, v in ROLE_PERMISSIONS.items()},
    })


@admin_bp.route("/api/admin/self-grant-items", methods=["POST"])
@login_required
def admin_self_grant_items():
    """Выдача предметов исключительно на свой аккаунт (для роли `granter` и `staff`)."""
    import json as _json
    from datetime import datetime as _dt

    uid = session.get("uid")
    with get_db() as db:
        me_u = db.execute("SELECT id, username, role FROM users WHERE id=?", (uid,)).fetchone()
        if not me_u or not has_permission(me_u, "self_grant_items"):
            return jsonify({"error": "Нет разрешения self_grant_items"}), 403
        data = request.get_json(silent=True) or {}
        items = data.get("items")
        if not isinstance(items, list) or not items:
            return jsonify({"error": "Передайте непустой список items"}), 400
        # Игнорируем любой переданный user_id: получатель всегда только сам автор запроса (uid)
        db.execute(
            "INSERT INTO mails (user_id, sender, title, body, coins, gems, levels, points, items_json, created_at) "
            "VALUES (?, ?, ?, ?, 0, 0, 0, 0, ?, ?)",
            (
                uid,
                me_u["username"],
                "Выдача предметов (granter)",
                "Предметы выданы на собственный аккаунт.",
                _json.dumps(items, ensure_ascii=False),
                _dt.utcnow().isoformat(),
            ),
        )
    return jsonify({"ok": True, "user_id": uid, "items_count": len(items)})

