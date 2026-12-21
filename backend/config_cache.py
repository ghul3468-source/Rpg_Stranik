import json
import hashlib
from backend.db import get_db

_CACHE = {
    "loaded": False,
    "etag": "",
    "overrides": {},
    "theme_cfg": {}
}

ALL_KINDS = ("items", "locs", "recipes", "quests", "daily_quests", "weekly_quests", "ranks", "lab_roles", "gem_offers", "genes", "npc_names", "mutagens")

def refresh_config_cache():
    """Перечитывает оверрайды и дизайн из SQLite в память и обновляет ETag."""
    ov = {k: {} for k in ALL_KINDS}
    with get_db() as db:
        for r in db.execute("SELECT * FROM game_overrides"):
            k = r["kind"]
            if k in ov:
                ov[k][r["item_key"]] = {
                    "data": json.loads(r["data_json"] or "{}"),
                    "deleted": bool(r["deleted"])
                }
        th_row = db.execute("SELECT config_json FROM theme_config WHERE id=1").fetchone()
        th = json.loads(th_row["config_json"] or "{}") if th_row else {}

    raw = json.dumps({"o": ov, "t": th}, sort_keys=True, ensure_ascii=False)
    _CACHE["overrides"] = ov
    _CACHE["theme_cfg"] = th
    _CACHE["etag"] = hashlib.sha256(raw.encode("utf-8")).hexdigest()[:12]
    _CACHE["loaded"] = True
    return _CACHE

def get_cached_config():
    """Возвращает закешированный конфиг без обращения к БД."""
    if not _CACHE["loaded"]:
        return refresh_config_cache()
    return _CACHE
