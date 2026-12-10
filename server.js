const express = require("express");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");

let DatabaseSync;
try {
  ({ DatabaseSync } = require("node:sqlite"));
} catch (error) {
  throw new Error("This application requires Node.js 22.13 or newer (node:sqlite).", { cause: error });
}

const app = express();
const PORT = Number(process.env.PORT || 3000);
const DATA_DIR = path.join(__dirname, "data");
const LEGACY_STATE_PATH = path.join(DATA_DIR, "state.json");
const DB_PATH = process.env.DATABASE_PATH
  ? path.resolve(process.env.DATABASE_PATH)
  : path.join(DATA_DIR, "app.sqlite");
const PUBLIC_DIR = path.join(__dirname, "public");
const SESSION_DAYS = 7;
const TOKEN_HOURS = 24;
const AUTH_WINDOW_MS = 15 * 60 * 1000;
const AUTH_MAX_ATTEMPTS = 10;
const WEEKDAYS = new Set(["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"]);
const AVATAR_ACTIVITIES = new Set(["tablet", "keys", "wrench", "headset", "computer", "none"]);
const WORKSPACE_STATIONS = new Set(["support", "development", "infrastructure", "management", "trainee"]);
const PASSWORD_ITERATIONS = 310000;
const PASSWORD_MIN_LENGTH = 12;
const DEFAULT_MEMBERS = [
  { id: "m-hasina", name: "Hasina", team: "Support & Gest", tableName: "Support & Gest", workspaceStation: "support", color: "#ef4444" },
  { id: "m-fandresena", name: "Fandresena", team: "Tech soft & Hard", tableName: "Tech soft & Hard", workspaceStation: "development", color: "#f59e0b" },
  { id: "m-nicolas", name: "Nicolas", team: "Chef departement", tableName: "Chef departement", workspaceStation: "management", color: "#0284c7" },
  { id: "m-tantely", name: "Tantely", team: "Admin sys et Res", tableName: "Admin sys et Res", workspaceStation: "infrastructure", color: "#10b981" },
  { id: "m-leonce", name: "Leonce", team: "App metier", tableName: "App metier", workspaceStation: "development", color: "#8b5cf6" },
  { id: "m-alex", name: "Alex", team: "Stagiaire", tableName: "Stagiaire", workspaceStation: "trainee", color: "#ec4899" }
];

process.umask(0o077);
const databaseRelativePath = path.relative(PUBLIC_DIR, DB_PATH);
if (databaseRelativePath === "" || (!databaseRelativePath.startsWith("..") && !path.isAbsolute(databaseRelativePath))) {
  throw new Error("DATABASE_PATH must not point inside the public directory.");
}

const DEFAULT_STATE = {
  members: structuredClone(DEFAULT_MEMBERS),
  tasks: [],
  history: [],
  settings: {
    theme: "light",
    uiMode: "light",
    taskView: "kanban",
    lastActiveAt: null
  }
};

fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
const db = new DatabaseSync(DB_PATH);
db.exec("PRAGMA journal_mode = WAL; PRAGMA foreign_keys = ON;");

db.exec(`
  CREATE TABLE IF NOT EXISTS app_state (
    id INTEGER PRIMARY KEY CHECK (id = 1),
    payload TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT NOT NULL UNIQUE COLLATE NOCASE,
    display_name TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('admin', 'user')),
    member_id TEXT UNIQUE,
    workspace_id TEXT NOT NULL UNIQUE,
    password_hash TEXT,
    is_active INTEGER NOT NULL DEFAULT 0,
    invite_hash TEXT,
    invite_expires_at TEXT,
    reset_hash TEXT,
    reset_expires_at TEXT,
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    csrf_token TEXT NOT NULL,
    expires_at TEXT NOT NULL,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS sessions_user_idx ON sessions(user_id);
  CREATE TABLE IF NOT EXISTS user_preferences (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    payload TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS task_metadata (
    task_id TEXT PRIMARY KEY,
    created_by TEXT REFERENCES users(id),
    member_id TEXT,
    member_ids_json TEXT NOT NULL DEFAULT '[]',
    created_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS task_shares (
    task_id TEXT NOT NULL,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    granted_by TEXT NOT NULL REFERENCES users(id),
    created_at TEXT NOT NULL,
    PRIMARY KEY (task_id, user_id)
  );
  CREATE TABLE IF NOT EXISTS task_status_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    event_key TEXT NOT NULL UNIQUE,
    task_id TEXT NOT NULL,
    member_id TEXT,
    member_ids_json TEXT NOT NULL DEFAULT '[]',
    actor_id TEXT REFERENCES users(id),
    task_title TEXT NOT NULL,
    from_done INTEGER NOT NULL,
    to_done INTEGER NOT NULL,
    changed_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS task_events_date_idx ON task_status_events(changed_at);
  CREATE TABLE IF NOT EXISTS user_audit_events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    event_type TEXT NOT NULL,
    details_json TEXT NOT NULL DEFAULT '{}',
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS user_audit_date_idx ON user_audit_events(user_id, created_at);
  CREATE TABLE IF NOT EXISTS auth_attempts (
    identifier TEXT PRIMARY KEY,
    window_started_at INTEGER NOT NULL,
    attempts INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS migrations (
    name TEXT PRIMARY KEY,
    completed_at TEXT NOT NULL
  );
`);

function addColumnIfMissing(table, column, definition) {
  const columns = db.prepare(`PRAGMA table_info(${table})`).all();
  if (!columns.some(item => item.name === column)) {
    db.exec(`ALTER TABLE ${table} ADD COLUMN ${column} ${definition}`);
  }
}

addColumnIfMissing("task_metadata", "member_ids_json", "TEXT NOT NULL DEFAULT '[]'");
addColumnIfMissing("task_status_events", "member_ids_json", "TEXT NOT NULL DEFAULT '[]'");

function nowIso() {
  return new Date().toISOString();
}

function defaultState() {
  return structuredClone(DEFAULT_STATE);
}

function taskMemberIds(task) {
  if (!task || typeof task !== "object") return [];
  const values = Array.isArray(task.memberIds) ? task.memberIds : [task.memberId];
  return [...new Set(values.filter(value => typeof value === "string" && value))];
}

function parseMemberIds(value, fallbackMemberId = null) {
  try {
    const parsed = JSON.parse(value || "[]");
    if (Array.isArray(parsed)) return [...new Set(parsed.filter(id => typeof id === "string" && id))];
  } catch {
    // Older audit rows may not contain the multi-assignee column.
  }
  return fallbackMemberId ? [fallbackMemberId] : [];
}

function loadLegacyState() {
  try {
    const parsed = JSON.parse(fs.readFileSync(LEGACY_STATE_PATH, "utf8"));
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      throw new Error("Expected a JSON object in data/state.json.");
    }
    return {
      ...defaultState(),
      ...parsed,
      members: Array.isArray(parsed.members) ? parsed.members : [],
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : [],
      history: Array.isArray(parsed.history) ? parsed.history : [],
      settings: { ...DEFAULT_STATE.settings, ...(parsed.settings || {}) }
    };
  } catch (error) {
    if (error.code === "ENOENT") return defaultState();
    throw new Error(`Unable to read existing state file: ${error.message}`, { cause: error });
  }
}

function transaction(work) {
  db.exec("BEGIN IMMEDIATE");
  try {
    const result = work();
    db.exec("COMMIT");
    return result;
  } catch (error) {
    db.exec("ROLLBACK");
    throw error;
  }
}

const existingState = db.prepare("SELECT payload FROM app_state WHERE id = 1").get();
if (!existingState) {
  const initialState = loadLegacyState();
  db.prepare("INSERT INTO app_state (id, payload, updated_at) VALUES (1, ?, ?)")
    .run(JSON.stringify(initialState), nowIso());
}

function readState() {
  const row = db.prepare("SELECT payload FROM app_state WHERE id = 1").get();
  if (!row) throw new Error("The application state has not been initialized.");
  return JSON.parse(row.payload);
}

