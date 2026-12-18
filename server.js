const express = require("express");
const fs = require("node:fs");
const path = require("node:path");
const crypto = require("node:crypto");
const { execFile } = require("node:child_process");

let DatabaseSync;
try {
  ({ DatabaseSync } = require("node:sqlite"));
} catch (error) {
  throw new Error("This application requires Node.js 22.13 or newer (node:sqlite).", { cause: error });
}

const app = express();
const PORT = Number(process.env.PORT || 3000);
const hostArgumentIndex = process.argv.indexOf("--host");
const hostOption = process.argv.find(argument => argument.startsWith("--host="));
const HOST = hostArgumentIndex >= 0
  ? process.argv[hostArgumentIndex + 1]
  : hostOption
    ? hostOption.slice("--host=".length)
    : process.env.HOST || "0.0.0.0";
if (!HOST || HOST.startsWith("--")) {
  throw new Error("--host requires a bind address.");
}
const DATA_DIR = path.join(__dirname, "data");
const LEGACY_STATE_PATH = path.join(DATA_DIR, "state.json");
const DB_PATH = process.env.DATABASE_PATH
  ? path.resolve(process.env.DATABASE_PATH)
  : path.join(DATA_DIR, "app.sqlite");
const PUBLIC_DIR = path.join(__dirname, "public");
const SESSION_DAYS = 7;
const PRESENCE_PING_INTERVAL_MS = 15_000;
const PRESENCE_SCHEDULER_INTERVAL_MS = 1_000;
const PRESENCE_STALE_AFTER_MS = 45_000;
const PRESENCE_MAX_CONCURRENT_CHECKS = 8;
const TOKEN_HOURS = 24;
const CHAT_MESSAGE_TTL_MS = 24 * 60 * 60 * 1000;
const CHAT_PIN_UNLOCK_MS = 24 * 60 * 60 * 1000;
const CHAT_IMAGE_MAX_BYTES = 600 * 1024;
const CHAT_ALLOWED_REACTIONS = new Set(["👍", "❤️", "😂", "😮", "😢", "👏", "🎉", "🙏"]);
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
  calendarRotationSeconds: 60,
  taskDeadlineWarningDays: 3,
  absenceColor: "#e11d48",
  onCallColor: "#d97706",
  absences: [],
  onCallRoutines: [],
  teamRoutines: [],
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
    chat_enabled INTEGER NOT NULL DEFAULT 1,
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
  CREATE TABLE IF NOT EXISTS chat_messages (
    id TEXT PRIMARY KEY,
    sender_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    recipient_user_id TEXT REFERENCES users(id) ON DELETE CASCADE,
    message TEXT NOT NULL,
    image_data TEXT,
    created_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS chat_sender_created_idx ON chat_messages(sender_user_id, created_at);
  CREATE INDEX IF NOT EXISTS chat_recipient_created_idx ON chat_messages(recipient_user_id, created_at);
  CREATE INDEX IF NOT EXISTS chat_messages_created_idx ON chat_messages(created_at);
  CREATE TABLE IF NOT EXISTS chat_message_reactions (
    message_id TEXT NOT NULL REFERENCES chat_messages(id) ON DELETE CASCADE,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    reaction TEXT NOT NULL,
    created_at TEXT NOT NULL,
    PRIMARY KEY(message_id, user_id, reaction)
  );
  CREATE INDEX IF NOT EXISTS chat_message_reactions_message_idx ON chat_message_reactions(message_id);
  CREATE TABLE IF NOT EXISTS chat_user_pins (
    user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
    pin_hash TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE TABLE IF NOT EXISTS chat_notifications (
    id TEXT PRIMARY KEY,
    recipient_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    message_id TEXT NOT NULL REFERENCES chat_messages(id) ON DELETE CASCADE,
    created_at TEXT NOT NULL,
    read_at TEXT,
    notified_at TEXT,
    UNIQUE(recipient_user_id, message_id)
  );
  CREATE INDEX IF NOT EXISTS chat_notifications_unread_idx ON chat_notifications(recipient_user_id, read_at, created_at);
  CREATE TABLE IF NOT EXISTS team_notes (
    id TEXT PRIMARY KEY,
    owner_user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    content TEXT NOT NULL DEFAULT '',
    is_shared INTEGER NOT NULL DEFAULT 0 CHECK (is_shared IN (0, 1)),
    reminder_at TEXT,
    reminded_at TEXT,
    created_at TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );
  CREATE INDEX IF NOT EXISTS team_notes_owner_updated_idx ON team_notes(owner_user_id, updated_at DESC);
  CREATE INDEX IF NOT EXISTS team_notes_shared_updated_idx ON team_notes(is_shared, updated_at DESC);
  CREATE INDEX IF NOT EXISTS team_notes_reminders_idx ON team_notes(owner_user_id, reminder_at, reminded_at);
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
addColumnIfMissing("users", "presence_ip", "TEXT");
addColumnIfMissing("users", "chat_enabled", "INTEGER NOT NULL DEFAULT 1");
addColumnIfMissing("sessions", "chat_pin_verified_at", "TEXT");
addColumnIfMissing("chat_messages", "image_data", "TEXT");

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
      absences: Array.isArray(parsed.absences) ? parsed.absences : [],
      onCallRoutines: Array.isArray(parsed.onCallRoutines) ? parsed.onCallRoutines : [],
      teamRoutines: Array.isArray(parsed.teamRoutines) ? parsed.teamRoutines : [],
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
    chatEnabled: row.role === "admin" || Boolean(row.chat_enabled),
    memberId: row.member_id,
    workspaceId: row.workspace_id
  };
}

function isPrivateIPv4(value) {
  if (typeof value !== "string" || !/^\d{1,3}(?:\.\d{1,3}){3}$/.test(value)) return false;
  const octets = value.split(".").map(Number);
  if (octets.some(octet => octet < 0 || octet > 255) || octets.join(".") !== value) return false;
  return octets[0] === 10
    || (octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31)
    || (octets[0] === 192 && octets[1] === 168);
}

const presenceCache = new Map();
const presenceChecksInFlight = new Set();
let pingCommandUnavailableLogged = false;

function pingPrivateIPv4(address) {
  return new Promise(resolve => {
    const args = process.platform === "win32"
      ? ["-n", "1", "-w", "1000", address]
      : ["-n", "-c", "1", "-W", "1", address];
    execFile("ping", args, { timeout: 1500, windowsHide: true }, error => {
      if (error?.code === "ENOENT" && !pingCommandUnavailableLogged) {
        console.error("Presence checks require the system ping utility to be installed and available on PATH.");
        pingCommandUnavailableLogged = true;
      }
      resolve(!error);
    });
  });
}

