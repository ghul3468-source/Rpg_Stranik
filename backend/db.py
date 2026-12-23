import os
import sqlite3
import hashlib
import secrets

DB_PATH = os.path.join(os.path.dirname(__file__), "instance", "game.db")


def get_db():
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    conn = sqlite3.connect(DB_PATH, timeout=15)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA synchronous=NORMAL;")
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
                username TEXT NOT NULL UNIQUE,
                password TEXT NOT NULL,
                role TEXT NOT NULL DEFAULT 'player',
                banned INTEGER NOT NULL DEFAULT 0,
                state_json TEXT NOT NULL DEFAULT '{}'
            );
            CREATE TABLE IF NOT EXISTS mails (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                sender TEXT,
                title TEXT,
                body TEXT,
                coins INTEGER NOT NULL DEFAULT 0,
                gems INTEGER NOT NULL DEFAULT 0,
                levels INTEGER NOT NULL DEFAULT 0,
                points INTEGER NOT NULL DEFAULT 0,
                items_json TEXT NOT NULL DEFAULT '[]',
                claimed INTEGER NOT NULL DEFAULT 0,
                created_at TEXT
            );
            CREATE TABLE IF NOT EXISTS game_overrides (
                kind TEXT NOT NULL,
                item_key TEXT NOT NULL,
                data_json TEXT NOT NULL DEFAULT '{}',
                deleted INTEGER NOT NULL DEFAULT 0,
                PRIMARY KEY (kind, item_key)
            );
            CREATE TABLE IF NOT EXISTS theme_config (
                id INTEGER PRIMARY KEY,
                config_json TEXT NOT NULL DEFAULT '{}'
            );
            INSERT OR IGNORE INTO theme_config (id, config_json) VALUES (1, '{}');
            CREATE TABLE IF NOT EXISTS tickets (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                user_id INTEGER NOT NULL,
                username TEXT NOT NULL,
                subject TEXT NOT NULL,
                status TEXT NOT NULL DEFAULT 'open',
                updated_at TEXT
            );
            CREATE TABLE IF NOT EXISTS ticket_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                ticket_id INTEGER NOT NULL,
                sender_role TEXT,
                sender_name TEXT,
                body TEXT,
                reply_json TEXT,
                created_at TEXT
            );
            CREATE TABLE IF NOT EXISTS config_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                kind TEXT NOT NULL,
                item_key TEXT NOT NULL,
                old_value TEXT,
                new_value TEXT,
                admin_name TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            CREATE TABLE IF NOT EXISTS admin_actions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                admin_id INTEGER,
                admin_name TEXT,
                action TEXT NOT NULL,
                target TEXT,
                payload TEXT,
                ip TEXT,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
            );
            CREATE INDEX IF NOT EXISTS idx_mails_user ON mails(user_id, claimed);
            CREATE INDEX IF NOT EXISTS idx_overrides_kind ON game_overrides(kind, item_key);
            CREATE INDEX IF NOT EXISTS idx_history_created ON config_history(created_at DESC);
            CREATE INDEX IF NOT EXISTS idx_audit_created ON admin_actions(created_at DESC);
        ''')