function readUserPreferences(userId) {
  const row = db.prepare("SELECT payload FROM user_preferences WHERE user_id = ?").get(userId);
  return row ? JSON.parse(row.payload) : {};
}

function writeState(state) {
  db.prepare("UPDATE app_state SET payload = ?, updated_at = ? WHERE id = 1")
    .run(JSON.stringify(state), nowIso());
}

function ensureInitialMembers() {
  const state = readState();
  if (state.members.length || state.tasks.length) return;
  state.members = structuredClone(DEFAULT_MEMBERS);
  writeState(state);
}

function ensureLeonceMember() {
  const state = readState();
  const existing = state.members.find(member => String(member.name || "").trim().toLowerCase() === "leonce");
  if (existing) return existing;
  const template = structuredClone(DEFAULT_MEMBERS.find(member => member.id === "m-leonce"));
  const usedIds = new Set(state.members.map(member => member.id));
  if (usedIds.has(template.id)) template.id = `m-leonce-${crypto.randomUUID()}`;
  state.members.push(template);
  writeState(state);
  return template;
}

function rowUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    email: row.email,
    displayName: row.display_name,
    role: row.role,
    memberId: row.member_id,
    workspaceId: row.workspace_id
  };
}

function createPasswordHash(password) {
  const salt = crypto.randomBytes(16);
  const hash = crypto.pbkdf2Sync(password, salt, PASSWORD_ITERATIONS, 32, "sha256");
  return `pbkdf2$${PASSWORD_ITERATIONS}$${salt.toString("base64url")}$${hash.toString("base64url")}`;
}

function verifyPassword(password, encoded) {
  const [algorithm, iterationsText, saltText, hashText] = String(encoded || "").split("$");
  if (algorithm !== "pbkdf2" || !iterationsText || !saltText || !hashText) return false;
  const iterations = Number(iterationsText);
  if (!Number.isInteger(iterations) || iterations < 100000 || iterations > 2000000) return false;
  const salt = Buffer.from(saltText, "base64url");
  const expected = Buffer.from(hashText, "base64url");
  if (!salt.length || expected.length !== 32) return false;
  const actual = crypto.pbkdf2Sync(password, salt, iterations, expected.length, "sha256");
  return crypto.timingSafeEqual(actual, expected);
}

function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

function requireBootstrapAdmin() {
  ensureInitialMembers();
  const leonceMember = ensureLeonceMember();
  const existingAdmin = db.prepare("SELECT id, display_name, member_id FROM users WHERE role = 'admin' ORDER BY created_at LIMIT 1").get();
  if (existingAdmin) {
    const linkedUser = db.prepare("SELECT 1 FROM users WHERE member_id = ? AND id != ?").get(leonceMember.id, existingAdmin.id);
    db.prepare("UPDATE users SET display_name = ?, member_id = ? WHERE id = ?").run(
      existingAdmin.display_name === "Administrator" ? "Leonce" : existingAdmin.display_name,
      linkedUser ? existingAdmin.member_id : leonceMember.id,
      existingAdmin.id
    );
    return;
  }
  const email = String(process.env.ADMIN_EMAIL || "").trim().toLowerCase();
  const password = String(process.env.ADMIN_PASSWORD || "");
  const displayName = String(process.env.ADMIN_NAME || "Leonce").trim();
  if (!email || !password) {
    throw new Error("No administrator exists. Set ADMIN_EMAIL and ADMIN_PASSWORD before starting the server.");
  }
  if (!isValidEmail(email) || password.length < PASSWORD_MIN_LENGTH) {
    throw new Error(`ADMIN_EMAIL must be valid and ADMIN_PASSWORD must contain at least ${PASSWORD_MIN_LENGTH} characters.`);
  }
  const timestamp = nowIso();
  const linkedUser = db.prepare("SELECT 1 FROM users WHERE member_id = ?").get(leonceMember.id);
  db.prepare(`
    INSERT INTO users (id, email, display_name, role, member_id, workspace_id, password_hash, is_active, created_at)
    VALUES (?, ?, ?, 'admin', ?, ?, ?, 1, ?)
  `).run(
    crypto.randomUUID(),
    email,
    displayName || "Leonce",
    linkedUser ? null : leonceMember.id,
    crypto.randomUUID(),
    createPasswordHash(password),
    timestamp
  );
}

requireBootstrapAdmin();

function migrateLegacyHistory() {
  const migration = "legacy-task-history-v1";
  if (db.prepare("SELECT 1 FROM migrations WHERE name = ?").get(migration)) return;
  const state = readState();
  transaction(() => {
    const insert = db.prepare(`
      INSERT OR IGNORE INTO task_status_events
        (event_key, task_id, member_id, member_ids_json, actor_id, task_title, from_done, to_done, changed_at)
      VALUES (?, ?, ?, ?, NULL, ?, ?, ?, ?)
    `);
    for (const [index, event] of state.history.entries()) {
      if (!event || event.type !== "task-status" || !event.taskId
        || typeof event.fromDone !== "boolean" || typeof event.toDone !== "boolean") continue;
      const task = state.tasks.find(item => item.id === event.taskId);
      if (!event.timestamp && !event.createdAt) continue;
      const timestamp = new Date(event.timestamp || event.createdAt);
      if (Number.isNaN(timestamp.getTime())) continue;
      insert.run(
        String(event.id || `legacy-${index}-${event.taskId}`),
        String(event.taskId),
        event.memberId || (task && task.memberId) || null,
        JSON.stringify(parseMemberIds(JSON.stringify(event.memberIds || (task ? taskMemberIds(task) : [])), event.memberId || (task && task.memberId) || null)),
        String(event.taskTitle || (task && task.title) || "Task"),
        event.fromDone ? 1 : 0,
        event.toDone ? 1 : 0,
        timestamp.toISOString()
      );
    }
    db.prepare("INSERT INTO migrations (name, completed_at) VALUES (?, ?)").run(migration, nowIso());
  });
}

function ensureTaskMetadata() {
  const insert = db.prepare(`
    INSERT OR IGNORE INTO task_metadata (task_id, created_by, member_id, member_ids_json, created_at)
    VALUES (?, NULL, ?, ?, ?)
  `);
  for (const task of readState().tasks) {
    if (!task || !task.id) continue;
    const assigned = taskMemberIds(task);
    insert.run(String(task.id), task.memberId || assigned[0] || null, JSON.stringify(assigned), "1970-01-01T00:00:00.000Z");
  }
}

migrateLegacyHistory();
ensureTaskMetadata();

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || "")) && String(email).length <= 254;
}

function safeEqual(left, right) {
  const a = Buffer.from(String(left || ""));
  const b = Buffer.from(String(right || ""));
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function parseCookies(header) {
  const cookies = {};
  for (const part of String(header || "").split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0) continue;
    const key = part.slice(0, separator).trim();
    try {
      cookies[key] = decodeURIComponent(part.slice(separator + 1).trim());
    } catch {
      continue;
    }
  }
  return cookies;
}

function cookieOptions(maxAge) {
  const secure = process.env.NODE_ENV === "production";
  return `Path=/; HttpOnly; SameSite=Strict; Max-Age=${maxAge}${secure ? "; Secure" : ""}`;
}

function clearSessionCookie(res) {
  res.setHeader("Set-Cookie", `sid=; ${cookieOptions(0)}`);
}

app.disable("x-powered-by");
app.use((req, res, next) => {
  res.setHeader("X-Content-Type-Options", "nosniff");
  res.setHeader("Referrer-Policy", "same-origin");
  res.setHeader("X-Frame-Options", "DENY");
  res.setHeader("Permissions-Policy", "camera=(), microphone=(), geolocation=()");
  if (req.path.startsWith("/api/")) res.setHeader("Cache-Control", "no-store");
  next();
});
app.use(express.json({ limit: "2mb" }));