function schedulePresenceChecks() {
  const users = db.prepare(`
    SELECT id, member_id AS memberId, presence_ip AS presenceIp
    FROM users
    WHERE is_active = 1 AND member_id IS NOT NULL AND presence_ip IS NOT NULL AND presence_ip != ''
  `).all()
    .filter(user => isPrivateIPv4(user.presenceIp))
    .sort((left, right) => (presenceCache.get(left.id)?.checkedAt || 0) - (presenceCache.get(right.id)?.checkedAt || 0));
  const now = Date.now();
  let availableSlots = PRESENCE_MAX_CONCURRENT_CHECKS - presenceChecksInFlight.size;
  for (const user of users) {
    if (availableSlots <= 0) break;
    const previous = presenceCache.get(user.id);
    if (presenceChecksInFlight.has(user.id)
      || (previous?.ip === user.presenceIp && now - previous.checkedAt < PRESENCE_PING_INTERVAL_MS)) continue;
    presenceChecksInFlight.add(user.id);
    availableSlots -= 1;
    if (previous?.ip !== user.presenceIp) {
      presenceCache.set(user.id, { ip: user.presenceIp, online: false, checkedAt: 0 });
    }
    pingPrivateIPv4(user.presenceIp)
      .then(online => {
        const current = db.prepare("SELECT presence_ip FROM users WHERE id = ? AND is_active = 1").get(user.id);
        if (current?.presence_ip === user.presenceIp) {
          presenceCache.set(user.id, { ip: user.presenceIp, online, checkedAt: Date.now() });
        }
      })
      .catch(error => {
        console.error(`Presence ping failed for configured profile ${user.id}.`, error);
        presenceCache.set(user.id, { ip: user.presenceIp, online: false, checkedAt: Date.now() });
      })
      .finally(() => presenceChecksInFlight.delete(user.id));
  }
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
const stateWithInactiveLegacyOnCall = readState();
const legacyOnCallRoutines = (stateWithInactiveLegacyOnCall.onCallRoutines || []).map(routine =>
  routine && !routine.date && WEEKDAYS.has(routine.day) && routine.legacyInactive !== true
    ? { ...routine, legacyInactive: true }
    : routine
);
if (legacyOnCallRoutines.some((routine, index) => routine !== stateWithInactiveLegacyOnCall.onCallRoutines[index])) {
  transaction(() => writeState({ ...stateWithInactiveLegacyOnCall, onCallRoutines: legacyOnCallRoutines }));
}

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
    SELECT sessions.token_hash, sessions.csrf_token, sessions.expires_at,
      sessions.chat_pin_verified_at, users.*
    FROM sessions JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND users.is_active = 1
  `).get(hashToken(sid));
  if (!session || Date.parse(session.expires_at) <= Date.now()) {
    if (session) db.prepare("DELETE FROM sessions WHERE token_hash = ?").run(session.token_hash);
    return next();
  }
  req.user = rowUser(session);
  req.session = {
    tokenHash: session.token_hash,
    csrfToken: session.csrf_token,
    chatPinVerifiedAt: session.chat_pin_verified_at
  };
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

function userCanAccessChat(user) {
  return user.role === "admin" || Boolean(user.chatEnabled);
}

function requireChatUnlocked(req, res, next) {
  if (!userCanAccessChat(req.user)) {
    return res.status(403).json({ error: "Your administrator has not enabled discussion access.", code: "CHAT_ACCESS_DISABLED" });
  }
  const pin = db.prepare("SELECT 1 FROM chat_user_pins WHERE user_id = ?").get(req.user.id);
  if (!pin) {
    return res.status(423).json({ error: "Create a personal PIN to access the discussion.", code: "CHAT_PIN_SETUP_REQUIRED" });
  }
  const verifiedAt = Date.parse(req.session.chatPinVerifiedAt || "");
  if (!Number.isFinite(verifiedAt) || Date.now() - verifiedAt >= CHAT_PIN_UNLOCK_MS) {
    if (req.session.chatPinVerifiedAt) {
      db.prepare("UPDATE sessions SET chat_pin_verified_at = NULL WHERE token_hash = ?").run(req.session.tokenHash);
      req.session.chatPinVerifiedAt = null;
    }
    return res.status(423).json({ error: "Enter your personal PIN to access the discussion.", code: "CHAT_PIN_REQUIRED" });
  }
  next();
}

function requireChatNotificationAccess(req, res, next) {
  if (!userCanAccessChat(req.user)) {
    return res.status(403).json({ error: "Your administrator has not enabled discussion access.", code: "CHAT_ACCESS_DISABLED" });
  }
  if (!db.prepare("SELECT 1 FROM chat_user_pins WHERE user_id = ?").get(req.user.id)) {
    return res.status(423).json({ error: "Create a personal PIN to access discussion notifications.", code: "CHAT_PIN_SETUP_REQUIRED" });
  }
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
  const createdAt = nowIso();
  db.prepare("INSERT INTO sessions (token_hash, user_id, csrf_token, expires_at, created_at) VALUES (?, ?, ?, ?, ?)")
    .run(hashToken(sid), userId, csrfToken, expiresAt, createdAt);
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

function getMemberPresence(members) {
  const now = Date.now();
  const onlineByMember = new Map();
  const configuredUsers = db.prepare(`
    SELECT id, member_id AS memberId, presence_ip AS presenceIp
    FROM users
    WHERE is_active = 1 AND member_id IS NOT NULL AND presence_ip IS NOT NULL AND presence_ip != ''
  `).all();
  for (const user of configuredUsers) {
    const result = presenceCache.get(user.id);
    onlineByMember.set(user.memberId, isPrivateIPv4(user.presenceIp)
      && result?.ip === user.presenceIp
      && result.online
      && now - result.checkedAt <= PRESENCE_STALE_AFTER_MS);
  }
  return Object.fromEntries(members.map(member => [member.id, onlineByMember.get(member.id) || false]));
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
    return {
      ...state,
      calendarRotationSeconds: Number.isInteger(state.calendarRotationSeconds) ? state.calendarRotationSeconds : 60,
      taskDeadlineWarningDays: Number.isInteger(state.taskDeadlineWarningDays) ? state.taskDeadlineWarningDays : 3,
      absenceColor: state.absenceColor || DEFAULT_STATE.absenceColor,
      onCallColor: state.onCallColor || DEFAULT_STATE.onCallColor,
      teamRoutines: state.teamRoutines || [],
      currentUser: user,
      taskShares: listShares(),
      memberPresence: getMemberPresence(state.members)
    };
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
    memberPresence: getMemberPresence(state.members),
    tasks,
    calendarRotationSeconds: Number.isInteger(state.calendarRotationSeconds) ? state.calendarRotationSeconds : 60,
    taskDeadlineWarningDays: Number.isInteger(state.taskDeadlineWarningDays) ? state.taskDeadlineWarningDays : 3,
    absenceColor: state.absenceColor || DEFAULT_STATE.absenceColor,
    onCallColor: state.onCallColor || DEFAULT_STATE.onCallColor,
    absences: (state.absences || []).map(({ note, ...absence }) => absence),
    onCallRoutines: state.onCallRoutines || [],
    teamRoutines: state.teamRoutines || [],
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
  if ((state.absences !== undefined && !Array.isArray(state.absences))
    || (state.onCallRoutines !== undefined && !Array.isArray(state.onCallRoutines))
    || (state.teamRoutines !== undefined && !Array.isArray(state.teamRoutines))) {
    return "Absences and team routines must be arrays.";
  }
  if (state.calendarRotationSeconds !== undefined
    && (!Number.isInteger(state.calendarRotationSeconds)
      || state.calendarRotationSeconds < 15
      || state.calendarRotationSeconds > 600
      || state.calendarRotationSeconds % 15 !== 0)) {
    return "Card rotation must be a multiple of 15 seconds between 15 and 600 seconds.";
  }
  if (state.taskDeadlineWarningDays !== undefined
    && (!Number.isInteger(state.taskDeadlineWarningDays)
      || state.taskDeadlineWarningDays < 0
      || state.taskDeadlineWarningDays > 30)) {
    return "Deadline warnings must be between 0 and 30 days.";
  }
  for (const key of ["absenceColor", "onCallColor"]) {
    if (state[key] !== undefined && (typeof state[key] !== "string" || !/^#[\da-f]{6}$/i.test(state[key]))) {
      return "Absence and on-call colors must be valid hexadecimal colors.";
    }
  }
  if (state.members.length > 500 || state.tasks.length > 5000
    || (state.absences || []).length > 5000 || (state.onCallRoutines || []).length > 5000
    || (state.teamRoutines || []).length > 2000) {
    return "The state exceeds the supported size.";
  }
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
    if (member.color !== undefined && (typeof member.color !== "string" || !/^#[\da-f]{6}$/i.test(member.color))) {
      return "A member has an invalid team color.";
    }
    if (member.position !== undefined && (
      !member.position || typeof member.position !== "object"
      || !Number.isFinite(member.position.x) || !Number.isFinite(member.position.y)
      || member.position.x < 0 || member.position.x > 920
      || member.position.y < 0 || member.position.y > 760
    )) {
      return "A member has an invalid scene position.";
    }
  }
  const isValidDate = value => {
    if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const date = new Date(`${value}T00:00:00.000Z`);
    return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
  };
  const absenceIds = new Set();
  for (const absence of state.absences || []) {
    if (!absence || typeof absence.id !== "string" || !absence.id || absenceIds.has(absence.id)) {
      return "Every absence must have a unique ID.";
    }
    absenceIds.add(absence.id);
    if (!memberIds.has(absence.memberId) || !["conge", "absent"].includes(absence.type)) {
      return "An absence must reference an existing member and a valid type.";
    }
    if (!isValidDate(absence.startDate) || !isValidDate(absence.endDate) || absence.startDate > absence.endDate) {
      return "An absence must have a valid date range.";
    }
    if (absence.note !== undefined && (typeof absence.note !== "string" || absence.note.length > 160)) {
      return "Absence notes must be 160 characters or fewer.";
    }
  }
  const onCallIds = new Set();
  const dateAssignments = new Set();
  for (const routine of state.onCallRoutines || []) {
    if (!routine || typeof routine.id !== "string" || !routine.id || onCallIds.has(routine.id)) {
      return "Every on-call routine must have a unique ID.";
    }
    onCallIds.add(routine.id);
    if (!memberIds.has(routine.memberId)) {
      return "An on-call routine must reference an existing member.";
    }
    if (routine.date !== undefined) {
      if (!isValidDate(routine.date) || routine.day !== undefined || routine.legacyInactive === true) {
        return "New on-call assignments must use one valid date, not a recurring weekday.";
      }
      const assignmentKey = `${routine.memberId}:${routine.date}`;
      if (dateAssignments.has(assignmentKey)) return "A member can only have one on-call assignment per date.";
      dateAssignments.add(assignmentKey);
    } else if (routine.legacyInactive !== true || !WEEKDAYS.has(routine.day)) {
      return "A legacy on-call routine must reference a valid weekday.";
    }
    if (routine.label !== undefined && (typeof routine.label !== "string" || routine.label.length > 100)) {
      return "On-call details must be 100 characters or fewer.";
    }
  }
  const teamRoutineIds = new Set();
  for (const routine of state.teamRoutines || []) {
    if (!routine || typeof routine.id !== "string" || !routine.id || teamRoutineIds.has(routine.id)) {
      return "Every team routine must have a unique ID.";
    }
    teamRoutineIds.add(routine.id);
    if (typeof routine.label !== "string" || !routine.label.trim() || routine.label.length > 100) {
      return "Team routine names must contain 1 to 100 characters.";
    }
    if (typeof routine.team !== "string" || !routine.team || routine.team.length > 120) {
      return "A team routine must have a valid team scope.";
    }
    if (!Array.isArray(routine.days) || routine.days.length < 1 || routine.days.length > 7
      || routine.days.some(day => !WEEKDAYS.has(day)) || new Set(routine.days).size !== routine.days.length) {
      return "A team routine must have one or more valid weekdays.";
    }
    if (typeof routine.startTime !== "string" || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(routine.startTime)) {
      return "A team routine must have a valid start time.";
    }
    if (routine.endTime !== undefined && routine.endTime !== ""
      && (typeof routine.endTime !== "string" || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(routine.endTime)
        || routine.endTime <= routine.startTime)) {
      return "A team routine end time must be later than its start time.";
    }
    if (routine.enabled !== undefined && typeof routine.enabled !== "boolean") {
      return "A team routine's enabled state must be true or false.";
    }
  }
  const taskIds = new Set();
  for (const task of state.tasks) {
    if (!task || typeof task.id !== "string" || !task.id || taskIds.has(task.id)) return "Every task must have a unique ID.";
    taskIds.add(task.id);
    if (typeof task.title !== "string" || task.title.length > 500) return "Task titles must be 500 characters or fewer.";
    if (task.details !== undefined && (typeof task.details !== "string" || task.details.length > 4000)) {
      return "Task details must be text of 4,000 characters or fewer.";
    }
    if (task.memberIds !== undefined && (!Array.isArray(task.memberIds) || task.memberIds.length < 1 || task.memberIds.length > 20
      || task.memberIds.some(id => typeof id !== "string" || !id) || new Set(task.memberIds).size !== task.memberIds.length)) {
      return "Every task must have between one and 20 assigned members.";
    }
    const assignedMembers = taskMemberIds(task);
    if (!assignedMembers.length || assignedMembers.some(id => !memberIds.has(id)) || !assignedMembers.includes(task.memberId)) {
      return "Every task must be assigned to existing members, including its primary member.";
    }
    if (task.day && !WEEKDAYS.has(task.day)) return "A task contains an invalid weekday.";
    if (task.date !== undefined && task.date !== "") {
      if (typeof task.date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(task.date)) {
        return "A task contains an invalid calendar date.";
      }
      const parsedDate = new Date(`${task.date}T00:00:00.000Z`);
      if (Number.isNaN(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== task.date) {
        return "A task contains an invalid calendar date.";
      }
      const weekday = ["Dim", "Lun", "Mar", "Mer", "Jeu", "Ven", "Sam"][parsedDate.getUTCDay()];
      if (task.day !== weekday) return "A task date must match its scheduled weekday.";
    }
    if (task.dueDate !== undefined && task.dueDate !== "" && !isValidDate(task.dueDate)) {
      return "A task contains an invalid deadline date.";
    }
    if (task.time !== undefined && task.time !== "" && (typeof task.time !== "string" || !/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(task.time))) {
      return "A task contains an invalid time.";
    }
    if (task.reminderEnabled !== undefined && typeof task.reminderEnabled !== "boolean") {
      return "A task reminder status must be true or false.";
    }
    if (task.reminderEnabled === true && !task.time) {
      return "A task reminder requires a scheduled time.";
    }
    if (task.deployed !== undefined && typeof task.deployed !== "boolean") {
      return "A task deployment status must be true or false.";
    }
    if (task.deployed === false && task.done) {
      return "A draft task cannot be completed before deployment.";
    }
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
      calendarRotationSeconds: incoming.calendarRotationSeconds ?? current.calendarRotationSeconds ?? 60,
      taskDeadlineWarningDays: incoming.taskDeadlineWarningDays ?? current.taskDeadlineWarningDays ?? 3,
      absences: Array.isArray(incoming.absences) ? incoming.absences : current.absences || [],
      onCallRoutines: Array.isArray(incoming.onCallRoutines) ? incoming.onCallRoutines : current.onCallRoutines || [],
      teamRoutines: Array.isArray(incoming.teamRoutines) ? incoming.teamRoutines : current.teamRoutines || [],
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
      const scheduleChanged = (submitted.day !== undefined && submitted.day !== task.day)
        || (submitted.time !== undefined && submitted.time !== task.time)
        || (submitted.date !== undefined && submitted.date !== task.date)
        || (submitted.dueDate !== undefined && submitted.dueDate !== task.dueDate);
      const deploymentChanged = submitted.deployed !== undefined
        && Boolean(submitted.deployed) !== (task.deployed !== false);
      const reminderChanged = submitted.reminderEnabled !== undefined
        && Boolean(submitted.reminderEnabled) !== (task.reminderEnabled === undefined ? Boolean(task.time) : task.reminderEnabled);
      if (!visibleIds.has(String(task.id)) && (
        Boolean(submitted.done) !== Boolean(task.done)
        || submitted.memberId !== task.memberId
        || assignmentChanged
        || scheduleChanged
        || deploymentChanged
        || reminderChanged
      )) {
        return res.status(403).json({ error: "You can view other members' tasks but cannot change them." });
      }
      if (visibleIds.has(String(task.id)) && task.memberId !== req.user.memberId && assignmentChanged) {
        return res.status(403).json({ error: "Only the task's primary member can change its assigned members." });
      }
      if (visibleIds.has(String(task.id)) && task.memberId !== req.user.memberId && scheduleChanged) {
        return res.status(403).json({ error: "Only the task's primary member can change its schedule." });
      }
      if (visibleIds.has(String(task.id)) && task.memberId !== req.user.memberId && deploymentChanged) {
        return res.status(403).json({ error: "Only the task's primary member can deploy it." });
      }
      if (visibleIds.has(String(task.id)) && task.memberId !== req.user.memberId && reminderChanged) {
        return res.status(403).json({ error: "Only the task's primary member can change its reminder." });
      }
      if (task.deployed === false && submitted.deployed === true && submitted.done) {
        return res.status(400).json({ error: "Deploy a draft before completing it." });
      }
    }
    const tasks = current.tasks.map(task => {
      if (!visibleIds.has(String(task.id))) return task;
      const submitted = inputTaskMap.get(String(task.id));
      if (!submitted) return task;
      const updated = { ...task, done: Boolean(submitted.done), lastRemindedSlot: submitted.lastRemindedSlot ?? task.lastRemindedSlot };
      if (task.memberId === req.user.memberId && (
        (submitted.day !== undefined && submitted.day !== task.day)
        || (submitted.time !== undefined && submitted.time !== task.time)
        || (submitted.date !== undefined && submitted.date !== task.date)
        || (submitted.dueDate !== undefined && submitted.dueDate !== task.dueDate)
      )) {
        if (submitted.day !== undefined) updated.day = submitted.day;
        if (submitted.time !== undefined) updated.time = submitted.time;
        if (submitted.date !== undefined) updated.date = submitted.date;
        if (submitted.dueDate !== undefined) updated.dueDate = submitted.dueDate;
        updated.lastRemindedSlot = "";
      }
      if (task.memberId === req.user.memberId && submitted.deployed !== undefined) {
        updated.deployed = Boolean(submitted.deployed);
      }
      if (task.memberId === req.user.memberId && submitted.reminderEnabled !== undefined) {
        updated.reminderEnabled = Boolean(submitted.reminderEnabled);
      }
      if (task.memberId === req.user.memberId && submitted.memberIds !== undefined) {
        updated.memberIds = submitted.memberIds;
      }
      return updated;
    });
    for (const submitted of incoming.tasks) {
      if (!submitted || !submitted.id || currentTaskMap.has(String(submitted.id))) continue;
      if (submitted.memberId !== req.user.memberId) return res.status(403).json({ error: "You can only create tasks in your own workspace." });
      if (submitted.deployed !== false) return res.status(403).json({ error: "New tasks must be created as drafts before deployment." });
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
      for (const key of ["name", "team", "tableName", "color", "icon", "avatarImage", "avatarActivity", "workspaceStation", "position"]) {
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

app.post("/api/absences", requireAuth, requireCsrf, (req, res) => {
  const current = readState();
  const memberId = req.user.role === "admin"
    ? String(req.body && req.body.memberId || "")
    : req.user.memberId;
  if (!memberId || !current.members.some(member => member.id === memberId)) {
    return res.status(403).json({ error: "Choose an active team member for this absence." });
  }
  const absence = {
    id: crypto.randomUUID(),
    memberId,
    type: String(req.body && req.body.type || ""),
    startDate: String(req.body && req.body.startDate || ""),
    endDate: String(req.body && req.body.endDate || ""),
    ...(typeof (req.body && req.body.note) === "string" && req.body.note.trim()
      ? { note: req.body.note.trim() }
      : {})
  };
  const absences = current.absences || [];
  if (absences.some(item => item.memberId === memberId
    && item.startDate <= absence.endDate && item.endDate >= absence.startDate)) {
    return res.status(409).json({ error: "This period overlaps an existing absence for this member." });
  }
  const next = { ...current, absences: [...absences, absence] };
  const error = validateState(next);
  if (error) return res.status(400).json({ error });
  try {
    transaction(() => writeState(next));
  } catch (saveError) {
    return res.status(500).json({ error: `Could not save absence: ${saveError.message}` });
  }
  res.status(201).json({ absence });
});

app.delete("/api/absences/:id", requireAuth, requireCsrf, requireAdmin, (req, res) => {
  const current = readState();
  const absences = current.absences || [];
  if (!absences.some(absence => absence.id === req.params.id)) {
    return res.status(404).json({ error: "Absence not found." });
  }
  try {
    transaction(() => writeState({
      ...current,
      absences: absences.filter(absence => absence.id !== req.params.id)
    }));
  } catch (error) {
    return res.status(500).json({ error: `Could not delete absence: ${error.message}` });
  }
  res.json({ ok: true });
});

function getNoteForUser(noteId, userId) {
  return db.prepare(`
    SELECT team_notes.id, team_notes.title, team_notes.content,
      team_notes.is_shared AS isShared,
      team_notes.reminder_at AS reminderAt,
      team_notes.reminded_at AS remindedAt,
      team_notes.created_at AS createdAt,
      team_notes.updated_at AS updatedAt,
      users.display_name AS ownerName,
      CASE WHEN team_notes.owner_user_id = ? THEN 1 ELSE 0 END AS isOwner
    FROM team_notes
    JOIN users ON users.id = team_notes.owner_user_id
    WHERE team_notes.id = ?
      AND (team_notes.owner_user_id = ? OR team_notes.is_shared = 1)
  `).get(userId, noteId, userId);
}

function parseNoteReminder(value) {
  if (value === undefined || value === null || value === "") return null;
  if (typeof value !== "string") return undefined;
  const parsed = new Date(value);
  if (!Number.isFinite(parsed.getTime()) || parsed.toISOString() !== value) return undefined;
  return value;
}

app.get("/api/notes", requireAuth, (req, res) => {
  const notes = db.prepare(`
    SELECT team_notes.id, team_notes.title, team_notes.content,
      team_notes.is_shared AS isShared,
      team_notes.reminder_at AS reminderAt,
      team_notes.reminded_at AS remindedAt,
      team_notes.created_at AS createdAt,
      team_notes.updated_at AS updatedAt,
      users.display_name AS ownerName,
      CASE WHEN team_notes.owner_user_id = ? THEN 1 ELSE 0 END AS isOwner
    FROM team_notes
    JOIN users ON users.id = team_notes.owner_user_id
    WHERE team_notes.owner_user_id = ? OR team_notes.is_shared = 1
    ORDER BY team_notes.updated_at DESC, team_notes.created_at DESC
  `).all(req.user.id, req.user.id).map(note => ({
    ...note,
    isShared: Boolean(note.isShared),
    isOwner: Boolean(note.isOwner)
  }));
  res.json({ notes });
});

app.get("/api/notes/reminders", requireAuth, (req, res) => {
  const now = nowIso();
  try {
    const due = db.prepare(`
      SELECT id, title, reminder_at AS reminderAt
      FROM team_notes
      WHERE owner_user_id = ? AND reminder_at IS NOT NULL
        AND reminder_at <= ? AND reminded_at IS NULL
      ORDER BY reminder_at
    `).all(req.user.id, now);
    const markReminded = db.prepare(`
      UPDATE team_notes SET reminded_at = ?
      WHERE id = ? AND owner_user_id = ? AND reminder_at <= ? AND reminded_at IS NULL
    `);
    const reminders = transaction(() => due.filter(note =>
      markReminded.run(now, note.id, req.user.id, now).changes === 1
    ));
    res.json({ reminders });
  } catch (error) {
    console.error("Could not retrieve due note reminders.", error);
    res.status(500).json({ error: "Could not retrieve note reminders." });
  }
});

app.post("/api/notes", requireAuth, requireCsrf, (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "A note object is required." });
  }
  const title = typeof body.title === "string" ? body.title.trim() : "";
  const content = typeof body.content === "string" ? body.content.trim() : "";
  if (body.content !== undefined && typeof body.content !== "string") {
    return res.status(400).json({ error: "Note content must be text." });
  }
  const reminderAt = parseNoteReminder(body.reminderAt);
  if (!title || title.length > 120 || content.length > 5000) {
    return res.status(400).json({ error: "Notes require a title of at most 120 characters and content of at most 5,000 characters." });
  }
  if (reminderAt === undefined) return res.status(400).json({ error: "The note reminder date is invalid." });
  if (reminderAt && Date.parse(reminderAt) <= Date.now()) {
    return res.status(400).json({ error: "The note reminder must be in the future." });
  }
  if (body.isShared !== undefined && typeof body.isShared !== "boolean") {
    return res.status(400).json({ error: "The note sharing setting must be true or false." });
  }
  const note = {
    id: crypto.randomUUID(),
    title,
    content,
    isShared: body.isShared === true,
    reminderAt,
    remindedAt: null,
    createdAt: nowIso(),
    updatedAt: nowIso(),
    ownerName: req.user.displayName,
    isOwner: true
  };
  try {
    db.prepare(`
      INSERT INTO team_notes
        (id, owner_user_id, title, content, is_shared, reminder_at, created_at, updated_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `).run(note.id, req.user.id, note.title, note.content, Number(note.isShared), note.reminderAt, note.createdAt, note.updatedAt);
  } catch (error) {
    console.error("Could not create note.", error);
    return res.status(500).json({ error: "Could not create the note." });
  }
  res.status(201).json({ note });
});

app.patch("/api/notes/:id", requireAuth, requireCsrf, (req, res) => {
  const body = req.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return res.status(400).json({ error: "A note update is required." });
  }
  const current = db.prepare(`
    SELECT id, owner_user_id AS ownerId, title, content, is_shared AS isShared,
      reminder_at AS reminderAt, reminded_at AS remindedAt
    FROM team_notes WHERE id = ?
  `).get(req.params.id);
  if (!current) return res.status(404).json({ error: "Note not found." });
  if (current.ownerId !== req.user.id) return res.status(403).json({ error: "Only the note author can edit it." });
  const title = Object.prototype.hasOwnProperty.call(body, "title")
    ? typeof body.title === "string" ? body.title.trim() : ""
    : current.title;
  const content = Object.prototype.hasOwnProperty.call(body, "content")
    ? typeof body.content === "string" ? body.content.trim() : ""
    : current.content;
  if (Object.prototype.hasOwnProperty.call(body, "content") && typeof body.content !== "string") {
    return res.status(400).json({ error: "Note content must be text." });
  }
  const isShared = Object.prototype.hasOwnProperty.call(body, "isShared")
    ? body.isShared
    : Boolean(current.isShared);
  const reminderAt = Object.prototype.hasOwnProperty.call(body, "reminderAt")
    ? parseNoteReminder(body.reminderAt)
    : current.reminderAt;
  if (!title || title.length > 120 || content.length > 5000) {
    return res.status(400).json({ error: "Notes require a title of at most 120 characters and content of at most 5,000 characters." });
  }
  if (typeof isShared !== "boolean") {
    return res.status(400).json({ error: "The note sharing setting must be true or false." });
  }
  if (reminderAt === undefined) return res.status(400).json({ error: "The note reminder date is invalid." });
  if (reminderAt && reminderAt !== current.reminderAt && Date.parse(reminderAt) <= Date.now()) {
    return res.status(400).json({ error: "The note reminder must be in the future." });
  }
  const updatedAt = nowIso();
  const remindedAt = reminderAt === current.reminderAt ? current.remindedAt : null;
  try {
    db.prepare(`
      UPDATE team_notes
      SET title = ?, content = ?, is_shared = ?, reminder_at = ?, reminded_at = ?, updated_at = ?
      WHERE id = ? AND owner_user_id = ?
    `).run(title, content, Number(isShared), reminderAt, remindedAt, updatedAt, current.id, req.user.id);
  } catch (error) {
    console.error("Could not update note.", error);
    return res.status(500).json({ error: "Could not update the note." });
  }
  const note = getNoteForUser(current.id, req.user.id);
  if (!note) return res.status(404).json({ error: "Note not found." });
  res.json({ note: { ...note, isShared: Boolean(note.isShared), isOwner: Boolean(note.isOwner) } });
});

app.delete("/api/notes/:id", requireAuth, requireCsrf, (req, res) => {
  const result = db.prepare("DELETE FROM team_notes WHERE id = ? AND owner_user_id = ?")
    .run(req.params.id, req.user.id);
  if (!result.changes) return res.status(404).json({ error: "Note not found or you are not its author." });
  res.json({ ok: true });
});

function chatAccessForUser(req) {
  const authorized = userCanAccessChat(req.user);
  const pinConfigured = Boolean(db.prepare("SELECT 1 FROM chat_user_pins WHERE user_id = ?").get(req.user.id));
  const verifiedAt = Date.parse(req.session.chatPinVerifiedAt || "");
  const unlocked = authorized && pinConfigured && Number.isFinite(verifiedAt)
    && Date.now() - verifiedAt < CHAT_PIN_UNLOCK_MS;
  return {
    authorized,
    pinConfigured,
    unlocked,
    unlockedUntil: unlocked ? new Date(verifiedAt + CHAT_PIN_UNLOCK_MS).toISOString() : null
  };
}

function chatSenderProfiles(rows) {
  const membersById = new Map(readState().members.map(member => [member.id, member]));
  const senders = new Map();
  for (const row of rows) {
    if (senders.has(row.senderId)) continue;
    const member = membersById.get(row.senderMemberId);
    const displayName = row.senderName || "Utilisateur";
    senders.set(row.senderId, {
      name: displayName,
      avatarImage: member?.avatarImage || "",
      icon: member?.icon || displayName.trim().slice(0, 2).toUpperCase()
    });
  }
  return Object.fromEntries(senders);
}

function cleanupExpiredChatMessages() {
  const cutoff = new Date(Date.now() - CHAT_MESSAGE_TTL_MS).toISOString();
  db.prepare("DELETE FROM chat_messages WHERE created_at < ?").run(cutoff);
}

cleanupExpiredChatMessages();

app.get("/api/chat/access", requireAuth, (req, res) => {
  res.json(chatAccessForUser(req));
});

app.post("/api/chat/lock", requireAuth, requireCsrf, (req, res) => {
  db.prepare("UPDATE sessions SET chat_pin_verified_at = NULL WHERE token_hash = ?").run(req.session.tokenHash);
  req.session.chatPinVerifiedAt = null;
  res.json({ ok: true, ...chatAccessForUser(req) });
});

app.post("/api/chat/pin", requireAuth, requireCsrf, (req, res) => {
  if (!userCanAccessChat(req.user)) {
    return res.status(403).json({ error: "Your administrator has not enabled discussion access.", code: "CHAT_ACCESS_DISABLED" });
  }
  const pin = typeof (req.body && req.body.pin) === "string" ? req.body.pin : "";
  const currentPin = typeof (req.body && req.body.currentPin) === "string" ? req.body.currentPin : "";
  if (!/^\d{6,8}$/.test(pin)) {
    return res.status(400).json({ error: "Choose a PIN containing 6 to 8 digits." });
  }
  const existing = db.prepare("SELECT pin_hash FROM chat_user_pins WHERE user_id = ?").get(req.user.id);
  const attemptKey = `chat-pin:${req.user.id}`;
  if (existing) {
    if (!limitAuthAttempts(attemptKey)) return res.status(429).json({ error: "Too many incorrect PIN attempts. Try again later." });
    if (!verifyPassword(currentPin, existing.pin_hash)) {
      return res.status(403).json({ error: "The current PIN is incorrect." });
    }
  }
  const now = nowIso();
  try {
    transaction(() => {
      db.prepare(`
        INSERT INTO chat_user_pins (user_id, pin_hash, updated_at) VALUES (?, ?, ?)
        ON CONFLICT(user_id) DO UPDATE SET pin_hash = excluded.pin_hash, updated_at = excluded.updated_at
      `).run(req.user.id, createPasswordHash(pin), now);
      db.prepare("UPDATE sessions SET chat_pin_verified_at = NULL WHERE user_id = ?").run(req.user.id);
    });
  } catch (error) {
    return res.status(500).json({ error: `Could not save your discussion PIN: ${error.message}` });
  }
  clearAuthAttempts(attemptKey);
  req.session.chatPinVerifiedAt = null;
  res.json({ ok: true, pinConfigured: true, unlocked: false });
});

app.post("/api/chat/unlock", requireAuth, requireCsrf, (req, res) => {
  if (!userCanAccessChat(req.user)) {
    return res.status(403).json({ error: "Your administrator has not enabled discussion access.", code: "CHAT_ACCESS_DISABLED" });
  }
  const pin = typeof (req.body && req.body.pin) === "string" ? req.body.pin : "";
  const record = db.prepare("SELECT pin_hash FROM chat_user_pins WHERE user_id = ?").get(req.user.id);
  if (!record) return res.status(409).json({ error: "Create a personal PIN before unlocking the discussion.", code: "CHAT_PIN_SETUP_REQUIRED" });
  const attemptKey = `chat-pin:${req.user.id}`;
  if (!limitAuthAttempts(attemptKey)) return res.status(429).json({ error: "Too many incorrect PIN attempts. Try again later." });
  if (!verifyPassword(pin, record.pin_hash)) {
    return res.status(403).json({ error: "The PIN is incorrect." });
  }
  clearAuthAttempts(attemptKey);
  const verifiedAt = nowIso();
  db.prepare("UPDATE sessions SET chat_pin_verified_at = ? WHERE token_hash = ?")
    .run(verifiedAt, req.session.tokenHash);
  req.session.chatPinVerifiedAt = verifiedAt;
  res.json({ ok: true, ...chatAccessForUser(req) });
});

app.get("/api/chat/contacts", requireAuth, requireChatUnlocked, (req, res) => {
  const memberById = new Map(readState().members.map(member => [member.id, member]));
  const contacts = db.prepare(`
    SELECT id, display_name AS displayName, member_id AS memberId
    FROM users
    WHERE is_active = 1 AND id != ? AND (role = 'admin' OR chat_enabled = 1)
    ORDER BY display_name COLLATE NOCASE
  `).all(req.user.id).map(user => ({
    id: user.id,
    name: memberById.get(user.memberId)?.name || user.displayName,
    team: memberById.get(user.memberId)?.team || ""
  }));
  res.json({ contacts });
});

app.get("/api/chat/messages", requireAuth, requireChatUnlocked, (req, res) => {
  cleanupExpiredChatMessages();
  const recipientId = String(req.query.with || "").trim();
  if (recipientId === req.user.id) return res.status(400).json({ error: "Choose another member for a private conversation." });
  if (recipientId && !db.prepare("SELECT 1 FROM users WHERE id = ? AND is_active = 1 AND (role = 'admin' OR chat_enabled = 1)").get(recipientId)) {
    return res.status(404).json({ error: "This member cannot be contacted." });
  }
  const cutoff = new Date(Date.now() - CHAT_MESSAGE_TTL_MS).toISOString();
  const rows = recipientId
    ? db.prepare(`
      SELECT messages.id, messages.sender_user_id AS senderId,
        messages.recipient_user_id AS recipientId, messages.message,
        messages.image_data AS imageData,
        messages.created_at AS createdAt, users.display_name AS senderName,
        users.member_id AS senderMemberId
      FROM chat_messages AS messages
      JOIN users ON users.id = messages.sender_user_id
      WHERE ((messages.sender_user_id = ? AND messages.recipient_user_id = ?)
        OR (messages.sender_user_id = ? AND messages.recipient_user_id = ?))
        AND messages.created_at >= ?
      ORDER BY messages.created_at DESC, messages.id DESC
      LIMIT 100
    `).all(req.user.id, recipientId, recipientId, req.user.id, cutoff)
    : db.prepare(`
      SELECT messages.id, messages.sender_user_id AS senderId,
        messages.recipient_user_id AS recipientId, messages.message,
        messages.image_data AS imageData,
        messages.created_at AS createdAt, users.display_name AS senderName,
        users.member_id AS senderMemberId
      FROM chat_messages AS messages
      JOIN users ON users.id = messages.sender_user_id
      WHERE messages.recipient_user_id IS NULL AND messages.created_at >= ?
      ORDER BY messages.created_at DESC, messages.id DESC
      LIMIT 100
    `).all(cutoff);
  const senders = chatSenderProfiles(rows);
  const reactionsByMessage = new Map();
  if (rows.length) {
    const messageIds = rows.map(message => message.id);
    const placeholders = messageIds.map(() => "?").join(", ");
    const reactions = db.prepare(`
      SELECT reactions.message_id AS messageId, reactions.reaction,
        reactions.user_id AS userId, users.display_name AS reactorName
      FROM chat_message_reactions AS reactions
      JOIN users ON users.id = reactions.user_id
      WHERE reactions.message_id IN (${placeholders})
      ORDER BY reactions.reaction, users.display_name COLLATE NOCASE
    `).all(...messageIds);
    for (const reaction of reactions) {
      const messageReactions = reactionsByMessage.get(reaction.messageId) || [];
      let messageReaction = messageReactions.find(item => item.reaction === reaction.reaction);
      if (!messageReaction) {
        messageReaction = {
          reaction: reaction.reaction,
          count: 0,
          reactedByMe: false,
          reactors: []
        };
        messageReactions.push(messageReaction);
      }
      messageReaction.count += 1;
      messageReaction.reactedByMe = messageReaction.reactedByMe || reaction.userId === req.user.id;
      messageReaction.reactors.push(reaction.reactorName);
      reactionsByMessage.set(reaction.messageId, messageReactions);
    }
  }
  res.json({
    senders,
    messages: rows.reverse().map(message => ({
      ...message,
      reactions: reactionsByMessage.get(message.id) || [],
      canDelete: req.user.role === "admin" || message.senderId === req.user.id
    }))
  });
});

app.post("/api/chat/messages", requireAuth, requireChatUnlocked, requireCsrf, (req, res) => {
  const message = typeof (req.body && req.body.message) === "string" ? req.body.message.trim() : "";
  let imageData = null;
  if (req.body && req.body.imageData != null) {
    if (typeof req.body.imageData !== "string") {
      return res.status(400).json({ error: "The attached image is invalid." });
    }
    if (req.body.imageData) {
      const match = /^data:image\/webp;base64,([A-Za-z0-9+/]+={0,2})$/.exec(req.body.imageData);
      if (!match) return res.status(400).json({ error: "Use a valid WebP image." });
      const imageBytes = Buffer.from(match[1], "base64");
      if (imageBytes.length > CHAT_IMAGE_MAX_BYTES
        || imageBytes.length < 12
        || imageBytes.toString("base64") !== match[1]
        || imageBytes.toString("ascii", 0, 4) !== "RIFF"
        || imageBytes.toString("ascii", 8, 12) !== "WEBP") {
        return res.status(400).json({ error: "The attached image is invalid or too large." });
      }
      imageData = req.body.imageData;
    }
  }
  const recipientId = req.body && req.body.recipientUserId
    ? String(req.body.recipientUserId)
    : null;
  if ((!message && !imageData) || message.length > 2000) {
    return res.status(400).json({ error: "Messages must contain text or an image, with up to 2000 characters." });
  }
  if (recipientId === req.user.id) return res.status(400).json({ error: "You cannot send a private message to yourself." });
  if (recipientId && !db.prepare("SELECT 1 FROM users WHERE id = ? AND is_active = 1 AND (role = 'admin' OR chat_enabled = 1)").get(recipientId)) {
    return res.status(404).json({ error: "This member cannot be contacted." });
  }
  const since = new Date(Date.now() - 60_000).toISOString();
  const recentCount = db.prepare("SELECT COUNT(*) AS count FROM chat_messages WHERE sender_user_id = ? AND created_at >= ?")
    .get(req.user.id, since).count;
  if (recentCount >= 30) return res.status(429).json({ error: "Please wait before sending more messages." });
  const createdAt = nowIso();
  const id = crypto.randomUUID();
  try {
    transaction(() => {
      db.prepare(`
        INSERT INTO chat_messages (id, sender_user_id, recipient_user_id, message, image_data, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(id, req.user.id, recipientId, message, imageData, createdAt);
      const recipients = recipientId
        ? [recipientId]
        : db.prepare("SELECT id FROM users WHERE is_active = 1 AND id != ? AND (role = 'admin' OR chat_enabled = 1)")
          .all(req.user.id).map(user => user.id);
      const addNotification = db.prepare(`
        INSERT OR IGNORE INTO chat_notifications (id, recipient_user_id, message_id, created_at)
        VALUES (?, ?, ?, ?)
      `);
      for (const recipient of recipients) addNotification.run(crypto.randomUUID(), recipient, id, createdAt);
    });
  } catch (error) {
    return res.status(500).json({ error: `Could not save chat message: ${error.message}` });
  }
  res.status(201).json({
    message: {
      id,
      senderId: req.user.id,
      recipientId,
      senderName: req.user.displayName,
      message,
      imageData,
      reactions: [],
      createdAt,
      canDelete: true
    }
  });
});

