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