app.use((req, res, next) => {
  const sid = parseCookies(req.headers.cookie).sid;
  if (!sid || sid.length > 200) return next();
  const session = db.prepare(`
    SELECT sessions.token_hash, sessions.csrf_token, sessions.expires_at, users.*
    FROM sessions JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND users.is_active = 1
  `).get(hashToken(sid));
  if (!session || Date.parse(session.expires_at) <= Date.now()) {
    if (session) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(session.token_hash);
    return next();
  }
  req.user = rowUser(session);
  req.session = { tokenHash: session.token_hash, csrfToken: session.csrf_token };
  next();
});

function rejectUntrustedOrigin(req, res) {
  const origin = req.get("origin");
  if (!origin) return false;
  try {
    const target = new URL(origin);
    const host = req.get("host");
    const expectedProtocol = req.secure ? "https:" : "http:";
    if (target.host === host && target.protocol === expectedProtocol) return false;
  } catch {
    // Reject malformed origins.
  }
  res.status(403).json({ error: "Request origin is not allowed." });
  return true;
}

function requireCsrf(req, res, next) {
  if (!req.session || !safeEqual(req.get("x-csrf-token"), req.session.csrfToken)) {
    return res.status(403).json({ error: "Invalid or missing CSRF token." });
  }
  next();
}

function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Authentication required." });
  next();
}

function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: "Authentication required." });
  if (req.user.role !== "admin") return res.status(403).json({ error: "Administrator access required." });
  next();
}

function limitAuthAttempts(identifier) {
  const normalized = String(identifier || "").trim().toLowerCase().slice(0, 254);
  const now = Date.now();
  const existing = db.prepare("SELECT window_started_at, attempts FROM auth_attempts WHERE identifier = ?").get(normalized);
  if (!existing || now - existing.window_started_at >= AUTH_WINDOW_MS) {
    db.prepare(`
      INSERT INTO auth_attempts (identifier, window_started_at, attempts) VALUES (?, ?, 1)
      ON CONFLICT(identifier) DO UPDATE SET window_started_at = excluded.window_started_at, attempts = 1
    `).run(normalized, now);
    return true;
  }
  if (existing.attempts >= AUTH_MAX_ATTEMPTS) return false;
  db.prepare("UPDATE auth_attempts SET attempts = attempts + 1 WHERE identifier = ?").run(normalized);
  return true;
}

function clearAuthAttempts(identifier) {
  db.prepare("DELETE FROM auth_attempts WHERE identifier = ?").run(String(identifier || "").trim().toLowerCase().slice(0, 254));
}

function createSession(userId, res) {
  const sid = crypto.randomBytes(32).toString("base64url");
  const csrfToken = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();
  db.prepare("INSERT INTO sessions (token_hash, user_id, csrf_token, expires_at, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(hashToken(sid), userId, csrfToken, expiresAt, nowIso());
  res.setHeader("Set-Cookie", `sid=${encodeURIComponent(sid)}; ${cookieOptions(SESSION_DAYS * 86400)}`);
  return csrfToken;
}

function validateNewPassword(password) {
  return typeof password === "string" && password.length >= PASSWORD_MIN_LENGTH && password.length <= 256;
}

function toPublicUser(row) {
  const user = rowUser(row);
  return user ? { ...user, isActive: Boolean(row.is_active), createdAt: row.created_at } : null;
}

function asyncRoute(handler) {
  return (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next);
}

app.get("/api/health", (req, res) => res.json({ ok: true }));

app.get("/api/auth/me", (req, res) => {
  if (!req.user) return res.json({ user: null });
  res.json({ user: req.user, csrfToken: req.session.csrfToken });
});

app.post("/api/auth/login", (req, res) => {
  if (rejectUntrustedOrigin(req, res)) return;
  const email = String(req.body && req.body.email || "").trim().toLowerCase();
  const password = String(req.body && req.body.password || "");
  if (!limitAuthAttempts(email)) return res.status(429).json({ error: "Too many sign-in attempts. Try again later." });
  const row = db.prepare("SELECT * FROM users WHERE email = ? COLLATE NOCASE AND is_active = 1").get(email);
  if (!row || !row.password_hash || !verifyPassword(password, row.password_hash)) {
    return res.status(401).json({ error: "Email or password is incorrect." });
  }
  clearAuthAttempts(email);
  const csrfToken = createSession(row.id, res);
  res.json({ user: rowUser(row), csrfToken });
});

app.post("/api/auth/logout", requireAuth, requireCsrf, (req, res) => {
  db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(req.session.tokenHash);
  clearSessionCookie(res);
  res.json({ ok: true });
});

const INVITE_MESSAGE = "Use the following link to activate your task workspace:";

function smtpConfiguration() {
  const host = process.env.SMTP_HOST;
  if (!host) return null;
  const port = Number(process.env.SMTP_PORT || 465);
  const from = String(process.env.SMTP_FROM || process.env.SMTP_USER || "").trim();
  const user = String(process.env.SMTP_USER || "").trim();
  const pass = String(process.env.SMTP_PASS || "");
  if (!Number.isInteger(port) || port < 1 || port > 65535 || !from || /[\r\n]/.test(from)) {
    throw new Error("SMTP_PORT and SMTP_FROM must be valid when SMTP_HOST is configured.");
  }
  return { host, port, from, user, pass };
}

async function sendSmtpEmail(to, subject, text) {
  const config = smtpConfiguration();
  if (!config) return false;
  if (config.port !== 465) throw new Error("SMTP delivery currently requires implicit TLS on port 465.");
  const recipient = String(to || "");
  if (!isValidEmail(recipient)) throw new Error("Cannot send email to an invalid address.");
  const socket = require("node:tls").connect({ host: config.host, port: config.port, servername: config.host });
  socket.setTimeout(15000, () => socket.destroy(new Error("SMTP connection timed out.")));
  let buffer = "";
  let replies = [];
  let waiting = null;
  let socketError = null;
  socket.on("data", chunk => {
    buffer += chunk.toString("utf8");
    const lines = buffer.split(/\r?\n/);
    buffer = lines.pop();
    for (const line of lines) {
      replies.push(line);
      if (/^\d{3} /.test(line)) {
        if (waiting) {
          const current = waiting;
          waiting = null;
          const response = replies.join("\n");
          replies = [];
          current.resolve(response);
        }
      }
    }
  });
  socket.on("error", error => {
    socketError = error;
    if (waiting) {
      const current = waiting;
      waiting = null;
      current.reject(error);
    }
  });
  const readReply = () => {
    if (socketError) return Promise.reject(socketError);
    return new Promise((resolve, reject) => { waiting = { resolve, reject }; });
  };
  const expectReply = async accepted => {
    const response = await readReply();
    const code = response.slice(0, 3);
    if (!accepted.includes(code)) throw new Error(`SMTP server returned ${code}.`);
    return response;
  };
  const command = async (value, accepted) => {
    socket.write(`${value}\r\n`);
    return expectReply(accepted);
  };
  try {
    await expectReply(["220"]);
    await command(`EHLO ${String(process.env.SMTP_EHLO || "localhost").replace(/[\r\n]/g, "")}`, ["250"]);
    if (config.user || config.pass) {
      if (!config.user || !config.pass) throw new Error("SMTP_USER and SMTP_PASS must both be configured.");
      const credentials = Buffer.from(`\0${config.user}\0${config.pass}`).toString("base64");
      await command(`AUTH PLAIN ${credentials}`, ["235"]);
    }
    await command(`MAIL FROM:<${config.from}>`, ["250"]);
    await command(`RCPT TO:<${recipient}>`, ["250", "251"]);
    await command("DATA", ["354"]);
    const encodedSubject = `=?UTF-8?B?${Buffer.from(subject, "utf8").toString("base64")}?=`;
    const body = String(text).replace(/\r?\n/g, "\r\n").replace(/^\./gm, "..");
    socket.write(`From: ${config.from}\r\nTo: ${recipient}\r\nSubject: ${encodedSubject}\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\nContent-Transfer-Encoding: 8bit\r\n\r\n${body}\r\n.\r\n`);
    await expectReply(["250"]);
    try {
      await command("QUIT", ["221"]);
    } catch {
      // The message has already been accepted by the server.
    }
    return true;
  } finally {
    socket.end();
  }
}

async function sendAccountLink(to, subject, message, url) {
  if (smtpConfiguration()) {
    await sendSmtpEmail(to, subject, `${message}\n\n${url}\n`);
    return null;
  }
  if (process.env.NODE_ENV === "production") throw new Error("SMTP_HOST is required for account email in production.");
  console.info(`[development account link] ${to}: ${url}`);
  return url;
}

app.post("/api/auth/accept-invite", (req, res, next) => {
  if (rejectUntrustedOrigin(req, res)) return;
  const token = String(req.body && req.body.token || "");
  const password = req.body && req.body.password;
  if (!token || token.length > 200 || !validateNewPassword(password)) {
    return res.status(400).json({ error: `Use an invitation link and a password of at least ${PASSWORD_MIN_LENGTH} characters.` });
  }
  const row = db.prepare("SELECT * FROM users WHERE invite_hash = ? AND is_active = 0").get(hashToken(token));
  if (!row || !row.invite_expires_at || Date.parse(row.invite_expires_at) <= Date.now()) {
    return res.status(400).json({ error: "This invitation link is invalid or has expired." });
  }
  const passwordHash = createPasswordHash(password);
  db.prepare("UPDATE users SET password_hash = ?, is_active = 1, invite_hash = NULL, invite_expires_at = NULL WHERE id = ?")
    .run(passwordHash, row.id);
  const csrfToken = createSession(row.id, res);
  res.json({ user: rowUser({ ...row, is_active: 1 }), csrfToken });
});

app.post("/api/auth/request-reset", asyncRoute(async (req, res, next) => {
  if (rejectUntrustedOrigin(req, res)) return;
  const email = String(req.body && req.body.email || "").trim().toLowerCase();
  const genericResponse = { message: "If an active account matches that email, a reset link will be sent." };
  if (!isValidEmail(email) || !limitAuthAttempts(email)) return res.json(genericResponse);
  const row = db.prepare("SELECT id, email FROM users WHERE email = ? COLLATE NOCASE AND is_active = 1").get(email);
  if (!row) return res.json(genericResponse);
  const token = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + TOKEN_HOURS * 3600000).toISOString();
  db.prepare("UPDATE users SET reset_hash = ?, reset_expires_at = ? WHERE id = ?").run(hashToken(token), expiresAt, row.id);
  try {
    await sendAccountLink(row.email, "Reset your password", "Use the following link to reset your password:", `${getPublicBaseUrl(req)}/#reset=${encodeURIComponent(token)}`);
  } catch (error) {
    db.prepare("UPDATE users SET reset_hash = NULL, reset_expires_at = NULL WHERE id = ?").run(row.id);
    return next(error);
  }
  res.json(genericResponse);
}));