app.post("/api/chat/messages/:id/reactions", requireAuth, requireChatUnlocked, requireCsrf, (req, res) => {
  cleanupExpiredChatMessages();
  const message = db.prepare(`
    SELECT sender_user_id AS senderId, recipient_user_id AS recipientId
    FROM chat_messages WHERE id = ?
  `).get(req.params.id);
  if (!message) return res.status(404).json({ error: "Message not found." });
  if (message.recipientId && message.senderId !== req.user.id && message.recipientId !== req.user.id) {
    return res.status(403).json({ error: "You cannot react to this private message." });
  }
  const reaction = typeof (req.body && req.body.reaction) === "string" ? req.body.reaction : "";
  if (!CHAT_ALLOWED_REACTIONS.has(reaction)) {
    return res.status(400).json({ error: "Choose a supported reaction." });
  }
  const existing = db.prepare(`
    SELECT 1 FROM chat_message_reactions
    WHERE message_id = ? AND user_id = ? AND reaction = ?
  `).get(req.params.id, req.user.id, reaction);
  if (existing) {
    db.prepare(`
      DELETE FROM chat_message_reactions
      WHERE message_id = ? AND user_id = ? AND reaction = ?
    `).run(req.params.id, req.user.id, reaction);
  } else {
    db.prepare(`
      INSERT INTO chat_message_reactions (message_id, user_id, reaction, created_at)
      VALUES (?, ?, ?, ?)
    `).run(req.params.id, req.user.id, reaction, nowIso());
  }
  const reactions = db.prepare(`
    SELECT reaction, COUNT(*) AS count,
      SUM(CASE WHEN user_id = ? THEN 1 ELSE 0 END) AS reactedByMe
    FROM chat_message_reactions
    WHERE message_id = ?
    GROUP BY reaction
    ORDER BY reaction
  `).all(req.user.id, req.params.id).map(item => ({
    reaction: item.reaction,
    count: item.count,
    reactedByMe: item.reactedByMe > 0
  }));
  res.json({ reactions });
});

