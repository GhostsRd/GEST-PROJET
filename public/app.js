(() => {
  const DAYS = ["Lun", "Mar", "Mer", "Jeu", "Ven", "Sam", "Dim"];
  const PALETTE = ["#ef4444", "#f59e0b", "#0284c7", "#10b981", "#8b5cf6", "#ec4899"];
  const INITIAL_SCENE_VIEWBOX = { x: 0, y: 0, width: 920, height: 760 };
  const SCENE_WORKSPACE_VIEWS = {
    development: {
      label: "Développement",
      description: "Poste de développement et tableau de code mis en avant."
    },
    support: {
      label: "Support",
      description: "Espace d’assistance et ordinateur portable mis en avant."
    },
    infrastructure: {
      label: "Infrastructure",
      description: "Baie de serveurs et équipements réseau mis en avant."
    }
  };
  const WORKSPACE_STATIONS = {
    support: {
      label: "Support",
      seats: [{ x: 610, y: 420 }, { x: 610, y: 450 }, { x: 540, y: 430 }]
    },
    development: {
      label: "Développement",
      seats: [{ x: 540, y: 390 }, { x: 680, y: 390 }, { x: 820, y: 390 }, { x: 750, y: 435 }, { x: 610, y: 435 }]
    },
    infrastructure: {
      label: "Infrastructure",
      seats: [{ x: 450, y: 435 }, { x: 450, y: 465 }, { x: 510, y: 435 }]
    },
    management: {
      label: "Pilotage",
      seats: [{ x: 850, y: 435 }, { x: 850, y: 465 }]
    },
    trainee: {
      label: "Formation",
      seats: [{ x: 280, y: 420 }, { x: 400, y: 420 }, { x: 340, y: 440 }]
    }
  };
  const AVATAR_ACTIVITIES = {
    tablet: {
      label: "consulte une tablette",
      optionLabel: "📱 Consulte une tablette",
      symbol: "📱",
      color: "#0284c7",
      x: 20,
      y: -4
    },
    keys: {
      label: "porte un trousseau de clés",
      optionLabel: "🔑 Porte un trousseau de clés",
      symbol: "🔑",
      color: "#d97706",
      x: 20,
      y: -4
    },
    wrench: {
      label: "répare avec une clé",
      optionLabel: "🔧 Répare avec une clé",
      symbol: "🔧",
      color: "#ea580c",
      x: 20,
      y: -4
    },
    headset: {
      label: "assure le support avec un casque",
      optionLabel: "🎧 Assure le support avec un casque",
      symbol: "🎧",
      color: "#7c3aed",
      x: 0,
      y: -45
    },
    computer: {
      label: "travaille sur un ordinateur",
      optionLabel: "💻 Travaille sur un ordinateur",
      symbol: "💻",
      color: "#0f766e",
      x: 20,
      y: -4
    },
    none: {
      label: "marche sans équipement",
      optionLabel: "🚶 Marche sans équipement",
      symbol: "",
      color: "",
      x: 0,
      y: 0
    }
  };
  let sceneViewBox = { ...INITIAL_SCENE_VIEWBOX };
  let sceneWorkspaceView = "development";
  let calendarView = "week";
  let calendarDate = new Date();
  let calendarMemberFilter = "all";
  let taskScopeFilter = "all";
  let memberProgressSequence = 0;
  let csrfToken = "";
  let adminAccounts = [];
  let authScreen = "login";
  let authToken = "";

  const INITIAL_STATE = {
    theme: "light",
    uiMode: "cartoon",
    voice: true,
    tv: false,
    page: "scene",
    dayFilter: "all",
    activeMemberId: "u1",
    announcingMemberId: "u1",
    live: {
      tag: "RAPPEL LIVE",
      text: "Ajoutez une heure précise (ex. 14:30) sur une tâche pour déclencher un rappel automatique."
    },
    members: [
      { id: "u1", name: "Léo", team: "Équipe 42\"–50\"", tableName: "Table A1", color: PALETTE[0] },
      { id: "u2", name: "Chloé", team: "Équipe 55\"–65\"", tableName: "Table B2", color: PALETTE[1] },
      { id: "u3", name: "Inès & Marc", team: "Équipe 75\"–85\"", tableName: "Table C3", color: PALETTE[2] },
      { id: "u4", name: "Famille Studio", team: "Équipe 98\"–115\"", tableName: "Table D4", color: PALETTE[3] }
    ],
    tasks: [
      { id: "tk1", project: "Affichage", title: "Vérifier l'écran 42\" - 50\"", memberId: "u1", day: "Lun", time: "09:00", done: false, lastRemindedSlot: "" },
      { id: "tk2", project: "Salon", title: "Valider la zone 55\" - 65\"", memberId: "u2", day: "Mar", time: "10:30", done: false, lastRemindedSlot: "" },
      { id: "tk3", project: "Duo", title: "Préparer le brief 75\" - 85\"", memberId: "u3", day: "Mer", time: "14:00", done: false, lastRemindedSlot: "" },
      { id: "tk4", project: "Grand Écran", title: "Tester la scène 98\" - 115\"", memberId: "u4", day: "Jeu", time: "16:00", done: false, lastRemindedSlot: "" }
    ],
    history: [
      { id: "hs1", time: "08:50", text: "Interface Node.js + Tailwind initialisée avec rappels par heure précise.", task: null }
    ]
  };

  let state = JSON.parse(JSON.stringify(INITIAL_STATE));

  function isAdmin() {
    return state.currentUser?.role === "admin";
  }

  function taskMemberIds(task) {
    const ids = Array.isArray(task?.memberIds) ? task.memberIds : [task?.memberId];
    return [...new Set(ids.filter(id => typeof id === "string" && id))];
  }

  function getWorkspaceStationForRole(roleText) {
    const role = String(roleText || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
    if (/support|gest/.test(role)) return "support";
    if (/admin|infra|reseau|sys/.test(role)) return "infrastructure";
    if (/chef|direction|management|pilotage/.test(role)) return "management";
    if (/stagiaire|stage|formation/.test(role)) return "trainee";
    return "development";
  }

  function getMemberWorkspaceStation(member) {
    if (member.workspaceStation && WORKSPACE_STATIONS[member.workspaceStation]) return member.workspaceStation;
    return getWorkspaceStationForRole(`${member.team || ""} ${member.tableName || ""}`);
  }

  function renderWorkspaceStationOptions(selectedStation) {
    return Object.entries(WORKSPACE_STATIONS).map(([value, station]) =>
      `<option value="${value}" ${selectedStation === value ? "selected" : ""}>${esc(station.label)}</option>`
    ).join("");
  }

  function taskAssignedTo(task, memberId) {
    return taskMemberIds(task).includes(memberId);
  }

  function taskMemberNames(task) {
    return taskMemberIds(task).map(id => state.members.find(member => member.id === id)?.name || "Utilisateur");
  }

  function canEditTask(task) {
    if (isAdmin() || taskAssignedTo(task, state.currentUser?.memberId)) return true;
    return (state.taskShares || []).some(share =>
      String(share.taskId) === String(task.id) && share.userId === state.currentUser?.id
    );
  }

  function tasksForCurrentScope(tasks = state.tasks) {
    if (taskScopeFilter !== "mine" || !state.currentUser?.memberId) return tasks;
    return tasks.filter(task => taskAssignedTo(task, state.currentUser.memberId));
  }

  function canDeleteTask(task) {
    return isAdmin() || (
      task.memberId === state.currentUser?.memberId &&
      taskMemberIds(task).length === 1 &&
      !task.shared &&
      !(state.taskShares || []).some(share => String(share.taskId) === String(task.id))
    );
  }

  async function apiFetch(url, options = {}) {
    const headers = new Headers(options.headers || {});
    if (csrfToken && options.method && !["GET", "HEAD"].includes(options.method.toUpperCase())) {
      headers.set("X-CSRF-Token", csrfToken);
    }
    try {
      return await fetch(url, { ...options, headers, credentials: "same-origin" });
    } catch (error) {
      if (error instanceof TypeError) {
        throw new Error("Le serveur de la plateforme ne répond pas. Vérifiez qu'il est démarré et réessayez.");
      }
      throw error;
    }
  }

  async function readApiJson(response) {
    const contentType = response.headers.get("content-type") || "";
    if (!contentType.includes("application/json")) {
      if (response.status === 404) {
        throw new Error("Le serveur Node.js actif est ancien. Arrêtez puis redémarrez-le depuis le dossier du projet.");
      }
      throw new Error(`Réponse inattendue du serveur (${response.status}).`);
    }
    try {
      return await response.json();
    } catch {
      throw new Error("Le serveur a renvoyé un JSON invalide.");
    }
  }

  function esc(s = "") {
    return String(s)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function getClockInfo() {
    const d = new Date();
    const hh = String(d.getHours()).padStart(2, "0");
    const mm = String(d.getMinutes()).padStart(2, "0");
    const ymd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
    return { hhmm: `${hh}:${mm}`, slot: `${ymd}T${hh}:${mm}` };
  }

  async function processAvatarImage(file) {
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
      throw new Error("Choisissez une image PNG, JPEG, WebP ou GIF.");
    }
    if (file.size > 5 * 1024 * 1024) {
      throw new Error("L'image ne doit pas dépasser 5 Mo.");
    }

    const objectUrl = URL.createObjectURL(file);
    const image = new Image();
    try {
      await new Promise((resolve, reject) => {
        image.onload = resolve;
        image.onerror = () => reject(new Error("Impossible de lire cette image."));
        image.src = objectUrl;
      });
      if (image.naturalWidth * image.naturalHeight > 20000000) {
        throw new Error("La résolution de l'image est trop élevée.");
      }

      const canvas = document.createElement("canvas");
      const encode = (maxSize, quality) => {
        const scale = Math.min(1, maxSize / Math.max(image.naturalWidth, image.naturalHeight));
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Impossible de traiter cette image.");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL("image/webp", quality);
      };

      let dataUrl = encode(128, 0.8);
      if (dataUrl.length > 40000) dataUrl = encode(80, 0.55);
      if (dataUrl.length > 40000) {
        throw new Error("Image trop volumineuse après compression. Choisissez une autre image.");
      }
      return dataUrl;
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  async function persistState() {
    try {
      const { currentUser, taskShares, currentMember, adminAccounts: ignoredAccounts, ...persistedState } = state;
      const payload = JSON.stringify(persistedState);
      if (payload.length > 900000) {
        throw new Error("Les données dépassent la limite de sauvegarde. Réduisez le nombre d'images.");
      }
      const response = await apiFetch("/api/state", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: payload
      });
      if (!response.ok) {
        const data = await readApiJson(response);
        throw new Error(data.error || `Le serveur a répondu avec le statut ${response.status}.`);
      }
      return true;
    } catch (error) {
      console.error("Impossible de sauvegarder l'état.", error);
      showToast(error.message || "Impossible de sauvegarder les modifications.");
      return false;
    }
  }

  async function loadServerState() {
    const res = await apiFetch("/api/state");
    if (!res.ok) throw new Error(`Impossible de charger l'espace (${res.status}).`);
    const data = await readApiJson(res);
    if (!data || !Array.isArray(data.members) || !Array.isArray(data.tasks)) {
      throw new Error("Le serveur a renvoyé un espace invalide.");
    }
    state = data;
  }

  function showToast(msg) {
    const stack = document.getElementById("toastStack");
    if (!stack) return;
    const div = document.createElement("div");
    div.className = "px-4 py-2.5 rounded-xl bg-white dark:bg-slate-900 border border-indigo-500 text-xs font-semibold shadow-lg";
    div.textContent = msg;
    stack.appendChild(div);
    setTimeout(() => div.remove(), 3500);
  }

  function renderAuthScreen(mode, token = "") {
    authScreen = mode;
    authToken = token;
    const screen = document.getElementById("authScreen");
    if (!screen) return;
    document.body.classList.remove("authenticated");
    const title = mode === "invite" ? "Activer votre espace"
      : mode === "reset" ? "Choisir un nouveau mot de passe"
        : mode === "request-reset" ? "Réinitialiser le mot de passe"
          : "Connexion à votre espace";
    let form;
    if (mode === "invite" || mode === "reset") {
      form = `
        <form id="authPasswordForm" class="mt-5 grid gap-3">
          <label class="grid gap-1 text-sm font-semibold">Nouveau mot de passe
            <input name="password" type="password" minlength="12" maxlength="256" autocomplete="new-password" required class="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900" />
          </label>
          <button class="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white" type="submit">${mode === "invite" ? "Activer mon compte" : "Enregistrer le mot de passe"}</button>
        </form>`;
    } else if (mode === "request-reset") {
      form = `
        <form id="authResetRequestForm" class="mt-5 grid gap-3">
          <label class="grid gap-1 text-sm font-semibold">Adresse e-mail
            <input name="email" type="email" autocomplete="email" required class="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900" />
          </label>
          <button class="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white" type="submit">Envoyer le lien</button>
          <button type="button" data-auth-mode="login" class="text-sm font-semibold text-indigo-700">Retour à la connexion</button>
        </form>`;
    } else {
      form = `
        <form id="authLoginForm" class="mt-5 grid gap-3">
          <label class="grid gap-1 text-sm font-semibold">Adresse e-mail
            <input name="email" type="email" autocomplete="username" required class="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900" />
          </label>
          <label class="grid gap-1 text-sm font-semibold">Mot de passe
            <input name="password" type="password" autocomplete="current-password" required class="rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900" />
          </label>
          <button class="rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white" type="submit">Se connecter</button>
          <button type="button" data-auth-mode="request-reset" class="text-sm font-semibold text-indigo-700">Mot de passe oublié ?</button>
        </form>`;
    }
    screen.innerHTML = `
      <div class="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 shadow-2xl">
        <div class="mb-1 text-xs font-extrabold uppercase tracking-wider text-indigo-600">Plateforme Animateur</div>
        <h1 class="text-2xl font-extrabold text-slate-900">${esc(title)}</h1>
        <p class="mt-2 text-sm text-slate-600">${mode === "login"
          ? "Connectez-vous pour accéder à votre espace de travail."
          : "Un mot de passe d'au moins 12 caractères est requis."}</p>
        <div id="authFeedback" class="mt-3 hidden rounded-xl bg-rose-50 p-3 text-sm text-rose-800" role="alert"></div>
        ${form}
      </div>`;
  }

  function showAuthFeedback(message, success = false) {
    const feedback = document.getElementById("authFeedback");
    if (!feedback) return;
    feedback.textContent = message;
    feedback.className = `mt-3 rounded-xl p-3 text-sm ${success ? "bg-emerald-50 text-emerald-800" : "bg-rose-50 text-rose-800"}`;
  }

  async function activateSession(user, token) {
    csrfToken = token || "";
    await loadServerState();
    state.currentUser = user;
    if (user.role !== "admin") {
      state.activeMemberId = user.memberId;
      state.announcingMemberId = user.memberId;
    }
    document.body.classList.add("authenticated");
    updateSessionControls();
    renderAll();
    checkScheduledReminders();
    const reportMonth = document.getElementById("reportMonth");
    if (reportMonth && !reportMonth.value) {
      const currentDate = new Date();
      reportMonth.value = `${currentDate.getFullYear()}-${String(currentDate.getMonth() + 1).padStart(2, "0")}`;
    }
    loadMonthlyReport();
    loadAccountProfile();
    loadAccountHistory();
    if (isAdmin()) loadAdminAccounts();
  }

  function updateSessionControls() {
    const controls = document.getElementById("userSessionControls");
    if (!controls || !state.currentUser) return;
    controls.innerHTML = `
      <span class="max-w-40 truncate text-xs font-semibold text-slate-600 dark:text-slate-300">${esc(state.currentUser.displayName)}</span>
      <button type="button" id="logoutBtn" class="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold dark:border-slate-700">Déconnexion</button>
    `;
  }

  async function loadAccountProfile() {
    try {
      const response = await apiFetch("/api/account");
      const data = await readApiJson(response);
      if (!response.ok) throw new Error(data.error || "Impossible de charger le profil.");
      const form = document.getElementById("accountProfileForm");
      if (!form) return;
      const fields = form.elements;
      fields.namedItem("displayName").value = data.user.displayName || "";
      fields.namedItem("email").value = data.user.email || "";
      fields.namedItem("name").value = data.member?.name || "";
      fields.namedItem("team").value = data.member?.team || "";
      fields.namedItem("tableName").value = data.member?.tableName || "";
      fields.namedItem("icon").value = data.member?.icon || "";
      fields.namedItem("avatarActivity").value = data.member?.avatarActivity || "tablet";
      const workspaceStation = fields.namedItem("workspaceStation");
      workspaceStation.value = getMemberWorkspaceStation(data.member || {});
      workspaceStation.dataset.manuallySelected = "false";
    } catch (error) {
      showToast(error.message || "Impossible de charger le profil.");
    }
  }

  async function loadAccountHistory() {
    const wrap = document.getElementById("accountHistoryEntries");
    if (!wrap) return;
    try {
      const response = await apiFetch("/api/account/history");
      const data = await readApiJson(response);
      if (!response.ok) throw new Error(data.error || "Impossible de charger l'historique personnel.");
      wrap.innerHTML = (data.history || []).map(event => {
        const time = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" }).format(new Date(event.timestamp));
        const text = event.type === "task-status"
          ? `"${event.taskTitle}" : ${event.fromDone ? "Terminée" : "À faire"} → ${event.toDone ? "Terminée" : "À faire"}${event.actorName ? ` · par ${event.actorName}` : ""}.`
          : event.type === "password-changed"
            ? "Mot de passe modifié."
            : event.type === "role-changed"
              ? `Rôle modifié : ${event.details?.from} → ${event.details?.to}.`
            : `Profil mis à jour${event.details?.displayName ? ` : ${event.details.displayName}` : ""}.`;
        return `<div class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800/70"><span class="mr-2 rounded-full bg-indigo-100 px-2 py-0.5 font-bold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">${esc(time)}</span>${esc(text)}</div>`;
      }).join("") || `<p class="text-xs text-slate-500">Aucune activité personnelle enregistrée.</p>`;
    } catch (error) {
      wrap.textContent = error.message || "Impossible de charger l'historique personnel.";
    }
  }

  async function loadAdminAccounts() {
    if (!isAdmin()) return;
    try {
      const response = await apiFetch("/api/admin/users");
      if (!response.ok) throw new Error(`Chargement des comptes impossible (${response.status}).`);
      const data = await readApiJson(response);
      adminAccounts = Array.isArray(data.users) ? data.users : [];
      state.adminAccounts = adminAccounts;
      renderAdminAccounts();
      renderWeekPage();
    } catch (error) {
      console.error("Impossible de charger les comptes.", error);
      showToast(error.message);
    }
  }

  function renderAdminAccounts() {
    const panel = document.getElementById("adminAccountsPanel");
    const list = document.getElementById("adminAccountsList");
    const memberSelect = document.getElementById("inviteMemberId");
    if (!panel || !list || !memberSelect) return;
    panel.classList.toggle("hidden", !isAdmin());
    if (!isAdmin()) return;
    memberSelect.innerHTML = state.members.map(member =>
      `<option value="${esc(member.id)}">${esc(member.name)} — ${esc(member.tableName || member.team)}</option>`
    ).join("");
    list.innerHTML = adminAccounts.map(user => {
      const member = state.members.find(item => item.id === user.memberId);
      const status = user.isActive ? "Actif" : "Invitation en attente / désactivé";
      const stationLabel = member ? WORKSPACE_STATIONS[getMemberWorkspaceStation(member)].label : "Aucun poste associé";
      const action = user.role === "user" && user.isActive
        ? `<button type="button" data-deactivate-user="${esc(user.id)}" class="rounded-lg bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800">Désactiver</button>`
        : user.role === "user"
          ? `<button type="button" data-invite-user="${esc(user.id)}" class="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-bold text-indigo-800">Renvoyer l'invitation</button>`
          : "";
      const reassignForm = user.role === "user" ? `<form data-reassign-user="${esc(user.id)}" class="flex flex-wrap items-center gap-1">
        <select name="memberId" class="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800">
          ${state.members.map(item => `<option value="${esc(item.id)}" ${item.id === user.memberId ? "selected" : ""}>${esc(item.name)}</option>`).join("")}
        </select>
        <button type="submit" class="rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold dark:border-slate-700">Réaffecter</button>
      </form>` : "";
      const roleForm = user.isActive && user.id !== state.currentUser?.id ? `<form data-role-user="${esc(user.id)}" class="flex items-center gap-1">
        <select name="role" class="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800">
          <option value="user" ${user.role === "user" ? "selected" : ""}>Utilisateur</option>
          <option value="admin" ${user.role === "admin" ? "selected" : ""}>Administrateur</option>
        </select>
        <button type="submit" class="rounded-lg border border-slate-300 px-2 py-1 text-xs font-bold dark:border-slate-700">Changer le rôle</button>
      </form>` : "";
      return `<div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
        <div><strong class="text-sm">${esc(user.displayName)}</strong><div class="text-xs text-slate-500">${esc(user.email)} · ${esc(member ? member.name : user.role)} · ${esc(stationLabel)} · ${status}</div></div>
        <div class="flex flex-wrap items-center gap-2">${reassignForm}${roleForm}${action}</div>
      </div>`;
    }).join("") || `<p class="text-xs text-slate-500">Aucun compte utilisateur.</p>`;
  }

  function showAccountLinkScreen() {
    const params = new URLSearchParams(location.hash.slice(1));
    const inviteToken = params.get("invite");
    const resetToken = params.get("reset");
    if (!inviteToken && !resetToken) return false;
    history.replaceState(null, "", location.pathname);
    renderAuthScreen(inviteToken ? "invite" : "reset", inviteToken || resetToken);
    return true;
  }

  async function initializeAuthentication() {
    if (showAccountLinkScreen()) return;
    try {
      const response = await apiFetch("/api/auth/me");
      const data = await readApiJson(response);
      if (!data.user) {
        renderAuthScreen("login");
        return;
      }
      await activateSession(data.user, data.csrfToken);
    } catch (error) {
      renderAuthScreen("login");
      showAuthFeedback(error.message || "Impossible de vérifier la session.");
    }
  }

  function sayFr(text) {
    if (!state.voice || !text || !("speechSynthesis" in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utt = new SpeechSynthesisUtterance(text);
      utt.lang = "fr-FR";
      window.speechSynthesis.speak(utt);
    } catch (_) {}
  }

  function pushHistory(text, task = null) {
    const { hhmm } = getClockInfo();
    state.history.unshift({
      id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      time: hhmm,
      text,
      task
    });
    if (state.history.length > 150) state.history.length = 150;
  }

  function triggerTurn(memberId, customMessage = "", badgeLabel = "") {
    const member = state.members.find(m => m.id === memberId) || state.members[0];
    if (!member) return;
    state.activeMemberId = member.id;
    state.announcingMemberId = member.id;
    const pending = state.tasks.filter(t => taskAssignedTo(t, member.id) && !t.done);
    const msg = customMessage || `Rappel pour ${member.name} (${member.tableName || member.team}) : ${pending[0] ? pending[0].title : "Aucune tâche en attente"}`;
    state.live = {
      tag: badgeLabel || `TOUR DE ${member.name.toUpperCase()}`,
      text: msg
    };
    pushHistory(msg, null);
    persistState();
    renderAll();
    sayFr(msg);
  }

  function stepNextTurn() {
    if (state.members.length === 0) return;
    const idx = state.members.findIndex(m => m.id === state.announcingMemberId);
    const next = state.members[(idx + 1 + state.members.length) % state.members.length];
    triggerTurn(next.id);
  }

  function checkScheduledReminders() {
    const { hhmm, slot } = getClockInfo();
    const clockEl = document.getElementById("clockDisplay");
    if (clockEl) clockEl.textContent = hhmm;

    let triggeredTask = null;
    for (const tk of state.tasks) {
      if (!tk.done && tk.time && tk.time === hhmm && tk.lastRemindedSlot !== slot) {
        tk.lastRemindedSlot = slot;
        triggeredTask = tk;
        break;
      }
    }

    if (triggeredTask) {
      const owner = state.members.find(m => m.id === triggeredTask.memberId) || state.members[0];
      const msg = `Rappel à ${hhmm} pour ${owner ? owner.name : "l'équipe"} : ${triggeredTask.title}`;
      showToast(msg);
      triggerTurn(owner ? owner.id : "", msg, `RAPPEL ${hhmm}`);
    }
    updateSceneTooltips();
  }

  function applyModes() {
    document.documentElement.setAttribute("data-theme", state.theme === "dark" ? "dark" : "light");
    document.documentElement.setAttribute("data-ui", state.uiMode === "classic" ? "classic" : "cartoon");
    document.body.classList.toggle("tv-mode", Boolean(state.tv));

    const tBtn = document.getElementById("themeToggleBtn");
    if (tBtn) tBtn.textContent = state.theme === "light" ? "🌙 Thème : Clair" : "☀️ Thème : Sombre";

    const uBtn = document.getElementById("uiModeToggleBtn");
    if (uBtn) uBtn.textContent = state.uiMode === "cartoon" ? "🎨 Style : Dessin animé" : "📐 Style : Classique";

    const vBtn = document.getElementById("voiceToggleBtn");
    if (vBtn) vBtn.textContent = state.voice ? "🔊 Voix FR : ON" : "🔇 Voix FR : OFF";

    const tvBtn = document.getElementById("tvToggleBtn");
    if (tvBtn) tvBtn.textContent = state.tv ? "📺 Quitter Mode TV" : "📺 Mode TV";

    document.querySelectorAll(".nav-btn").forEach(b => {
      const active = b.dataset.nav === state.page;
      b.className = active
        ? "nav-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white"
        : "nav-btn px-3 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-800 border border-slate-300 dark:border-slate-700";
    });

    document.querySelectorAll("[data-section]").forEach(sec => {
      sec.classList.toggle("hidden", sec.dataset.section !== state.page);
    });
  }

  function renderSelects() {
    const selectableMembers = state.members;
    const opts = selectableMembers.map(m => `<option value="${esc(m.id)}">${esc(m.name)} • ${esc(m.tableName || m.team)}</option>`).join("");
    const activeSel = document.getElementById("activeUserSelect");
    const weekSel = document.getElementById("wMember");
    const scopeSelect = document.getElementById("taskScopeFilter");

    if (activeSel) {
      activeSel.innerHTML = opts || `<option value="">—</option>`;
      if (selectableMembers.some(m => m.id === state.activeMemberId)) {
        activeSel.value = state.activeMemberId;
      } else if (selectableMembers[0]) {
        state.activeMemberId = selectableMembers[0].id;
        activeSel.value = state.activeMemberId;
      }
    }
    if (weekSel) {
      weekSel.innerHTML = opts || `<option value="">—</option>`;
      const defaultAssignee = isAdmin() ? state.activeMemberId : state.currentUser?.memberId;
      const selectedId = selectableMembers.some(m => m.id === defaultAssignee)
        ? defaultAssignee
        : selectableMembers.some(m => m.id === state.activeMemberId)
        ? state.activeMemberId
        : selectableMembers[0]?.id;
      Array.from(weekSel.options).forEach(option => { option.selected = option.value === selectedId; });
    }
    if (scopeSelect) scopeSelect.value = taskScopeFilter;
    document.getElementById("createUserForm")?.classList.toggle("hidden", !isAdmin());
    document.getElementById("adminAccountsPanel")?.classList.toggle("hidden", !isAdmin());
  }

  function renderSceneSvgAndTokens() {
    const teamTasks = state.tasks;
    renderSceneWorkspaceView();
    renderTeamProgressSvg(teamTasks);
    renderSceneMembers();
    renderMemberTokens();
    renderTeamProgressSummary(teamTasks);
  }

  function renderSceneWorkspaceView() {
    const view = SCENE_WORKSPACE_VIEWS[sceneWorkspaceView] || SCENE_WORKSPACE_VIEWS.development;
    const sceneSvg = document.getElementById("membersSceneSvg");
    if (sceneSvg) {
      sceneSvg.dataset.workspaceView = sceneWorkspaceView;
      sceneSvg.setAttribute("aria-label", `Espace de travail ${view.label.toLowerCase()} en illustration isométrique`);
    }
    document.querySelectorAll("#workspaceViewButtons [data-workspace-view]").forEach(button => {
      const selected = button.dataset.workspaceView === sceneWorkspaceView;
      button.setAttribute("aria-pressed", String(selected));
      button.classList.toggle("bg-teal-700", selected);
      button.classList.toggle("text-white", selected);
      button.classList.toggle("border-teal-700", selected);
    });
    const description = document.getElementById("workspaceViewDescription");
    if (description) description.textContent = view.description;
  }

  function renderTeamProgressSvg(teamTasks) {
    const completedTeamTasks = teamTasks.filter(task => task.done).length;
    const teamStepWidth = Math.min(28, 250 / Math.max(1, teamTasks.length));
    const teamStepHeight = Math.min(28, 320 / Math.max(1, teamTasks.length));
    let teamStairsProfile = "M 68 560";
    for (let step = 0; step < teamTasks.length; step += 1) {
      const x = 68 + step * teamStepWidth;
      const top = 560 - (step + 1) * teamStepHeight;
      teamStairsProfile += ` L ${x} ${top} L ${x + teamStepWidth} ${top}`;
    }
    teamStairsProfile += ` L ${68 + teamTasks.length * teamStepWidth} 560 Z`;
    const teamStairs = teamTasks.map((task, step) => {
      const x = 68 + step * teamStepWidth;
      const y = 560 - (step + 1) * teamStepHeight;
      return `<path d="M ${x} ${y} H ${x + teamStepWidth}" stroke="${step < completedTeamTasks ? "#0f766e" : "#f8fafc"}" stroke-width="4" stroke-linecap="round" />`;
    }).join("");
    const teamProgressLayer = document.getElementById("svgTeamProgressLayer");
    if (teamProgressLayer) {
      const markerX = 82 + completedTeamTasks * teamStepWidth;
      const markerY = 560 - completedTeamTasks * teamStepHeight - 24;
      teamProgressLayer.innerHTML = `
        ${teamTasks.length ? `<path d="${teamStairsProfile}" fill="url(#teamSteps)" fill-opacity="0.82" stroke="#0f766e" stroke-width="2" />${teamStairs}` : ""}
        <path d="M 68 560 H 96" stroke="#0f766e" stroke-width="4" stroke-linecap="round" />
        <g class="team-progress-marker" transform="translate(${markerX}, ${markerY})">
          <circle class="team-marker-pulse" cx="0" cy="0" r="18" fill="none" stroke="#0f766e" stroke-width="3" />
          <circle cx="0" cy="0" r="17" fill="#0f766e" stroke="#f8fafc" stroke-width="3" />
          <circle cx="-5" cy="-3" r="4" fill="#f8fafc" />
          <circle cx="5" cy="-3" r="4" fill="#f8fafc" />
          <path d="M -11 8 Q -10 1 -5 2 Q 0 2 0 8 M 0 8 Q 1 2 5 2 Q 10 1 11 8" fill="none" stroke="#f8fafc" stroke-width="2" stroke-linecap="round" />
        </g>
      `;
    }
  }

  function showMemberTaskProgress(task) {
    const layer = document.getElementById("svgTransferLayer");
    const route = document.getElementById("teamWorkRoute");
    const member = state.members.find(item => item.id === task.memberId);
    if (!layer || !route || !member) return;
    const progressId = ++memberProgressSequence;
    const routePath = route.getAttribute("d");
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const avatarColor = /^#[\da-f]{6}$/i.test(member.color || "") ? member.color : "#4f46e5";
    const initials = member.name.trim().slice(0, 2).toUpperCase();
    const runnerPosition = reducedMotion ? "translate(814 505)" : "translate(188 510)";
    layer.innerHTML = `
      <path class="team-transfer-route" d="${esc(routePath)}" fill="none" />
      <g class="member-progress-runner" data-member-id="${esc(member.id)}" role="img" aria-label="${esc(member.name)} avance sur le parcours après la tâche : ${esc(task.title)}" transform="${runnerPosition}">
        <title>${esc(member.name)} avance sur le parcours après la tâche : ${esc(task.title)}</title>
        <ellipse cy="25" rx="20" ry="6" fill="#0f172a" opacity="0.24" />
        <path d="M -8 2 L -12 17 M 8 2 L 12 17" fill="none" stroke="${avatarColor}" stroke-width="5" stroke-linecap="round" />
        <rect x="-10" y="-13" width="20" height="22" rx="7" fill="${avatarColor}" stroke="#ffffff" stroke-width="2" />
        <circle cy="-23" r="11" fill="#fde68a" stroke="#334155" stroke-width="2" />
        <text y="-19" text-anchor="middle" fill="#0f172a" font-size="9" font-weight="900">${esc(member.icon || initials)}</text>
        <rect x="-51" y="-54" width="102" height="18" rx="8" fill="#ffffff" stroke="${avatarColor}" stroke-width="1.5" />
        <text y="-42" text-anchor="middle" fill="#0f172a" font-size="8.5" font-weight="900">${esc(member.name)} · TERMINÉ</text>
      </g>
    `;
    if (!reducedMotion) {
      const runner = layer.querySelector(".member-progress-runner");
      const routeLength = route.getTotalLength();
      const startedAt = performance.now();
      const moveMember = now => {
        if (memberProgressSequence !== progressId || !runner?.isConnected) return;
        const progress = Math.min(1, (now - startedAt) / 2600);
        const point = route.getPointAtLength(routeLength * progress);
        runner.setAttribute("transform", `translate(${point.x} ${point.y})`);
        if (progress < 1) window.requestAnimationFrame(moveMember);
      };
      window.requestAnimationFrame(moveMember);
    }
    window.setTimeout(() => {
      if (memberProgressSequence === progressId) layer.innerHTML = "";
    }, 3200);
  }

  function renderSceneMembers() {
    const svgLayer = document.getElementById("svgMembersLayer");
    if (svgLayer) {
      const stationSeats = new Map();
      svgLayer.innerHTML = state.members.map(m => {
        const stationId = getMemberWorkspaceStation(m);
        const station = WORKSPACE_STATIONS[stationId];
        const seatIndex = stationSeats.get(stationId) || 0;
        stationSeats.set(stationId, seatIndex + 1);
        const seat = station.seats[seatIndex % station.seats.length];
        const seatRow = Math.floor(seatIndex / station.seats.length);
        const coord = { x: seat.x + (seatRow % 2 ? 10 : 0), y: seat.y + seatRow * 15 };
        const workDelay = `${-((seatIndex % 5) * 0.18)}s`;
        const isAnn = m.id === state.announcingMemberId;
        const isSel = m.id === state.activeMemberId;
        const initials = m.name.trim().slice(0, 2).toUpperCase();
        const activity = AVATAR_ACTIVITIES[m.avatarActivity] || AVATAR_ACTIVITIES.tablet;
        const activityVisual = activity.symbol
          ? `<g transform="translate(${activity.x} ${activity.y})" aria-hidden="true"><g class="avatar-tool-motion"><circle r="10" fill="#ffffff" stroke="${activity.color}" stroke-width="2" /><text y="4" text-anchor="middle" font-size="12">${esc(activity.symbol)}</text></g></g>`
          : "";
        const tooltip = `${getMemberCurrentTaskTooltip(m)} Table associée : ${m.tableName || m.team}.`;
        const avatarFace = m.avatarImage
          ? `<image href="${esc(m.avatarImage)}" x="-11" y="-36" width="22" height="22" preserveAspectRatio="xMidYMid slice" clip-path="url(#memberAvatarClip)" />`
          : `<text x="0" y="-21" text-anchor="middle" fill="#0f172a" font-size="15" font-weight="800">${esc(m.icon || initials)}</text>`;

        return `
          <g class="avatar-anim-group" role="button" tabindex="0" aria-label="${esc(tooltip)}" data-pick-member="${esc(m.id)}" data-avatar-activity="${esc(m.avatarActivity || "tablet")}" data-workspace-station="${stationId}" data-workstate="working" transform="translate(${coord.x} ${coord.y})">
           <title>${esc(tooltip)}</title>
            <ellipse cx="0" cy="30" rx="25" ry="8" fill="${isAnn ? "#0f766e" : "#475569"}" opacity="${isAnn ? "0.35" : "0.2"}" />
            <path d="M -8 3 L -12 20 M 8 3 L 12 20" fill="none" stroke="${esc(m.color || PALETTE[0])}" stroke-width="5" stroke-linecap="round" />
            <g class="avatar-working-upper" style="--work-delay:${workDelay}">
              <path class="avatar-work-arm" d="M -10 -10 L -19 0" fill="none" stroke="${esc(m.color || PALETTE[0])}" stroke-width="5" stroke-linecap="round" />
              <path class="avatar-work-arm avatar-work-arm-right" d="M 10 -10 L 19 0" fill="none" stroke="${esc(m.color || PALETTE[0])}" stroke-width="5" stroke-linecap="round" />
              <rect x="-11" y="-14" width="22" height="25" rx="8" fill="${esc(m.color || PALETTE[0])}" stroke="${isSel ? "#0f766e" : "#ffffff"}" stroke-width="${isSel ? "2.5" : "1.5"}" />
              <g class="avatar-work-head">
                <circle cx="0" cy="-25" r="12" fill="#fde68a" stroke="#334155" stroke-width="2" />
                ${avatarFace}
              </g>
              ${activityVisual}
              <circle class="avatar-live-halo" cx="14" cy="-37" r="5" fill="#22c55e" opacity="0.35" />
              <circle class="station-status-light" cx="14" cy="-37" r="3" fill="#16a34a" stroke="#ffffff" stroke-width="1" />
            </g>
            <rect x="-56" y="34" width="112" height="34" rx="10" fill="#ffffff" stroke="${isAnn ? "#0f766e" : "#cbd5e1"}" stroke-width="${isAnn ? "2.5" : "1"}" />
            <text x="0" y="47" text-anchor="middle" fill="#0f172a" font-size="9" font-weight="800">${esc(m.name)}</text>
            <text x="0" y="60" text-anchor="middle" fill="#0f766e" font-size="7.5" font-weight="900">${esc(station.label.toUpperCase())}${isAnn ? " · À TOI !" : ""}</text>
          </g>
        `;
      }).join("");
    }
  }

  function renderMemberTokens() {
    const tokenBar = document.getElementById("memberTokensBar");
    if (tokenBar) {
      tokenBar.innerHTML = state.members.map(m => {
        const isSel = m.id === state.activeMemberId;
        const isAnn = m.id === state.announcingMemberId;
        const station = WORKSPACE_STATIONS[getMemberWorkspaceStation(m)].label;
        return `
          <button type="button" data-pick-member="${esc(m.id)}" title="${esc(m.name)} · ${esc(station)}" aria-label="${esc(m.name)}, poste ${esc(station)}" class="inline-flex h-8 w-8 items-center justify-center rounded-full text-[10px] font-extrabold border ${isSel ? "border-indigo-500 bg-indigo-100 text-indigo-900 dark:bg-indigo-950/60 dark:text-indigo-100" : "border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"} ${isAnn ? "ring-2 ring-amber-500" : ""}">
            <span>${esc(m.icon || m.name.trim().slice(0, 2).toUpperCase())}</span>
          </button>
        `;
      }).join("");
    }
  }

  function renderTeamProgressSummary(teamTasks) {
    const completedTeamTasks = teamTasks.filter(task => task.done).length;
    const progressSummary = document.getElementById("teamProgressSummary");
    if (progressSummary) {
      const progressPercent = teamTasks.length ? Math.round(completedTeamTasks * 100 / teamTasks.length) : 0;
      const summary = teamTasks.length
        ? `${completedTeamTasks}/${teamTasks.length} tâches validées`
        : "0 tâche validée";
      progressSummary.innerHTML = `
        <div class="p-3 rounded-2xl bg-teal-50 dark:bg-teal-950/40 border border-teal-200 dark:border-teal-900">
          <div class="flex flex-wrap items-center justify-between gap-2 mb-2">
            <strong class="text-xs font-extrabold text-teal-900 dark:text-teal-100">Avancement collectif</strong>
            <span class="text-xs font-bold text-teal-800 dark:text-teal-200">${esc(summary)}</span>
          </div>
          <div class="h-2.5 overflow-hidden rounded-full bg-white dark:bg-slate-900" role="progressbar" aria-label="Progression collective des tâches" aria-valuenow="${progressPercent}" aria-valuemin="0" aria-valuemax="100">
            <div class="h-full rounded-full bg-teal-600 transition-all duration-500" style="width:${progressPercent}%"></div>
          </div>
        </div>
      `;
    }
  }

  function getMemberCurrentTaskTooltip(member) {
    const now = new Date();
    const currentDay = DAYS[(now.getDay() + 6) % 7];
    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const memberTasksToday = state.tasks.filter(task =>
      taskAssignedTo(task, member.id) && task.day === currentDay
    );
    const todaysTasks = memberTasksToday
      .filter(task => task.time && !task.done)
      .sort((a, b) => a.time.localeCompare(b.time));
    const turnNote = member.id === state.announcingMemberId ? " C'est son tour : il avance avec l'équipe !" : "";
    const activity = AVATAR_ACTIVITIES[member.avatarActivity || "tablet"] || AVATAR_ACTIVITIES.tablet;
    const activityNote = ` Activité choisie : ${activity.label}. Poste fixe : ${WORKSPACE_STATIONS[getMemberWorkspaceStation(member)].label}.`;
    const currentTask = todaysTasks.filter(task => task.time <= currentTime).pop();
    if (currentTask) {
      return `${member.name} — En cours depuis ${currentTask.time} : ${currentTask.title}.${turnNote}${activityNote}`;
    }
    const nextTask = todaysTasks.find(task => task.time > currentTime);
    if (nextTask) {
      return `${member.name} — À venir à ${nextTask.time} : ${nextTask.title}.${turnNote}${activityNote}`;
    }
    return `${member.name} — Aucune tâche planifiée aujourd'hui.${turnNote}${activityNote}`;
  }

  function updateSceneTooltips() {
    const svgLayer = document.getElementById("svgMembersLayer");
    if (!svgLayer) return;
    const avatars = new Map(
      Array.from(svgLayer.querySelectorAll("[data-pick-member]"))
        .map(node => [node.dataset.pickMember, node])
    );
    state.members.forEach(member => {
      const avatar = avatars.get(member.id);
      const title = avatar?.querySelector("title");
      if (!title) return;
      const tooltip = getMemberCurrentTaskTooltip(member);
      title.textContent = tooltip;
      avatar.setAttribute("aria-label", tooltip);
    });
  }

  function renderFocusedTasks() {
    const focusedMemberId = taskScopeFilter === "mine" ? state.currentUser?.memberId : state.activeMemberId;
    const member = state.members.find(m => m.id === focusedMemberId) || state.members[0];
    const nameEl = document.getElementById("focusedName");
    const subEl = document.getElementById("focusedSub");
    const countEl = document.getElementById("focusedCount");
    const listEl = document.getElementById("focusedTasksContainer");
    const { hhmm } = getClockInfo();

    if (!member) {
      if (nameEl) nameEl.textContent = "Aucun membre";
      if (subEl) subEl.textContent = "Ajoutez un utilisateur dans Utilisateurs & Tables.";
      if (countEl) countEl.textContent = "0 tâche";
      if (listEl) listEl.innerHTML = "";
      return;
    }

    const items = tasksForCurrentScope(state.tasks.filter(t => taskAssignedTo(t, member.id)));
    if (nameEl) nameEl.textContent = `${member.name} — ${member.tableName || "Table"}`;
    if (subEl) subEl.textContent = member.team;
    if (countEl) countEl.textContent = `${items.length} tâche(s)`;

    if (listEl) {
      if (items.length === 0) {
        listEl.innerHTML = `<p class="text-xs text-slate-500 dark:text-slate-400">Aucune tâche dans la table de ${esc(member.name)}.</p>`;
        return;
      }
      listEl.innerHTML = items.map(t => {
        const isDueNow = !t.done && t.time && t.time === hhmm;
        return `
          <div class="p-3 rounded-xl border ${isDueNow ? "bg-amber-50 dark:bg-amber-950/40 border-amber-500" : "bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700"} ${t.done ? "opacity-60" : ""}">
            <div class="flex items-center justify-between gap-2">
              <label class="flex items-center gap-2 cursor-pointer text-xs font-bold">
                <input type="checkbox" data-toggle-tk="${esc(t.id)}" ${t.done ? "checked" : ""} ${canEditTask(t) ? "" : "disabled"} />
                <span class="${t.done ? "line-through" : ""}">${esc(t.title)}</span>
              </label>
              <div class="flex items-center gap-1">
                ${t.time ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">⏰ ${esc(t.time)}</span>` : ""}
                <span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">${esc(t.day)}</span>
              </div>
            </div>
            <div class="flex items-center justify-between gap-2 mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span>${esc(t.project)}</span>
              <div class="flex gap-1.5">
                ${canEditTask(t) ? `<button type="button" data-say-tk="${esc(t.id)}" class="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 font-semibold">Rappeler</button>` : ""}
                ${canDeleteTask(t) ? `<button type="button" data-del-tk="${esc(t.id)}" class="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 font-semibold">Suppr.</button>` : ""}
              </div>
            </div>
            ${renderTaskAssigneeControl(t)}
          </div>
        `;
      }).join("");
    }
  }

  function renderUsersPage() {
    const wrap = document.getElementById("allUsersList");
    if (!wrap) return;
    renderAdminAccounts();
    wrap.innerHTML = state.members.map((m, idx) => {
      const userTasks = tasksForCurrentScope(state.tasks.filter(t => taskAssignedTo(t, m.id)));
      const canManageMember = isAdmin() || m.id === state.currentUser?.memberId;
      const tLabel = m.tableName || `Table ${idx + 1}`;
      const avatar = m.avatarImage
        ? `<img src="${esc(m.avatarImage)}" alt="" class="h-10 w-10 rounded-full object-cover border border-slate-300 dark:border-slate-600" />`
        : `<span class="h-10 w-10 rounded-full flex items-center justify-center bg-indigo-100 dark:bg-indigo-950 border border-slate-300 dark:border-slate-600 text-lg">${esc(m.icon || m.name.trim().slice(0, 2).toUpperCase())}</span>`;
      const rowsHtml = userTasks.length === 0
        ? `<tr><td colspan="4" class="px-3 py-2.5 text-xs text-slate-400">Aucune ligne dans ${esc(tLabel)}</td></tr>`
        : userTasks.map(t => `
            <tr class="border-t border-slate-200 dark:border-slate-700">
              <td class="px-3 py-2 text-xs">
                <input type="checkbox" data-toggle-tk="${esc(t.id)}" ${t.done ? "checked" : ""} ${canEditTask(t) ? "" : "disabled"} class="mr-1.5" />
                <span class="${t.done ? "line-through opacity-60" : ""}">${esc(t.title)}</span>
              </td>
              <td class="px-3 py-2 text-xs">${t.time ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200 font-bold">⏰ ${esc(t.time)}</span>` : "—"}</td>
              <td class="px-3 py-2 text-xs"><span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-bold">${esc(t.day)}</span></td>
              <td class="px-3 py-2 text-xs text-right">
                ${canDeleteTask(t) ? `<button type="button" data-del-tk="${esc(t.id)}" class="px-2 py-0.5 rounded bg-slate-200 dark:bg-slate-700 font-bold">✕</button>` : ""}
              </td>
            </tr>
          `).join("");

      return `
        <div class="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 flex flex-col gap-3">
          <div class="flex flex-wrap items-center justify-between gap-2">
            <div class="flex items-center gap-3">
              ${avatar}
              <div>
                <strong class="text-sm font-bold">${esc(m.name)}</strong>
                <p class="text-xs text-slate-500 dark:text-slate-400">${esc(m.team)} • <span class="font-bold text-emerald-600 dark:text-emerald-400">${esc(tLabel)}</span></p>
              </div>
            </div>
            <div class="flex gap-1.5">
              ${canManageMember ? `<button type="button" data-go-turn="${esc(m.id)}" class="px-2.5 py-1 rounded-xl text-xs font-bold bg-indigo-600 text-white">Annoncer tour</button>` : ""}
              ${isAdmin() ? `<button type="button" data-del-user="${esc(m.id)}" class="px-2.5 py-1 rounded-xl text-xs font-bold bg-slate-200 dark:bg-slate-700">Retirer</button>` : ""}
            </div>
          </div>

          ${canManageMember ? `<form data-user-avatar-form="${esc(m.id)}" class="flex flex-wrap items-end gap-2">
            <label class="flex-1 min-w-32 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Icône ou initiales
              <input type="text" name="avatarIcon" maxlength="8" value="${esc(m.icon || "")}" placeholder="🙂" class="mt-1 w-full px-2.5 py-1.5 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700" />
            </label>
            <label class="flex-1 min-w-52 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Activité de l'avatar
              <select name="avatarActivity" class="mt-1 w-full px-2.5 py-1.5 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700">
                ${Object.entries(AVATAR_ACTIVITIES).map(([value, activity]) => `<option value="${value}" ${(m.avatarActivity || "tablet") === value ? "selected" : ""}>${esc(activity.optionLabel)}</option>`).join("")}
              </select>
            </label>
            <label class="flex-1 min-w-40 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Poste fixe dans le bureau IT
              <select name="workspaceStation" class="mt-1 w-full px-2.5 py-1.5 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700">
                ${renderWorkspaceStationOptions(getMemberWorkspaceStation(m))}
              </select>
            </label>
            <label class="flex-1 min-w-40 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Remplacer par une image
              <input type="file" name="avatarImage" accept="image/png,image/jpeg,image/webp,image/gif" class="mt-1 w-full text-xs" />
            </label>
            ${m.avatarImage ? `<label class="flex items-center gap-1 text-[11px]"><input type="checkbox" name="removeAvatarImage" /> Retirer l'image</label>` : ""}
            <button type="submit" class="px-2.5 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700">Enregistrer l'avatar</button>
          </form>` : ""}
          ${canManageMember ? `<p class="m-0 -mt-2 text-[10px] text-slate-500 dark:text-slate-400">Le poste fixe détermine sa zone dans le bureau IT; les avatars n'y bougent qu'à la validation d'une tâche.</p>` : ""}

          ${canManageMember ? `<form data-target-user="${esc(m.id)}" class="user-table-add-form grid grid-cols-1 sm:grid-cols-12 gap-2">
            <input type="text" name="taskTitle" placeholder="Tâche dans ${esc(tLabel)}..." required class="sm:col-span-5 px-2.5 py-1.5 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700" />
            <select name="taskDay" class="sm:col-span-2 px-2 py-1.5 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700">
              <option value="Lun">Lun</option>
              <option value="Mar">Mar</option>
              <option value="Mer">Mer</option>
              <option value="Jeu">Jeu</option>
              <option value="Ven">Ven</option>
              <option value="Sam">Sam</option>
              <option value="Dim">Dim</option>
            </select>
            <input type="time" name="taskTime" class="sm:col-span-3 px-2 py-1.5 rounded-xl text-xs bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700" />
            <button type="submit" class="sm:col-span-2 px-2.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white">+ Ligne</button>
          </form>` : ""}

          <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <table class="w-full text-left border-collapse">
              <thead class="bg-slate-100 dark:bg-slate-800 text-[11px] uppercase text-slate-500">
                <tr>
                  <th class="px-3 py-2">Tâche (${esc(tLabel)})</th>
                  <th class="px-3 py-2">Heure</th>
                  <th class="px-3 py-2">Jour</th>
                  <th class="px-3 py-2 text-right">Action</th>
                </tr>
              </thead>
              <tbody>${rowsHtml}</tbody>
            </table>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderTaskShareControl(task) {
    if (!isAdmin()) return "";
    const activeUsers = adminAccounts.filter(user => user.role === "user" && user.isActive);
    const sharedUsers = new Set((state.taskShares || [])
      .filter(share => String(share.taskId) === String(task.id))
      .map(share => share.userId));
    return `
      <details class="mt-2 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
        <summary class="cursor-pointer text-[11px] font-bold text-indigo-700 dark:text-indigo-300">Partager cette tâche</summary>
        <form data-share-task="${esc(task.id)}" class="mt-2 grid gap-2">
          ${activeUsers.length ? activeUsers.map(user => `
            <label class="flex items-center gap-2 text-xs">
              <input type="checkbox" name="userIds" value="${esc(user.id)}" ${sharedUsers.has(user.id) ? "checked" : ""} />
              ${esc(user.displayName)} <span class="text-slate-500">(${esc(user.email)})</span>
            </label>
          `).join("") : `<span class="text-xs text-slate-500">Aucun compte utilisateur actif.</span>`}
          <button type="submit" class="justify-self-start rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white">Enregistrer le partage</button>
        </form>
      </details>`;
  }

  function renderTaskAssigneeControl(task) {
    if (!isAdmin() && task.memberId !== state.currentUser?.memberId) return "";
    const assigned = new Set(taskMemberIds(task));
    return `
      <details class="mt-2 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
        <summary class="cursor-pointer text-[11px] font-bold text-indigo-700 dark:text-indigo-300">Ajouter / retirer des membres</summary>
        <form data-task-assignees="${esc(task.id)}" class="mt-2 grid gap-2">
          <select name="memberIds" multiple size="3" class="w-full rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900">
            ${state.members.map(member => `<option value="${esc(member.id)}" ${assigned.has(member.id) ? "selected" : ""}>${esc(member.name)} — ${esc(member.tableName || member.team)}</option>`).join("")}
          </select>
          <span class="text-[10px] text-slate-500">Ctrl (ou Cmd) + clic pour plusieurs membres. Le membre responsable reste affecté.</span>
          <button type="submit" class="justify-self-start rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white">Enregistrer les membres</button>
        </form>
      </details>`;
  }

  function renderWeekPage() {
    const filterBar = document.getElementById("weekDayFilter");
    if (filterBar) {
      filterBar.innerHTML = ["all", ...DAYS].map(d => `
        <button type="button" data-day-pill="${esc(d)}" class="px-3 py-1 rounded-xl text-xs font-bold border ${state.dayFilter === d ? "bg-indigo-600 text-white border-indigo-600" : "bg-slate-100 dark:bg-slate-800 border-slate-300 dark:border-slate-700"}">
          ${d === "all" ? "Tous" : esc(d)}
        </button>
      `).join("");
    }

    renderCalendar();

    const list = document.getElementById("weekTasksList");
    if (!list) return;
    const filtered = tasksForCurrentScope().filter(t => state.dayFilter === "all" || t.day === state.dayFilter);
    if (filtered.length === 0) {
      list.innerHTML = `<p class="text-xs text-slate-500 dark:text-slate-400">Aucune tâche pour ce jour.</p>`;
      return;
    }

    list.innerHTML = filtered.map(t => {
      const owners = taskMemberNames(t);
      const owner = state.members.find(m => m.id === t.memberId);
      const tLabel = owner ? (owner.tableName || owner.team) : "Équipe";
      return `
        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col gap-2 ${t.done ? "opacity-60" : ""}">
          <div class="flex items-center justify-between gap-2">
            <label class="flex items-center gap-2 cursor-pointer text-xs font-bold">
              <input type="checkbox" data-toggle-tk="${esc(t.id)}" ${t.done ? "checked" : ""} ${canEditTask(t) ? "" : "disabled"} />
              <span class="${t.done ? "line-through" : ""}">${esc(t.title)}</span>
            </label>
            <div class="flex items-center gap-1">
              ${t.time ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">⏰ ${esc(t.time)}</span>` : ""}
              <span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">${esc(t.day)}</span>
            </div>
          </div>
          <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>${esc(t.project)} • ${esc(owners.join(", ") || (owner ? owner.name : "Équipe"))} (${esc(tLabel)})</span>
            ${canEditTask(t) ? `<button type="button" data-say-tk="${esc(t.id)}" class="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-[11px] font-semibold">Rappeler</button>` : ""}
          </div>
          ${renderTaskAssigneeControl(t)}
          ${renderTaskShareControl(t)}
        </div>
      `;
    }).join("");
  }

  function getDateKey(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, "0");
    const day = String(date.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  }

  function getWeekStart(date) {
    const start = new Date(date.getFullYear(), date.getMonth(), date.getDate());
    start.setDate(start.getDate() - (start.getDay() + 6) % 7);
    return start;
  }

  function renderCalendar() {
    const calendar = document.getElementById("taskCalendar");
    const period = document.getElementById("calendarPeriod");
    const memberSelect = document.getElementById("calendarMemberFilter");
    if (!calendar || !period || !memberSelect) return;

    const hasUnassignedTasks = state.tasks.some(task =>
      !taskMemberIds(task).some(id => state.members.some(member => member.id === id))
    );
    memberSelect.innerHTML = `<option value="all">Tous</option>${hasUnassignedTasks ? `<option value="unassigned">Sans utilisateur</option>` : ""}${state.members.map(member =>
      `<option value="${esc(member.id)}">${esc(member.name)}</option>`
    ).join("")}`;
    if (calendarMemberFilter !== "all" && calendarMemberFilter !== "unassigned" && !state.members.some(member => member.id === calendarMemberFilter)) {
      calendarMemberFilter = "all";
    }
    memberSelect.value = calendarMemberFilter;
    document.querySelectorAll(".calendar-view-btn").forEach(button => {
      const active = button.dataset.calendarView === calendarView;
      button.className = active
        ? "calendar-view-btn px-3 py-1.5 rounded-xl text-xs font-bold border bg-indigo-600 text-white border-indigo-600"
        : "calendar-view-btn px-3 py-1.5 rounded-xl text-xs font-bold border bg-white dark:bg-slate-900 border-slate-300 dark:border-slate-700";
      button.setAttribute("aria-pressed", String(active));
    });

    let firstDate;
    let visibleMonth = null;
    if (calendarView === "month") {
      visibleMonth = calendarDate.getMonth();
      const monthStart = new Date(calendarDate.getFullYear(), calendarDate.getMonth(), 1);
      firstDate = getWeekStart(monthStart);
      period.textContent = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" }).format(calendarDate);
    } else {
      firstDate = getWeekStart(calendarDate);
      const lastDate = new Date(firstDate);
      lastDate.setDate(firstDate.getDate() + 6);
      const format = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });
      period.textContent = `${format.format(firstDate)} – ${format.format(lastDate)} ${lastDate.getFullYear()}`;
    }

    const todayKey = getDateKey(new Date());
    const weekdayLabels = DAYS.map(day => `<div class="px-1 py-1 text-center text-[10px] sm:text-xs font-bold text-slate-500">${day}</div>`).join("");
    const dayCount = calendarView === "month" ? 42 : 7;
    const daysHtml = Array.from({ length: dayCount }, (_, index) => {
      const date = new Date(firstDate);
      date.setDate(firstDate.getDate() + index);
      const dateKey = getDateKey(date);
      const tasks = state.tasks.filter(task =>
        DAYS[(date.getDay() + 6) % 7] === task.day &&
        (taskScopeFilter !== "mine" || taskAssignedTo(task, state.currentUser?.memberId)) &&
        (calendarMemberFilter === "all" ||
          (calendarMemberFilter === "unassigned"
            ? !taskMemberIds(task).some(id => state.members.some(member => member.id === id))
            : taskAssignedTo(task, calendarMemberFilter)))
      );
      const isOutsideMonth = visibleMonth !== null && date.getMonth() !== visibleMonth;
      const taskHtml = tasks.map(task => {
        const owners = taskMemberNames(task);
        const owner = state.members.find(member => member.id === task.memberId);
        return `
          <label class="flex items-start gap-1 p-1 rounded-lg text-[10px] leading-tight cursor-pointer ${task.done ? "opacity-55 line-through" : "bg-indigo-100 dark:bg-indigo-950/70"}" title="${esc(task.title)} — ${esc(owners.join(", ") || (owner ? owner.name : "Utilisateur"))}${task.time ? `, ${esc(task.time)}` : ""}">
            <input type="checkbox" data-toggle-tk="${esc(task.id)}" ${task.done ? "checked" : ""} ${canEditTask(task) ? "" : "disabled"} class="mt-0.5 shrink-0" />
            <span class="min-w-0 break-words">${task.time ? `<strong>${esc(task.time)}</strong> ` : ""}${esc(task.title)}<span class="block text-slate-500 dark:text-slate-400">${esc(owners.join(", ") || "Sans utilisateur")}</span></span>
          </label>
        `;
      }).join("");
      return `
        <div class="min-h-24 sm:min-h-28 p-1 sm:p-1.5 rounded-xl border ${dateKey === todayKey ? "border-indigo-500 ring-1 ring-indigo-300" : "border-slate-200 dark:border-slate-700"} ${isOutsideMonth ? "opacity-45" : "bg-white dark:bg-slate-900"}">
          <div class="mb-1 text-right text-[10px] sm:text-xs font-bold">${date.getDate()}</div>
          <div class="flex flex-col gap-1">${taskHtml}</div>
        </div>
      `;
    }).join("");

    calendar.innerHTML = `${weekdayLabels}${daysHtml}`;
  }

  function renderHistoryPage() {
    const wrap = document.getElementById("historyEntries");
    if (!wrap) return;
    document.getElementById("clearHistBtn")?.classList.toggle("hidden", !isAdmin());
    if (state.history.length === 0) {
      wrap.innerHTML = `<p class="text-xs text-slate-500 dark:text-slate-400">Aucun événement enregistré.</p>`;
      return;
    }
    wrap.innerHTML = state.history.map(h => `
      <div class="px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-2">
        <div class="text-xs">
          <span class="px-2 py-0.5 rounded-full ${h.type === "task-status" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200" : "bg-slate-200 dark:bg-slate-700"} font-bold mr-2">${esc(h.timestamp ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" }).format(new Date(h.timestamp)) : h.time)}</span>
          ${h.type === "task-status" ? `<span class="mr-1 font-bold">Statut</span>` : ""}
          <span>${esc(h.text)}</span>
        </div>
        ${h.task ? `<button type="button" data-restore-id="${esc(h.id)}" class="px-2.5 py-1 rounded-lg bg-indigo-600 text-white text-xs font-bold">Restaurer</button>` : ""}
      </div>
    `).join("");
  }

  async function loadMonthlyReport() {
    const monthInput = document.getElementById("reportMonth");
    const summary = document.getElementById("monthlySummary");
    if (!monthInput || !summary) return;
    const month = monthInput.value;
    if (!month) return;
    try {
      const response = await apiFetch(`/api/reports/monthly?month=${encodeURIComponent(month)}`);
      const data = await readApiJson(response);
      if (!response.ok) throw new Error(data.error || "Impossible de charger le bilan.");
      const exportButton = document.getElementById("exportMonthlyHistory");
      if (exportButton) exportButton.href = `/api/history/export.csv?month=${encodeURIComponent(month)}`;
      summary.innerHTML = `
        <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <div class="rounded-xl bg-white p-3 dark:bg-slate-900"><strong class="block text-xl">${data.tasksTracked}</strong><span class="text-xs text-slate-500">Tâches suivies</span></div>
          <div class="rounded-xl bg-white p-3 dark:bg-slate-900"><strong class="block text-xl">${data.completedThisMonth}</strong><span class="text-xs text-slate-500">Terminées ce mois</span></div>
          <div class="rounded-xl bg-white p-3 dark:bg-slate-900"><strong class="block text-xl">${data.openTasks}</strong><span class="text-xs text-slate-500">En cours</span></div>
          <div class="rounded-xl bg-white p-3 dark:bg-slate-900"><strong class="block text-xl">${data.reopenedThisMonth}</strong><span class="text-xs text-slate-500">Réouvertes ce mois</span></div>
        </div>
        <div class="mt-3 grid gap-2">
          ${data.byMember.map(member => `
            <div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-900">
              <strong>${esc(member.memberName)}</strong>
              <span>${member.completedThisMonth} terminée(s) · ${member.openTasks} en cours · ${member.createdThisMonth} créée(s)</span>
            </div>
          `).join("") || `<p class="text-xs text-slate-500">Aucune activité pour ce mois.</p>`}
        </div>`;
    } catch (error) {
      summary.textContent = error.message || "Impossible de charger le bilan.";
    }
  }

  function renderLive() {
    const b = document.getElementById("liveBadge");
    const t = document.getElementById("liveText");
    if (b) b.textContent = state.live.tag || "RAPPEL LIVE";
    if (t) t.textContent = state.live.text || "";
  }

  function renderAll() {
    applyModes();
    renderSelects();
    renderLive();
    renderSceneSvgAndTokens();
    renderFocusedTasks();
    renderUsersPage();
    renderWeekPage();
    renderHistoryPage();
  }

  function selectActiveMember(memberId) {
    if (!state.members.some(member => member.id === memberId)) return;
    state.activeMemberId = memberId;
    persistState();
    renderSelects();
    renderSceneSvgAndTokens();
    renderFocusedTasks();
  }

  function wireEvents() {
    const bindRoleStationSuggestion = (roleInput, stationSelect) => {
      if (!roleInput || !stationSelect) return;
      stationSelect.dataset.manuallySelected = "false";
      stationSelect.addEventListener("change", () => {
        stationSelect.dataset.manuallySelected = "true";
      });
      roleInput.addEventListener("input", () => {
        if (stationSelect.dataset.manuallySelected !== "true") {
          stationSelect.value = getWorkspaceStationForRole(roleInput.value);
        }
      });
    };
    bindRoleStationSuggestion(
      document.querySelector('#accountProfileForm input[name="team"]'),
      document.querySelector('#accountProfileForm select[name="workspaceStation"]')
    );
    bindRoleStationSuggestion(
      document.getElementById("uTeam"),
      document.getElementById("uWorkspaceStation")
    );

    window.addEventListener("hashchange", showAccountLinkScreen);

    document.getElementById("accountProfileForm")?.addEventListener("submit", async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const data = new FormData(form);
      const imageInput = form.elements.namedItem("avatarImage");
      let avatarImage;
      try {
        if (imageInput.files?.[0]) avatarImage = await processAvatarImage(imageInput.files[0]);
      } catch (error) {
        showToast(error.message || "Impossible d'utiliser cette image.");
        return;
      }
      const payload = {
        displayName: data.get("displayName"),
        name: data.get("name"),
        team: data.get("team"),
        tableName: data.get("tableName"),
        icon: data.get("icon"),
        avatarActivity: data.get("avatarActivity"),
        workspaceStation: data.get("workspaceStation")
      };
      if (avatarImage !== undefined) payload.avatarImage = avatarImage;
      else if (data.get("removeAvatarImage") === "on") payload.avatarImage = "";
      const newPassword = data.get("newPassword");
      if (newPassword) {
        payload.currentPassword = data.get("currentPassword");
        payload.newPassword = newPassword;
      }
      try {
        const response = await apiFetch("/api/account", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const result = await readApiJson(response);
        if (!response.ok) throw new Error(result.error || "Impossible d'enregistrer le profil.");
        state.currentUser = result.user;
        if (result.member) {
          state.members = state.members.map(member => member.id === result.member.id ? result.member : member);
          state.currentMember = result.member;
        }
        form.elements.namedItem("currentPassword").value = "";
        form.elements.namedItem("newPassword").value = "";
        imageInput.value = "";
        form.elements.namedItem("removeAvatarImage").checked = false;
        updateSessionControls();
        renderAll();
        await loadAccountProfile();
        await loadAccountHistory();
        if (isAdmin()) await loadAdminAccounts();
        showToast("Profil mis à jour.");
      } catch (error) {
        showToast(error.message || "Impossible d'enregistrer le profil.");
      }
    });

    document.addEventListener("click", async (event) => {
      const modeButton = event.target.closest("[data-auth-mode]");
      if (modeButton) {
        renderAuthScreen(modeButton.dataset.authMode);
        return;
      }
      if (event.target.closest("#logoutBtn")) {
        try {
          await apiFetch("/api/auth/logout", { method: "POST" });
        } catch (error) {
          console.error("La déconnexion côté serveur a échoué.", error);
        }
        csrfToken = "";
        adminAccounts = [];
        state = JSON.parse(JSON.stringify(INITIAL_STATE));
        renderAuthScreen("login");
      }
    });

    document.addEventListener("submit", async (event) => {
      const loginForm = event.target.closest("#authLoginForm");
      const passwordForm = event.target.closest("#authPasswordForm");
      const resetRequestForm = event.target.closest("#authResetRequestForm");
      const inviteForm = event.target.closest("#inviteUserForm");
      const reassignForm = event.target.closest("[data-reassign-user]");
      const roleForm = event.target.closest("[data-role-user]");
      const shareForm = event.target.closest("[data-share-task]");
      const assigneeForm = event.target.closest("[data-task-assignees]");
      if (loginForm) {
        event.preventDefault();
        const formData = new FormData(loginForm);
        try {
          const response = await apiFetch("/api/auth/login", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: formData.get("email"), password: formData.get("password") })
          });
          const data = await readApiJson(response);
          if (!response.ok) throw new Error(data.error || "Connexion impossible.");
          await activateSession(data.user, data.csrfToken);
        } catch (error) {
          showAuthFeedback(error.message || "Connexion impossible.");
        }
        return;
      }
      if (passwordForm) {
        event.preventDefault();
        const formData = new FormData(passwordForm);
        const endpoint = authScreen === "invite" ? "/api/auth/accept-invite" : "/api/auth/reset-password";
        const payload = { token: authToken, password: formData.get("password") };
        try {
          const response = await apiFetch(endpoint, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
          });
          const data = await readApiJson(response);
          if (!response.ok) throw new Error(data.error || "Impossible de modifier le mot de passe.");
          if (data.user) {
            await activateSession(data.user, data.csrfToken);
          } else {
            renderAuthScreen("login");
            showAuthFeedback(data.message || "Mot de passe mis à jour.", true);
          }
        } catch (error) {
          showAuthFeedback(error.message || "Impossible de modifier le mot de passe.");
        }
        return;
      }
      if (resetRequestForm) {
        event.preventDefault();
        const formData = new FormData(resetRequestForm);
        try {
          const response = await apiFetch("/api/auth/request-reset", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ email: formData.get("email") })
          });
          const data = await readApiJson(response);
          if (!response.ok) throw new Error(data.error || "Impossible d'envoyer le lien.");
          showAuthFeedback(data.message, true);
        } catch (error) {
          showAuthFeedback(error.message || "Impossible d'envoyer le lien.");
        }
        return;
      }
      if (inviteForm) {
        event.preventDefault();
        const formData = new FormData(inviteForm);
        try {
          const response = await apiFetch("/api/admin/users", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              displayName: formData.get("displayName"),
              email: formData.get("email"),
              memberId: formData.get("memberId")
            })
          });
          const data = await readApiJson(response);
          if (!response.ok) throw new Error(data.error || "Invitation impossible.");
          inviteForm.reset();
          await loadAdminAccounts();
          const feedback = document.getElementById("inviteFeedback");
          if (feedback) {
            feedback.innerHTML = data.developmentInviteUrl
              ? `Invitation créée. Lien de développement : <a class="break-all font-bold underline" href="${esc(data.developmentInviteUrl)}">${esc(data.developmentInviteUrl)}</a>`
              : "Invitation envoyée par e-mail.";
            feedback.classList.remove("hidden");
          }
        } catch (error) {
          showToast(error.message || "Invitation impossible.");
        }
        return;
      }
      if (reassignForm) {
        event.preventDefault();
        const memberId = new FormData(reassignForm).get("memberId");
        try {
          const response = await apiFetch(`/api/admin/users/${encodeURIComponent(reassignForm.dataset.reassignUser)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ memberId })
          });
          const data = await readApiJson(response);
          if (!response.ok) throw new Error(data.error || "Réaffectation impossible.");
          await loadAdminAccounts();
          showToast("Compte réaffecté.");
        } catch (error) {
          showToast(error.message || "Réaffectation impossible.");
        }
        return;
      }
      if (roleForm) {
        event.preventDefault();
        const role = new FormData(roleForm).get("role");
        try {
          const response = await apiFetch(`/api/admin/users/${encodeURIComponent(roleForm.dataset.roleUser)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ role })
          });
          const data = await readApiJson(response);
          if (!response.ok) throw new Error(data.error || "Changement de rôle impossible.");
          await loadAdminAccounts();
          showToast("Rôle du compte mis à jour.");
        } catch (error) {
          showToast(error.message || "Changement de rôle impossible.");
        }
        return;
      }
      if (assigneeForm) {
        event.preventDefault();
        const task = state.tasks.find(item => String(item.id) === assigneeForm.dataset.taskAssignees);
        if (!task) return;
        const previousIds = taskMemberIds(task);
        const selectedIds = [...assigneeForm.querySelectorAll('option:checked')].map(option => option.value);
        task.memberIds = [...new Set([task.memberId, ...selectedIds])];
        const saved = await persistState();
        if (!saved) task.memberIds = previousIds;
        renderAll();
        if (saved) showToast("Membres affectés à la tâche mis à jour.");
        return;
      }
      if (shareForm) {
        event.preventDefault();
        const userIds = [...shareForm.querySelectorAll('input[name="userIds"]:checked')].map(input => input.value);
        try {
          const response = await apiFetch(`/api/admin/task-shares/${encodeURIComponent(shareForm.dataset.shareTask)}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ userIds })
          });
          const data = await readApiJson(response);
          if (!response.ok) throw new Error(data.error || "Impossible d'enregistrer les partages.");
          state.taskShares = (state.taskShares || []).filter(share => String(share.taskId) !== shareForm.dataset.shareTask)
            .concat(data.shares || []);
          renderWeekPage();
          showToast("Partage de tâche mis à jour.");
        } catch (error) {
          showToast(error.message || "Impossible d'enregistrer les partages.");
        }
      }
    });

    document.getElementById("loadMonthlyReportBtn")?.addEventListener("click", loadMonthlyReport);
    document.getElementById("reportMonth")?.addEventListener("change", loadMonthlyReport);
    document.getElementById("reportMonth")?.addEventListener("change", (event) => {
      const exportButton = document.getElementById("exportMonthlyHistory");
      if (exportButton && event.target.value) {
        exportButton.href = `/api/history/export.csv?month=${encodeURIComponent(event.target.value)}`;
      }
    });

    document.addEventListener("click", async (event) => {
      const deactivate = event.target.closest("[data-deactivate-user]");
      const inviteAgain = event.target.closest("[data-invite-user]");
      if (!deactivate && !inviteAgain) return;
      if (deactivate && !confirm("Désactiver ce compte et fermer toutes ses sessions ?")) return;
      try {
        const url = deactivate
          ? `/api/admin/users/${encodeURIComponent(deactivate.dataset.deactivateUser)}`
          : `/api/admin/users/${encodeURIComponent(inviteAgain.dataset.inviteUser)}/invite`;
        const response = await apiFetch(url, {
          method: deactivate ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(deactivate ? { active: false } : {})
        });
        const data = await readApiJson(response);
        if (!response.ok) throw new Error(data.error || "Modification du compte impossible.");
        if (data.developmentInviteUrl) {
          const feedback = document.getElementById("inviteFeedback");
          if (feedback) {
            feedback.innerHTML = `Invitation prête. Lien de développement : <a class="break-all font-bold underline" href="${esc(data.developmentInviteUrl)}">${esc(data.developmentInviteUrl)}</a>`;
            feedback.classList.remove("hidden");
          }
        }
        await loadAdminAccounts();
      } catch (error) {
        showToast(error.message || "Modification du compte impossible.");
      }
    });

    const sceneSvg = document.getElementById("membersSceneSvg");
    if (sceneSvg) {
      let pointerId = null;
      let lastPointerX = 0;
      let lastPointerY = 0;
      let dragStartX = 0;
      let dragStartY = 0;
      let didDrag = false;
      let suppressClick = false;

      const updateViewBox = () => {
        sceneSvg.setAttribute(
          "viewBox",
          `${sceneViewBox.x} ${sceneViewBox.y} ${sceneViewBox.width} ${sceneViewBox.height}`
        );
      };

      sceneSvg.addEventListener("pointerdown", (event) => {
        if (event.button !== 0 || pointerId !== null) return;
        pointerId = event.pointerId;
        lastPointerX = dragStartX = event.clientX;
        lastPointerY = dragStartY = event.clientY;
        didDrag = false;
        sceneSvg.setPointerCapture(pointerId);
        event.preventDefault();
      });

      sceneSvg.addEventListener("pointermove", (event) => {
        if (event.pointerId !== pointerId) return;
        const bounds = sceneSvg.getBoundingClientRect();
        if (!bounds.width || !bounds.height) return;

        const deltaX = event.clientX - lastPointerX;
        const deltaY = event.clientY - lastPointerY;
        if (Math.abs(event.clientX - dragStartX) > 3 || Math.abs(event.clientY - dragStartY) > 3) {
          didDrag = true;
        }
        sceneViewBox.x -= deltaX * sceneViewBox.width / bounds.width;
        sceneViewBox.y -= deltaY * sceneViewBox.height / bounds.height;
        lastPointerX = event.clientX;
        lastPointerY = event.clientY;
        updateViewBox();
      });

      const finishSceneDrag = (event) => {
        if (event.pointerId !== pointerId) return;
        if (sceneSvg.hasPointerCapture(pointerId)) sceneSvg.releasePointerCapture(pointerId);
        pointerId = null;
        if (didDrag) {
          suppressClick = true;
          setTimeout(() => { suppressClick = false; }, 0);
        }
      };

      sceneSvg.addEventListener("pointerup", finishSceneDrag);
      sceneSvg.addEventListener("pointercancel", finishSceneDrag);
      sceneSvg.addEventListener("click", (event) => {
        if (!suppressClick) return;
        event.preventDefault();
        event.stopPropagation();
        suppressClick = false;
      }, true);

      document.getElementById("resetSceneViewBtn")?.addEventListener("click", () => {
        sceneViewBox = { ...INITIAL_SCENE_VIEWBOX };
        updateViewBox();
      });
    }

    const scenePanel = document.getElementById("sceneCanvasPanel");
    const fullscreenBtn = document.getElementById("sceneFullscreenBtn");
    const updateFullscreenButton = () => {
      if (!fullscreenBtn) return;
      fullscreenBtn.textContent = document.fullscreenElement === scenePanel
        ? "Quitter le plein écran"
        : "⛶ Grand écran";
    };
    fullscreenBtn?.addEventListener("click", async () => {
      if (!scenePanel) return;
      try {
        if (document.fullscreenElement === scenePanel) {
          await document.exitFullscreen();
        } else {
          await scenePanel.requestFullscreen();
        }
      } catch (error) {
        console.error("Impossible de basculer en plein écran.", error);
        showToast("Le mode grand écran n'est pas disponible dans ce navigateur.");
      }
    });
    document.addEventListener("fullscreenchange", updateFullscreenButton);
    updateFullscreenButton();

    document.getElementById("scene3dToggleBtn")?.addEventListener("click", (event) => {
      if (!scenePanel) return;
      const enabled = scenePanel.classList.toggle("scene-3d-mode");
      event.currentTarget.setAttribute("aria-pressed", String(enabled));
      event.currentTarget.textContent = enabled ? "◇ Perspective 3D : activée" : "◇ Perspective 3D";
    });

    document.querySelectorAll("#workspaceViewButtons [data-workspace-view]").forEach(button => {
      button.addEventListener("click", () => {
        if (!SCENE_WORKSPACE_VIEWS[button.dataset.workspaceView]) return;
        sceneWorkspaceView = button.dataset.workspaceView;
        renderSceneWorkspaceView();
      });
    });

      document.getElementById("calendarPreviousBtn")?.addEventListener("click", () => {
        if (calendarView === "week") {
          calendarDate.setDate(calendarDate.getDate() - 7);
        } else {
          calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() - 1, 1);
        }
        renderCalendar();
      });
      document.getElementById("calendarNextBtn")?.addEventListener("click", () => {
        if (calendarView === "week") {
          calendarDate.setDate(calendarDate.getDate() + 7);
        } else {
          calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1);
        }
        renderCalendar();
      });
      document.getElementById("calendarTodayBtn")?.addEventListener("click", () => {
        calendarDate = new Date();
        renderCalendar();
      });
      document.getElementById("calendarMemberFilter")?.addEventListener("change", (event) => {
        calendarMemberFilter = event.target.value;
        renderCalendar();
      });
    document.getElementById("themeToggleBtn")?.addEventListener("click", () => {
      state.theme = state.theme === "light" ? "dark" : "light";
      persistState();
      applyModes();
      showToast(state.theme === "dark" ? "Thème sombre activé" : "Thème clair activé");
    });

    document.getElementById("uiModeToggleBtn")?.addEventListener("click", () => {
      state.uiMode = state.uiMode === "cartoon" ? "classic" : "cartoon";
      persistState();
      applyModes();
      showToast(state.uiMode === "cartoon" ? "Style Dessin animé activé" : "Style Classique activé");
    });

    document.getElementById("voiceToggleBtn")?.addEventListener("click", () => {
      state.voice = !state.voice;
      persistState();
      applyModes();
    });

    document.getElementById("tvToggleBtn")?.addEventListener("click", () => {
      state.tv = !state.tv;
      if (state.tv) state.page = "scene";
      persistState();
      renderAll();
    });

    document.getElementById("resetStartBtn")?.addEventListener("click", () => {
      state = JSON.parse(JSON.stringify(INITIAL_STATE));
      persistState();
      renderAll();
      checkScheduledReminders();
      showToast("Réinitialisé comme au départ");
    });

    document.getElementById("activeUserSelect")?.addEventListener("change", (e) => {
      selectActiveMember(e.target.value);
    });

    document.getElementById("nextTurnBtn")?.addEventListener("click", stepNextTurn);
    document.getElementById("nextTurnBtn2")?.addEventListener("click", stepNextTurn);

    document.getElementById("lunchBtn")?.addEventListener("click", () => {
      const msg = "Il est 12h00, c'est l'heure de la pause déjeuner !";
      state.live = { tag: "PAUSE 12:00", text: msg };
      pushHistory(msg, null);
      persistState();
      renderLive();
      renderHistoryPage();
      sayFr(msg);
      showToast("Pause 12:00 annoncée");
    });

    document.getElementById("inlineTaskForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const inp = document.getElementById("inlineTaskTitle");
      const daySel = document.getElementById("inlineTaskDay");
      const timeInp = document.getElementById("inlineTaskTime");
      const title = (inp?.value || "").trim();
      const time = (timeInp?.value || "").trim();
      if (!title || !state.activeMemberId) return;
      const ownerId = isAdmin() ? state.activeMemberId : state.currentUser?.memberId;
      if (!ownerId) return;

      state.tasks.unshift({
        id: `tk_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        project: "Table active",
        title,
        memberId: ownerId,
        memberIds: [ownerId],
        day: daySel?.value || "Lun",
        time,
        done: false,
        lastRemindedSlot: ""
      });
      pushHistory(`Tâche "${title}"${time ? ` prévue à ${time}` : ""} ajoutée.`, null);
      persistState();
      inp.value = "";
      if (timeInp) timeInp.value = "";
      renderAll();
      checkScheduledReminders();
      showToast(time ? `Tâche ajoutée avec rappel à ${time}` : "Tâche ajoutée");
    });

    document.getElementById("createUserForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nInp = document.getElementById("uName");
      const tInp = document.getElementById("uTeam");
      const tbInp = document.getElementById("uTableName");
      const stationInp = document.getElementById("uWorkspaceStation");
      const iconInp = document.getElementById("uIcon");
      const avatarInp = document.getElementById("uAvatarImage");

      const name = (nInp?.value || "").trim();
      const team = (tInp?.value || "").trim() || "Équipe";
      const tableName = (tbInp?.value || "").trim() || `Table ${state.members.length + 1}`;
      if (!name) return;
      let avatarImage = "";
      try {
        if (avatarInp?.files?.[0]) avatarImage = await processAvatarImage(avatarInp.files[0]);
      } catch (error) {
        showToast(error.message || "Impossible d'utiliser cette image.");
        return;
      }

      const created = {
        id: `u_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        name,
        team,
        tableName,
        workspaceStation: stationInp?.value || "development",
        color: PALETTE[state.members.length % PALETTE.length],
        icon: (iconInp?.value || "").trim(),
        avatarImage
      };
      state.members.push(created);
      state.activeMemberId = created.id;
      pushHistory(`${name} et sa table "${tableName}" ajoutés sur la scène.`, null);
      const saved = await persistState();
      nInp.value = "";
      tInp.value = "";
      tbInp.value = "";
      if (stationInp) {
        stationInp.value = "development";
        stationInp.dataset.manuallySelected = "false";
      }
      if (iconInp) iconInp.value = "";
      if (avatarInp) avatarInp.value = "";
      state.page = "scene";
      renderAll();
      if (saved) showToast(`${name} (${tableName}) ajouté sur la scène`);
    });

    document.getElementById("createWeekTaskForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const pInp = document.getElementById("wProject");
      const tInp = document.getElementById("wTitle");
      const mSel = document.getElementById("wMember");
      const dSel = document.getElementById("wDay");
      const tmInp = document.getElementById("wTime");

      const title = (tInp?.value || "").trim();
      const time = (tmInp?.value || "").trim();
      if (!title) return;

      const selectedMemberIds = Array.from(mSel?.selectedOptions || []).map(option => option.value);
      if (!selectedMemberIds.length) {
        showToast("Sélectionnez au moins un membre pour la tâche.");
        return;
      }
      const ownerId = isAdmin() ? selectedMemberIds[0] : state.currentUser?.memberId;
      if (!ownerId) return;
      const memberIds = isAdmin()
        ? selectedMemberIds
        : [...new Set([ownerId, ...selectedMemberIds])];
      state.tasks.unshift({
        id: `tk_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        project: (pInp?.value || "").trim() || "Projet",
        title,
        memberId: ownerId,
        memberIds,
        day: dSel?.value || "Lun",
        time,
        done: false,
        lastRemindedSlot: ""
      });
      pushHistory(`Tâche hebdo "${title}"${time ? ` (${time})` : ""} ajoutée.`, null);
      persistState();
      tInp.value = "";
      if (tmInp) tmInp.value = "";
      renderAll();
      checkScheduledReminders();
      showToast(time ? `Tâche ajoutée avec rappel à ${time}` : "Tâche de la semaine ajoutée");
    });

    document.getElementById("clearHistBtn")?.addEventListener("click", () => {
      state.history = [];
      persistState();
      renderHistoryPage();
    });

    document.addEventListener("submit", async (e) => {
      const avatarForm = e.target.closest("[data-user-avatar-form]");
      if (avatarForm) {
        e.preventDefault();
        const memberId = avatarForm.dataset.userAvatarForm;
        const member = state.members.find(item => item.id === memberId);
        if (!member) return;
        const iconInput = avatarForm.querySelector('input[name="avatarIcon"]');
        const activitySelect = avatarForm.querySelector('select[name="avatarActivity"]');
        const stationSelect = avatarForm.querySelector('select[name="workspaceStation"]');
        const imageInput = avatarForm.querySelector('input[name="avatarImage"]');
        const removeImageInput = avatarForm.querySelector('input[name="removeAvatarImage"]');
        try {
          if (imageInput?.files?.[0]) {
            member.avatarImage = await processAvatarImage(imageInput.files[0]);
          } else if (removeImageInput?.checked) {
            member.avatarImage = "";
          }
          member.icon = (iconInput?.value || "").trim();
          member.avatarActivity = activitySelect?.value || "tablet";
          member.workspaceStation = stationSelect?.value || getMemberWorkspaceStation(member);
          const saved = await persistState();
          renderAll();
          if (saved) showToast(`Avatar de ${member.name} mis à jour.`);
        } catch (error) {
          console.error("Impossible de mettre à jour l'avatar.", error);
          showToast(error.message || "Impossible de mettre à jour cet avatar.");
        }
        return;
      }

      const form = e.target.closest(".user-table-add-form");
      if (!form) return;
      e.preventDefault();
      const uid = form.getAttribute("data-target-user");
      const titleInput = form.querySelector('input[name="taskTitle"]');
      const daySelect = form.querySelector('select[name="taskDay"]');
      const timeInput = form.querySelector('input[name="taskTime"]');
      const title = (titleInput?.value || "").trim();
      const time = (timeInput?.value || "").trim();
      if (!uid || !title) return;

      const member = state.members.find(m => m.id === uid);
      state.tasks.unshift({
        id: `tk_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        project: member?.tableName || "Table",
        title,
        memberId: uid,
        memberIds: [uid],
        day: daySelect?.value || "Lun",
        time,
        done: false,
        lastRemindedSlot: ""
      });
      pushHistory(`Ligne "${title}"${time ? ` à ${time}` : ""} ajoutée dans la table de ${member ? member.name : "membre"}.`, null);
      persistState();
      titleInput.value = "";
      if (timeInput) timeInput.value = "";
      renderAll();
      checkScheduledReminders();
      showToast("Ligne ajoutée à la table");
    });

    document.addEventListener("change", (e) => {
      if (e.target.id === "taskScopeFilter") {
        taskScopeFilter = e.target.value === "mine" ? "mine" : "all";
        if (taskScopeFilter === "mine") calendarMemberFilter = "all";
        renderAll();
        return;
      }
      const id = e.target.getAttribute("data-toggle-tk");
      if (id) {
        const item = state.tasks.find(x => x.id === id);
        if (item && canEditTask(item)) {
          const wasDone = item.done;
          const previousStatus = item.done ? "Terminée" : "À faire";
          item.done = Boolean(e.target.checked);
          const nextStatus = item.done ? "Terminée" : "À faire";
          const owner = state.members.find(member => member.id === item.memberId);
          const { hhmm } = getClockInfo();
          state.history.unshift({
            id: `h_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
            type: "task-status",
            taskId: item.id,
            memberId: item.memberId,
            memberIds: taskMemberIds(item),
            taskTitle: item.title,
            fromDone: !Boolean(e.target.checked),
            toDone: Boolean(e.target.checked),
            time: hhmm,
            timestamp: new Date().toISOString(),
            text: `"${item.title}" (${owner ? owner.name : "Utilisateur"}) : ${previousStatus} → ${nextStatus}.`,
            task: null
          });
          if (state.history.length > 150) state.history.length = 150;
          persistState();
          renderAll();
          if (!wasDone && item.done) showMemberTaskProgress(item);
        }
      }
    });

    document.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const avatar = e.target.closest('.avatar-anim-group[role="button"]');
      if (!avatar) return;
      e.preventDefault();
      selectActiveMember(avatar.dataset.pickMember);
    });

    document.addEventListener("click", (e) => {
      const pick = e.target.closest("[data-pick-member]");
      if (pick) {
        selectActiveMember(pick.dataset.pickMember);
        return;
      }

      const btn = e.target.closest("button");
      if (!btn) return;

      if (btn.dataset.calendarView) {
        calendarView = btn.dataset.calendarView;
        renderCalendar();
        return;
      }

      if (btn.id === "calendarPreviousBtn" || btn.id === "calendarNextBtn" || btn.id === "calendarTodayBtn") return;

      if (btn.dataset.nav) {
        state.page = btn.dataset.nav;
        persistState();
        renderAll();
        return;
      }

      if (btn.dataset.dayPill) {
        state.dayFilter = btn.dataset.dayPill;
        persistState();
        renderWeekPage();
        return;
      }

      if (btn.dataset.goTurn) {
        state.page = "scene";
        triggerTurn(btn.dataset.goTurn);
        return;
      }

      if (btn.dataset.delUser) {
        const uid = btn.dataset.delUser;
        const m = state.members.find(x => x.id === uid);
        if (adminAccounts.some(user => user.role === "user" && user.memberId === uid)) {
          showToast("Réaffectez d'abord le compte lié à ce membre.");
          return;
        }
        const linkedTasks = state.tasks.filter(task => taskAssignedTo(task, uid)).length;
        if (!confirm(`Retirer ${m ? m.name : "ce membre"} et le retirer de ${linkedTasks} tâche(s) ? L'historique déjà enregistré restera exportable.`)) return;
        state.members = state.members.filter(x => x.id !== uid);
        state.tasks = state.tasks.flatMap(task => {
          const memberIds = taskMemberIds(task).filter(id => id !== uid);
          if (!memberIds.length) return [];
          return [{ ...task, memberId: task.memberId === uid ? memberIds[0] : task.memberId, memberIds }];
        });
        if (state.activeMemberId === uid) state.activeMemberId = state.members[0] ? state.members[0].id : "";
        if (state.announcingMemberId === uid) state.announcingMemberId = state.members[0] ? state.members[0].id : "";
        if (m) pushHistory(`${m.name} et sa table retirés.`, null);
        persistState().then(async saved => {
          if (!saved) await loadServerState().catch(error => console.error("Impossible de recharger l'espace.", error));
          renderAll();
        });
        renderAll();
        return;
      }

      if (btn.dataset.sayTk) {
        const tk = state.tasks.find(x => x.id === btn.dataset.sayTk);
        if (tk && canEditTask(tk)) {
          const owner = state.members.find(x => x.id === tk.memberId);
          state.page = "scene";
          triggerTurn(
            tk.memberId,
            `Rappel pour ${owner ? owner.name : "équipe"} : ${tk.title}${tk.time ? ` à ${tk.time}` : ` (${tk.day})`}`,
            tk.time ? `RAPPEL ${tk.time}` : "RAPPEL"
          );
        }
        return;
      }

      if (btn.dataset.delTk) {
        const idx = state.tasks.findIndex(x => x.id === btn.dataset.delTk);
        if (idx !== -1 && canDeleteTask(state.tasks[idx])) {
          const [removed] = state.tasks.splice(idx, 1);
          pushHistory(`Tâche "${removed.title}" supprimée.`, removed);
          persistState();
          renderAll();
          showToast("Tâche supprimée");
        }
        return;
      }

      if (btn.dataset.restoreId) {
        const h = state.history.find(x => x.id === btn.dataset.restoreId);
        if (h && h.task) {
          state.tasks.unshift({ ...h.task, done: false, lastRemindedSlot: "" });
          h.task = null;
          pushHistory("Tâche restaurée.", null);
          persistState();
          renderAll();
          showToast("Tâche restaurée");
        }
      }
    });
  }

  document.addEventListener("DOMContentLoaded", async () => {
    wireEvents();
    await initializeAuthentication();
    setInterval(() => {
      if (document.body.classList.contains("authenticated")) checkScheduledReminders();
    }, 15000);
  });
})();