app.post("/api/auth/reset-password", (req, res) => {
  if (rejectUntrustedOrigin(req, res)) return;
  const token = String(req.body && req.body.token || "");
  const password = req.body && req.body.password;
  if (!token || token.length > 200 || !validateNewPassword(password)) {
    return res.status(400).json({ error: `Use a valid reset link and a password of at least ${PASSWORD_MIN_LENGTH} characters.` });
  }
  const row = db.prepare("SELECT id, reset_expires_at FROM users WHERE reset_hash = ? AND is_active = 1").get(hashToken(token));
  if (!row || !row.reset_expires_at || Date.parse(row.reset_expires_at) <= Date.now()) {
    return res.status(400).json({ error: "This reset link is invalid or has expired." });
  }
  transaction(() => {
    db.prepare("UPDATE users SET password_hash = ?, reset_hash = NULL, reset_expires_at = NULL WHERE id = ?")
      .run(createPasswordHash(password), row.id);
    db.prepare("DELETE FROM sessions WHERE user_id = ?").run(row.id);
  });
  res.json({ message: "Password updated. You can now sign in." });
});

function getPublicBaseUrl(req) {
  const configured = String(process.env.APP_BASE_URL || "").trim().replace(/\/+$/, "");
  if (configured) {
    let url;
    try {
      url = new URL(configured);
    } catch {
      throw new Error("APP_BASE_URL must be an absolute HTTP(S) URL.");
    }
    if (!["http:", "https:"].includes(url.protocol)
      || (process.env.NODE_ENV === "production" && url.protocol !== "https:")
      || url.pathname !== "/" || url.search || url.hash) {
      throw new Error(process.env.NODE_ENV === "production"
        ? "APP_BASE_URL must be an HTTPS origin in production."
        : "APP_BASE_URL must be an HTTP(S) origin without a path.");
    }
    return url.origin;
  }
  if (process.env.NODE_ENV === "production") throw new Error("APP_BASE_URL is required in production.");
  return `${req.protocol}://${req.get("host")}`;
}

function listShares() {
  return db.prepare(`
    SELECT task_shares.task_id AS taskId, task_shares.user_id AS userId,
           users.display_name AS displayName, users.email AS email,
           task_shares.granted_by AS grantedBy
    FROM task_shares JOIN users ON users.id = task_shares.user_id
    ORDER BY users.display_name COLLATE NOCASE
  `).all();
}

function visibleTaskIds(user, state) {
  if (user.role === "admin") return new Set(state.tasks.map(task => String(task.id)));
  const ownTasks = state.tasks.filter(task => taskMemberIds(task).includes(user.memberId)).map(task => String(task.id));
  const sharedTasks = db.prepare("SELECT task_id FROM task_shares WHERE user_id = ?").all(user.id).map(row => row.task_id);
  return new Set([...ownTasks, ...sharedTasks]);
}

function stateForUser(user) {
  const state = readState();
  if (user.role === "admin") {
    return { ...state, currentUser: user, taskShares: listShares() };
  }
  const taskIds = visibleTaskIds(user, state);
  const preferences = readUserPreferences(user.id);
  const sharedTaskIds = new Set(db.prepare("SELECT task_id FROM task_shares").all().map(row => row.task_id));
  const tasks = state.tasks.map(task => ({
    ...task,
    shared: sharedTaskIds.has(String(task.id))
  }));
  const member = state.members.find(item => item.id === user.memberId);
  const history = state.history.filter(event => event && event.taskId && taskIds.has(String(event.taskId)));
  const settings = { ...DEFAULT_STATE.settings };
  for (const key of ["theme", "uiMode", "taskView", "lastActiveAt"]) {
    if (Object.prototype.hasOwnProperty.call(preferences.settings || {}, key)) settings[key] = preferences.settings[key];
    else if (Object.prototype.hasOwnProperty.call(state.settings || {}, key)) settings[key] = state.settings[key];
  }
  const shares = db.prepare("SELECT task_id AS taskId, user_id AS userId FROM task_shares WHERE user_id = ?")
    .all(user.id).filter(share => taskIds.has(String(share.taskId)));
  return {
    theme: preferences.theme ?? state.theme,
    uiMode: preferences.uiMode ?? state.uiMode,
    voice: preferences.voice ?? state.voice,
    tv: preferences.tv ?? state.tv,
    page: preferences.page ?? state.page,
    dayFilter: preferences.dayFilter ?? state.dayFilter,
    live: preferences.live ?? state.live,
    members: state.members,
    tasks,
    history,
    settings,
    activeMemberId: user.memberId,
    announcingMemberId: state.members.some(item => item.id === state.announcingMemberId) ? state.announcingMemberId : user.memberId,
    currentUser: user,
    taskShares: shares,
    ...(member ? { currentMember: member } : {})
  };
}