app.delete("/api/chat/messages/:id", requireAuth, requireChatUnlocked, requireCsrf, (req, res) => {
  const message = db.prepare("SELECT sender_user_id AS senderId FROM chat_messages WHERE id = ?").get(req.params.id);
  if (!message) return res.status(404).json({ error: "Message not found." });
  if (req.user.role !== "admin" && message.senderId !== req.user.id) {
    return res.status(403).json({ error: "You can only delete your own messages." });
  }
  db.prepare("DELETE FROM chat_messages WHERE id = ?").run(req.params.id);
  res.json({ ok: true });
});

function countUnreadChatNotifications(userId, cutoff) {
  return db.prepare(`
    SELECT COUNT(*) AS count
    FROM chat_notifications AS notifications
    JOIN chat_messages AS messages ON messages.id = notifications.message_id
    WHERE notifications.recipient_user_id = ? AND notifications.read_at IS NULL
      AND messages.created_at >= ?
  `).get(userId, cutoff).count;
}

app.get("/api/chat/notification-count", requireAuth, requireChatNotificationAccess, (req, res) => {
  cleanupExpiredChatMessages();
  const cutoff = new Date(Date.now() - CHAT_MESSAGE_TTL_MS).toISOString();
  res.json({ unreadCount: countUnreadChatNotifications(req.user.id, cutoff) });
});

