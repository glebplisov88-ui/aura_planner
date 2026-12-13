"""AuraPlan — планировщик задач на Flask (готов для PythonAnywhere).

Хранение: SQLite (data/planner.db). Пароль (необязательно): переменная APP_PASSWORD.
"""
import hmac
import json
import os
import secrets
import sqlite3
import time
from datetime import datetime, timezone

from flask import (Flask, Response, jsonify, redirect, render_template,
                   request, session, url_for)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
DATA_DIR = os.path.join(BASE_DIR, "data")
DB_PATH = os.path.join(DATA_DIR, "planner.db")
os.makedirs(DATA_DIR, exist_ok=True)


def _load_secret_key():
    env = os.environ.get("SECRET_KEY")
    if env:
        return env
    path = os.path.join(DATA_DIR, "secret.key")
    if os.path.exists(path):
        with open(path) as f:
            return f.read().strip()
    key = secrets.token_hex(32)
    with open(path, "w") as f:
        f.write(key)
    return key


app = Flask(__name__)
app.config.update(
    SECRET_KEY=_load_secret_key(),
    MAX_CONTENT_LENGTH=2 * 1024 * 1024,  # 2 МБ на запрос
    PERMANENT_SESSION_LIFETIME=60 * 60 * 24 * 30,
    SESSION_COOKIE_HTTPONLY=True,
    SESSION_COOKIE_SAMESITE="Lax",
)

SNAPSHOT_EVERY = 600   # сек — не чаще одной резервной копии в 10 минут
SNAPSHOT_KEEP = 30     # сколько копий хранить


def get_password():
    return os.environ.get("APP_PASSWORD", "")


def auth_enabled():
    return bool(get_password())


# ---------- БД ----------
def db():
    conn = sqlite3.connect(DB_PATH, timeout=10)
    conn.row_factory = sqlite3.Row
    return conn


def init_db():
    with db() as conn:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS store (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );
            CREATE TABLE IF NOT EXISTS snapshots (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                created_at REAL NOT NULL,
                value TEXT NOT NULL
            );
            """
        )


init_db()


def read_state():
    with db() as conn:
        row = conn.execute("SELECT value, updated_at FROM store WHERE key='state'").fetchone()
    if not row:
        return None
    data = json.loads(row["value"])
    data["updatedAt"] = row["updated_at"]
    return data


def write_state(tasks, notes):
    payload = json.dumps({"tasks": tasks, "notes": notes}, ensure_ascii=False)
    now = datetime.now(timezone.utc).isoformat()
    with db() as conn:
        conn.execute(
            "INSERT INTO store(key, value, updated_at) VALUES('state', ?, ?) "
            "ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at",
            (payload, now),
        )
        last = conn.execute("SELECT MAX(created_at) AS t FROM snapshots").fetchone()["t"]
        if last is None or time.time() - last > SNAPSHOT_EVERY:
            conn.execute("INSERT INTO snapshots(created_at, value) VALUES(?, ?)", (time.time(), payload))
            conn.execute(
                "DELETE FROM snapshots WHERE id NOT IN "
                "(SELECT id FROM snapshots ORDER BY id DESC LIMIT ?)",
                (SNAPSHOT_KEEP,),
            )
    return now


# ---------- Авторизация ----------
@app.before_request
def require_login():
    if not auth_enabled():
        return None
    if request.endpoint in ("login", "static", "healthz"):
        return None
    if session.get("ok"):
        return None
    if request.path.startswith("/api/"):
        return jsonify(error="unauthorized"), 401
    return redirect(url_for("login"))


@app.route("/login", methods=["GET", "POST"])
def login():
    if not auth_enabled():
        return redirect(url_for("index"))
    error = None
    if request.method == "POST":
        given = request.form.get("password", "")
        if hmac.compare_digest(given.encode(), get_password().encode()):
            session.permanent = True
            session["ok"] = True
            return redirect(url_for("index"))
        time.sleep(1)  # притормозим подбор пароля
        error = "Неверный пароль"
    return render_template("login.html", error=error)


@app.route("/logout")
def logout():
    session.clear()
    return redirect(url_for("login") if auth_enabled() else url_for("index"))


# ---------- Страницы ----------
@app.route("/")
def index():
    js_path = os.path.join(BASE_DIR, "static", "js", "app.jsx")
    css_path = os.path.join(BASE_DIR, "static", "css", "style.css")
    version = int(max(os.path.getmtime(js_path), os.path.getmtime(css_path)))
    return render_template("index.html", v=version, auth_enabled=auth_enabled())


@app.route("/healthz")
def healthz():
    return "ok"


# ---------- API ----------
def _valid_list(value):
    return isinstance(value, list) and all(isinstance(x, dict) for x in value) and len(value) <= 5000


@app.route("/api/data", methods=["GET"])
def api_get():
    state = read_state()
    if state is None:
        return jsonify(tasks=None, notes=None, updatedAt=None)
    return jsonify(state)


@app.route("/api/data", methods=["PUT"])
def api_put():
    body = request.get_json(silent=True)
    if not isinstance(body, dict):
        return jsonify(error="expected JSON object"), 400
    tasks, notes = body.get("tasks"), body.get("notes")
    if not _valid_list(tasks) or not _valid_list(notes):
        return jsonify(error="tasks and notes must be lists of objects"), 400
    updated = write_state(tasks, notes)
    return jsonify(ok=True, updatedAt=updated)


@app.route("/api/export")
def api_export():
    state = read_state() or {"tasks": [], "notes": []}
    state["exportedAt"] = datetime.now(timezone.utc).isoformat()
    name = "auraplan-backup-%s.json" % datetime.now().strftime("%Y-%m-%d")
    return Response(
        json.dumps(state, ensure_ascii=False, indent=2),
        mimetype="application/json",
        headers={"Content-Disposition": 'attachment; filename="%s"' % name},
    )


@app.errorhandler(413)
def too_large(_e):
    return jsonify(error="payload too large"), 413


if __name__ == "__main__":
    app.run(debug=True, port=5000)