function validateState(state) {
  if (!state || typeof state !== "object" || !Array.isArray(state.members) || !Array.isArray(state.tasks)) {
    return "Members and tasks must be arrays.";
  }
  if (state.members.length > 500 || state.tasks.length > 5000) return "The state exceeds the supported size.";
  const memberIds = new Set();
  for (const member of state.members) {
    if (!member || typeof member.id !== "string" || !member.id || memberIds.has(member.id)) return "Every member must have a unique ID.";
    memberIds.add(member.id);
    if (typeof member.name !== "string" || member.name.length > 120) return "Member names must be 120 characters or fewer.";
    if (member.avatarActivity !== undefined && !AVATAR_ACTIVITIES.has(member.avatarActivity)) {
      return "A member has an invalid avatar activity.";
    }
    if (member.workspaceStation !== undefined && !WORKSPACE_STATIONS.has(member.workspaceStation)) {
      return "A member has an invalid workspace station.";
    }
  }
  const taskIds = new Set();
  for (const task of state.tasks) {
    if (!task || typeof task.id !== "string" || !task.id || taskIds.has(task.id)) return "Every task must have a unique ID.";
    taskIds.add(task.id);
    if (typeof task.title !== "string" || task.title.length > 500) return "Task titles must be 500 characters or fewer.";
    if (task.memberIds !== undefined && (!Array.isArray(task.memberIds) || task.memberIds.length < 1 || task.memberIds.length > 20
      || task.memberIds.some(id => typeof id !== "string" || !id) || new Set(task.memberIds).size !== task.memberIds.length)) {
      return "Every task must have between one and 20 assigned members.";
    }
    const assignedMembers = taskMemberIds(task);
    if (!assignedMembers.length || assignedMembers.some(id => !memberIds.has(id)) || !assignedMembers.includes(task.memberId)) {
      return "Every task must be assigned to existing members, including its primary member.";
    }
    if (task.day && !WEEKDAYS.has(task.day)) return "A task contains an invalid weekday.";
    if (typeof task.done !== "boolean") return "Task status must be true or false.";
  }
  if (Buffer.byteLength(JSON.stringify(state), "utf8") > 1_800_000) return "The state payload is too large.";
  return null;
}

function insertStatusEvent(event, actorId) {
  db.prepare(`
    INSERT OR IGNORE INTO task_status_events
      (event_key, task_id, member_id, member_ids_json, actor_id, task_title, from_done, to_done, changed_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    String(event.id || crypto.randomUUID()),
    String(event.taskId),
    event.memberId || null,
    JSON.stringify(taskMemberIds(event)),
    actorId || null,
    String(event.taskTitle || "Task"),
    event.fromDone ? 1 : 0,
    event.toDone ? 1 : 0,
    new Date(event.timestamp || nowIso()).toISOString()
  );
}

function recordTaskChanges(previous, next, actorId) {
  const oldTasks = new Map(previous.tasks.map(task => [String(task.id), task]));
  const historyByTask = new Map();
  for (const event of next.history || []) {
    if (event && event.type === "task-status" && event.taskId && !historyByTask.has(String(event.taskId))) {
      historyByTask.set(String(event.taskId), event);
    }
  }
  for (const task of next.tasks) {
    const before = oldTasks.get(String(task.id));
    if (before && Boolean(before.done) === Boolean(task.done)) continue;
    if (!before && !task.done) continue;
    const event = historyByTask.get(String(task.id)) || {
      id: crypto.randomUUID(),
      type: "task-status",
      taskId: task.id,
      memberId: task.memberId,
      memberIds: taskMemberIds(task),
      taskTitle: task.title,
      fromDone: before ? Boolean(before.done) : false,
      toDone: Boolean(task.done),
      timestamp: nowIso()
    };
    event.id = event.id || crypto.randomUUID();
    event.taskId = task.id;
    event.memberId = task.memberId;
    event.memberIds = taskMemberIds(task);
    event.taskTitle = task.title;
    event.fromDone = before ? Boolean(before.done) : false;
    event.toDone = Boolean(task.done);
    event.timestamp = event.timestamp || nowIso();
    insertStatusEvent(event, actorId);
    next.history = [event, ...(next.history || []).filter(item => item.id !== event.id)].slice(0, 150);
  }
}

function updateTaskMetadata(previous, next, actorId) {
  const previousIds = new Set(previous.tasks.map(task => String(task.id)));
  const insert = db.prepare(`
    INSERT OR IGNORE INTO task_metadata (task_id, created_by, member_id, member_ids_json, created_at)
    VALUES (?, ?, ?, ?, ?)
  `);
  for (const task of next.tasks) {
    if (!previousIds.has(String(task.id))) {
      insert.run(String(task.id), actorId, task.memberId || null, JSON.stringify(taskMemberIds(task)), nowIso());
    } else {
      db.prepare("UPDATE task_metadata SET member_id = ?, member_ids_json = ? WHERE task_id = ?")
        .run(task.memberId || null, JSON.stringify(taskMemberIds(task)), String(task.id));
    }
  }
}

app.get("/api/state", requireAuth, (req, res) => {
  res.json(stateForUser(req.user));
});

app.put("/api/state", requireAuth, requireCsrf, (req, res) => {
  const current = readState();
  const incoming = req.body;
  if (!incoming || typeof incoming !== "object" || Array.isArray(incoming)) {
    return res.status(400).json({ error: "A state object is required." });
  }
  let next;
  let preferencesToSave = null;
  if (req.user.role === "admin") {
    next = {
      ...current,
      ...incoming,
      settings: { ...current.settings, ...(incoming.settings || {}) },
      members: incoming.members,
      tasks: incoming.tasks,
      history: Array.isArray(incoming.history) ? incoming.history.slice(0, 150) : current.history
    };
    const error = validateState(next);
    if (error) return res.status(400).json({ error });
    const nextMemberIds = new Set(next.members.map(member => member.id));
    const linkedMember = db.prepare("SELECT member_id FROM users WHERE member_id IS NOT NULL")
      .all().find(row => !nextMemberIds.has(row.member_id));
    if (linkedMember) return res.status(409).json({ error: "Reassign linked accounts before removing their member." });
  } else {
    const member = current.members.find(item => item.id === req.user.memberId);
    if (!member) return res.status(403).json({ error: "Your account is not linked to an active member." });
    if (!incoming.members || !Array.isArray(incoming.members) || !Array.isArray(incoming.tasks)) {
      return res.status(400).json({ error: "A valid workspace state is required." });
    }
    const incomingMember = incoming.members.find(item => item && item.id === req.user.memberId);
    const visibleIds = visibleTaskIds(req.user, current);
    const currentTaskMap = new Map(current.tasks.map(task => [String(task.id), task]));
    const inputTaskMap = new Map(incoming.tasks.filter(task => task && task.id).map(task => [String(task.id), task]));
    for (const task of current.tasks) {
      const submitted = inputTaskMap.get(String(task.id));
      if (!submitted) {
        if (!visibleIds.has(String(task.id))) {
          return res.status(403).json({ error: "You cannot remove another member's task." });
        }
        continue;
      }
      const assignmentChanged = JSON.stringify(taskMemberIds(task).slice().sort())
        !== JSON.stringify(taskMemberIds(submitted).slice().sort());
      if (!visibleIds.has(String(task.id)) && (
        Boolean(submitted.done) !== Boolean(task.done)
        || submitted.memberId !== task.memberId
        || assignmentChanged
      )) {
        return res.status(403).json({ error: "You can view other members' tasks but cannot change them." });
      }
      if (visibleIds.has(String(task.id)) && task.memberId !== req.user.memberId && assignmentChanged) {
        return res.status(403).json({ error: "Only the task's primary member can change its assigned members." });
      }
    }
    const tasks = current.tasks.map(task => {
      if (!visibleIds.has(String(task.id))) return task;
      const submitted = inputTaskMap.get(String(task.id));
      if (!submitted) return task;
      const updated = { ...task, done: Boolean(submitted.done), lastRemindedSlot: submitted.lastRemindedSlot ?? task.lastRemindedSlot };
      if (task.memberId === req.user.memberId && submitted.memberIds !== undefined) {
        updated.memberIds = submitted.memberIds;
      }
      return updated;
    });
    for (const submitted of incoming.tasks) {
      if (!submitted || !submitted.id || currentTaskMap.has(String(submitted.id))) continue;
      if (submitted.memberId !== req.user.memberId) return res.status(403).json({ error: "You can only create tasks in your own workspace." });
      if (!taskMemberIds(submitted).includes(req.user.memberId)) {
        return res.status(403).json({ error: "Your account must remain assigned to tasks you create." });
      }
      tasks.push({ ...submitted, done: Boolean(submitted.done) });
    }
    const removedOwnTasks = new Set(current.tasks
      .filter(task => taskMemberIds(task).includes(req.user.memberId) && task.memberId === req.user.memberId && !inputTaskMap.has(String(task.id)))
      .map(task => String(task.id)));
    for (const taskId of removedOwnTasks) {
      if (db.prepare("SELECT 1 FROM task_shares WHERE task_id = ? LIMIT 1").get(taskId)) {
        return res.status(409).json({ error: "A shared task cannot be deleted from a personal workspace." });
      }
      const task = current.tasks.find(item => String(item.id) === taskId);
      if (task && taskMemberIds(task).length > 1) {
        return res.status(409).json({ error: "A task assigned to multiple members cannot be deleted from a personal workspace." });
      }
    }
    const finalTasks = tasks.filter(task => !removedOwnTasks.has(String(task.id)));
    const ownMember = { ...member };
    if (incomingMember) {
      for (const key of ["name", "team", "tableName", "color", "icon", "avatarImage", "avatarActivity", "workspaceStation"]) {
        if (Object.prototype.hasOwnProperty.call(incomingMember, key)) ownMember[key] = incomingMember[key];
      }
    }
    const previousPreferences = readUserPreferences(req.user.id);
    preferencesToSave = { ...previousPreferences };
    for (const key of ["theme", "uiMode", "voice", "tv", "page", "dayFilter", "live"]) {
      if (Object.prototype.hasOwnProperty.call(incoming, key)) preferencesToSave[key] = incoming[key];
    }
    preferencesToSave.settings = {
      ...(previousPreferences.settings || {}),
      ...Object.fromEntries(["theme", "uiMode", "taskView", "lastActiveAt"]
        .filter(key => incoming.settings && Object.prototype.hasOwnProperty.call(incoming.settings, key))
        .map(key => [key, incoming.settings[key]]))
    };
    next = {
      ...current,
      members: current.members.map(item => item.id === req.user.memberId ? ownMember : item),
      tasks: finalTasks,
      history: current.history,
      settings: current.settings
    };
    const error = validateState(next);
    if (error) return res.status(400).json({ error });
  }
  try {
    transaction(() => {
      recordTaskChanges(current, next, req.user.id);
      updateTaskMetadata(current, next, req.user.id);
      writeState(next);
      if (preferencesToSave) {
        db.prepare(`
          INSERT INTO user_preferences (user_id, payload) VALUES (?, ?)
          ON CONFLICT(user_id) DO UPDATE SET payload = excluded.payload
        `).run(req.user.id, JSON.stringify(preferencesToSave));
      }
    });
  } catch (error) {
    return res.status(400).json({ error: `Could not save state: ${error.message}` });
  }
  res.json({ ok: true });
});

app.get("/api/admin/users", requireAuth, requireAdmin, (req, res) => {
  const users = db.prepare("SELECT id, email, display_name, role, member_id, workspace_id, is_active, created_at FROM users ORDER BY role, display_name COLLATE NOCASE")
    .all().map(toPublicUser);
  res.json({ users, members: readState().members });
});

app.post("/api/admin/users", requireAuth, requireCsrf, requireAdmin, asyncRoute(async (req, res, next) => {
  const email = String(req.body && req.body.email || "").trim().toLowerCase();
  const displayName = String(req.body && req.body.displayName || "").trim();
  const memberId = String(req.body && req.body.memberId || "");
  if (!isValidEmail(email) || displayName.length < 1 || displayName.length > 120 || !memberId) {
    return res.status(400).json({ error: "A valid email, display name, and member assignment are required." });
  }
  const member = readState().members.find(item => item.id === memberId);
  if (!member) return res.status(400).json({ error: "Choose an existing member." });
  if (db.prepare("SELECT 1 FROM users WHERE email = ? COLLATE NOCASE").get(email)) {
    return res.status(409).json({ error: "An account already uses this email address." });
  }
  if (db.prepare("SELECT 1 FROM users WHERE member_id = ?").get(memberId)) {
    return res.status(409).json({ error: "This member is already linked to an account." });
  }
  const id = crypto.randomUUID();
  const token = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + TOKEN_HOURS * 3600000).toISOString();
  db.prepare(`
    INSERT INTO users (id, email, display_name, role, member_id, workspace_id, is_active, invite_hash, invite_expires_at, created_at)
    VALUES (?, ?, ?, 'user', ?, ?, 0, ?, ?, ?)
  `).run(id, email, displayName, memberId, crypto.randomUUID(), hashToken(token), expiresAt, nowIso());
  try {
    const devInviteUrl = await sendAccountLink(
      email,
      "Your task workspace invitation",
      INVITE_MESSAGE,
      `${getPublicBaseUrl(req)}/#invite=${encodeURIComponent(token)}`
    );
    const user = db.prepare("SELECT id, email, display_name, role, member_id, workspace_id, is_active, created_at FROM users WHERE id = ?").get(id);
    res.status(201).json({ user: toPublicUser(user), ...(devInviteUrl ? { developmentInviteUrl: devInviteUrl } : {}) });
  } catch (error) {
    db.prepare("DELETE FROM users WHERE id = ?").run(id);
    next(error);
  }
}));