app.post("/api/chat/notification-count/notified", requireAuth, requireChatNotificationAccess, requireCsrf, (req, res) => {
  cleanupExpiredChatMessages();
  const cutoff = new Date(Date.now() - CHAT_MESSAGE_TTL_MS).toISOString();
  db.prepare(`
    UPDATE chat_notifications SET notified_at = COALESCE(notified_at, ?)
    WHERE recipient_user_id = ? AND read_at IS NULL
      AND message_id IN (SELECT id FROM chat_messages WHERE created_at >= ?)
  `).run(nowIso(), req.user.id, cutoff);
  res.json({ ok: true });
});

app.get("/api/chat/notifications", requireAuth, requireChatUnlocked, (req, res) => {
  cleanupExpiredChatMessages();
  const cutoff = new Date(Date.now() - CHAT_MESSAGE_TTL_MS).toISOString();
  const notifications = db.prepare(`
    SELECT notifications.id, notifications.message_id AS messageId,
      notifications.notified_at AS notifiedAt, messages.sender_user_id AS senderId,
      messages.recipient_user_id AS recipientId, messages.message,
      messages.image_data IS NOT NULL AS hasImage,
      messages.created_at AS createdAt, users.display_name AS senderName
    FROM chat_notifications AS notifications
    JOIN chat_messages AS messages ON messages.id = notifications.message_id
    JOIN users ON users.id = messages.sender_user_id
    WHERE notifications.recipient_user_id = ? AND notifications.read_at IS NULL
      AND messages.created_at >= ?
    ORDER BY notifications.created_at ASC
    LIMIT 100
  `).all(req.user.id, cutoff).map(item => ({
    ...item,
    roomType: item.recipientId ? "private" : "general"
  }));
  const unreadCount = countUnreadChatNotifications(req.user.id, cutoff);
  res.json({ unreadCount, notifications });
});

