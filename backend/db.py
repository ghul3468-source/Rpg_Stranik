import os
import sqlite3
import hashlib
import secrets

DB_PATH = os.path.join(os.path.dirname(__file__), "instance", "game.db")

def get_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    return conn

def hash_pw(pw, salt=None):
    salt = salt or secrets.token_hex(16)
    h = hashlib.pbkdf2_hmac("sha256", pw.encode(), salt.encode(), 100000).hex()
    return salt + "$" + h

def check_pw(pw, stored):
    try:
        salt, _ = stored.split("$", 1)
        return secrets.compare_digest(hash_pw(pw, salt), stored)
    except Exception:
        return False

def init_db():
    with get_db() as db:
        db.executescript('''
            CREATE TABLE IF NOT EXISTS users (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                username TEXT UNIQUE NOT NULL,
                password TEXT NOT NULL,
                role TEXT DEFAULT 'player',
                banned INTEGER DEFAULT 0,
                state_json TEXT DEFAULT '{}'
            );
            CREATE TABLE IF NOT EXISTS game_overrides (
                kind TEXT NOT NULL,
                item_key TEXT NOT NULL,
                data_json TEXT NOT NULL,
                deleted INTEGER DEFAULT 0,
                PRIMARY KEY (kind, item_key)
            );
            CREATE TABLE IF NOT EXISTS theme_config (
                id INTEGER PRIMARY KEY CHECK (id = 1),
                config_json TEXT DEFAULT '{}'
            );
            CREATE TABLE IF NOT EXISTS tickets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                username TEXT,
                subject TEXT,
                status TEXT DEFAULT 'open',
                updated_at REAL
            );
            CREATE TABLE IF NOT EXISTS ticket_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                ticket_id INTEGER,
                sender_role TEXT,
                sender_name TEXT,
                body TEXT,
                reply_json TEXT DEFAULT '',
                created_at REAL
            );
            CREATE TABLE IF NOT EXISTS mails (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER,
                sender TEXT,
                title TEXT,
                coins INTEGER DEFAULT 0,
                gems INTEGER DEFAULT 0,
                levels INTEGER DEFAULT 0,
                points INTEGER DEFAULT 0,
                items_json TEXT DEFAULT '{}',
                claimed INTEGER DEFAULT 0,
                created_at REAL
            );
        ''')
        db.execute("INSERT OR IGNORE INTO theme_config (id, config_json) VALUES (1, '{}')")
        for col, ctype in [("gems", "INTEGER DEFAULT 0"), ("body", "TEXT DEFAULT ''")]:
            pass
        try:
            db.execute("ALTER TABLE ticket_messages ADD COLUMN reply_json TEXT DEFAULT ''")
        except Exception:
            pass
            try:
                db.execute(f"ALTER TABLE mails ADD COLUMN {col} {ctype}")
            except Exception:
                pass

        try:
            db.execute("ALTER TABLE mails ADD COLUMN gems INTEGER DEFAULT 0")
        except Exception:
            pass