app.patch("/api/admin/users/:id", requireAuth, requireCsrf, requireAdmin, (req, res) => {
  const active = req.body && req.body.active;
  const memberId = req.body && req.body.memberId;
  const requestedRole = req.body && req.body.role;
  if ((active !== undefined && typeof active !== "boolean")
    || (requestedRole !== undefined && !["admin", "user"].includes(requestedRole))
    || (memberId === undefined && active === undefined && requestedRole === undefined)) {
    return res.status(400).json({ error: "Provide a valid role, active state, or member assignment." });
  }
  const user = db.prepare("SELECT id, role, member_id, is_active FROM users WHERE id = ?").get(req.params.id);
  if (!user) return res.status(404).json({ error: "Account not found." });
  if (user.id === req.user.id && requestedRole !== undefined && requestedRole !== user.role) {
    return res.status(400).json({ error: "You cannot change your own administrator role." });
  }
  if (user.role === "admin" && (requestedRole === undefined || memberId !== undefined || active !== undefined)) {
    return res.status(400).json({ error: "Administrator accounts can only be changed through an explicit role change." });
  }
  if (active === true) return res.status(400).json({ error: "Create or resend an invitation to activate an account." });
  const nextRole = requestedRole === undefined ? user.role : requestedRole;
  if (nextRole === "admin" && !user.is_active) {
    return res.status(400).json({ error: "Activate the invited account before promoting it to administrator." });
  }
  if (user.role === "admin" && nextRole === "user") {
    const activeAdmins = db.prepare("SELECT COUNT(*) AS count FROM users WHERE role = 'admin' AND is_active = 1").get().count;
    if (activeAdmins <= 1) return res.status(409).json({ error: "At least one active administrator must remain." });
  }
  if (memberId !== undefined) {
    if (typeof memberId !== "string" || !readState().members.some(member => member.id === memberId)) {
      return res.status(400).json({ error: "Choose an existing member." });
    }
    if (db.prepare("SELECT 1 FROM users WHERE member_id = ? AND id != ?").get(memberId, user.id)) {
      return res.status(409).json({ error: "That member is already linked to another account." });
    }
  }
  if (active === undefined && memberId === user.member_id && nextRole === user.role) return res.json({ ok: true });
  const nextMemberId = memberId === undefined ? user.member_id : memberId;
  const nextActive = active === false ? 0 : user.is_active;
  transaction(() => {
    db.prepare(`
      UPDATE users SET role = ?, member_id = ?, is_active = ?, reset_hash = NULL, reset_expires_at = NULL,
        invite_hash = CASE WHEN ? = 0 THEN NULL ELSE invite_hash END,
        invite_expires_at = CASE WHEN ? = 0 THEN NULL ELSE invite_expires_at END
      WHERE id = ?
    `).run(nextRole, nextMemberId, nextActive, active === false ? 0 : 1, active === false ? 0 : 1, user.id);
    if (active === false || memberId !== undefined || nextRole !== user.role) {
      db.prepare("DELETE FROM sessions WHERE user_id = ?").run(user.id);
    }
    if (nextRole !== user.role) {
      db.prepare("INSERT INTO user_audit_events (user_id, event_type, details_json, created_at) VALUES (?, ?, ?, ?)")
        .run(user.id, "role-changed", JSON.stringify({ from: user.role, to: nextRole }), nowIso());
    }
  });
  res.json({ ok: true });
});