app.post("/api/chat/notifications/notified", requireAuth, requireChatUnlocked, requireCsrf, (req, res) => {
  const ids = req.body && req.body.ids;
  if (!Array.isArray(ids) || ids.length > 100 || ids.some(id => typeof id !== "string" || !id)) {
    return res.status(400).json({ error: "Provide up to 100 valid notification IDs." });
  }
  if (ids.length) {
    const placeholders = ids.map(() => "?").join(", ");
    db.prepare(`
      UPDATE chat_notifications SET notified_at = ?
      WHERE recipient_user_id = ? AND notified_at IS NULL AND id IN (${placeholders})
    `).run(nowIso(), req.user.id, ...ids);
  }
  res.json({ ok: true });
});

app.post("/api/chat/notifications/read", requireAuth, requireChatUnlocked, requireCsrf, (req, res) => {
  const roomType = req.body && req.body.roomType;
  const contactUserId = req.body && req.body.contactUserId ? String(req.body.contactUserId) : "";
  if (roomType === "general") {
    db.prepare(`
      UPDATE chat_notifications SET read_at = ?
      WHERE recipient_user_id = ? AND read_at IS NULL
        AND message_id IN (SELECT id FROM chat_messages WHERE recipient_user_id IS NULL)
    `).run(nowIso(), req.user.id);
  } else if (roomType === "all") {
    db.prepare(`
      UPDATE chat_notifications SET read_at = ?
      WHERE recipient_user_id = ? AND read_at IS NULL
    `).run(nowIso(), req.user.id);
  } else if (roomType === "private" && contactUserId && contactUserId !== req.user.id) {
    if (!db.prepare("SELECT 1 FROM users WHERE id = ? AND is_active = 1 AND (role = 'admin' OR chat_enabled = 1)").get(contactUserId)) {
      return res.status(404).json({ error: "This member cannot be contacted." });
    }
    db.prepare(`
      UPDATE chat_notifications SET read_at = ?
      WHERE recipient_user_id = ? AND read_at IS NULL AND message_id IN (
        SELECT id FROM chat_messages
        WHERE (sender_user_id = ? AND recipient_user_id = ?)
          OR (sender_user_id = ? AND recipient_user_id = ?)
      )
    `).run(nowIso(), req.user.id, req.user.id, contactUserId, contactUserId, req.user.id);
  } else {
    return res.status(400).json({ error: "Choose a valid discussion room." });
  }
  res.json({ ok: true });
});

