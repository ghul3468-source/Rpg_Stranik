"""
Модуль декораторов авторизации и прав доступа (backend/decorators.py).
Устраняет дублирование проверок сессии и ролей в эндпоинтах Flask (принцип DRY).
"""
from functools import wraps
from flask import session, jsonify
from backend.db import get_db


def login_required(fn):
    """
    Проверяет, авторизован ли пользователь в текущей сессии и не заблокирован ли он.
    Передаёт объект пользователя (sqlite3.Row) первым аргументом в обработчик.
    """
    @wraps(fn)
    def wrapper(*args, **kwargs):
        uid = session.get("uid")
        if not uid:
            return jsonify({"error": "Требуется авторизация"}), 401
        with get_db() as db:
            user = db.execute("SELECT * FROM users WHERE id = ?", (uid,)).fetchone()
        if not user:
            session.clear()
            return jsonify({"error": "Пользователь не найден"}), 401
        if user["banned"]:
            return jsonify({"error": "Аккаунт заблокирован"}), 403
        return fn(user, *args, **kwargs)
    return wrapper


def admin_required(fn):
    """
    Проверяет права администратора или модератора поверх авторизации.
    """
    @wraps(fn)
    @login_required
    def wrapper(user, *args, **kwargs):
        if user["role"] not in ("admin", "moderator", "owner"):
            return jsonify({"error": "Недостаточно прав доступа"}), 403
        return fn(user, *args, **kwargs)
    return wrapper