app.post("/api/admin/users/:id/invite", requireAuth, requireCsrf, requireAdmin, asyncRoute(async (req, res, next) => {
  const user = db.prepare("SELECT id, email, role FROM users WHERE id = ?").get(req.params.id);
  if (!user || user.role !== "user") return res.status(404).json({ error: "User account not found." });
  const token = crypto.randomBytes(32).toString("base64url");
  const expiresAt = new Date(Date.now() + TOKEN_HOURS * 3600000).toISOString();
  db.prepare(`
    UPDATE users SET is_active = 0, password_hash = NULL, reset_hash = NULL, reset_expires_at = NULL,
      invite_hash = ?, invite_expires_at = ? WHERE id = ?
  `).run(hashToken(token), expiresAt, user.id);
  db.prepare("DELETE FROM sessions WHERE user_id = ?").run(user.id);
  try {
    const developmentInviteUrl = await sendAccountLink(
      user.email,
      "Your task workspace invitation",
      INVITE_MESSAGE,
      `${getPublicBaseUrl(req)}/#invite=${encodeURIComponent(token)}`
    );
    res.json({ ok: true, ...(developmentInviteUrl ? { developmentInviteUrl } : {}) });
  } catch (error) {
    db.prepare("UPDATE users SET invite_hash = NULL, invite_expires_at = NULL WHERE id = ?").run(user.id);
    next(error);
  }
}));

app.put("/api/admin/task-shares/:taskId", requireAuth, requireCsrf, requireAdmin, (req, res) => {
  const taskId = String(req.params.taskId);
  const userIds = req.body && req.body.userIds;
  if (!Array.isArray(userIds) || userIds.length > 100) return res.status(400).json({ error: "Provide a list of up to 100 user IDs." });
  const state = readState();
  if (!state.tasks.some(task => String(task.id) === taskId)) return res.status(404).json({ error: "Task not found." });
  const uniqueIds = [...new Set(userIds.map(value => String(value)))];
  const users = uniqueIds.map(id => db.prepare("SELECT id, role, is_active FROM users WHERE id = ?").get(id));
  if (users.some(user => !user || user.role !== "user" || !user.is_active)) {
    return res.status(400).json({ error: "Tasks can only be shared with active user accounts." });
  }
  transaction(() => {
    db.prepare("DELETE FROM task_shares WHERE task_id = ?").run(taskId);
    const insert = db.prepare("INSERT INTO task_shares (task_id, user_id, granted_by, created_at) VALUES (?, ?, ?, ?)");
    for (const id of uniqueIds) insert.run(taskId, id, req.user.id, nowIso());
  });
  res.json({ shares: listShares().filter(share => String(share.taskId) === taskId) });
});

app.get("/api/account", requireAuth, (req, res) => {
  const member = readState().members.find(item => item.id === req.user.memberId) || null;
  const account = db.prepare("SELECT id, email, display_name, role, member_id, workspace_id, is_active, created_at FROM users WHERE id = ?")
    .get(req.user.id);
  res.json({ user: toPublicUser(account), member });
});

app.put("/api/account", requireAuth, requireCsrf, (req, res) => {
  const body = req.body || {};
  const displayName = typeof body.displayName === "string" ? body.displayName.trim() : "";
  const passwordProvided = body.newPassword !== undefined && body.newPassword !== "";
  if (!displayName || displayName.length > 120) {
    return res.status(400).json({ error: "The display name must contain 1 to 120 characters." });
  }
  if (passwordProvided && (!validateNewPassword(body.newPassword) || typeof body.currentPassword !== "string")) {
    return res.status(400).json({ error: `Enter your current password and a new password of at least ${PASSWORD_MIN_LENGTH} characters.` });
  }
  const account = db.prepare("SELECT password_hash FROM users WHERE id = ?").get(req.user.id);
  if (passwordProvided && (!account.password_hash || !verifyPassword(body.currentPassword, account.password_hash))) {
    return res.status(400).json({ error: "The current password is incorrect." });
  }

  const current = readState();
  const memberIndex = current.members.findIndex(item => item.id === req.user.memberId);
  if (memberIndex < 0) return res.status(409).json({ error: "Your account is not linked to a member profile." });
  const member = { ...current.members[memberIndex] };
  const changes = {};
  for (const [key, maxLength] of [["name", 120], ["team", 160], ["tableName", 120], ["icon", 8]]) {
    if (body[key] === undefined) continue;
    if (typeof body[key] !== "string" || body[key].length > maxLength || (key === "name" && !body[key].trim())) {
      return res.status(400).json({ error: `The ${key} profile field is invalid.` });
    }
    if (member[key] !== body[key]) {
      member[key] = key === "name" ? body[key].trim() : body[key];
      changes[key] = member[key];
    }
  }
  if (body.workspaceStation !== undefined) {
    if (typeof body.workspaceStation !== "string" || !WORKSPACE_STATIONS.has(body.workspaceStation)) {
      return res.status(400).json({ error: "The workspace station is invalid." });
    }
    if (member.workspaceStation !== body.workspaceStation) {
      member.workspaceStation = body.workspaceStation;
      changes.workspaceStation = body.workspaceStation;
    }
  }
  if (body.avatarActivity !== undefined) {
    if (typeof body.avatarActivity !== "string" || !AVATAR_ACTIVITIES.has(body.avatarActivity)) {
      return res.status(400).json({ error: "The avatar activity is invalid." });
    }
    if (member.avatarActivity !== body.avatarActivity) {
      member.avatarActivity = body.avatarActivity;
      changes.avatarActivity = body.avatarActivity;
    }
  }
  if (body.avatarImage !== undefined) {
    if (typeof body.avatarImage !== "string" || body.avatarImage.length > 40000
      || (body.avatarImage && !/^data:image\/webp;base64,[A-Za-z0-9+/=]+$/.test(body.avatarImage))) {
      return res.status(400).json({ error: "The avatar image is invalid or too large." });
    }
    if (member.avatarImage !== body.avatarImage) {
      if (body.avatarImage) member.avatarImage = body.avatarImage;
      else delete member.avatarImage;
      changes.avatarImage = body.avatarImage ? "updated" : "removed";
    }
  }
  current.members[memberIndex] = member;
  const timestamp = nowIso();
  transaction(() => {
    writeState(current);
    db.prepare("UPDATE users SET display_name = ?, password_hash = COALESCE(?, password_hash) WHERE id = ?")
      .run(displayName, passwordProvided ? createPasswordHash(body.newPassword) : null, req.user.id);
    if (Object.keys(changes).length || displayName !== req.user.displayName) {
      db.prepare("INSERT INTO user_audit_events (user_id, event_type, details_json, created_at) VALUES (?, ?, ?, ?)")
        .run(req.user.id, "profile-updated", JSON.stringify({ ...changes, ...(displayName !== req.user.displayName ? { displayName } : {}) }), timestamp);
    }
    if (passwordProvided) {
      db.prepare("INSERT INTO user_audit_events (user_id, event_type, details_json, created_at) VALUES (?, ?, '{}', ?)")
        .run(req.user.id, "password-changed", timestamp);
      db.prepare("DELETE FROM sessions WHERE user_id = ? AND token_hash != ?").run(req.user.id, req.session.tokenHash);
    }
  });
  const updatedAccount = db.prepare("SELECT id, email, display_name, role, member_id, workspace_id, is_active, created_at FROM users WHERE id = ?")
    .get(req.user.id);
  res.json({ user: toPublicUser(updatedAccount), member });
});