app.get("/api/admin/users", requireAuth, requireAdmin, (req, res) => {
  const users = db.prepare("SELECT id, email, display_name, role, member_id, workspace_id, chat_enabled, is_active, created_at FROM users ORDER BY role, display_name COLLATE NOCASE")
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
    const user = db.prepare("SELECT id, email, display_name, role, member_id, workspace_id, chat_enabled, is_active, created_at FROM users WHERE id = ?").get(id);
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
  const chatEnabled = req.body && req.body.chatEnabled;
  if ((active !== undefined && typeof active !== "boolean")
    || (requestedRole !== undefined && !["admin", "user"].includes(requestedRole))
    || (chatEnabled !== undefined && typeof chatEnabled !== "boolean")
    || (memberId === undefined && active === undefined && requestedRole === undefined && chatEnabled === undefined)) {
    return res.status(400).json({ error: "Provide a valid role, active state, chat access, or member assignment." });
  }
  const user = db.prepare("SELECT id, role, member_id, is_active, chat_enabled FROM users WHERE id = ?").get(req.params.id);
  if (!user) return res.status(404).json({ error: "Account not found." });
  if (user.role === "admin" && chatEnabled === false) {
    return res.status(400).json({ error: "Administrator accounts always retain discussion access." });
  }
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
  const nextChatEnabled = chatEnabled === undefined ? user.chat_enabled : Number(chatEnabled);
  if (active === undefined && memberId === user.member_id && nextRole === user.role
    && nextChatEnabled === user.chat_enabled) return res.json({ ok: true });
  const nextMemberId = memberId === undefined ? user.member_id : memberId;
  const nextActive = active === false ? 0 : user.is_active;
  transaction(() => {
    db.prepare(`
      UPDATE users SET role = ?, member_id = ?, is_active = ?, chat_enabled = ?, reset_hash = NULL, reset_expires_at = NULL,
        invite_hash = CASE WHEN ? = 0 THEN NULL ELSE invite_hash END,
        invite_expires_at = CASE WHEN ? = 0 THEN NULL ELSE invite_expires_at END
      WHERE id = ?
    `).run(nextRole, nextMemberId, nextActive, nextChatEnabled,
      active === false ? 0 : 1, active === false ? 0 : 1, user.id);
    if (active === false || memberId !== undefined || nextRole !== user.role) {
      db.prepare("DELETE FROM sessions WHERE user_id = ?").run(user.id);
    }
    if (nextChatEnabled === 0) {
      db.prepare("UPDATE sessions SET chat_pin_verified_at = NULL WHERE user_id = ?").run(user.id);
    }
    if (nextRole !== user.role) {
      db.prepare("INSERT INTO user_audit_events (user_id, event_type, details_json, created_at) VALUES (?, ?, ?, ?)")
        .run(user.id, "role-changed", JSON.stringify({ from: user.role, to: nextRole }), nowIso());
    }
  });
  res.json({ ok: true });
});

app.delete("/api/admin/users/:id/chat-pin", requireAuth, requireCsrf, requireAdmin, (req, res) => {
  const user = db.prepare("SELECT role FROM users WHERE id = ?").get(req.params.id);
  if (!user || user.role !== "user") return res.status(404).json({ error: "User account not found." });
  transaction(() => {
    db.prepare("DELETE FROM chat_user_pins WHERE user_id = ?").run(req.params.id);
    db.prepare("UPDATE sessions SET chat_pin_verified_at = NULL WHERE user_id = ?").run(req.params.id);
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
  const account = db.prepare("SELECT id, email, display_name, role, member_id, workspace_id, chat_enabled, is_active, created_at, presence_ip FROM users WHERE id = ?")
    .get(req.user.id);
  res.json({ user: { ...toPublicUser(account), presenceIp: account.presence_ip || "" }, member });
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
  const account = db.prepare("SELECT password_hash, presence_ip FROM users WHERE id = ?").get(req.user.id);
  if (passwordProvided && (!account.password_hash || !verifyPassword(body.currentPassword, account.password_hash))) {
    return res.status(400).json({ error: "The current password is incorrect." });
  }
  let presenceIp = account.presence_ip || "";
  if (body.presenceIp !== undefined) {
    if (typeof body.presenceIp !== "string") return res.status(400).json({ error: "The presence IP must be a private IPv4 address." });
    presenceIp = body.presenceIp.trim();
    if (presenceIp && !isPrivateIPv4(presenceIp)) {
      return res.status(400).json({ error: "Use a private LAN IPv4 address (10.x.x.x, 172.16–31.x.x, or 192.168.x.x)." });
    }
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
  if (body.color !== undefined) {
    if (typeof body.color !== "string" || !/^#[\da-f]{6}$/i.test(body.color)) {
      return res.status(400).json({ error: "The team color is invalid." });
    }
    if (member.color !== body.color) {
      member.color = body.color;
      changes.color = body.color;
    }
  }
  if (body.workspaceStation !== undefined) {
    if (typeof body.workspaceStation !== "string" || !WORKSPACE_STATIONS.has(body.workspaceStation)) {
      return res.status(400).json({ error: "The workspace station is invalid." });
    }
    if (member.workspaceStation !== body.workspaceStation) {
      member.workspaceStation = body.workspaceStation;
      changes.workspaceStation = body.workspaceStation;
      if (member.position) {
        delete member.position;
        changes.position = "reset";
      }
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
  if (presenceIp !== (account.presence_ip || "")) {
    changes.presenceIp = presenceIp ? "updated" : "removed";
  }
  current.members[memberIndex] = member;
  const timestamp = nowIso();
  transaction(() => {
    writeState(current);
    db.prepare("UPDATE users SET display_name = ?, password_hash = COALESCE(?, password_hash), presence_ip = ? WHERE id = ?")
      .run(displayName, passwordProvided ? createPasswordHash(body.newPassword) : null, presenceIp || null, req.user.id);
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
  presenceCache.delete(req.user.id);
  schedulePresenceChecks();
  const updatedAccount = db.prepare("SELECT id, email, display_name, role, member_id, workspace_id, chat_enabled, is_active, created_at, presence_ip FROM users WHERE id = ?")
    .get(req.user.id);
  res.json({ user: { ...toPublicUser(updatedAccount), presenceIp: updatedAccount.presence_ip || "" }, member });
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

app.delete("/api/admin/history/:eventId", requireAuth, requireCsrf, requireAdmin, (req, res) => {
  const eventId = String(req.params.eventId || "");
  if (!eventId || eventId.length > 256) return res.status(400).json({ error: "A valid history event ID is required." });
  const deleted = transaction(() => {
    const state = readState();
    const hadStateEntry = state.history.some(event => String(event?.id || "") === eventId);
    const deletedStatusEvents = db.prepare("DELETE FROM task_status_events WHERE event_key = ?").run(eventId).changes;
    if (hadStateEntry) {
      state.history = state.history.filter(event => String(event?.id || "") !== eventId);
      writeState(state);
    }
    return hadStateEntry || deletedStatusEvents > 0;
  });
  if (!deleted) return res.status(404).json({ error: "History event not found." });
  res.json({ ok: true });
});

app.delete("/api/admin/history", requireAuth, requireCsrf, requireAdmin, (req, res) => {
  const deletedRecords = transaction(() => {
    const state = readState();
    state.history = [];
    writeState(state);
    const deletedStatusEvents = db.prepare("DELETE FROM task_status_events").run().changes;
    const deletedTaskMetadata = db.prepare("DELETE FROM task_metadata").run().changes;
    return { deletedStatusEvents, deletedTaskMetadata };
  });
  res.json({ ok: true, ...deletedRecords });
});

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
  const trackedTasks = tasks.filter(task => task.deployed !== false);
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
  for (const task of trackedTasks) {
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
    tasksTracked: trackedTasks.length,
    completedTasks: trackedTasks.filter(task => task.done).length,
    openTasks: trackedTasks.filter(task => !task.done).length,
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

app.listen(PORT, HOST, () => {
  console.log(`Server running at http://${HOST}:${PORT}`);
  schedulePresenceChecks();
  const presenceTimer = setInterval(schedulePresenceChecks, PRESENCE_SCHEDULER_INTERVAL_MS);
  presenceTimer.unref();
  const chatExpiryTimer = setInterval(cleanupExpiredChatMessages, 60 * 60 * 1000);
  chatExpiryTimer.unref();
});