app.get("/api/account/history", requireAuth, (req, res) => {
  const memberId = req.user.memberId;
  const audit = db.prepare(`
    SELECT event_type, details_json, created_at
    FROM user_audit_events WHERE user_id = ? ORDER BY created_at DESC LIMIT 200
  `).all(req.user.id).map(event => ({
    type: event.event_type,
    details: JSON.parse(event.details_json),
    timestamp: event.created_at
  }));
  const taskEvents = memberId ? db.prepare(`
    SELECT task_status_events.task_id, task_status_events.member_id, task_status_events.member_ids_json,
      task_status_events.task_title, task_status_events.from_done, task_status_events.to_done,
      task_status_events.changed_at, users.display_name AS actor_name
    FROM task_status_events LEFT JOIN users ON users.id = task_status_events.actor_id
    WHERE task_status_events.actor_id = ? OR task_status_events.member_id = ?
      OR EXISTS (
        SELECT 1 FROM json_each(task_status_events.member_ids_json)
        WHERE json_each.value = ?
      )
    ORDER BY task_status_events.changed_at DESC LIMIT 500
  `).all(req.user.id, memberId, memberId).map(event => ({
    type: "task-status",
    taskId: event.task_id,
    taskTitle: event.task_title,
    fromDone: Boolean(event.from_done),
    toDone: Boolean(event.to_done),
    actorName: event.actor_name || "",
    timestamp: event.changed_at
  })) : [];
  const history = [...audit, ...taskEvents].sort((a, b) => b.timestamp.localeCompare(a.timestamp)).slice(0, 300);
  res.json({ history });
});

function permittedTasks(user, state) {
  const allowedIds = visibleTaskIds(user, state);
  return state.tasks.filter(task => allowedIds.has(String(task.id)));
}

function canSeeHistoricalEvent(user, event, sharedTaskIds) {
  if (user.role === "admin" || parseMemberIds(event.member_ids_json, event.member_id).includes(user.memberId)) return true;
  return sharedTaskIds.has(String(event.task_id));
}

function monthBounds(month) {
  if (!/^\d{4}-\d{2}$/.test(month)) return null;
  const [year, monthNumber] = month.split("-").map(Number);
  if (monthNumber < 1 || monthNumber > 12 || year < 2000 || year > 2200) return null;
  const from = `${month}-01T00:00:00.000Z`;
  const to = new Date(Date.UTC(year, monthNumber, 1)).toISOString();
  return { from, to };
}

function csvCell(value) {
  let text = String(value == null ? "" : value);
  if (/^[\u0000-\u0020]*[=+\-@]/.test(text)) text = `'${text}`;
  return `"${text.replace(/"/g, '""')}"`;
}

app.get("/api/history/export.csv", requireAuth, (req, res) => {
  const state = readState();
  const sharedTaskIds = req.user.role === "admin"
    ? new Set()
    : new Set(db.prepare("SELECT task_id FROM task_shares WHERE user_id = ?").all(req.user.id).map(row => row.task_id));
  const month = String(req.query.month || "");
  const bounds = month ? monthBounds(month) : null;
  if (month && !bounds) return res.status(400).json({ error: "Month must use the YYYY-MM format." });
  let events;
  if (bounds) {
    events = db.prepare(`
      SELECT task_status_events.*, users.display_name AS actor_name
      FROM task_status_events LEFT JOIN users ON users.id = task_status_events.actor_id
      WHERE changed_at >= ? AND changed_at < ? ORDER BY changed_at DESC
    `).all(bounds.from, bounds.to);
  } else {
    events = db.prepare(`
      SELECT task_status_events.*, users.display_name AS actor_name
      FROM task_status_events LEFT JOIN users ON users.id = task_status_events.actor_id
      ORDER BY changed_at DESC
    `).all();
  }
  const members = new Map(state.members.map(member => [member.id, member.name]));
  const rows = events.filter(event => canSeeHistoricalEvent(req.user, event, sharedTaskIds));
  const csv = [
    ["changed_at", "task_id", "task_title", "member", "from_status", "to_status", "changed_by"].map(csvCell).join(","),
    ...rows.map(event => [
      event.changed_at,
      event.task_id,
      event.task_title,
      parseMemberIds(event.member_ids_json, event.member_id).map(id => members.get(id) || id).join("; "),
      event.from_done ? "done" : "open",
      event.to_done ? "done" : "open",
      event.actor_name || ""
    ].map(csvCell).join(","))
  ].join("\r\n");
  const filename = month ? `task-history-${month}.csv` : "task-history.csv";
  res.setHeader("Content-Type", "text/csv; charset=utf-8");
  res.setHeader("Content-Disposition", `attachment; filename="${filename}"`);
  res.send(`\uFEFF${csv}`);
});

app.get("/api/reports/monthly", requireAuth, (req, res) => {
  const month = String(req.query.month || "");
  const bounds = monthBounds(month);
  if (!bounds) return res.status(400).json({ error: "Month must use the YYYY-MM format." });
  const state = readState();
  const tasks = permittedTasks(req.user, state);
  const sharedTaskIds = req.user.role === "admin"
    ? new Set()
    : new Set(db.prepare("SELECT task_id FROM task_shares WHERE user_id = ?").all(req.user.id).map(row => row.task_id));
  const events = db.prepare(`
    SELECT task_id, member_id, member_ids_json, from_done, to_done
    FROM task_status_events WHERE changed_at >= ? AND changed_at < ?
  `).all(bounds.from, bounds.to).filter(event => canSeeHistoricalEvent(req.user, event, sharedTaskIds));
  const created = db.prepare(`
    SELECT task_id, member_id, member_ids_json FROM task_metadata WHERE created_at >= ? AND created_at < ?
  `).all(bounds.from, bounds.to).filter(task => req.user.role === "admin"
    || parseMemberIds(task.member_ids_json, task.member_id).includes(req.user.memberId)
    || sharedTaskIds.has(String(task.task_id)));
  const memberNames = new Map(state.members.map(member => [member.id, member.name]));
  const byMember = new Map();
  const ensureMemberSummary = memberId => {
    if (!byMember.has(memberId)) {
      byMember.set(memberId, { memberId, memberName: memberNames.get(memberId) || "Member", openTasks: 0, completedTasks: 0, completedThisMonth: 0, reopenedThisMonth: 0, createdThisMonth: 0 });
    }
    return byMember.get(memberId);
  };
  for (const task of tasks) {
    for (const memberId of taskMemberIds(task)) {
      const summary = ensureMemberSummary(memberId);
      if (task.done) summary.completedTasks += 1;
      else summary.openTasks += 1;
    }
  }
  for (const event of events) {
    for (const memberId of parseMemberIds(event.member_ids_json, event.member_id)) {
      const summary = ensureMemberSummary(memberId);
      if (!event.from_done && event.to_done) summary.completedThisMonth += 1;
      if (event.from_done && !event.to_done) summary.reopenedThisMonth += 1;
    }
  }
  for (const task of created) {
    for (const memberId of parseMemberIds(task.member_ids_json, task.member_id)) {
      ensureMemberSummary(memberId).createdThisMonth += 1;
    }
  }
  const summary = [...byMember.values()];
  res.json({
    month,
    tasksTracked: tasks.length,
    completedTasks: tasks.filter(task => task.done).length,
    openTasks: tasks.filter(task => !task.done).length,
    completedThisMonth: events.filter(event => !event.from_done && event.to_done).length,
    reopenedThisMonth: events.filter(event => event.from_done && !event.to_done).length,
    createdThisMonth: created.length,
    byMember: summary
  });
});

app.use(express.static(path.join(__dirname, "public"), { index: "index.html" }));

app.use((error, req, res, next) => {
  console.error(error);
  if (res.headersSent) return next(error);
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600 ? error.status : 500;
  const message = status === 413 ? "Request body is too large."
    : status < 500 ? "Invalid request."
      : "An internal server error occurred.";
  res.status(status).json({ error: message });
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
