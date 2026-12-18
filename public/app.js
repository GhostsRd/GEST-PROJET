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
  const CHAT_EMOJI_CATEGORY_LABELS = {
    faces: "Visages",
    people: "Personnes",
    nature: "Nature",
    food: "Nourriture",
    travel: "Voyages",
    activities: "Activités",
    objects: "Objets",
    symbols: "Symboles",
    flags: "Drapeaux"
  };
  const CHAT_ALLOWED_REACTIONS = ["👍", "❤️", "😂", "😮", "😢", "👏", "🎉", "🙏"];
  const CHAT_IMAGE_DATA_URL_MAX_LENGTH = 819223;
  const CHAT_EMOJI_SPECIAL_SEQUENCES = [
    "👩‍💻", "👨‍💻", "🧑‍💻", "👩‍🚀", "👨‍🚀", "🧑‍🚀",
    "👩‍⚕️", "👨‍⚕️", "🧑‍⚕️", "👩‍🏫", "👨‍🏫", "🧑‍🏫",
    "👩‍🔬", "👨‍🔬", "🧑‍🔬", "👩‍🎨", "👨‍🎨", "🧑‍🎨",
    "👩‍🍳", "👨‍🍳", "🧑‍🍳", "👩‍🚒", "👨‍🚒", "🧑‍🚒",
    "👩‍⚖️", "👨‍⚖️", "🧑‍⚖️", "👩‍🌾", "👨‍🌾", "🧑‍🌾",
    "👩‍🔧", "👨‍🔧", "🧑‍🔧", "👩‍✈️", "👨‍✈️", "🧑‍✈️",
    "👩‍🏭", "👨‍🏭", "🧑‍🏭", "👩‍💼", "👨‍💼", "🧑‍💼",
    "👩‍🎓", "👨‍🎓", "🧑‍🎓", "👩‍🎤", "👨‍🎤", "🧑‍🎤",
    "👩‍🦽", "👨‍🦽", "🧑‍🦽", "👩‍🦯", "👨‍🦯", "🧑‍🦯",
    "👨‍👩‍👧‍👦", "👨‍👩‍👧", "👨‍👩‍👦", "👨‍👩‍👦‍👦",
    "👩‍👩‍👧‍👦", "👩‍👩‍👧", "👩‍👩‍👦", "👩‍👩‍👧‍👧",
    "👨‍👨‍👧‍👦", "👨‍👨‍👧", "👨‍👨‍👦", "👨‍👨‍👦‍👦",
    "👩‍👧‍👦", "👨‍👧‍👦", "👩‍👦‍👦", "👨‍👦‍👦",
    "🧑‍🤝‍🧑", "👩‍❤️‍👩", "👨‍❤️‍👨", "👩‍❤️‍👨",
    "👩‍❤️‍💋‍👩", "👨‍❤️‍💋‍👨", "👩‍❤️‍💋‍👨",
    "🏳️‍🌈", "🏳️‍⚧️", "🏴‍☠️",
    "🏴\uDB40\uDC67\uDB40\uDC62\uDB40\uDC73\uDB40\uDC63\uDB40\uDC74\uDB40\uDC7F",
    "🏴\uDB40\uDC67\uDB40\uDC62\uDB40\uDC65\uDB40\uDC6E\uDB40\uDC67\uDB40\uDC7F"
  ];
  const TASK_SPOTLIGHT_DURATION_MS = 10000;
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
  let usersViewMode = "overview";
  let usersCurrentIndex = 0;
  let usersTaskPageSize = 10;
  const usersTaskPages = Object.create(null);
  let calendarView = "week";
  let calendarDate = new Date();
  let calendarMemberFilter = "all";
  let calendarOnCallVisible = true;
  let calendarAbsencesVisible = true;
  let calendarTeamRoutinesVisible = true;
  let editingTeamRoutineId = "";
  let dashboardPreferencesUserId = "";
  let dashboardPreferences = { background: "slate", density: "comfortable", chatDensity: "compact" };
  let calendarRotationInProgress = false;
  let lastCalendarRotationSlot = 0;
  let activeTaskSpotlight = "";
  let taskSpotlightTimeout = 0;
  let taskSpotlightSequence = 0;
  let taskScopeFilter = "all";
  let teamPipelineMemberId = "";
  let teamPipelineViewMode = "graph";
  let teamPipelineSelectedTaskId = "";
  let teamPipelineZoom = 1;
  let teamPipelineRotationFrame = 0;
  let taskBotDrafts = [];
  let taskDetailsReturnFocus = null;
  let historyCurrentPage = 0;
  let historyPageSize = 10;
  let accountHistory = [];
  let accountHistoryCurrentPage = 0;
  let accountHistoryPageSize = 10;
  let accountAvatarSavedImage = "";
  let accountAvatarPreviewOverride = null;
  let accountAvatarFilePreviewUrl = "";
  let analyticsTaskFilter = "open";
  let analyticsMemberFilter = "all";
  let chatRoomRecipientId = "";
  let chatRenderedRoomKey = "";
  let chatLatestRenderedMessageId = "";
  let chatContacts = [];
  let chatRoomRequestSequence = 0;
  let chatAccess = { authorized: false, pinConfigured: false, unlocked: false };
  let chatLockPromise = Promise.resolve(true);
  let chatLockInProgress = false;
  let chatServerLockRequired = false;
  let chatAccessGeneration = 0;
  let chatAccessRequestSequence = 0;
  let chatUnreadCount = 0;
  let chatGeneralUnread = 0;
  let chatUnreadByContact = {};
  let chatNotifications = [];
  let chatNotificationRequestInProgress = false;
  let chatPendingLockedNotificationCount = 0;
  let chatPendingImageData = "";
  let chatImageProcessingSequence = 0;
  let chatImageProcessing = false;
  const chatMessageTextById = new Map();
  const chatNotificationSeenIds = new Set();
  const CHAT_THEMES = ["classic", "ocean", "lavender", "forest", "midnight"];
  const DASHBOARD_BACKGROUNDS = ["slate", "ocean", "sage", "lavender"];
  const DASHBOARD_DENSITIES = ["comfortable", "compact"];
  let chatEmojiItems = null;
  let chatEmojiCategory = "all";
  let chatEmojiVisibleLimit = 120;
  let floatingChatIsOpen = false;
  let floatingChatOpening = false;
  let floatingChatLauncherHidden = false;
  let floatingNotesIsOpen = false;
  let teamNotes = [];
  let teamNoteEditingId = "";
  let teamNotesGeneration = 0;
  let teamNotesLoadInProgress = false;
  let teamNotesLoadFailed = false;
  let noteRemindersInProgress = false;
  let noteReminderRefreshFailed = false;
  let lastRenderedPage = "scene";
  let memberProgressSequence = 0;
  let csrfToken = "";
  let adminAccounts = [];
  let authScreen = "login";
  let authToken = "";
  let stateSaveInProgress = 0;
  let stateRefreshInProgress = false;
  let stateRefreshFailed = false;
  let compactView = false;
  let reminderMemberId = "";
  let reminderDisplayTimeout = 0;
  let reminderDisplaySequence = 0;
  let reminderPreviousViewBox = null;
  let reminderZoomViewBox = null;
  const calendarTaskPhases = new Map();
  let lastCalendarMinute = "";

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
    calendarRotationSeconds: 60,
    taskDeadlineWarningDays: 3,
    absenceColor: "#e11d48",
    onCallColor: "#d97706",
    absences: [],
    onCallRoutines: [],
    teamRoutines: [],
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

  function getMemberScenePosition(member, station, seatIndex) {
    if (member.position && Number.isFinite(member.position.x) && Number.isFinite(member.position.y)) {
      return member.position;
    }
    const seat = station.seats[seatIndex % station.seats.length];
    const seatRow = Math.floor(seatIndex / station.seats.length);
    return { x: seat.x + (seatRow % 2 ? 10 : 0), y: seat.y + seatRow * 15 };
  }

  function getMemberColor(member) {
    return /^#[\da-f]{6}$/i.test(member?.color || "") ? member.color : PALETTE[0];
  }

  function getConfiguredColor(value, fallback) {
    return /^#[\da-f]{6}$/i.test(value || "") ? value : fallback;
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

  function renderTaskDetailsButton(task, compact = false, floating = false) {
    if (!task.details) return "";
    const classes = floating
      ? "absolute right-0.5 top-0.5 z-10 grid h-4 w-4 place-items-center rounded bg-white/90 text-[9px] font-bold text-indigo-700 dark:bg-slate-900/90 dark:text-indigo-300"
      : compact
      ? "grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-slate-300 text-[11px] font-bold text-indigo-700 hover:bg-indigo-50 dark:border-slate-700 dark:text-indigo-300 dark:hover:bg-slate-800"
      : "rounded-lg border border-slate-300 px-2 py-1 text-[11px] font-semibold text-indigo-700 hover:bg-indigo-50 dark:border-slate-700 dark:text-indigo-300 dark:hover:bg-slate-800";
    return `<button type="button" data-view-task-details="${esc(task.id)}" aria-label="Voir les détails de ${esc(task.title)}" title="Voir les détails" class="${classes}">${compact ? "ⓘ" : "Détails"}</button>`;
  }

  function normalizeTaskMention(value) {
    return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim().replace(/\s+/g, " ");
  }

  function resolveTaskMention(name) {
    const normalizedName = normalizeTaskMention(name);
    const exactMatches = state.members.filter(member => normalizeTaskMention(member.name) === normalizedName);
    if (exactMatches.length === 1) return { member: exactMatches[0], ambiguous: false };
    if (exactMatches.length > 1) return { member: null, ambiguous: true };
    if (!normalizedName.includes(" ")) {
      const firstNameMatches = state.members.filter(member =>
        normalizeTaskMention(member.name).split(" ")[0] === normalizedName
      );
      if (firstNameMatches.length === 1) return { member: firstNameMatches[0], ambiguous: false };
      if (firstNameMatches.length > 1) return { member: null, ambiguous: true };
    }
    return { member: null, ambiguous: false };
  }

  function cleanTaskBotFormatting(value) {
    return String(value || "").replace(/\*\*|__|~~|`/g, "").trim();
  }

  function removeTaskBotMessageHeader(message) {
    return String(message || "")
      .replace(/^\s*[A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ0-9 .’'()-]{0,80}\s+\([^)\r\n]{1,30}\)\s+\[\d{1,2}\s*h(?:\s*\d{1,2})?\]\s*/i, "")
      .trim();
  }

  function getTaskBotMessageAuthor(message) {
    const header = String(message || "").match(/^\s*([A-Za-zÀ-ÖØ-öø-ÿ][A-Za-zÀ-ÖØ-öø-ÿ0-9 .’'-]{0,80}?)\s+\([^)\r\n]{1,30}\)\s+\[\d{1,2}\s*h(?:\s*\d{1,2})?\]/i);
    return header ? header[1].trim() : "";
  }

  function isTaskBotFooter(line) {
    return /^(?:pour information|pour info)(?:\b|\d|$)|^(?:cordialement|bonne (?:journée|soirée)|merci(?: beaucoup)?)\b/i.test(line.trim());
  }

  function isTaskBotSectionHeading(line) {
    if (/^\s*#{1,6}\s+/.test(line) || /^\s*(?:\*\*.+\*\*|__.+__)\s*$/.test(line)) return true;
    if (/^\s*[-*•]\s+/.test(line)) return false;
    const clean = cleanTaskBotFormatting(line);
    const numbered = clean.match(/^\d+[.)]\s+(.+)$/);
    if (numbered) {
      if (clean.length > 140 || /[.!?]$/.test(clean)) return false;
      const title = numbered[1];
      const action = /^(?:v[ée]rifier|pr[ée]parer|installer|remplacer|diagnostiquer|contr[oô]ler|envoyer|finaliser|traiter|suivre|relancer|planifier|effectuer|r[ée]aliser|configurer|r[ée]pondre|mettre|faire|check|prepare|install|replace|diagnose|review|send|finish|handle|follow|schedule|perform|complete|configure|respond|update|create|deliver|validate|test|repair|order|monitor)\b/i.test(title);
      return !action || /\b(?:gestion|maintenance|incident|suivi|[ée]quipement|informatique|bilan|rapport|management|equipment|operations|summary)\b/i.test(title);
    }
    return /:$/.test(clean) && clean.length <= 120;
  }

  function truncateTaskBotText(value, limit) {
    const text = String(value || "").replace(/\s+/g, " ").trim();
    if (text.length <= limit) return text;
    const boundary = text.lastIndexOf(" ", limit - 1);
    return `${text.slice(0, boundary > limit * 0.65 ? boundary : limit - 1).trimEnd()}…`;
  }

  function collectStructuredTaskBotItems(message) {
    const lines = removeTaskBotMessageHeader(message).replace(/\r\n?/g, "\n").split("\n");
    const roots = [];
    let section = "";
    let current = null;
    const stack = [];

    for (const rawLine of lines) {
      const line = rawLine.trim();
      if (!line) continue;
      if (isTaskBotFooter(cleanTaskBotFormatting(line))) {
        current = null;
        break;
      }
      if (isTaskBotSectionHeading(line)) {
        section = cleanTaskBotFormatting(line)
          .replace(/^#{1,6}\s*/, "")
          .replace(/^\d+[.)]\s*/, "")
          .replace(/:\s*$/, "")
          .trim();
        current = null;
        stack.length = 0;
        continue;
      }
      const cleanLine = cleanTaskBotFormatting(line);
      const bullet = rawLine.match(/^(\s*)(?:[-*•]|\d+[.)])\s+(.+)$/);
      if (bullet) {
        const depth = Math.floor(bullet[1].replace(/\t/g, "  ").length / 2);
        const node = { section, text: cleanTaskBotFormatting(bullet[2]), children: [] };
        const parent = depth > 0 ? stack[depth - 1] : null;
        if (parent) parent.children.push(node);
        else roots.push(node);
        const normalizedDepth = parent ? depth : 0;
        stack.length = normalizedDepth + 1;
        stack[normalizedDepth] = node;
        current = node;
        continue;
      }
      if (current) current.text = `${current.text} ${cleanLine}`;
    }

    const items = [];
    const flatten = (node, ancestors = []) => {
      const context = [...ancestors, node.text];
      if (node.children.length) {
        node.children.forEach(child => flatten(child, context));
      } else if (node.text.trim()) {
        items.push({
          section: [node.section, ...ancestors].filter(Boolean).join(" — "),
          text: node.text
        });
      }
    };
    roots.forEach(node => flatten(node));
    return items;
  }

  function parseTaskBotMessage(message, defaultMemberIds) {
    const authorName = getTaskBotMessageAuthor(message);
    const resolvedAuthor = authorName ? resolveTaskMention(authorName) : { member: null };
    const source = removeTaskBotMessageHeader(message);
    const structuredItems = collectStructuredTaskBotItems(source);
    const isStructured = structuredItems.length > 0;
    const genericSegments = source
      .replace(/\r\n?/g, "\n")
      .split("\n")
      .map(line => cleanTaskBotFormatting(line))
      .filter(line => line && !isTaskBotFooter(line) && !isTaskBotSectionHeading(line))
      .join("\n")
      .split(/\r?\n+|[;•]+|\s+(?:puis|ensuite|et puis|then|after that|next)\s+|\s+et\s+(?=@)/i)
      .map(segment => segment.replace(/^\s*(?:[-*•]|\d+[.)])\s*/, "").trim())
      .filter(Boolean);
    const items = isStructured
      ? structuredItems
      : genericSegments.map(text => ({ section: "", text }));
    if (!items.length) return { drafts: [], errors: ["Écrivez un message contenant au moins une tâche ou une puce d'action."] };
    if (items.length > 20) {
      return { drafts: [], errors: ["Le message contient plus de 20 tâches. Découpez-le en plusieurs créations."] };
    }

    const errors = [];
    const drafts = [];
    const defaultAssigneeIds = resolvedAuthor.member ? [resolvedAuthor.member.id] : (defaultMemberIds || []);
    const selectedMemberIds = [...new Set(defaultAssigneeIds.filter(id => state.members.some(member => member.id === id)))];
    items.forEach((item, index) => {
      const mentionedMemberIds = [];
      const mentionErrors = [];
      const content = cleanTaskBotFormatting(item.text)
        .replace(/@(?:\{([^}]+)\}|([A-Za-z0-9À-ÖØ-öø-ÿ._-]+))/giu, (match, fullName, shortName) => {
          const mention = (fullName || shortName || "").trim();
          const resolved = resolveTaskMention(mention);
          if (resolved.member) mentionedMemberIds.push(resolved.member.id);
          else mentionErrors.push(`@${mention}${resolved.ambiguous ? " (nom ambigu)" : ""}`);
          return " ";
        })
        .replace(/^\s*[:;,–—-]+\s*/, "")
        .replace(/\s+/g, " ")
        .trim();

      if (mentionErrors.length) {
        errors.push(`Tâche ${index + 1} : mention non reconnue ${mentionErrors.join(", ")}. Utilisez @Prénom ou @{Nom complet}.`);
        return;
      }
      if (!content) {
        errors.push(`Tâche ${index + 1} : ajoutez une description après la mention.`);
        return;
      }

      let title = content;
      let details = "";
      if (isStructured) {
        const colonIndex = content.indexOf(":");
        const label = colonIndex > 0 && colonIndex <= 100 && !/[.!?]/.test(content.slice(0, colonIndex))
          ? content.slice(0, colonIndex).trim()
          : "";
        const body = label ? content.slice(colonIndex + 1).trim() : content;
        const summary = body.replace(/^(?:suite au|à la suite de|après réception de|conformément au)\b[^,]{8,100},\s*/i, "");
        title = label
          ? `${label} — ${truncateTaskBotText(summary, 180)}`
          : truncateTaskBotText(summary, 220);
        details = [item.section, content].filter(Boolean).join("\n");
      } else {
        const detailMatch = content.match(/^([^:]{2,100}):\s+(.+)$/);
        if (detailMatch) {
          title = detailMatch[1].trim();
          details = detailMatch[2].trim();
        }
      }
      if (title.length > 500) {
        errors.push(`Tâche ${index + 1} : le titre dépasse 500 caractères.`);
        return;
      }
      if (details.length > 4000) {
        errors.push(`Tâche ${index + 1} : les détails dépassent 4 000 caractères.`);
        return;
      }

      const assignedIds = [...new Set(mentionedMemberIds.length ? mentionedMemberIds : selectedMemberIds)];
      const ownerId = isAdmin() ? assignedIds[0] : state.currentUser?.memberId;
      const memberIds = isAdmin()
        ? assignedIds
        : [...new Set([ownerId, ...assignedIds].filter(Boolean))];
      if (!ownerId || !memberIds.length) {
        errors.push(`Tâche ${index + 1} : mentionnez une personne ou sélectionnez au moins un membre.`);
        return;
      }
      if (memberIds.length > 20) {
        errors.push(`Tâche ${index + 1} : choisissez au maximum 20 membres.`);
        return;
      }
      drafts.push({ title, details, memberId: ownerId, memberIds });
    });

    return { drafts: errors.length ? [] : drafts, errors };
  }

  function renderTaskBotPreview() {
    const preview = document.getElementById("taskBotPreview");
    const submitButton = document.getElementById("weekTaskSubmitBtn");
    const detailsField = document.getElementById("weekTaskDetailsField");
    if (!preview) return;
    preview.innerHTML = taskBotDrafts.map((draft, index) => {
      const assignees = draft.memberIds
        .map(id => state.members.find(member => member.id === id)?.name)
        .filter(Boolean);
      return `<li class="rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
        <div class="flex items-start gap-2">
          <label class="min-w-0 flex-1 text-[10px] font-semibold text-slate-500">Tâche ${index + 1}
            <input type="text" data-task-bot-title="${index}" maxlength="500" value="${esc(draft.title)}" class="mt-1 w-full rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100" />
          </label>
          <button type="button" data-remove-task-bot-draft="${index}" aria-label="Retirer la tâche ${index + 1}" class="mt-4 rounded-lg px-2 py-1 text-xs font-bold text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950">Retirer</button>
        </div>
        <label class="mt-2 block text-[10px] font-semibold text-slate-500">Détails
          <textarea data-task-bot-details="${index}" maxlength="4000" rows="3" class="mt-1 w-full resize-y rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-xs text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">${esc(draft.details || "")}</textarea>
        </label>
        <p class="mb-0 mt-1 text-[10px] text-slate-500 dark:text-slate-400">Affectée à : ${esc(assignees.join(", ") || "Aucun membre")}</p>
      </li>`;
    }).join("");
    preview.classList.toggle("hidden", taskBotDrafts.length === 0);
    detailsField?.classList.toggle("hidden", taskBotDrafts.length > 0);
    if (submitButton) {
      submitButton.textContent = taskBotDrafts.length
        ? `+ Créer ${taskBotDrafts.length} brouillon${taskBotDrafts.length > 1 ? "s" : ""}`
        : "+ Brouillon";
    }
  }

  function canEditTask(task) {
    if (isAdmin() || taskAssignedTo(task, state.currentUser?.memberId)) return true;
    return (state.taskShares || []).some(share =>
      String(share.taskId) === String(task.id) && share.userId === state.currentUser?.id
    );
  }

  function openTaskDetails(taskId, trigger) {
    const task = state.tasks.find(item => String(item.id) === String(taskId));
    const modal = document.getElementById("taskDetailsModal");
    const title = document.getElementById("taskDetailsTitle");
    const meta = document.getElementById("taskDetailsMeta");
    const content = document.getElementById("taskDetailsContent");
    if (!task || !task.details || !modal || !title || !meta || !content) return;
    const owners = taskMemberNames(task);
    title.textContent = task.title;
    meta.textContent = [
      task.project,
      owners.join(", "),
      getTaskScheduleLabel(task),
      task.dueDate ? `Échéance ${formatTaskDueDate(task)}` : "",
      task.time
    ].filter(Boolean).join(" · ");
    content.textContent = task.details;
    taskDetailsReturnFocus = trigger || document.activeElement;
    modal.classList.remove("hidden");
    document.getElementById("taskDetailsCloseBtn")?.focus();
  }

  function closeTaskDetails() {
    const modal = document.getElementById("taskDetailsModal");
    if (!modal || modal.classList.contains("hidden")) return;
    modal.classList.add("hidden");
    if (taskDetailsReturnFocus?.isConnected) taskDetailsReturnFocus.focus();
    taskDetailsReturnFocus = null;
  }

  function isTaskDeployed(task) {
    return task.deployed !== false;
  }

  function canDeployTask(task) {
    return isAdmin() || task.memberId === state.currentUser?.memberId;
  }

  function canMoveTaskSchedule(task) {
    return isTaskDeployed(task) && (isAdmin() || task.memberId === state.currentUser?.memberId);
  }

  function taskReminderEnabled(task) {
    return task.reminderEnabled === undefined ? Boolean(task.time) : task.reminderEnabled;
  }

  function getWeekdayForDate(dateValue) {
    const date = new Date(`${dateValue}T12:00:00`);
    return Number.isNaN(date.getTime()) ? "" : DAYS[(date.getDay() + 6) % 7];
  }

  function getTaskScheduleLabel(task) {
    if (!task.date) return task.day || "";
    return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" })
      .format(new Date(`${task.date}T12:00:00`));
  }

  function formatTaskDueDate(task) {
    if (!task.dueDate) return "";
    return new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short", year: "numeric" })
      .format(new Date(`${task.dueDate}T12:00:00`));
  }

  function getTaskDeadlineDays(task) {
    if (!task.dueDate) return null;
    const today = getDateKey(new Date());
    return (Date.parse(`${task.dueDate}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86400000;
  }

  function renderTaskDeadline(task) {
    if (!task.dueDate) return "";
    const daysRemaining = getTaskDeadlineDays(task);
    const warningDays = Number.isInteger(state.taskDeadlineWarningDays) ? state.taskDeadlineWarningDays : 3;
    let status = "Échéance";
    let classes = "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-200";
    if (!task.done && daysRemaining < 0) {
      status = `En retard de ${Math.abs(daysRemaining)} j`;
      classes = "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-200";
    } else if (!task.done && daysRemaining === 0) {
      status = "À faire aujourd’hui";
      classes = "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-200";
    } else if (!task.done && daysRemaining <= warningDays) {
      status = `⚠ Bientôt · ${daysRemaining} j`;
      classes = "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200";
    }
    return `<span class="rounded-full px-2 py-0.5 text-[10px] font-bold ${classes}" title="Date limite : ${esc(formatTaskDueDate(task))}">${status} · ${esc(formatTaskDueDate(task))}</span>`;
  }

  function renderTaskReminderControls(task) {
    const canManageReminder = isAdmin() || task.memberId === state.currentUser?.memberId;
    if (!canManageReminder) return "";
    const enabled = taskReminderEnabled(task);
    return `
      <details class="mt-2 rounded-lg border border-slate-200 p-2 dark:border-slate-700">
        <summary class="cursor-pointer text-[11px] font-bold text-indigo-700 dark:text-indigo-300">Rappel automatique : ${enabled ? "activé" : "désactivé"}</summary>
        <div class="mt-2 flex flex-wrap items-center gap-2">
          <label class="flex items-center gap-1.5 text-[11px]">
            <input type="checkbox" data-reminder-enabled="${esc(task.id)}" ${enabled ? "checked" : ""} />
            Sonner et zoomer sur l'avatar à l'heure prévue
          </label>
          <label class="flex items-center gap-1.5 text-[11px]">
            Heure
            <input type="time" data-reminder-time="${esc(task.id)}" value="${esc(task.time || "")}" class="rounded-lg border border-slate-300 bg-white px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-900" />
          </label>
        </div>
      </details>`;
  }

  function renderTaskManagementOptions(task, includeSharing = false) {
    const controls = [
      renderTaskAssigneeControl(task),
      includeSharing ? renderTaskShareControl(task) : "",
      renderTaskReminderControls(task)
    ].filter(Boolean);
    if (!controls.length) return "";
    return `
      <details class="mt-2 rounded-lg border border-slate-200 px-2.5 py-1.5 dark:border-slate-700">
        <summary class="cursor-pointer text-[11px] font-bold text-slate-600 dark:text-slate-300">Options avancées</summary>
        <div class="grid gap-1">${controls.join("")}</div>
      </details>`;
  }

  function showAvatarReminder(memberId) {
    const member = state.members.find(item => item.id === memberId);
    const sceneSvg = document.getElementById("membersSceneSvg");
    const avatar = Array.from(document.querySelectorAll("#svgMembersLayer [data-pick-member]"))
      .find(node => node.dataset.pickMember === memberId);
    if (!member || !sceneSvg || !avatar) return;

    if (!reminderMemberId) reminderPreviousViewBox = { ...sceneViewBox };
    reminderMemberId = memberId;
    const match = avatar.getAttribute("transform")?.match(/translate\(\s*([-\d.]+)[,\s]+([-\d.]+)\s*\)/);
    if (match) {
      const width = 240;
      const height = 200;
      const centerX = Number(match[1]);
      const centerY = Number(match[2]) - 25;
      const x = Math.max(0, Math.min(920 - width, centerX - width / 2));
      const y = Math.max(0, Math.min(760 - height, centerY - height / 2));
      reminderZoomViewBox = { x, y, width, height };
      sceneViewBox = { ...reminderZoomViewBox };
      sceneSvg.setAttribute("viewBox", `${x} ${y} ${width} ${height}`);
    }

    const sequence = ++reminderDisplaySequence;
    window.clearTimeout(reminderDisplayTimeout);
    reminderDisplayTimeout = window.setTimeout(() => {
      if (sequence !== reminderDisplaySequence) return;
      reminderMemberId = "";
      if (reminderZoomViewBox && reminderPreviousViewBox
        && JSON.stringify(sceneViewBox) === JSON.stringify(reminderZoomViewBox)) {
        sceneViewBox = { ...reminderPreviousViewBox };
        sceneSvg.setAttribute("viewBox", `${sceneViewBox.x} ${sceneViewBox.y} ${sceneViewBox.width} ${sceneViewBox.height}`);
      }
      reminderPreviousViewBox = null;
      reminderZoomViewBox = null;
      renderSceneMembers();
    }, 10000);
  }

  async function deployTask(task) {
    if (!task || isTaskDeployed(task) || !canDeployTask(task)) return;
    task.deployed = true;
    if (!await persistState()) {
      try {
        await loadServerState();
      } catch (error) {
        console.error("Impossible de restaurer le brouillon après l'échec du déploiement.", error);
        showToast(error.message || "Impossible de restaurer le brouillon.");
      }
    } else {
      showToast("Tâche déployée dans le calendrier");
    }
    renderAll();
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
    return { date: ymd, hhmm: `${hh}:${mm}`, slot: `${ymd}T${hh}:${mm}` };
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

  async function processChatImage(file) {
    if (!["image/png", "image/jpeg", "image/webp", "image/gif"].includes(file.type)) {
      throw new Error("Choisissez une image PNG, JPEG, WebP ou GIF.");
    }
    if (file.size > 10 * 1024 * 1024) {
      throw new Error("La photo ne doit pas dépasser 10 Mo avant compression.");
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
        throw new Error("La résolution de la photo est trop élevée.");
      }

      const canvas = document.createElement("canvas");
      const encode = (maxSize, quality) => {
        const scale = Math.min(1, maxSize / Math.max(image.naturalWidth, image.naturalHeight));
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Impossible de traiter cette photo.");
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        return canvas.toDataURL("image/webp", quality);
      };

      let dataUrl = encode(1280, 0.82);
      if (dataUrl.length > CHAT_IMAGE_DATA_URL_MAX_LENGTH) dataUrl = encode(1024, 0.72);
      if (dataUrl.length > CHAT_IMAGE_DATA_URL_MAX_LENGTH) dataUrl = encode(800, 0.6);
      if (!dataUrl.startsWith("data:image/webp;base64,") || dataUrl.length > CHAT_IMAGE_DATA_URL_MAX_LENGTH) {
        throw new Error("Cette photo reste trop volumineuse après compression.");
      }
      return dataUrl;
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  async function persistState() {
    stateSaveInProgress += 1;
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
    } finally {
      stateSaveInProgress -= 1;
    }
  }

  async function savePresenceChanges(previousAbsences, previousRoutines, message) {
    if (await persistState()) {
      renderWeekPage();
      showToast(message);
      return true;
    }
    state.absences = previousAbsences;
    state.onCallRoutines = previousRoutines;
    try {
      await loadServerState();
    } catch (error) {
      console.error("Impossible de restaurer les présences après l'échec de sauvegarde.", error);
      showToast(error.message || "Impossible de restaurer les présences.");
    }
    renderAll();
    return false;
  }

  async function saveTeamRoutineChanges(previousRoutines, message) {
    if (await persistState()) {
      renderAll();
      showToast(message);
      return true;
    }
    state.teamRoutines = previousRoutines;
    try {
      await loadServerState();
    } catch (error) {
      console.error("Impossible de restaurer les routines après l'échec de sauvegarde.", error);
      showToast(error.message || "Impossible de restaurer les routines.");
    }
    renderAll();
    return false;
  }

  async function refreshServerState() {
    if (stateRefreshInProgress || stateSaveInProgress || document.hidden
      || !document.body.classList.contains("authenticated")) return;
    const activeElement = document.activeElement;
    if (activeElement?.matches("input, select, textarea") && activeElement.closest("form")) return;
    stateRefreshInProgress = true;
    try {
      const response = await apiFetch("/api/state");
      const data = await readApiJson(response);
      if (!response.ok) throw new Error(data.error || `Impossible d'actualiser l'espace (${response.status}).`);
      if (!data || !Array.isArray(data.members) || !Array.isArray(data.tasks)) {
        throw new Error("Le serveur a renvoyé un espace invalide.");
      }
      if (stateSaveInProgress) return;
      const hasChanges = JSON.stringify({
        members: state.members,
        memberPresence: state.memberPresence,
        tasks: state.tasks,
        calendarRotationSeconds: state.calendarRotationSeconds,
        taskDeadlineWarningDays: state.taskDeadlineWarningDays,
        currentUserChatEnabled: state.currentUser?.chatEnabled,
        absenceColor: state.absenceColor,
        onCallColor: state.onCallColor,
        absences: state.absences || [],
        onCallRoutines: state.onCallRoutines || [],
        teamRoutines: state.teamRoutines || [],
        history: state.history,
        live: state.live,
        taskShares: state.taskShares,
        announcingMemberId: state.announcingMemberId
      }) !== JSON.stringify({
        members: data.members,
        memberPresence: data.memberPresence,
        tasks: data.tasks,
        calendarRotationSeconds: data.calendarRotationSeconds,
        taskDeadlineWarningDays: data.taskDeadlineWarningDays,
        currentUserChatEnabled: data.currentUser?.chatEnabled,
        absenceColor: data.absenceColor,
        onCallColor: data.onCallColor,
        absences: data.absences || [],
        onCallRoutines: data.onCallRoutines || [],
        teamRoutines: data.teamRoutines || [],
        history: data.history,
        live: data.live,
        taskShares: data.taskShares,
        announcingMemberId: data.announcingMemberId
      });
      if (hasChanges) {
        const page = state.page;
        const activeMemberId = state.activeMemberId;
        const rotationIntervalChanged = state.calendarRotationSeconds !== data.calendarRotationSeconds;
        const chatPermissionChanged = state.currentUser?.chatEnabled !== data.currentUser?.chatEnabled;
        state = { ...state, ...data, page };
        if (rotationIntervalChanged) {
          const seconds = Number.isInteger(state.calendarRotationSeconds) ? state.calendarRotationSeconds : 60;
          lastCalendarRotationSlot = Math.floor(Date.now() / (seconds * 1000));
        }
        if (state.members.some(member => member.id === activeMemberId)) state.activeMemberId = activeMemberId;
        renderAll();
        if (chatPermissionChanged) {
          refreshChatAccess().catch(error => {
            console.error("Impossible d’actualiser l’accès à la discussion.", error);
            showToast(error.message || "Impossible d’actualiser l’accès à la discussion.");
          });
        }
      }
      stateRefreshFailed = false;
    } catch (error) {
      console.error("Impossible d'actualiser l'espace automatiquement.", error);
      if (!stateRefreshFailed) showToast(error.message || "Impossible d'actualiser l'espace.");
      stateRefreshFailed = true;
    } finally {
      stateRefreshInProgress = false;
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
    div.setAttribute("role", "status");
    div.textContent = msg;
    stack.appendChild(div);
    setTimeout(() => div.remove(), 3500);
  }

  function showReminderToast(title) {
    const stack = document.getElementById("toastStack");
    if (!stack) return;
    const card = document.createElement("div");
    card.className = "reminder-toast-enter flex items-start gap-3 rounded-2xl border border-amber-300 bg-white p-4 text-slate-900 shadow-2xl dark:border-amber-700 dark:bg-slate-900 dark:text-slate-100";
    card.setAttribute("role", "alert");
    const icon = document.createElement("span");
    icon.className = "grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200";
    icon.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" class="h-5 w-5" fill="none" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4" /><path stroke-linecap="round" stroke-linejoin="round" d="M12 8v4m0 3h.01" /></svg>';
    const content = document.createElement("div");
    content.className = "min-w-0 flex-1";
    const heading = document.createElement("p");
    heading.className = "m-0 text-xs font-extrabold";
    heading.textContent = "Rappel de note";
    const message = document.createElement("p");
    message.className = "mb-2 mt-1 break-words text-xs text-slate-600 dark:text-slate-300";
    message.textContent = title;
    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.className = "inline-flex min-h-9 items-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white hover:bg-indigo-500";
    openButton.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M4 5a2 2 0 0 1 2-2h9l5 5v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Z" /><path stroke-linecap="round" stroke-linejoin="round" d="M8 12h8m-8 4h8m-5-13v5h5" /></svg><span>Ouvrir mes notes</span>';
    openButton.addEventListener("click", () => {
      card.remove();
      openFloatingNotes();
    });
    content.append(heading, message, openButton);
    card.append(icon, content);
    stack.appendChild(card);
    window.setTimeout(() => card.remove(), 12000);
  }

  function renderAuthScreen(mode, token = "") {
    authScreen = mode;
    authToken = token;
    const screen = document.getElementById("authScreen");
    if (!screen) return;
    if (floatingChatIsOpen) closeFloatingChat();
    document.body.classList.remove("authenticated");
    updateFloatingChatLauncher();
    updateFloatingNotesLauncher();
    clearTeamNotesForSignOut();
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
    loadTeamNotes();
    refreshNoteReminders();
    try {
      await refreshChatAccess();
      if (state.page === "chat") await loadChatContacts();
    } catch (error) {
      console.error("Impossible de vérifier l’accès à la discussion.", error);
      showToast(error.message || "Impossible de vérifier l’accès à la discussion.");
    }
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
    const member = state.members.find(item => item.id === state.currentUser.memberId);
    controls.innerHTML = `
      ${renderMemberAvatarMarkup(member, "h-9 w-9 text-sm")}
      <span class="max-w-40 truncate text-xs font-semibold text-slate-600 dark:text-slate-300">${esc(state.currentUser.displayName)}</span>
      <button type="button" id="logoutBtn" class="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold dark:border-slate-700">Déconnexion</button>
    `;
  }

  function renderMemberAvatarMarkup(member, sizeClasses) {
    const name = member?.name || state.currentUser?.displayName || "Utilisateur";
    const icon = member?.icon || name.trim().slice(0, 2).toUpperCase();
    const face = member?.avatarImage
      ? `<img src="${esc(member.avatarImage)}" alt="" class="h-full w-full object-cover" />`
      : `<span class="grid h-full w-full place-items-center">${esc(icon)}</span>`;
    return `<span role="img" aria-label="Avatar de ${esc(name)}" class="inline-flex shrink-0 overflow-hidden rounded-full border border-slate-300 shadow-sm dark:border-slate-600 ${sizeClasses}" style="background-color:${getMemberColor(member)}">${face}</span>`;
  }

  function renderAccountAvatarPreview() {
    const preview = document.getElementById("accountAvatarPreview");
    const previewName = document.getElementById("accountAvatarPreviewName");
    const form = document.getElementById("accountProfileForm");
    if (!preview || !form) return;
    const member = state.members.find(item => item.id === state.currentUser?.memberId) || {};
    const name = form.elements.namedItem("name").value.trim() || state.currentUser?.displayName || "Utilisateur";
    const avatar = {
      ...member,
      name,
      icon: form.elements.namedItem("icon").value.trim(),
      avatarImage: accountAvatarPreviewOverride === null
        ? accountAvatarSavedImage
        : accountAvatarPreviewOverride
    };
    preview.innerHTML = renderMemberAvatarMarkup(avatar, "h-20 w-20 text-2xl");
    if (previewName) previewName.textContent = name;
  }

  function releaseAccountAvatarFilePreview() {
    if (accountAvatarFilePreviewUrl) URL.revokeObjectURL(accountAvatarFilePreviewUrl);
    accountAvatarFilePreviewUrl = "";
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
      fields.namedItem("presenceIp").value = data.user.presenceIp || "";
      fields.namedItem("name").value = data.member?.name || "";
      fields.namedItem("team").value = data.member?.team || "";
      fields.namedItem("color").value = getMemberColor(data.member || {});
      fields.namedItem("tableName").value = data.member?.tableName || "";
      fields.namedItem("icon").value = data.member?.icon || "";
      fields.namedItem("avatarActivity").value = data.member?.avatarActivity || "tablet";
      const workspaceStation = fields.namedItem("workspaceStation");
      workspaceStation.value = getMemberWorkspaceStation(data.member || {});
      workspaceStation.dataset.manuallySelected = "false";
      if (data.member) {
        state.currentMember = data.member;
        state.members = state.members.map(member => member.id === data.member.id ? data.member : member);
        updateSessionControls();
      }
      releaseAccountAvatarFilePreview();
      accountAvatarSavedImage = data.member?.avatarImage || "";
      accountAvatarPreviewOverride = null;
      renderAccountAvatarPreview();
      renderNotesNotificationSettings();
    } catch (error) {
      showToast(error.message || "Impossible de charger le profil.");
    }
  }

  function notesNotificationPreferenceKey() {
    return `gest-notes-browser-notifications:${state.currentUser?.id || "signed-out"}`;
  }

  function areNotesBrowserNotificationsEnabled() {
    if (!state.currentUser || !("Notification" in window)) return false;
    const preference = localStorage.getItem(notesNotificationPreferenceKey());
    return preference === null
      ? Notification.permission === "granted"
      : preference === "enabled";
  }

  function renderNotesNotificationSettings() {
    const status = document.getElementById("notesNotificationStatus");
    const toggle = document.getElementById("notesNotificationToggleBtn");
    const test = document.getElementById("notesNotificationTestBtn");
    if (!status || !toggle || !test) return;
    const available = "Notification" in window && window.isSecureContext;
    const enabled = available && Notification.permission === "granted"
      && areNotesBrowserNotificationsEnabled();
    if (!available) {
      status.textContent = "Les notifications système ne sont pas disponibles sur cet appareil ou cette connexion.";
      toggle.disabled = true;
      toggle.textContent = "Notifications indisponibles";
      test.classList.add("hidden");
      return;
    }
    toggle.disabled = false;
    toggle.textContent = enabled
      ? "Désactiver les notifications"
      : Notification.permission === "denied"
        ? "Voir les réglages du site"
        : "Activer les notifications";
    status.textContent = enabled
      ? "Notifications système activées pour ce compte."
      : Notification.permission === "denied"
        ? "Autorisation bloquée par le navigateur. Modifiez-la dans les réglages de ce site."
        : Notification.permission === "granted"
          ? "Autorisation navigateur accordée, mais notifications désactivées pour ce compte."
          : "Autorisation navigateur à accorder pour recevoir les rappels en arrière-plan.";
    test.classList.toggle("hidden", !enabled);
  }

  async function toggleNotesBrowserNotifications() {
    if (!("Notification" in window) || !window.isSecureContext) {
      showToast("Les notifications navigateur ne sont pas disponibles sur cette connexion.");
      renderNotesNotificationSettings();
      return;
    }
    if (areNotesBrowserNotificationsEnabled()) {
      localStorage.setItem(notesNotificationPreferenceKey(), "disabled");
      renderNotesNotificationSettings();
      showToast("Notifications navigateur désactivées pour les rappels de notes.");
      return;
    }
    if (Notification.permission === "denied") {
      showToast("Autorisation bloquée : autorisez les notifications dans les réglages du site de votre navigateur.");
      renderNotesNotificationSettings();
      return;
    }
    try {
      const permission = Notification.permission === "granted"
        ? "granted"
        : await Notification.requestPermission();
      if (permission === "granted") {
        localStorage.setItem(notesNotificationPreferenceKey(), "enabled");
        showToast("Notifications navigateur activées pour les rappels.");
      } else {
        localStorage.setItem(notesNotificationPreferenceKey(), "disabled");
        showToast("Autorisation non accordée : les rappels resteront visibles dans l’application.");
      }
    } catch (error) {
      console.error("Impossible de demander l’autorisation des notifications.", error);
      showToast("Impossible d’activer les notifications navigateur.");
    }
    renderNotesNotificationSettings();
  }

  function sendNotesNotificationTest() {
    if (!areNotesBrowserNotificationsEnabled() || Notification.permission !== "granted") {
      renderNotesNotificationSettings();
      showToast("Activez d’abord les notifications navigateur dans Mon compte.");
      return;
    }
    try {
      const notification = new Notification("Test de rappel", {
        body: "Les notifications de vos notes sont correctement activées."
      });
      notification.onclick = () => {
        window.focus();
        openFloatingNotes();
      };
      showToast("Notification de test envoyée.");
    } catch (error) {
      console.error("Impossible d’afficher la notification de test.", error);
      showToast("Le navigateur n’a pas pu afficher la notification de test.");
    }
  }

  async function loadAccountHistory() {
    const wrap = document.getElementById("accountHistoryEntries");
    if (!wrap) return;
    try {
      const response = await apiFetch("/api/account/history");
      const data = await readApiJson(response);
      if (!response.ok) throw new Error(data.error || "Impossible de charger l'historique personnel.");
      accountHistory = Array.isArray(data.history) ? data.history : [];
      accountHistoryCurrentPage = 0;
      renderAccountHistory();
    } catch (error) {
      wrap.textContent = error.message || "Impossible de charger l'historique personnel.";
      document.getElementById("accountHistoryPagination")?.classList.add("hidden");
    }
  }

  function renderAccountHistory() {
    const wrap = document.getElementById("accountHistoryEntries");
    if (!wrap) return;
    const pagination = document.getElementById("accountHistoryPagination");
    const pageSizeSelect = document.getElementById("accountHistoryPageSize");
    const previousButton = document.getElementById("accountHistoryPreviousBtn");
    const nextButton = document.getElementById("accountHistoryNextBtn");
    const status = document.getElementById("accountHistoryPaginationStatus");
    const pageCount = Math.max(1, Math.ceil(accountHistory.length / accountHistoryPageSize));
    accountHistoryCurrentPage = Math.min(accountHistoryCurrentPage, pageCount - 1);
    if (pageSizeSelect) pageSizeSelect.value = String(accountHistoryPageSize);
    if (pagination) pagination.classList.toggle("hidden", accountHistory.length === 0);
    if (previousButton) previousButton.disabled = accountHistoryCurrentPage === 0;
    if (nextButton) nextButton.disabled = accountHistoryCurrentPage >= pageCount - 1;
    if (status) {
      status.textContent = accountHistory.length
        ? `${accountHistoryCurrentPage * accountHistoryPageSize + 1} à ${Math.min((accountHistoryCurrentPage + 1) * accountHistoryPageSize, accountHistory.length)} sur ${accountHistory.length} activités`
        : "0 activité";
    }
    if (!accountHistory.length) {
      wrap.innerHTML = `<p class="text-xs text-slate-500 dark:text-slate-400">Aucune activité personnelle enregistrée.</p>`;
      return;
    }
    const pageItems = accountHistory.slice(
      accountHistoryCurrentPage * accountHistoryPageSize,
      (accountHistoryCurrentPage + 1) * accountHistoryPageSize
    );
    wrap.innerHTML = pageItems.map(event => {
      const time = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" }).format(new Date(event.timestamp));
      const text = event.type === "task-status"
        ? `"${event.taskTitle}" : ${event.fromDone ? "Terminée" : "À faire"} → ${event.toDone ? "Terminée" : "À faire"}${event.actorName ? ` · par ${event.actorName}` : ""}.`
        : event.type === "password-changed"
          ? "Mot de passe modifié."
          : event.type === "role-changed"
            ? `Rôle modifié : ${event.details?.from} → ${event.details?.to}.`
            : `Profil mis à jour${event.details?.displayName ? ` : ${event.details.displayName}` : ""}.`;
      return `<div class="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800/70"><span class="mr-2 rounded-full bg-indigo-100 px-2 py-0.5 font-bold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">${esc(time)}</span>${esc(text)}</div>`;
    }).join("");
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
      const chatAccessControl = user.role === "user"
        ? `<button type="button" data-chat-access="${esc(user.id)}" data-chat-enabled="${user.chatEnabled ? "false" : "true"}" class="rounded-lg ${user.chatEnabled ? "bg-rose-100 text-rose-800" : "bg-emerald-100 text-emerald-800"} px-2.5 py-1 text-xs font-bold dark:bg-opacity-20">${user.chatEnabled ? "Bloquer le chat" : "Autoriser le chat"}</button>`
        : `<span class="rounded-lg bg-indigo-100 px-2.5 py-1 text-xs font-bold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">Chat administrateur</span>`;
      const chatPinReset = user.role === "user"
        ? `<button type="button" data-chat-reset-pin="${esc(user.id)}" class="rounded-lg border border-slate-300 px-2.5 py-1 text-xs font-semibold dark:border-slate-700">Réinitialiser PIN</button>`
        : "";
      return `<div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
        <div><strong class="text-sm">${esc(user.displayName)}</strong><div class="text-xs text-slate-500">${esc(user.email)} · ${esc(member ? member.name : user.role)} · ${esc(stationLabel)} · ${status} · Discussion : ${user.chatEnabled || user.role === "admin" ? "autorisée" : "bloquée"}</div></div>
        <div class="flex flex-wrap items-center gap-2">${reassignForm}${roleForm}${chatAccessControl}${chatPinReset}${action}</div>
      </div>`;
    }).join("") || `<p class="text-xs text-slate-500">Aucun compte utilisateur.</p>`;
  }

  function renderChatContacts() {
    const list = document.getElementById("chatContactList");
    const general = document.getElementById("chatGeneralRoomBtn");
    if (!list || !general) return;
    general.setAttribute("aria-pressed", String(!chatRoomRecipientId));
    general.className = `mb-4 flex w-full items-center gap-2 rounded-xl px-3 py-2.5 text-left text-xs font-bold shadow-sm transition ${
      !chatRoomRecipientId ? "bg-indigo-600 text-white" : "border border-slate-300 dark:border-slate-700"
    }`;
    list.innerHTML = chatContacts.map(contact => {
      const active = chatRoomRecipientId === contact.id;
      const unread = chatUnreadByContact[contact.id] || 0;
      const initials = contact.name.trim().slice(0, 1).toUpperCase();
      return `<button type="button" data-chat-recipient="${esc(contact.id)}" aria-pressed="${active}" class="flex w-full min-w-0 items-center gap-2 rounded-xl px-2 py-2 text-left text-xs font-semibold transition ${
        active ? "bg-indigo-50 text-indigo-900 dark:bg-indigo-950/70 dark:text-indigo-100" : "hover:bg-slate-100 dark:hover:bg-slate-800"
      }"><span class="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-slate-200 text-[11px] font-bold text-slate-700 dark:bg-slate-700 dark:text-slate-100">${esc(initials)}</span><span class="min-w-0 flex-1 truncate">${esc(contact.name)}</span>${unread ? `<span class="rounded-full bg-rose-600 px-1.5 py-0.5 text-[9px] text-white">${unread}</span>` : ""}</button>`;
    }).join("") || `<p class="px-2 text-xs text-slate-500">Aucun autre compte actif.</p>`;
    const generalUnread = document.getElementById("chatGeneralUnread");
    if (generalUnread) {
      generalUnread.textContent = chatGeneralUnread > 99 ? "99+" : String(chatGeneralUnread);
      generalUnread.classList.toggle("hidden", chatGeneralUnread === 0);
    }
    const unreadBadge = document.getElementById("chatUnreadBadge");
    if (unreadBadge) {
      unreadBadge.textContent = chatUnreadCount > 99 ? "99+" : String(chatUnreadCount);
      unreadBadge.classList.toggle("hidden", chatUnreadCount === 0);
    }
    const notificationCount = document.getElementById("chatNotificationCount");
    if (notificationCount) {
      notificationCount.textContent = chatUnreadCount > 99 ? "99+" : String(chatUnreadCount);
      notificationCount.classList.toggle("hidden", chatUnreadCount === 0);
    }
    const appMenuBadge = document.getElementById("appMenuUnreadBadge");
    if (appMenuBadge) {
      appMenuBadge.textContent = chatUnreadCount > 99 ? "99+" : String(chatUnreadCount);
      appMenuBadge.classList.toggle("hidden", chatUnreadCount === 0);
    }
    const floatingBadge = document.getElementById("floatingChatUnreadBadge");
    if (floatingBadge) {
      floatingBadge.textContent = chatUnreadCount > 99 ? "99+" : String(chatUnreadCount);
      floatingBadge.classList.toggle("hidden", chatUnreadCount === 0);
    }
  }

  function getSavedChatTheme() {
    const userId = state.currentUser?.id;
    if (!userId) return "classic";
    try {
      const theme = localStorage.getItem(`gest-projet-chat-theme:${userId}`);
      return CHAT_THEMES.includes(theme) ? theme : "classic";
    } catch (error) {
      console.warn("Impossible de lire le thème du chat depuis le stockage local.", error);
      return "classic";
    }
  }

  function applyChatTheme(theme = getSavedChatTheme()) {
    const workspace = document.getElementById("chatWorkspace");
    if (!workspace) return;
    const selectedTheme = CHAT_THEMES.includes(theme) ? theme : "classic";
    workspace.dataset.chatTheme = selectedTheme;
    document.querySelectorAll("[data-chat-theme-option]").forEach(button => {
      button.setAttribute("aria-pressed", String(button.dataset.chatThemeOption === selectedTheme));
    });
  }

  function saveChatTheme(theme) {
    if (!CHAT_THEMES.includes(theme)) return;
    applyChatTheme(theme);
    const userId = state.currentUser?.id;
    if (!userId) return;
    try {
      localStorage.setItem(`gest-projet-chat-theme:${userId}`, theme);
    } catch (error) {
      console.warn("Impossible d’enregistrer le thème du chat.", error);
      showToast("Le thème est appliqué, mais n’a pas pu être mémorisé sur cet appareil.");
    }
  }

  function loadDashboardPreferences() {
    const userId = state.currentUser?.id || "";
    if (dashboardPreferencesUserId === userId) return;
    dashboardPreferencesUserId = userId;
    dashboardPreferences = { background: "slate", density: "comfortable", chatDensity: "compact" };
    if (!userId) return;
    try {
      const saved = JSON.parse(localStorage.getItem(`gest-projet-dashboard:${userId}`) || "{}");
      if (DASHBOARD_BACKGROUNDS.includes(saved.background)) dashboardPreferences.background = saved.background;
      if (DASHBOARD_DENSITIES.includes(saved.density)) dashboardPreferences.density = saved.density;
      if (DASHBOARD_DENSITIES.includes(saved.chatDensity)) dashboardPreferences.chatDensity = saved.chatDensity;
    } catch (error) {
      console.warn("Impossible de lire les préférences d’apparence depuis le stockage local.", error);
    }
  }

  function applyDashboardPreferences() {
    document.body.dataset.dashboardBackground = dashboardPreferences.background;
    document.body.dataset.dashboardDensity = dashboardPreferences.density;
    const backgroundSelect = document.getElementById("dashboardBackgroundSelect");
    const densitySelect = document.getElementById("dashboardDensitySelect");
    const chatDensitySelect = document.getElementById("chatDensitySelect");
    const chatMessages = document.getElementById("chatMessages");
    if (backgroundSelect) backgroundSelect.value = dashboardPreferences.background;
    if (densitySelect) densitySelect.value = dashboardPreferences.density;
    if (chatDensitySelect) chatDensitySelect.value = dashboardPreferences.chatDensity;
    if (chatMessages) chatMessages.dataset.chatDensity = dashboardPreferences.chatDensity;
  }

  function saveDashboardPreference(name, value) {
    const validValues = name === "background" ? DASHBOARD_BACKGROUNDS : DASHBOARD_DENSITIES;
    if (!validValues.includes(value)) return;
    dashboardPreferences[name] = value;
    applyDashboardPreferences();
    const userId = state.currentUser?.id;
    if (!userId) return;
    try {
      localStorage.setItem(`gest-projet-dashboard:${userId}`, JSON.stringify(dashboardPreferences));
    } catch (error) {
      console.warn("Impossible d’enregistrer les préférences d’apparence.", error);
      showToast("Le réglage est appliqué, mais n’a pas pu être mémorisé sur cet appareil.");
    }
  }

  function renderChatNotifications(notifications = chatNotifications) {
    const list = document.getElementById("chatNotificationList");
    const markAllButton = document.getElementById("chatMarkAllReadBtn");
    if (!list) return;
    if (markAllButton) markAllButton.disabled = chatUnreadCount === 0;
    if (!notifications.length) {
      list.innerHTML = `<p class="p-4 text-center text-xs text-slate-500">Aucune notification non lue.</p>`;
      return;
    }
    list.innerHTML = [...notifications].reverse().map(notification => {
      const initials = String(notification.senderName || "?").trim().slice(0, 1).toUpperCase();
      const roomLabel = notification.roomType === "private" ? "Message privé" : "Salon général";
      const time = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" })
        .format(new Date(notification.createdAt));
      const preview = notification.message || (notification.hasImage ? "Photo jointe" : "Nouveau message");
      return `<button type="button" class="chat-notification-item" data-chat-notification-room="${esc(notification.roomType)}" data-chat-notification-sender="${esc(notification.senderId || "")}">
        <span class="grid h-8 w-8 place-items-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-800 dark:bg-indigo-950 dark:text-indigo-200">${esc(initials)}</span>
        <span class="min-w-0">
          <span class="flex items-center justify-between gap-2"><strong class="truncate text-[11px]">${esc(notification.senderName)}</strong><time class="shrink-0 text-[9px] text-slate-500">${esc(time)}</time></span>
          <span class="block text-[9px] font-semibold text-indigo-600 dark:text-indigo-300">${roomLabel}</span>
          <span class="mt-0.5 block truncate text-[10px] text-slate-600 dark:text-slate-300">${esc(preview.slice(0, 100))}</span>
        </span>
      </button>`;
    }).join("");
  }

  function getChatEmojiCategory(codePoint) {
    const isIn = ranges => ranges.some(([start, end]) => codePoint >= start && codePoint <= end);
    if (isIn([[0x1f1e6, 0x1f1ff]])) return "flags";
    if (isIn([[0x1f600, 0x1f64f], [0x1f910, 0x1f92f], [0x1f970, 0x1f97a], [0x1fae0, 0x1fae8]])) return "faces";
    if (isIn([[0x1f440, 0x1f450], [0x1f466, 0x1f487], [0x1f590, 0x1f596], [0x1f645, 0x1f64f], [0x1f90a, 0x1f93a], [0x1f9b5, 0x1f9b6], [0x1f9bb, 0x1f9bb], [0x1f9cd, 0x1f9dd], [0x1faf0, 0x1faf8]])) return "people";
    if (isIn([[0x1f300, 0x1f32c], [0x1f330, 0x1f34f], [0x1f400, 0x1f43f], [0x1f980, 0x1f9ae], [0x1fab0, 0x1faba]])) return "nature";
    if (isIn([[0x1f32d, 0x1f37f], [0x1f950, 0x1f96f], [0x1f9c0, 0x1f9c2]])) return "food";
    if (isIn([[0x1f3ce, 0x1f3d3], [0x1f680, 0x1f6ff]])) return "travel";
    if (isIn([[0x1f3a0, 0x1f3cf], [0x1f3f0, 0x1f3ff], [0x1f947, 0x1f94f]])) return "activities";
    if (isIn([[0x2300, 0x23ff], [0x2600, 0x27bf], [0x1f170, 0x1f251]])) return "symbols";
    if (isIn([[0x1f4a0, 0x1f5ff], [0x1f9bd, 0x1f9c0], [0x1f9e0, 0x1f9ff], [0x1fa70, 0x1faff]])) return "objects";
    return "objects";
  }

  function getChatEmojiCatalog() {
    if (chatEmojiItems) return chatEmojiItems;
    const items = new Map();
    const addEmoji = (emoji, category, extraSearch = "") => {
      if (!emoji || items.has(emoji)) return;
      const codePoints = [...emoji].map(character => `U+${character.codePointAt(0).toString(16).toUpperCase()}`).join(" ");
      items.set(emoji, {
        emoji,
        category,
        searchText: `${emoji} ${codePoints} ${CHAT_EMOJI_CATEGORY_LABELS[category] || ""} ${extraSearch}`.toLocaleLowerCase()
      });
    };
    const presentationEmoji = /\p{Emoji_Presentation}/u;
    const emojiCharacter = /\p{Emoji}/u;
    const modifierBase = /\p{Emoji_Modifier_Base}/u;
    const codePointRanges = [[0x2300, 0x23ff], [0x2600, 0x27bf], [0x1f000, 0x1faff]];
    const skinTones = [0x1f3fb, 0x1f3fc, 0x1f3fd, 0x1f3fe, 0x1f3ff]
      .map(codePoint => String.fromCodePoint(codePoint));

    for (const [start, end] of codePointRanges) {
      for (let codePoint = start; codePoint <= end; codePoint += 1) {
        const character = String.fromCodePoint(codePoint);
        if ((codePoint >= 0x1f1e6 && codePoint <= 0x1f1ff)
          || (codePoint >= 0x1f3fb && codePoint <= 0x1f3ff)) continue;
        if (!emojiCharacter.test(character)) continue;
        const emoji = presentationEmoji.test(character) ? character : `${character}\uFE0F`;
        const category = getChatEmojiCategory(codePoint);
        addEmoji(emoji, category);
        if (modifierBase.test(character)) {
          for (const tone of skinTones) addEmoji(`${character}${tone}`, category, "teint");
        }
      }
    }

    for (const base of ["#", "*", ..."0123456789"]) addEmoji(`${base}\uFE0F\u20E3`, "symbols", "touche clavier");
    if (typeof Intl.DisplayNames === "function") {
      const regionNames = new Intl.DisplayNames(["fr"], { type: "region" });
      for (let first = 65; first <= 90; first += 1) {
        for (let second = 65; second <= 90; second += 1) {
          const region = String.fromCharCode(first, second);
          const regionName = regionNames.of(region);
          if (!regionName || regionName === region) continue;
          const flag = String.fromCodePoint(0x1f1e6 + first - 65, 0x1f1e6 + second - 65);
          addEmoji(flag, "flags", regionName);
        }
      }
    }
    for (const emoji of CHAT_EMOJI_SPECIAL_SEQUENCES) {
      const category = emoji.startsWith("🏳") || emoji.startsWith("🏴")
        ? "flags"
        : getChatEmojiCategory(emoji.codePointAt(0));
      addEmoji(emoji, category, "famille métier diversité");
      const firstCharacter = [...emoji][0];
      if (firstCharacter && modifierBase.test(firstCharacter)) {
        for (const tone of skinTones) {
          addEmoji(`${firstCharacter}${tone}${emoji.slice(firstCharacter.length)}`, category, "teint");
        }
      }
    }

    chatEmojiItems = [...items.values()];
    return chatEmojiItems;
  }

  function renderChatEmojiPicker() {
    const grid = document.getElementById("chatEmojiGrid");
    if (!grid) return;
    const query = document.getElementById("chatEmojiSearch")?.value.trim().toLocaleLowerCase() || "";
    const matches = getChatEmojiCatalog().filter(item =>
      (query || chatEmojiCategory === "all" || item.category === chatEmojiCategory)
      && (!query || item.searchText.includes(query))
    );
    const visible = matches.slice(0, chatEmojiVisibleLimit);
    grid.innerHTML = visible.map(item =>
      `<button type="button" class="chat-emoji-option" data-chat-emoji="${esc(item.emoji)}" title="${esc(item.emoji)}" aria-label="Insérer ${esc(item.emoji)}">${esc(item.emoji)}</button>`
    ).join("");
    const loadMore = document.getElementById("chatEmojiLoadMore");
    if (loadMore) {
      loadMore.classList.toggle("hidden", visible.length >= matches.length);
      loadMore.textContent = `Afficher ${Math.min(chatEmojiVisibleLimit, matches.length - visible.length)} emojis supplémentaires`;
    }
    const resultLabel = document.getElementById("chatEmojiResultsLabel");
    if (resultLabel) {
      resultLabel.textContent = `${matches.length.toLocaleString("fr-FR")} emoji${matches.length > 1 ? "s" : ""} disponibles`;
    }
    document.querySelectorAll("[data-chat-emoji-category]").forEach(button => {
      const selected = button.dataset.chatEmojiCategory === chatEmojiCategory;
      button.setAttribute("aria-selected", String(selected));
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function setChatEmojiPickerOpen(open) {
    const picker = document.getElementById("chatEmojiPicker");
    const toggle = document.getElementById("chatEmojiToggle");
    if (!picker || !toggle) return;
    picker.classList.toggle("hidden", !open);
    toggle.setAttribute("aria-expanded", String(open));
    if (open) {
      renderChatEmojiPicker();
      document.getElementById("chatEmojiSearch")?.focus();
    }
  }

  function insertChatEmoji(emoji) {
    const input = document.getElementById("chatMessageInput");
    if (!input) return;
    input.setRangeText(emoji, input.selectionStart, input.selectionEnd, "end");
    input.focus();
  }

  function clearChatImageAttachment() {
    chatImageProcessingSequence += 1;
    chatImageProcessing = false;
    chatPendingImageData = "";
    const input = document.getElementById("chatImageInput");
    const preview = document.getElementById("chatImagePreview");
    const image = document.getElementById("chatImagePreviewImage");
    const attachButton = document.getElementById("chatImageAttachBtn");
    if (input) input.value = "";
    if (preview) preview.classList.add("hidden");
    if (image) image.removeAttribute("src");
    if (attachButton) attachButton.disabled = false;
  }

  function toLocalDateTimeValue(value) {
    const date = new Date(value);
    if (!Number.isFinite(date.getTime())) return "";
    date.setMinutes(date.getMinutes() - date.getTimezoneOffset());
    return date.toISOString().slice(0, 16);
  }

  function formatNoteReminder(value) {
    const date = new Date(value);
    return Number.isFinite(date.getTime())
      ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" }).format(date)
      : "";
  }

  function renderTeamNotes() {
    const list = document.getElementById("teamNotesList");
    if (!list) return;
    if (!teamNotes.length) {
      list.innerHTML = `<p class="m-0 rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500 dark:border-slate-700">Aucune note pour le moment. Ajoutez une note privée ou partagez-la avec l’équipe.</p>`;
      return;
    }
    const query = (document.getElementById("teamNotesSearch")?.value || "")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("fr")
      .trim();
    const filteredNotes = teamNotes.filter(note => `${note.title || ""} ${note.content || ""}`
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLocaleLowerCase("fr")
      .includes(query));
    if (!filteredNotes.length) {
      list.innerHTML = `<p class="m-0 rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500 dark:border-slate-700">Aucun r&eacute;sultat pour cette recherche.</p>`;
      return;
    }
    list.innerHTML = filteredNotes.map(note => {
      const ownerLabel = note.isOwner
        ? (note.isShared ? "Partagée avec l’équipe" : "Privée")
        : `Partagée par ${esc(note.ownerName || "un membre")}`;
      const reminderLabel = note.reminderAt
        ? `<p class="mb-0 mt-2 inline-flex items-center gap-1.5 text-[10px] ${note.remindedAt ? "text-emerald-700 dark:text-emerald-300" : "text-amber-700 dark:text-amber-300"}"><svg aria-hidden="true" viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9" /><path stroke-linecap="round" stroke-linejoin="round" d="M12 7v5l3 2" /></svg>${note.remindedAt ? "Rappel envoyé" : "Rappel prévu"} · ${esc(formatNoteReminder(note.remindedAt || note.reminderAt))}</p>`
        : "";
      return `<article role="listitem" class="grid gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-900">
        <div class="flex items-start justify-between gap-2">
          <div class="min-w-0">
            <h3 class="m-0 break-words text-xs font-bold">${esc(note.title)}</h3>
            <span class="block text-[10px] text-slate-500 dark:text-slate-400">${ownerLabel}</span>
          </div>
          ${note.isOwner ? `<div class="flex shrink-0 flex-wrap justify-end gap-1">
            <button type="button" data-edit-team-note="${esc(note.id)}" class="inline-flex min-h-8 items-center gap-1 rounded-md border border-slate-300 px-2 py-1 text-[10px] font-semibold dark:border-slate-700"><svg aria-hidden="true" viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="m14 5 5 5M4 20l4-.8L19 8a2.1 2.1 0 0 0-3-3L5 16l-1 4Z" /></svg>Modifier</button>
            <button type="button" data-share-team-note="${esc(note.id)}" aria-pressed="${String(Boolean(note.isShared))}" class="inline-flex min-h-8 items-center gap-1 rounded-md border border-slate-300 px-2 py-1 text-[10px] font-semibold dark:border-slate-700"><svg aria-hidden="true" viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="18" cy="5" r="3" /><circle cx="6" cy="12" r="3" /><circle cx="18" cy="19" r="3" /><path stroke-linecap="round" stroke-linejoin="round" d="m8.7 10.6 6.6-4.2m-6.6 7 6.6 4.2" /></svg>${note.isShared ? "Ne plus partager" : "Partager"}</button>
            <button type="button" data-delete-team-note="${esc(note.id)}" aria-label="Supprimer la note ${esc(note.title)}" class="inline-flex min-h-8 items-center gap-1 rounded-md px-2 py-1 text-[10px] font-semibold text-rose-700 hover:bg-rose-50 dark:text-rose-300 dark:hover:bg-rose-950/40"><svg aria-hidden="true" viewBox="0 0 24 24" class="h-3.5 w-3.5" fill="none" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" /></svg>Supprimer</button>
          </div>` : ""}
        </div>
        ${note.content ? `<div class="max-h-24 overflow-y-auto whitespace-pre-wrap break-words rounded-lg bg-slate-50 p-2 text-[11px] leading-relaxed dark:bg-slate-800">${esc(note.content)}</div>` : ""}
        ${reminderLabel}
      </article>`;
    }).join("");
  }

  function clearTeamNotesForSignOut() {
    teamNotesGeneration += 1;
    teamNotes = [];
    teamNoteEditingId = "";
    teamNotesLoadInProgress = false;
    teamNotesLoadFailed = false;
    noteRemindersInProgress = false;
    noteReminderRefreshFailed = false;
    document.getElementById("teamNoteForm")?.reset();
    const submit = document.getElementById("teamNoteSubmitBtn");
    const cancel = document.getElementById("teamNoteCancelBtn");
    if (submit) submit.textContent = "+ Ajouter la note";
    cancel?.classList.add("hidden");
    renderTeamNotes();
    closeFloatingNotes();
  }

  async function loadTeamNotes() {
    if (teamNotesLoadInProgress || !document.body.classList.contains("authenticated")) return;
    const requestGeneration = teamNotesGeneration;
    const userId = state.currentUser?.id;
    teamNotesLoadInProgress = true;
    try {
      const response = await apiFetch("/api/notes");
      const data = await readApiJson(response);
      if (!response.ok) throw new Error(data.error || "Impossible de charger les notes.");
      if (!data || !Array.isArray(data.notes)) throw new Error("Le serveur a renvoyé une liste de notes invalide.");
      if (requestGeneration !== teamNotesGeneration || userId !== state.currentUser?.id
        || !document.body.classList.contains("authenticated")) return;
      teamNotes = data.notes;
      renderTeamNotes();
      teamNotesLoadFailed = false;
    } catch (error) {
      if (requestGeneration !== teamNotesGeneration) return;
      console.error("Impossible de charger les notes.", error);
      const list = document.getElementById("teamNotesList");
      if (list) list.textContent = error.message || "Impossible de charger les notes.";
      if (!teamNotesLoadFailed) showToast(error.message || "Impossible de charger les notes.");
      teamNotesLoadFailed = true;
    } finally {
      if (requestGeneration === teamNotesGeneration) teamNotesLoadInProgress = false;
    }
  }

  async function refreshNoteReminders() {
    if (noteRemindersInProgress || !document.body.classList.contains("authenticated")) return;
    const requestGeneration = teamNotesGeneration;
    const userId = state.currentUser?.id;
    const browserNotificationAvailable = areNotesBrowserNotificationsEnabled()
      && Notification.permission === "granted";
    if (document.hidden && !browserNotificationAvailable) return;
    noteRemindersInProgress = true;
    try {
      const response = await apiFetch("/api/notes/reminders");
      const data = await readApiJson(response);
      if (!response.ok) throw new Error(data.error || "Impossible de vérifier les rappels de notes.");
      if (!data || !Array.isArray(data.reminders)) throw new Error("Le serveur a renvoyé des rappels invalides.");
      if (requestGeneration !== teamNotesGeneration || userId !== state.currentUser?.id
        || !document.body.classList.contains("authenticated")) return;
      for (const reminder of data.reminders) {
        const title = "Rappel de note";
        const body = reminder.title || "Une note vous attend.";
        if (document.hidden && browserNotificationAvailable) {
          try {
            const notification = new Notification(title, { body, tag: `team-note:${reminder.id}` });
            notification.onclick = () => {
              window.focus();
              openFloatingNotes();
            };
          } catch (error) {
            console.error("Impossible d’afficher la notification de note.", error);
            showToast(`${title} : ${body}`);
          }
        } else {
          showReminderToast(body);
        }
        const remindedAt = new Date().toISOString();
        teamNotes = teamNotes.map(note => note.id === reminder.id ? { ...note, remindedAt } : note);
      }
      if (data.reminders.length) renderTeamNotes();
      noteReminderRefreshFailed = false;
    } catch (error) {
      if (requestGeneration !== teamNotesGeneration) return;
      console.error("Impossible de vérifier les rappels de notes.", error);
      if (!noteReminderRefreshFailed) showToast(error.message || "Impossible de vérifier les rappels de notes.");
      noteReminderRefreshFailed = true;
    } finally {
      if (requestGeneration === teamNotesGeneration) noteRemindersInProgress = false;
    }
  }

  function updateFloatingNotesLauncher() {
    const launcher = document.getElementById("floatingNotesLauncher");
    const panel = document.getElementById("floatingNotesPanel");
    if (!launcher || !panel) return;
    const authenticated = document.body.classList.contains("authenticated");
    if (!authenticated) closeFloatingNotes();
    launcher.classList.toggle("hidden", !authenticated);
    launcher.setAttribute("aria-expanded", String(floatingNotesIsOpen));
    if (!authenticated) return;
    panel.classList.toggle("hidden", !floatingNotesIsOpen);
  }

  function closeFloatingNotes() {
    const panel = document.getElementById("floatingNotesPanel");
    if (panel) panel.classList.add("hidden");
    floatingNotesIsOpen = false;
    const launcher = document.getElementById("floatingNotesLauncher");
    if (launcher) launcher.setAttribute("aria-expanded", "false");
  }

  async function openFloatingNotes() {
    if (!document.body.classList.contains("authenticated")) return;
    if (floatingChatIsOpen) closeFloatingChat();
    floatingNotesIsOpen = true;
    updateFloatingNotesLauncher();
    await loadTeamNotes();
    await refreshNoteReminders();
    document.getElementById("teamNoteTitle")?.focus();
  }

  function updateFloatingChatLauncher() {
    const launcher = document.getElementById("floatingChatLauncher");
    if (!launcher) return;
    const isAvailable = document.body.classList.contains("authenticated")
      && Boolean(chatAccess.authorized)
      && state.page !== "chat"
      && !floatingChatIsOpen
      && !floatingChatLauncherHidden;
    launcher.classList.toggle("hidden", !isAvailable);
    launcher.setAttribute("aria-expanded", String(floatingChatIsOpen));
    const visibilityToggle = document.getElementById("chatLauncherVisibilityToggle");
    if (visibilityToggle) {
      visibilityToggle.textContent = floatingChatLauncherHidden
        ? "Afficher la bulle flottante"
        : "Masquer la bulle flottante";
      visibilityToggle.setAttribute("aria-pressed", String(floatingChatLauncherHidden));
      visibilityToggle.disabled = !document.body.classList.contains("authenticated") || !chatAccess.authorized;
    }
    const badge = document.getElementById("floatingChatUnreadBadge");
    if (badge) {
      badge.textContent = chatUnreadCount > 99 ? "99+" : String(chatUnreadCount);
      badge.classList.toggle("hidden", chatUnreadCount === 0);
    }
  }

  function closeFloatingChat() {
    if (!floatingChatIsOpen) return;
    const host = document.getElementById("floatingChatHost");
    const content = document.getElementById("floatingChatContent");
    const mount = document.getElementById("chatMountPoint");
    const gate = document.getElementById("chatAccessGate");
    const workspace = document.getElementById("chatWorkspace");
    if (mount && gate && workspace) {
      mount.parentNode.insertBefore(gate, mount.nextSibling);
      mount.parentNode.insertBefore(workspace, gate.nextSibling);
    } else if (content) {
      console.error("Impossible de replacer le contenu de la discussion dans sa page.");
    }
    if (host) host.classList.add("hidden");
    floatingChatIsOpen = false;
    setChatEmojiPickerOpen(false);
    workspace?.querySelectorAll("details[open]").forEach(details => {
      details.open = false;
    });
    const notificationPanel = document.getElementById("chatNotificationPanel");
    const notificationToggle = document.getElementById("chatNotificationToggle");
    if (notificationPanel) notificationPanel.hidden = true;
    if (notificationToggle) notificationToggle.setAttribute("aria-expanded", "false");
    const launcher = document.getElementById("floatingChatLauncher");
    if (launcher) launcher.setAttribute("aria-expanded", "false");
    const closeButton = document.getElementById("floatingChatCloseBtn");
    if (closeButton) closeButton.blur();
    renderChatAccessGate();
  }

  async function openFloatingChat() {
    if (floatingChatOpening || floatingChatIsOpen) return;
    closeFloatingNotes();
    floatingChatOpening = true;
    const launcher = document.getElementById("floatingChatLauncher");
    if (launcher) launcher.disabled = true;
    try {
      await refreshChatAccess();
      if (!chatAccess.authorized) {
        showToast("L’administrateur ne vous a pas autorisé à accéder à la discussion.");
        return;
      }
      const host = document.getElementById("floatingChatHost");
      const content = document.getElementById("floatingChatContent");
      const gate = document.getElementById("chatAccessGate");
      const workspace = document.getElementById("chatWorkspace");
      if (!host || !content || !gate || !workspace) throw new Error("La fenêtre de discussion est indisponible.");
      content.append(gate, workspace);
      host.classList.remove("hidden");
      floatingChatIsOpen = true;
      renderChatAccessGate();
      if (chatAccess.unlocked) {
        await loadChatContacts();
      } else {
        const pinForm = chatAccess.pinConfigured
          ? document.getElementById("chatPinUnlockForm")
          : document.getElementById("chatPinSetupForm");
        pinForm?.querySelector('input[name="pin"]')?.focus();
      }
    } catch (error) {
      console.error("Impossible d’ouvrir la discussion flottante.", error);
      showToast(error.message || "Impossible d’ouvrir la discussion flottante.");
    } finally {
      floatingChatOpening = false;
      if (launcher) launcher.disabled = false;
      updateFloatingChatLauncher();
    }
  }

  function renderChatAccessGate() {
    const gate = document.getElementById("chatAccessGate");
    const workspace = document.getElementById("chatWorkspace");
    const message = document.getElementById("chatAccessMessage");
    const setupForm = document.getElementById("chatPinSetupForm");
    const unlockForm = document.getElementById("chatPinUnlockForm");
    if (!gate || !workspace || !message || !setupForm || !unlockForm) return;
    applyChatTheme();
    const permissionLabel = document.getElementById("chatNotificationPermissionLabel");
    if (permissionLabel) {
      permissionLabel.textContent = !("Notification" in window)
        ? "Notifications indisponibles"
        : Notification.permission === "granted"
          ? "Notifications activées"
          : "Notifications navigateur";
    }
    const authorized = Boolean(chatAccess.authorized);
    const unlocked = authorized && Boolean(chatAccess.unlocked);
    updateFloatingChatLauncher();
    gate.classList.toggle("hidden", unlocked);
    workspace.classList.toggle("hidden", !unlocked);
    if (!unlocked) {
      const messages = document.getElementById("chatMessages");
      const contacts = document.getElementById("chatContactList");
      const heading = document.getElementById("chatRoomHeading");
      const subtitle = document.getElementById("chatRoomSubtitle");
      const roomAvatar = document.getElementById("chatRoomAvatar");
      if (messages) messages.replaceChildren();
      if (contacts) contacts.replaceChildren();
      if (heading) heading.textContent = "";
      if (subtitle) subtitle.textContent = "";
      if (roomAvatar) roomAvatar.textContent = "";
    }
    setupForm.classList.toggle("hidden", !authorized || chatAccess.pinConfigured);
    unlockForm.classList.toggle("hidden", !authorized || !chatAccess.pinConfigured || unlocked);
    unlockForm.classList.toggle("flex", authorized && chatAccess.pinConfigured && !unlocked);
    if (!authorized) {
      message.textContent = "L’administrateur ne vous a pas encore autorisé à accéder à la discussion.";
    } else if (!chatAccess.pinConfigured) {
      message.textContent = "Créez votre PIN personnel pour protéger l’accès à la discussion.";
    } else if (unlocked) {
      message.textContent = "";
    } else {
      message.textContent = "Saisissez votre PIN personnel pour ouvrir la discussion.";
    }
  }

  async function loadChatContacts() {
    const generation = chatAccessGeneration;
    try {
      await refreshChatAccess();
      if (generation !== chatAccessGeneration) return;
      if (!chatAccess.authorized || !chatAccess.unlocked) {
        chatContacts = [];
        if (!chatAccess.authorized || !chatAccess.pinConfigured) {
          chatUnreadCount = 0;
          chatPendingLockedNotificationCount = 0;
        }
        chatGeneralUnread = 0;
        chatUnreadByContact = {};
        renderChatContacts();
        return;
      }
      const response = await apiFetch("/api/chat/contacts");
      const data = await readApiJson(response);
      if (generation !== chatAccessGeneration || !chatAccess.unlocked) return;
      if (!response.ok) throw new Error(data.error || "Impossible de charger les contacts.");
      chatContacts = Array.isArray(data.contacts) ? data.contacts : [];
      if (chatRoomRecipientId && !chatContacts.some(contact => contact.id === chatRoomRecipientId)) {
        chatRoomRecipientId = "";
      }
      renderChatContacts();
      await loadChatMessages();
      await refreshChatNotifications();
    } catch (error) {
      console.error("Impossible de charger les contacts du chat.", error);
      const list = document.getElementById("chatContactList");
      if (list) list.textContent = error.message || "Impossible de charger les contacts.";
    }
  }

  async function sendChatLockRequest(notifyOnFailure = false) {
    if (chatLockInProgress) return chatLockPromise;
    chatLockInProgress = true;
    chatLockPromise = (async () => {
      try {
        const response = await apiFetch("/api/chat/lock", { method: "POST" });
        const data = await readApiJson(response);
        if (!response.ok) throw new Error(data.error || "Impossible de verrouiller la discussion.");
        if (data.unlocked) throw new Error("Le serveur n’a pas confirmé le verrouillage de la discussion.");
        chatAccess = data;
        chatServerLockRequired = false;
        renderChatAccessGate();
        return true;
      } catch (error) {
        console.error("Impossible de verrouiller la discussion sur le serveur.", error);
        if (notifyOnFailure) {
          showToast(`La discussion reste verrouillée sur cet appareil, mais le serveur n’a pas confirmé le verrouillage : ${error.message || "erreur inconnue"}`);
        }
        return false;
      } finally {
        chatLockInProgress = false;
      }
    })();
    return chatLockPromise;
  }

  function lockChatOnNavigation() {
    if (!chatAccess.authorized) return chatLockPromise;
    if (chatAccess.unlocked && !chatServerLockRequired) {
      chatServerLockRequired = true;
      chatAccessGeneration += 1;
      chatAccessRequestSequence += 1;
      chatAccess = { ...chatAccess, unlocked: false, unlockedUntil: null };
      chatContacts = [];
      chatNotifications = [];
      chatGeneralUnread = 0;
      chatUnreadByContact = {};
      chatRoomRequestSequence += 1;
      chatMessageTextById.clear();
      const messageInput = document.getElementById("chatMessageInput");
      if (messageInput) messageInput.value = "";
      clearChatImageAttachment();
      chatRenderedRoomKey = "";
      chatLatestRenderedMessageId = "";
      renderChatNotifications([]);
      renderChatAccessGate();
    }
    if (!chatServerLockRequired) return chatLockPromise;
    return sendChatLockRequest(true);
  }

  async function refreshChatAccess() {
    if (chatServerLockRequired) {
      const locked = chatLockInProgress ? await chatLockPromise : await sendChatLockRequest();
      if (!locked) throw new Error("La discussion est verrouillée. Réessayez de vous connecter au serveur avant de saisir votre PIN.");
    } else {
      await chatLockPromise;
    }
    const requestSequence = ++chatAccessRequestSequence;
    const response = await apiFetch("/api/chat/access");
    const data = await readApiJson(response);
    if (requestSequence !== chatAccessRequestSequence) return chatAccess;
    if (!response.ok) throw new Error(data.error || "Impossible de vérifier l’accès à la discussion.");
    if (chatAccess.unlocked && (!data.authorized || !data.unlocked)) chatAccessGeneration += 1;
    chatAccess = data;
    if (!chatAccess.authorized || !chatAccess.unlocked) {
      if (!chatAccess.authorized || !chatAccess.pinConfigured) {
        chatUnreadCount = 0;
        chatPendingLockedNotificationCount = 0;
      }
      chatGeneralUnread = 0;
      chatUnreadByContact = {};
      chatContacts = [];
      renderChatContacts();
      chatNotifications = [];
      chatRoomRequestSequence += 1;
      chatMessageTextById.clear();
      chatRenderedRoomKey = "";
      chatLatestRenderedMessageId = "";
      const messageInput = document.getElementById("chatMessageInput");
      if (messageInput) messageInput.value = "";
      clearChatImageAttachment();
      renderChatNotifications([]);
    }
    renderChatAccessGate();
    return data;
  }

  async function loadChatMessages() {
    const wrap = document.getElementById("chatMessages");
    const heading = document.getElementById("chatRoomHeading");
    if (!wrap || !heading) return;
    if (!chatAccess.authorized || !chatAccess.unlocked) return;
    const sequence = ++chatRoomRequestSequence;
    const recipientId = chatRoomRecipientId;
    const wasNearBottom = wrap.scrollHeight - wrap.scrollTop - wrap.clientHeight < 80;
    const contact = chatContacts.find(item => item.id === recipientId);
    heading.textContent = contact ? `Discussion avec ${contact.name}` : "Salon général";
    const subtitle = document.getElementById("chatRoomSubtitle");
    const roomAvatar = document.getElementById("chatRoomAvatar");
    if (subtitle) subtitle.textContent = contact ? "Conversation privée sécurisée" : "Espace partagé de l’équipe";
    if (roomAvatar) roomAvatar.textContent = contact ? contact.name.trim().slice(0, 1).toUpperCase() : "#";
    try {
      const query = recipientId ? `?with=${encodeURIComponent(recipientId)}` : "";
      const response = await apiFetch(`/api/chat/messages${query}`);
      const data = await readApiJson(response);
      if (!response.ok) {
        if (response.status === 403 || response.status === 423) {
          await loadChatContacts();
          return;
        }
        throw new Error(data.error || "Impossible de charger les messages.");
      }
      if (sequence !== chatRoomRequestSequence) return;
      const messages = Array.isArray(data.messages) ? data.messages : [];
      const roomKey = recipientId || "general";
      const roomChanged = roomKey !== chatRenderedRoomKey;
      const latestMessageId = messages.length ? messages[messages.length - 1].id : "";
      const hasNewMessage = Boolean(latestMessageId && latestMessageId !== chatLatestRenderedMessageId);
      const senderProfiles = data.senders || {};
      chatMessageTextById.clear();
      wrap.innerHTML = messages.map(message => {
        chatMessageTextById.set(message.id, message.message);
        const ownMessage = message.senderId === state.currentUser?.id;
        const sender = senderProfiles[message.senderId] || {};
        const time = new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" })
          .format(new Date(message.createdAt));
        const avatar = sender.avatarImage
          ? `<img src="${esc(sender.avatarImage)}" alt="" class="h-9 w-9 shrink-0 rounded-full border border-slate-300 object-cover dark:border-slate-600" />`
          : `<span class="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-300 bg-indigo-100 text-xs font-bold text-indigo-800 dark:border-slate-600 dark:bg-indigo-950 dark:text-indigo-200">${esc(sender.icon || message.senderName.trim().slice(0, 2).toUpperCase())}</span>`;
        const reactionMarkup = `<div class="mt-2 flex flex-wrap items-center gap-1">
          ${(Array.isArray(message.reactions) ? message.reactions : []).map(item => {
            const reactors = Array.isArray(item.reactors) ? item.reactors.filter(name => typeof name === "string") : [];
            const reactorNames = reactors.join(", ");
            const reactorPreview = reactors.slice(0, 2).join(", ");
            const extraReactors = reactors.length > 2 ? ` +${reactors.length - 2}` : "";
            return `
            <button type="button" data-chat-reaction-message="${esc(message.id)}" data-chat-reaction="${esc(item.reaction)}" aria-pressed="${Boolean(item.reactedByMe)}" aria-label="${esc(`${item.reaction}, ${Number(item.count) || 0} réaction(s) par ${reactorNames || "personne"}`)}" title="${esc(reactorNames || "Aucune réaction")}" class="inline-flex max-w-full items-center gap-1 rounded-full border px-2 py-1 text-[11px] transition ${item.reactedByMe ? "border-indigo-400 bg-indigo-100 dark:border-indigo-500 dark:bg-indigo-950" : "border-slate-300 bg-white/70 hover:bg-slate-100 dark:border-slate-600 dark:bg-slate-800 dark:hover:bg-slate-700"}">
              <span>${esc(item.reaction)} <span class="font-semibold">${Number(item.count) || 0}</span></span>
              ${reactors.length ? `<span class="max-w-28 truncate border-l border-current/20 pl-1 text-[10px]">${esc(reactorPreview)}${extraReactors}</span>` : ""}
            </button>`;
          }).join("")}
          <details class="chat-reaction-picker relative">
            <summary aria-label="Ajouter une réaction" class="grid h-7 w-7 cursor-pointer list-none place-items-center rounded-full border border-slate-300 text-sm hover:bg-slate-100 dark:border-slate-600 dark:hover:bg-slate-700">☺</summary>
            <div class="absolute bottom-9 left-0 z-20 flex gap-1 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-600 dark:bg-slate-800">
              ${CHAT_ALLOWED_REACTIONS.map(reaction => `<button type="button" data-chat-reaction-message="${esc(message.id)}" data-chat-reaction="${esc(reaction)}" aria-label="Réagir avec ${esc(reaction)}" class="grid h-8 w-8 place-items-center rounded-lg text-lg hover:bg-slate-100 dark:hover:bg-slate-700">${esc(reaction)}</button>`).join("")}
            </div>
          </details>
        </div>`;
        const messageContent = `${message.message ? `<p class="m-0 whitespace-pre-wrap break-words">${esc(message.message)}</p>` : ""}
          ${message.imageData ? `<img src="${esc(message.imageData)}" alt="Photo partagée par ${esc(message.senderName)}" loading="lazy" class="mt-2 max-h-80 max-w-full rounded-xl border border-slate-200 object-contain dark:border-slate-700" />` : ""}
          ${reactionMarkup}`;
        return `<article class="chat-message-bubble max-w-[90%] rounded-2xl border p-3 text-sm ${ownMessage ? "ml-auto" : ""}" data-own="${ownMessage}">
          <div class="flex items-start gap-2">
            ${avatar}
            <div class="min-w-0 flex-1">
              <div class="chat-message-meta mb-1 flex flex-wrap items-start justify-between gap-2 text-[10px]">
                <span class="min-w-0"><strong>${esc(message.senderName)}</strong><time class="ml-2" datetime="${esc(message.createdAt)}">${esc(time)}</time></span>
                <details class="chat-message-menu">
                  <summary aria-label="Actions du message de ${esc(message.senderName)}">
                    <svg aria-hidden="true" viewBox="0 0 24 24" class="h-4 w-4" fill="currentColor"><circle cx="5" cy="12" r="1.7" /><circle cx="12" cy="12" r="1.7" /><circle cx="19" cy="12" r="1.7" /></svg>
                  </summary>
                  <div class="chat-message-menu-panel">
                    ${message.message ? `<button type="button" data-chat-copy="${esc(message.id)}"><svg aria-hidden="true" viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8"><rect x="8" y="8" width="12" height="12" rx="2" /><path stroke-linecap="round" stroke-linejoin="round" d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3" /></svg>Copier le message</button>` : ""}
                    ${message.canDelete ? `<button type="button" data-chat-delete="${esc(message.id)}"><svg aria-hidden="true" viewBox="0 0 24 24" class="h-4 w-4" fill="none" stroke="currentColor" stroke-width="1.8"><path stroke-linecap="round" stroke-linejoin="round" d="M4 7h16M10 11v6m4-6v6M6 7l1 14h10l1-14M9 7V4h6v3" /></svg>Supprimer</button>` : ""}
                  </div>
                </details>
              </div>
              ${messageContent}
            </div>
          </div>
        </article>`;
      }).join("") || `<p class="text-center text-xs text-slate-500">Aucun message pour le moment.</p>`;
      const shouldScrollToBottom = roomChanged || hasNewMessage || wasNearBottom || messages.length <= 1;
      if (shouldScrollToBottom) {
        wrap.scrollTop = wrap.scrollHeight;
        const scrollToBottom = () => {
          wrap.scrollTop = wrap.scrollHeight;
        };
        requestAnimationFrame(scrollToBottom);
        wrap.querySelector("article:last-of-type img")?.addEventListener("load", scrollToBottom, { once: true });
      }
      chatRenderedRoomKey = roomKey;
      chatLatestRenderedMessageId = latestMessageId;
      markChatRoomRead(recipientId);
    } catch (error) {
      if (sequence !== chatRoomRequestSequence) return;
      console.error("Impossible de charger les messages du chat.", error);
      wrap.textContent = error.message || "Impossible de charger les messages.";
    }
  }

  async function refreshChatNotifications() {
    if (chatNotificationRequestInProgress || !chatAccess.authorized || !chatAccess.unlocked) return;
    chatNotificationRequestInProgress = true;
    try {
      const response = await apiFetch("/api/chat/notifications");
      const data = await readApiJson(response);
      if (!response.ok) {
        if (response.status === 403 || response.status === 423) {
          await refreshChatAccess();
          return;
        }
        throw new Error(data.error || "Impossible de charger les notifications du chat.");
      }
      if (!chatAccess.unlocked) return;
      chatPendingLockedNotificationCount = 0;
      chatNotifications = Array.isArray(data.notifications) ? data.notifications : [];
      chatUnreadCount = Number(data.unreadCount) || 0;
      chatGeneralUnread = 0;
      chatUnreadByContact = {};
      for (const notification of chatNotifications) {
        if (notification.roomType === "general") chatGeneralUnread += 1;
        else chatUnreadByContact[notification.senderId] = (chatUnreadByContact[notification.senderId] || 0) + 1;
      }
      renderChatContacts();
      renderChatNotifications();
      const undisplayed = chatNotifications.filter(notification => !notification.notifiedAt
        && !chatNotificationSeenIds.has(notification.id));
      for (const notification of undisplayed) {
        if (!chatAccess.unlocked) return;
        chatNotificationSeenIds.add(notification.id);
        const title = notification.roomType === "private"
          ? `Message privé de ${notification.senderName}`
          : `Nouveau message de ${notification.senderName}`;
        const body = (notification.message || (notification.hasImage ? "Photo jointe" : "Nouveau message")).slice(0, 180);
        showToast(`${title} : ${body}`);
        if ("Notification" in window && Notification.permission === "granted" && document.hidden) {
          const browserNotification = new Notification(title, { body, tag: notification.id });
          browserNotification.onclick = () => {
            window.focus();
            state.page = "chat";
            chatRoomRecipientId = notification.roomType === "private" ? notification.senderId : "";
            renderAll();
            loadChatContacts();
            browserNotification.close();
          };
        }
      }
      const ids = undisplayed.map(notification => notification.id);
      if (ids.length) {
        const notifiedResponse = await apiFetch("/api/chat/notifications/notified", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ids })
        });
        const notifiedData = await readApiJson(notifiedResponse);
        if (!notifiedResponse.ok) throw new Error(notifiedData.error || "Impossible d’actualiser les notifications.");
      }
    } catch (error) {
      console.error("Impossible d’actualiser les notifications du chat.", error);
    } finally {
      chatNotificationRequestInProgress = false;
    }
  }

  async function refreshChatNotificationCount() {
    if (chatNotificationRequestInProgress || !chatAccess.authorized
      || !chatAccess.pinConfigured || chatAccess.unlocked) return;
    chatNotificationRequestInProgress = true;
    try {
      const response = await apiFetch("/api/chat/notification-count");
      const data = await readApiJson(response);
      if (!response.ok) {
        if (response.status === 403 || response.status === 423) {
          await refreshChatAccess();
          return;
        }
        throw new Error(data.error || "Impossible de charger le nombre de notifications.");
      }
      if (!chatAccess.authorized || chatAccess.unlocked) return;
      const previousCount = chatUnreadCount;
      const unreadCount = Number(data.unreadCount) || 0;
      if (unreadCount < previousCount) chatPendingLockedNotificationCount = 0;
      if (unreadCount > previousCount) {
        chatPendingLockedNotificationCount += unreadCount - previousCount;
      }
      chatUnreadCount = unreadCount;
      chatGeneralUnread = 0;
      chatUnreadByContact = {};
      renderChatContacts();
      if (!chatPendingLockedNotificationCount) return;

      const title = "Nouveau message dans la discussion";
      const body = `${unreadCount} message(s) non lu(s). Ouvrez la discussion et saisissez votre code PIN.`;
      let delivered = false;
      if (document.hidden && "Notification" in window && Notification.permission === "granted") {
        const browserNotification = new Notification(title, { body, tag: "chat-unread-summary" });
        browserNotification.onclick = () => {
          window.focus();
          if (state.page !== "chat") {
            state.page = "chat";
            persistState();
            renderAll();
          }
          loadChatContacts();
          browserNotification.close();
        };
        delivered = true;
      } else if (!document.hidden) {
        showToast(`${unreadCount} message(s) non lu(s) dans la discussion. Saisissez votre PIN pour les consulter.`);
        delivered = true;
      }
      if (delivered) {
        chatPendingLockedNotificationCount = 0;
        const notifiedResponse = await apiFetch("/api/chat/notification-count/notified", { method: "POST" });
        const notifiedData = await readApiJson(notifiedResponse);
        if (!notifiedResponse.ok) {
          throw new Error(notifiedData.error || "Impossible d’actualiser l’état des notifications.");
        }
      }
    } catch (error) {
      console.error("Impossible d’actualiser le nombre de notifications du chat.", error);
    } finally {
      chatNotificationRequestInProgress = false;
    }
  }

  async function markChatRoomRead(recipientId = chatRoomRecipientId) {
    if ((state.page !== "chat" && !floatingChatIsOpen) || !chatAccess.unlocked) return;
    try {
      const response = await apiFetch("/api/chat/notifications/read", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(recipientId
          ? { roomType: "private", contactUserId: recipientId }
          : { roomType: "general" })
      });
      const data = await readApiJson(response);
      if (!response.ok) throw new Error(data.error || "Impossible de marquer les messages comme lus.");
      await refreshChatNotifications();
    } catch (error) {
      console.error("Impossible de marquer les notifications du chat comme lues.", error);
    }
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
    historyCurrentPage = 0;
  }

  function triggerTurn(memberId, customMessage = "", badgeLabel = "", ringAvatar = false) {
    const member = state.members.find(m => m.id === memberId) || state.members[0];
    if (!member) return;
    state.activeMemberId = member.id;
    state.announcingMemberId = member.id;
    if (ringAvatar) {
      state.page = "scene";
      showAvatarReminder(member.id);
    }
    const pending = state.tasks.filter(t => isTaskDeployed(t) && taskAssignedTo(t, member.id) && !t.done);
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

  function spotlightScheduledTask(taskId, date) {
    const sequence = ++taskSpotlightSequence;
    activeTaskSpotlight = `${date}:${taskId}`;
    calendarRotationInProgress = true;
    renderCalendar();
    window.clearTimeout(taskSpotlightTimeout);
    taskSpotlightTimeout = window.setTimeout(() => {
      if (sequence !== taskSpotlightSequence) return;
      activeTaskSpotlight = "";
      calendarRotationInProgress = true;
      renderCalendar();
    }, TASK_SPOTLIGHT_DURATION_MS);
  }

  function stepNextTurn() {
    if (state.members.length === 0) return;
    const idx = state.members.findIndex(m => m.id === state.announcingMemberId);
    const next = state.members[(idx + 1 + state.members.length) % state.members.length];
    triggerTurn(next.id);
  }

  function checkScheduledReminders() {
    const { date: todayDate, hhmm, slot } = getClockInfo();
    const todayDay = DAYS[(new Date().getDay() + 6) % 7];
    const clockEl = document.getElementById("clockDisplay");
    if (clockEl) clockEl.textContent = hhmm;

    let triggeredTask = null;
    for (const tk of state.tasks) {
      const concernsCurrentUser = isAdmin() || taskAssignedTo(tk, state.currentUser?.memberId);
      if (isTaskDeployed(tk) && !tk.done && taskReminderEnabled(tk) && tk.time
        && (tk.date ? tk.date === todayDate : (!tk.day || tk.day === todayDay))
        && tk.time === hhmm
        && tk.lastRemindedSlot !== slot && concernsCurrentUser) {
        tk.lastRemindedSlot = slot;
        triggeredTask = tk;
        break;
      }
    }

    if (triggeredTask) {
      const alertedMemberId = !isAdmin() && taskAssignedTo(triggeredTask, state.currentUser?.memberId)
        ? state.currentUser.memberId
        : triggeredTask.memberId;
      const owner = state.members.find(m => m.id === alertedMemberId) || state.members[0];
      const msg = `Rappel à ${hhmm} pour ${owner ? owner.name : "l'équipe"} : ${triggeredTask.title}`;
      showToast(msg);
      spotlightScheduledTask(triggeredTask.id, todayDate);
      triggerTurn(owner ? owner.id : "", msg, `RAPPEL ${hhmm}`);
    }
    updateSceneTooltips();
  }

  function applyModes() {
    document.documentElement.setAttribute("data-theme", state.theme === "dark" ? "dark" : "light");
    document.documentElement.setAttribute("data-ui", state.uiMode === "classic" ? "classic" : "cartoon");
    document.body.classList.toggle("chat-page", state.page === "chat");
    document.body.classList.toggle("tv-mode", Boolean(state.tv));
    document.body.classList.toggle("compact-view", compactView);
    loadDashboardPreferences();
    applyDashboardPreferences();

    const tBtn = document.getElementById("themeToggleBtn");
    if (tBtn) tBtn.textContent = state.theme === "light" ? "🌙 Thème : Clair" : "☀️ Thème : Sombre";

    const uBtn = document.getElementById("uiModeToggleBtn");
    if (uBtn) uBtn.textContent = state.uiMode === "cartoon" ? "🎨 Style : Dessin animé" : "📐 Style : Classique";

    const vBtn = document.getElementById("voiceToggleBtn");
    if (vBtn) vBtn.textContent = state.voice ? "🔊 Voix FR : ON" : "🔇 Voix FR : OFF";

    const tvBtn = document.getElementById("tvToggleBtn");
    if (tvBtn) tvBtn.textContent = state.tv ? "📺 Quitter Mode TV" : "📺 Mode TV";
    const compactBtn = document.getElementById("compactViewBtn");
    if (compactBtn) {
      compactBtn.textContent = compactView ? "▣ Interface complète" : "▣ Interface compacte";
      compactBtn.setAttribute("aria-pressed", String(compactView));
    }
    document.querySelectorAll(".nav-btn").forEach(b => {
      const active = b.dataset.nav === state.page;
      b.className = active
        ? "nav-btn w-full rounded-xl px-3 py-2 text-left text-xs font-bold bg-indigo-600 text-white"
        : "nav-btn w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-left text-xs font-bold dark:border-slate-700 dark:bg-slate-800";
      b.setAttribute("aria-current", active ? "page" : "false");
    });
    document.getElementById("chatNavButton")?.classList.toggle(
      "hidden",
      Boolean(state.currentUser && !isAdmin() && !state.currentUser.chatEnabled)
    );
    updateFloatingChatLauncher();
    updateFloatingNotesLauncher();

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
    const teamTasks = state.tasks.filter(isTaskDeployed);
    renderSceneWorkspaceView();
    renderTeamProgressSvg(teamTasks);
    renderSceneMembers();
    renderMemberTokens();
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
    const boardX = 225;
    const boardY = 92;
    const boardWidth = 250;
    const boardHeight = 210;
    const startX = boardX + 24;
    const baseY = boardY + 174;
    const taskCount = Math.max(1, teamTasks.length);
    const teamStepWidth = Math.min(34, 196 / taskCount);
    const teamStepHeight = Math.min(18, 100 / taskCount);
    let teamStairsProfile = `M ${startX} ${baseY}`;
    for (let step = 0; step < teamTasks.length; step += 1) {
      const x = startX + step * teamStepWidth;
      const top = baseY - (step + 1) * teamStepHeight;
      teamStairsProfile += ` L ${x} ${top} L ${x + teamStepWidth} ${top}`;
    }
    teamStairsProfile += ` L ${startX + teamTasks.length * teamStepWidth} ${baseY} Z`;
    const teamStairs = teamTasks.map((task, step) => {
      const x = startX + step * teamStepWidth;
      const y = baseY - (step + 1) * teamStepHeight;
      return `<path d="M ${x} ${y} H ${x + teamStepWidth}" stroke="${step < completedTeamTasks ? "#0f766e" : "#f8fafc"}" stroke-width="4" stroke-linecap="round" />`;
    }).join("");
    const teamProgressLayer = document.getElementById("svgTeamProgressLayer");
    if (teamProgressLayer) {
      const markerX = startX + completedTeamTasks * teamStepWidth;
      const markerY = baseY - completedTeamTasks * teamStepHeight - 14;
      const progressPercent = teamTasks.length ? Math.round(completedTeamTasks * 100 / teamTasks.length) : 0;
      const progressSummary = teamTasks.length
        ? `${completedTeamTasks}/${teamTasks.length} tâches validées`
        : "Aucune tâche déployée";
      teamProgressLayer.innerHTML = `
        <g aria-label="Échelle de progression de l'équipe">
          <rect x="${boardX + 5}" y="${boardY + 6}" width="${boardWidth}" height="${boardHeight}" rx="14" fill="#0f172a" opacity="0.24" />
          <rect x="${boardX}" y="${boardY}" width="${boardWidth}" height="${boardHeight}" rx="14" fill="#475569" stroke="#1e293b" stroke-width="3" />
          <rect x="${boardX + 9}" y="${boardY + 9}" width="${boardWidth - 18}" height="${boardHeight - 18}" rx="9" fill="#f8fafc" stroke="#94a3b8" stroke-width="2" />
          <text x="${boardX + boardWidth / 2}" y="${boardY + 31}" text-anchor="middle" fill="#0f172a" font-size="13" font-weight="900">ÉCHELLE D'ÉQUIPE</text>
          <text x="${boardX + boardWidth / 2}" y="${boardY + 51}" text-anchor="middle" fill="#334155" font-size="11" font-weight="700">${progressSummary}</text>
          <path d="M ${boardX + 19} ${boardY + 61} H ${boardX + boardWidth - 19}" stroke="#cbd5e1" stroke-width="2" />
          <g role="progressbar" aria-label="Progression collective des tâches" aria-valuenow="${progressPercent}" aria-valuemin="0" aria-valuemax="100">
            ${teamTasks.length ? `<path d="${teamStairsProfile}" fill="url(#teamSteps)" fill-opacity="0.82" stroke="#0f766e" stroke-width="2" />${teamStairs}` : ""}
            <path d="M ${startX} ${baseY} H ${startX + teamStepWidth}" stroke="#0f766e" stroke-width="4" stroke-linecap="round" />
            <g class="team-progress-marker" transform="translate(${markerX}, ${markerY})">
              <circle class="team-marker-pulse" cx="0" cy="0" r="15" fill="none" stroke="#0f766e" stroke-width="3" />
              <circle cx="0" cy="0" r="13" fill="#0f766e" stroke="#f8fafc" stroke-width="3" />
              <circle cx="-4" cy="-2" r="3" fill="#f8fafc" />
              <circle cx="4" cy="-2" r="3" fill="#f8fafc" />
              <path d="M -8 6 Q -7 1 -4 1 Q 0 1 0 6 M 0 6 Q 1 1 4 1 Q 7 1 8 6" fill="none" stroke="#f8fafc" stroke-width="1.5" stroke-linecap="round" />
            </g>
          </g>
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
        const coord = getMemberScenePosition(m, station, seatIndex);
        const workDelay = `${-((seatIndex % 5) * 0.18)}s`;
        const isAnn = m.id === state.announcingMemberId;
        const isSel = m.id === state.activeMemberId;
        const isOnline = Boolean(state.memberPresence?.[m.id]);
        const initials = m.name.trim().slice(0, 2).toUpperCase();
        const activity = AVATAR_ACTIVITIES[m.avatarActivity] || AVATAR_ACTIVITIES.tablet;
        const memberColor = getMemberColor(m);
        const activityVisual = activity.symbol
          ? `<g transform="translate(${activity.x} ${activity.y})" aria-hidden="true"><g class="avatar-tool-motion"><circle r="10" fill="#ffffff" stroke="${activity.color}" stroke-width="2" /><text y="4" text-anchor="middle" font-size="12">${esc(activity.symbol)}</text></g></g>`
          : "";
        const tooltip = `${getMemberCurrentTaskTooltip(m)} Table associée : ${m.tableName || m.team}.`;
        const avatarFace = m.avatarImage
          ? `<image href="${esc(m.avatarImage)}" x="-11" y="-36" width="22" height="22" preserveAspectRatio="xMidYMid slice" clip-path="url(#memberAvatarClip)" />`
          : `<text x="0" y="-21" text-anchor="middle" fill="#0f172a" font-size="15" font-weight="800">${esc(m.icon || initials)}</text>`;

        return `
          <g class="avatar-anim-group ${isOnline ? "avatar-online" : "avatar-offline"}" role="button" tabindex="0" aria-label="${esc(tooltip)}" data-pick-member="${esc(m.id)}" data-presence="${isOnline ? "online" : "offline"}" data-avatar-activity="${esc(m.avatarActivity || "tablet")}" data-workspace-station="${stationId}" data-workstate="working" transform="translate(${coord.x} ${coord.y})">
           <title>${esc(tooltip)}</title>
            ${reminderMemberId === m.id ? `<circle class="avatar-reminder-ring" cx="0" cy="-25" r="17" fill="none" stroke="#ef4444" stroke-width="4" /><circle class="avatar-reminder-ring" cx="0" cy="-25" r="17" fill="none" stroke="#f97316" stroke-width="2" style="animation-delay:-450ms" />` : ""}
            <ellipse cx="0" cy="30" rx="25" ry="8" fill="${isAnn ? "#0f766e" : "#475569"}" opacity="${isAnn ? "0.35" : "0.2"}" />
            <path d="M -8 3 L -12 20 M 8 3 L 12 20" fill="none" stroke="${memberColor}" stroke-width="5" stroke-linecap="round" />
            <g class="avatar-working-upper" style="--work-delay:${workDelay}">
              <path class="avatar-work-arm" d="M -10 -10 L -19 0" fill="none" stroke="${memberColor}" stroke-width="5" stroke-linecap="round" />
              <path class="avatar-work-arm avatar-work-arm-right" d="M 10 -10 L 19 0" fill="none" stroke="${memberColor}" stroke-width="5" stroke-linecap="round" />
              <rect x="-11" y="-14" width="22" height="25" rx="8" fill="${memberColor}" stroke="${isSel ? "#0f766e" : "#ffffff"}" stroke-width="${isSel ? "2.5" : "1.5"}" />
              <g class="avatar-work-head">
                <circle cx="0" cy="-25" r="12" fill="#fde68a" stroke="#334155" stroke-width="2" />
                ${avatarFace}
              </g>
              ${activityVisual}
              <circle class="avatar-live-halo" cx="14" cy="-37" r="5" fill="${isOnline ? "#22c55e" : "#94a3b8"}" opacity="${isOnline ? "0.35" : "0.2"}" />
              <circle class="station-status-light" cx="14" cy="-37" r="3" fill="${isOnline ? "#16a34a" : "#64748b"}" stroke="#ffffff" stroke-width="1" />
            </g>
            <rect x="-56" y="34" width="112" height="34" rx="10" fill="#ffffff" stroke="${isAnn ? "#0f766e" : "#cbd5e1"}" stroke-width="${isAnn ? "2.5" : "1"}" />
            <text x="0" y="47" text-anchor="middle" fill="#0f172a" font-size="9" font-weight="800">${esc(m.name)}</text>
            <text x="0" y="60" text-anchor="middle" fill="#0f766e" font-size="7.5" font-weight="900">${esc(station.label.toUpperCase())}${isAnn ? " · À TOI !" : ""}</text>
          </g>
        `;
      }).join("");
    }
    const selectedMember = state.members.find(member => member.id === state.activeMemberId);
    const activitySelect = document.getElementById("sceneAvatarActivity");
    const activityName = document.getElementById("sceneAvatarName");
    const canManageSelectedMember = selectedMember && (isAdmin() || selectedMember.id === state.currentUser?.memberId);
    if (activitySelect) {
      activitySelect.value = selectedMember?.avatarActivity || "tablet";
      activitySelect.disabled = !canManageSelectedMember;
    }
    if (activityName) activityName.textContent = selectedMember?.name || "—";
    document.getElementById("resetAvatarPositionBtn")?.toggleAttribute("disabled", !canManageSelectedMember);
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

  function getMemberCurrentTaskTooltip(member) {
    const now = new Date();
    const currentDay = DAYS[(now.getDay() + 6) % 7];
    const todayDate = getDateKey(now);
    const currentTime = `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`;
    const memberTasksToday = state.tasks.filter(task =>
      isTaskDeployed(task) && taskAssignedTo(task, member.id)
      && (task.date ? task.date === todayDate : task.day === currentDay)
    );
    const todaysTasks = memberTasksToday
      .filter(task => task.time && !task.done)
      .sort((a, b) => a.time.localeCompare(b.time));
    const turnNote = member.id === state.announcingMemberId ? " C'est son tour : il avance avec l'équipe !" : "";
    const activity = AVATAR_ACTIVITIES[member.avatarActivity || "tablet"] || AVATAR_ACTIVITIES.tablet;
    const activityNote = ` Activité choisie : ${activity.label}. Poste fixe : ${WORKSPACE_STATIONS[getMemberWorkspaceStation(member)].label}.`;
    const presenceNote = ` Statut : ${state.memberPresence?.[member.id] ? "en ligne" : "hors ligne"}.`;
    const currentTask = todaysTasks.filter(task => task.time <= currentTime).pop();
    if (currentTask) {
      return `${member.name} — En cours depuis ${currentTask.time} : ${currentTask.title}.${turnNote}${activityNote}${presenceNote}`;
    }
    const nextTask = todaysTasks.find(task => task.time > currentTime);
    if (nextTask) {
      return `${member.name} — À venir à ${nextTask.time} : ${nextTask.title}.${turnNote}${activityNote}${presenceNote}`;
    }
    return `${member.name} — Aucune tâche planifiée aujourd'hui.${turnNote}${activityNote}${presenceNote}`;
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
        const isDueNow = isTaskDeployed(t) && !t.done && t.time && t.time === hhmm;
        const movable = canMoveTaskSchedule(t);
        return `
          <div class="p-3 rounded-xl border ${isDueNow ? "bg-amber-50 dark:bg-amber-950/40 border-amber-500" : "bg-slate-50 dark:bg-slate-800/70 border-slate-200 dark:border-slate-700"} ${t.done ? "opacity-60" : ""}">
            <div class="flex items-center justify-between gap-2">
              <label class="flex items-center gap-2 cursor-pointer text-xs font-bold">
                <input type="checkbox" data-toggle-tk="${esc(t.id)}" ${t.done ? "checked" : ""} ${canEditTask(t) && isTaskDeployed(t) ? "" : "disabled"} />
                <span class="${t.done ? "line-through" : ""}">${esc(t.title)}${!isTaskDeployed(t) ? ` <span class="text-amber-700">(Brouillon)</span>` : ""}</span>
              </label>
              <div class="flex items-center gap-1">
                ${movable ? `<button type="button" draggable="true" data-schedule-task-drag="${esc(t.id)}" title="Glisser vers une date du calendrier" aria-label="Déplacer ${esc(t.title)} dans le calendrier" class="cursor-grab rounded-lg px-2 py-1 text-sm font-bold text-indigo-700 active:cursor-grabbing dark:text-indigo-300">⠿</button>` : ""}
                ${t.time ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">⏰ ${esc(t.time)}</span>` : ""}
                <span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">${esc(getTaskScheduleLabel(t))}</span>
                ${renderTaskDeadline(t)}
              </div>
            </div>
            <div class="flex items-center justify-between gap-2 mt-2 text-[11px] text-slate-500 dark:text-slate-400">
              <span>${esc(t.project)}</span>
              <div class="flex gap-1.5">
                ${renderTaskDetailsButton(t, true)}
                ${canEditTask(t) && isTaskDeployed(t) ? `<button type="button" data-say-tk="${esc(t.id)}" class="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 font-semibold">Rappeler</button>` : ""}
                ${canDeleteTask(t) ? `<button type="button" data-del-tk="${esc(t.id)}" class="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 font-semibold">Suppr.</button>` : ""}
              </div>
            </div>
            ${renderTaskManagementOptions(t)}
          </div>
        `;
      }).join("");
    }
  }

  function renderUsersPage() {
    const wrap = document.getElementById("allUsersList");
    if (!wrap) return;
    renderAdminAccounts();
    const modeSelect = document.getElementById("usersViewModeSelect");
    const pagination = document.getElementById("usersMemberPagination");
    const previousButton = document.getElementById("usersPreviousBtn");
    const nextButton = document.getElementById("usersNextBtn");
    const paginationStatus = document.getElementById("usersPaginationStatus");
    const countStatus = document.getElementById("usersCountStatus");
    if (modeSelect) modeSelect.value = usersViewMode;
    const memberCount = state.members.length;
    if (pagination) {
      pagination.classList.toggle("hidden", usersViewMode !== "single" || memberCount <= 1);
      pagination.classList.toggle("flex", usersViewMode === "single" && memberCount > 1);
    }
    if (countStatus) countStatus.textContent = `${memberCount} membre${memberCount === 1 ? "" : "s"}`;
    if (!memberCount) {
      wrap.className = "grid grid-cols-1 gap-4";
      wrap.innerHTML = `<p class="rounded-xl border border-dashed border-slate-300 p-4 text-sm text-slate-500 dark:border-slate-700">Aucun membre n’est enregistré.</p>`;
      return;
    }
    usersCurrentIndex = Math.min(usersCurrentIndex, memberCount - 1);
    if (paginationStatus) paginationStatus.textContent = `Membre ${usersCurrentIndex + 1} sur ${memberCount}`;
    if (previousButton) previousButton.disabled = usersCurrentIndex === 0;
    if (nextButton) nextButton.disabled = usersCurrentIndex >= memberCount - 1;
    const visibleMembers = usersViewMode === "single"
      ? [{ member: state.members[usersCurrentIndex], index: usersCurrentIndex }]
      : state.members.map((member, index) => ({ member, index }));
    wrap.className = usersViewMode === "single"
      ? "grid grid-cols-1 gap-4"
      : "grid grid-cols-1 gap-4 md:grid-cols-2";
    wrap.innerHTML = visibleMembers.map(({ member: m, index: idx }) => {
      const userTasks = tasksForCurrentScope(state.tasks.filter(t => taskAssignedTo(t, m.id)));
      const canManageMember = isAdmin() || m.id === state.currentUser?.memberId;
      const tLabel = m.tableName || `Table ${idx + 1}`;
      const taskPageCount = Math.max(1, Math.ceil(userTasks.length / usersTaskPageSize));
      const taskPageIndex = Math.min(usersTaskPages[m.id] || 0, taskPageCount - 1);
      usersTaskPages[m.id] = taskPageIndex;
      const pageTasks = userTasks.slice(taskPageIndex * usersTaskPageSize, (taskPageIndex + 1) * usersTaskPageSize);
      const avatar = m.avatarImage
        ? `<img src="${esc(m.avatarImage)}" alt="" class="h-10 w-10 rounded-full object-cover border border-slate-300 dark:border-slate-600" />`
        : `<span class="h-10 w-10 rounded-full flex items-center justify-center bg-indigo-100 dark:bg-indigo-950 border border-slate-300 dark:border-slate-600 text-lg">${esc(m.icon || m.name.trim().slice(0, 2).toUpperCase())}</span>`;
      const rowsHtml = userTasks.length === 0
        ? `<tr><td colspan="4" class="px-3 py-2.5 text-xs text-slate-400">Aucune ligne dans ${esc(tLabel)}</td></tr>`
        : pageTasks.map(t => `
            <tr class="border-t border-slate-200 dark:border-slate-700">
              <td class="px-3 py-2 text-xs">
                <input type="checkbox" data-toggle-tk="${esc(t.id)}" ${t.done ? "checked" : ""} ${canEditTask(t) && isTaskDeployed(t) ? "" : "disabled"} class="mr-1.5" />
                <span class="${t.done ? "line-through opacity-60" : ""}">${esc(t.title)}${!isTaskDeployed(t) ? ` <span class="text-amber-700">(Brouillon)</span>` : ""}</span>
                ${renderTaskDetailsButton(t, true)}
              </td>
              <td class="px-3 py-2 text-xs">${t.time ? `<span class="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200 font-bold">⏰ ${esc(t.time)}</span>` : "—"}</td>
              <td class="px-3 py-2 text-xs"><span class="px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300 font-bold">${esc(getTaskScheduleLabel(t))}</span> ${renderTaskDeadline(t)}</td>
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
            <label class="flex-1 min-w-32 text-[11px] font-semibold text-slate-500 dark:text-slate-400">
              Couleur de l'équipe
              <input type="color" name="memberColor" value="${getMemberColor(m)}" class="mt-1 h-8 w-full rounded-lg border border-slate-300 bg-white p-1 dark:border-slate-700 dark:bg-slate-900" />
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
          ${canManageMember ? `<p class="m-0 -mt-2 text-[10px] text-slate-500 dark:text-slate-400">Le poste détermine sa position initiale; vous pouvez aussi déplacer l'avatar directement sur la scène.</p>` : ""}

          ${canManageMember ? `<details class="user-task-create-disclosure rounded-xl border border-indigo-200 bg-indigo-50/40 p-2 dark:border-indigo-900 dark:bg-indigo-950/20">
            <summary class="cursor-pointer list-none rounded-lg bg-indigo-600 px-3 py-2 text-center text-xs font-bold text-white hover:bg-indigo-500">+ Créer une tâche pour ${esc(m.name)}</summary>
            <form data-target-user="${esc(m.id)}" class="user-table-add-form mt-3 rounded-xl border border-indigo-200 bg-white p-3 shadow-sm dark:border-indigo-900 dark:bg-slate-900">
            <div class="mb-3 flex flex-wrap items-start justify-between gap-2">
              <div>
                <h3 class="m-0 text-sm font-bold text-slate-800 dark:text-slate-100">Créer une tâche</h3>
                <p class="mb-0 mt-1 text-[11px] text-slate-500 dark:text-slate-400">Affectée à ${esc(m.name)} · créée en brouillon.</p>
              </div>
              <span class="rounded-full bg-indigo-50 px-2.5 py-1 text-[10px] font-bold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">${esc(tLabel)}</span>
            </div>
            <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <label class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 sm:col-span-2">
                Titre de la tâche <span class="text-rose-600">*</span>
                <input type="text" name="taskTitle" maxlength="500" placeholder="Ex. Préparer le rapport hebdomadaire" required class="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" />
              </label>
              <label class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300 sm:col-span-2">
                Description <span class="font-normal text-slate-400">(facultative)</span>
                <textarea name="taskDetails" rows="2" maxlength="4000" placeholder="Précisez le contexte ou le résultat attendu…" class="w-full resize-y rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800"></textarea>
              </label>
              <label class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Date limite <span class="font-normal text-slate-400">(facultative)</span>
                <input type="date" name="taskDueDate" aria-label="Date limite de la tâche (facultative)" class="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" />
              </label>
              <label class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                Heure <span class="font-normal text-slate-400">(facultative)</span>
                <input type="time" name="taskTime" class="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" />
              </label>
            </div>
            <details class="mt-3 rounded-lg border border-slate-200 px-3 py-2 dark:border-slate-700">
              <summary class="cursor-pointer text-xs font-semibold text-slate-600 dark:text-slate-300">Planification avancée</summary>
              <div class="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Jour de répétition
                  <select name="taskDay" class="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800">
                    <option value="Lun">Lundi</option>
                    <option value="Mar">Mardi</option>
                    <option value="Mer">Mercredi</option>
                    <option value="Jeu">Jeudi</option>
                    <option value="Ven">Vendredi</option>
                    <option value="Sam">Samedi</option>
                    <option value="Dim">Dimanche</option>
                  </select>
                </label>
                <label class="grid gap-1 text-xs font-semibold text-slate-600 dark:text-slate-300">
                  Date ponctuelle <span class="font-normal text-slate-400">(facultative)</span>
                  <input type="date" name="taskDate" aria-label="Date ponctuelle (facultative)" title="Une date précise crée une tâche ponctuelle; sans date, la tâche suit le jour de répétition." class="w-full rounded-xl border border-slate-300 bg-slate-50 px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-800" />
                </label>
                <label class="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 sm:col-span-2">
                  <input type="checkbox" name="taskReminder" class="h-4 w-4 rounded border-slate-300 text-indigo-600" />
                  Activer le rappel animé à l'heure prévue
                </label>
              </div>
            </details>
            <div class="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3 dark:border-slate-700">
              <p class="m-0 text-[10px] text-slate-500 dark:text-slate-400">Vous pourrez vérifier le brouillon avant son déploiement.</p>
              <button type="submit" class="rounded-xl bg-indigo-600 px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-indigo-500">+ Créer le brouillon</button>
            </div>
            </form>
          </details>` : ""}

          ${usersViewMode === "single" ? `<div class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2 dark:border-slate-700 dark:bg-slate-900">
            <label class="flex items-center gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
              Tâches par page
              <select data-users-task-page-size class="rounded-lg border border-slate-300 bg-slate-50 px-2 py-1.5 text-xs dark:border-slate-700 dark:bg-slate-800">
                ${[10, 25, 50].map(size => `<option value="${size}" ${usersTaskPageSize === size ? "selected" : ""}>${size}</option>`).join("")}
              </select>
            </label>
            <div class="flex items-center gap-2" aria-label="Pagination des tâches de ${esc(m.name)}">
              <button type="button" data-users-task-page="-1" data-member-id="${esc(m.id)}" ${taskPageIndex === 0 ? "disabled" : ""} class="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700">← Précédent</button>
              <span class="min-w-28 text-center text-xs text-slate-600 dark:text-slate-300" aria-live="polite">${userTasks.length ? `${taskPageIndex * usersTaskPageSize + 1} à ${Math.min((taskPageIndex + 1) * usersTaskPageSize, userTasks.length)} sur ${userTasks.length}` : "0 tâche"}</span>
              <button type="button" data-users-task-page="1" data-member-id="${esc(m.id)}" ${taskPageIndex >= taskPageCount - 1 ? "disabled" : ""} class="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-semibold disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700">Suivant →</button>
            </div>
          </div>` : ""}
          <div class="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
            <table class="w-full text-left border-collapse">
              <thead class="bg-slate-100 dark:bg-slate-800 text-[11px] uppercase text-slate-500">
                <tr>
                  <th class="px-3 py-2">Tâche (${esc(tLabel)})</th>
                  <th class="px-3 py-2">Heure</th>
                  <th class="px-3 py-2">Date / jour</th>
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

  function renderTodayTaskBoard() {
    const board = document.getElementById("todayTaskBoard");
    const draftPool = document.getElementById("draftTaskPool");
    const dateLabel = document.getElementById("todayTaskBoardDate");
    if (!board || !draftPool || !dateLabel) return;

    const today = new Date();
    const todayDay = DAYS[(today.getDay() + 6) % 7];
    dateLabel.textContent = new Intl.DateTimeFormat("fr-FR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric"
    }).format(today);
    const todayDate = getDateKey(today);
    const members = taskScopeFilter === "mine" && state.currentUser?.memberId
      ? state.members.filter(member => member.id === state.currentUser.memberId)
      : state.members;
    board.innerHTML = members.map(member => {
      const tasks = state.tasks.filter(task =>
        isTaskDeployed(task)
        && (task.date ? task.date === todayDate : task.day === todayDay)
        && taskAssignedTo(task, member.id)
      ).sort((left, right) => (left.time || "").localeCompare(right.time || ""));
      return `
        <section class="min-h-28 rounded-xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-800/60">
          <h4 class="mb-2 flex items-center gap-2 text-xs font-extrabold">
            <span class="h-2.5 w-2.5 rounded-full" style="background-color:${getMemberColor(member)}"></span>
            ${esc(member.name)}
            <span class="font-normal text-slate-500">${esc(member.team || "")}</span>
          </h4>
          <div class="grid gap-1.5">
            ${tasks.length ? tasks.map(task => `
              <label class="flex items-start gap-1.5 rounded-lg border-l-[3px] p-2 text-[11px] ${task.done ? "opacity-55" : ""}" style="border-color:${getMemberColor(member)};background-color:${getMemberColor(member)}20">
                <input type="checkbox" data-toggle-tk="${esc(task.id)}" ${task.done ? "checked" : ""} ${canEditTask(task) ? "" : "disabled"} class="mt-0.5 shrink-0" />
                <span class="min-w-0 break-words">${task.time ? `<strong>${esc(task.time)}</strong> ` : ""}${esc(task.title)} ${renderTaskDeadline(task)}</span>
              </label>
            `).join("") : `<p class="m-0 text-[11px] text-slate-400">Aucune tâche déployée aujourd'hui.</p>`}
          </div>
        </section>
      `;
    }).join("") || `<p class="text-xs text-slate-500">Aucun membre.</p>`;

    const drafts = tasksForCurrentScope(state.tasks.filter(task => !isTaskDeployed(task)));
    draftPool.innerHTML = drafts.length ? drafts.map(task => {
      const owner = state.members.find(member => member.id === task.memberId);
      const color = getMemberColor(owner);
      const draggable = canDeployTask(task);
      return `
        <article data-draft-task="${esc(task.id)}" ${draggable ? 'draggable="true"' : ""} class="flex items-center justify-between gap-2 rounded-xl border border-amber-300 p-2 text-xs dark:border-amber-800 ${draggable ? "cursor-grab active:cursor-grabbing" : ""}" style="border-left:4px solid ${color};background-color:${color}12">
          <span class="min-w-0">
            <strong class="block break-words">${esc(task.title)}</strong>
            <span class="text-[10px] text-slate-500">${esc(owner?.name || "Utilisateur")} · ${esc(getTaskScheduleLabel(task))}${task.time ? ` · ${esc(task.time)}` : ""} ${renderTaskDeadline(task)}</span>
          </span>
          <div class="flex shrink-0 items-center gap-1">
            ${renderTaskDetailsButton(task, true)}
            ${draggable ? `<button type="button" data-deploy-task="${esc(task.id)}" class="shrink-0 rounded-lg bg-indigo-600 px-2 py-1 text-[10px] font-bold text-white">Déployer</button>` : `<span class="text-[10px] font-bold text-amber-700">Brouillon</span>`}
          </div>
        </article>
      `;
    }).join("") : `<p class="rounded-xl border border-dashed border-slate-300 p-3 text-xs text-slate-500 dark:border-slate-700">Aucun brouillon. Les nouvelles tâches apparaissent ici avant leur déploiement.</p>`;
  }

  function renderPresenceBoard() {
    const board = document.getElementById("weekPresenceBoard");
    const manager = document.getElementById("presenceManagement");
    const adminLists = document.getElementById("presenceAdminLists");
    const weekLabel = document.getElementById("presenceWeekLabel");
    if (!board || !manager || !adminLists || !weekLabel) return;
    const editable = isAdmin();
    const absenceColor = getConfiguredColor(state.absenceColor, "#e11d48");
    const onCallColor = getConfiguredColor(state.onCallColor, "#d97706");

    const start = getWeekStart(calendarDate);
    const end = new Date(start);
    end.setDate(start.getDate() + 6);
    const shortDate = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "short" });
    weekLabel.textContent = `${shortDate.format(start)} – ${shortDate.format(end)} ${end.getFullYear()}`;

    const absences = Array.isArray(state.absences) ? state.absences : [];
    const routines = Array.isArray(state.onCallRoutines) ? state.onCallRoutines : [];
    const teamRoutines = Array.isArray(state.teamRoutines) ? state.teamRoutines : [];
    const members = state.members;
    const absenceMember = document.getElementById("absenceMember");
    const onCallMember = document.getElementById("onCallMember");
    const selectedAbsenceMember = absenceMember?.value;
    const selectedOnCallMember = onCallMember?.value;
    const teamSelect = document.getElementById("teamRoutineTeam");
    const selectedTeam = teamSelect?.value || "all";
    const absenceMembers = editable
      ? members
      : members.filter(member => member.id === state.currentUser?.memberId);
    const options = absenceMembers.map(member => `<option value="${esc(member.id)}">${esc(member.name)}</option>`).join("");
    if (absenceMember) absenceMember.innerHTML = options;
    if (onCallMember) onCallMember.innerHTML = members.map(member => `<option value="${esc(member.id)}">${esc(member.name)}</option>`).join("");
    if (selectedAbsenceMember && absenceMembers.some(member => member.id === selectedAbsenceMember)) absenceMember.value = selectedAbsenceMember;
    if (selectedOnCallMember && members.some(member => member.id === selectedOnCallMember)) onCallMember.value = selectedOnCallMember;
    const teams = [...new Set([
      ...members.map(member => String(member.team || member.tableName || "").trim()).filter(Boolean),
      ...teamRoutines.map(routine => routine.team).filter(team => team && team !== "all")
    ])].sort((a, b) => a.localeCompare(b, "fr"));
    const selectedMissingTeam = selectedTeam !== "all" && !teams.includes(selectedTeam) ? [selectedTeam] : [];
    if (teamSelect) {
      teamSelect.innerHTML = `<option value="all">Toute l’équipe</option>${[...new Set([...teams, ...selectedMissingTeam])].map(team => `<option value="${esc(team)}">${esc(team)}</option>`).join("")}`;
      teamSelect.value = selectedTeam;
    }
    const teamRoutineForm = document.getElementById("teamRoutineForm");
    teamRoutineForm?.classList.toggle("hidden", !editable);
    if (absenceMember) absenceMember.disabled = !editable;
    const absenceMemberLabel = document.getElementById("absenceMemberLabel");
    if (absenceMemberLabel) absenceMemberLabel.textContent = editable ? "Membre" : "Votre membre";
    document.getElementById("createOnCallForm")?.classList.toggle("hidden", !editable);
    const colorControls = document.getElementById("presenceColorControls");
    colorControls?.classList.toggle("hidden", !editable);
    colorControls?.classList.toggle("flex", editable);
    const absenceColorPicker = document.getElementById("absenceColorPicker");
    const onCallColorPicker = document.getElementById("onCallColorPicker");
    if (absenceColorPicker && document.activeElement !== absenceColorPicker) absenceColorPicker.value = absenceColor;
    if (onCallColorPicker && document.activeElement !== onCallColorPicker) onCallColorPicker.value = onCallColor;

    board.innerHTML = DAYS.map((day, index) => {
      const date = new Date(start);
      date.setDate(start.getDate() + index);
      const dateKey = getDateKey(date);
      const away = member => absences.find(item =>
        item.memberId === member.id && item.startDate <= dateKey && item.endDate >= dateKey
      );
      const absentMembers = members.filter(member => away(member));
      const presentMembers = members.filter(member => !away(member));
      const dailyRoutines = routines.filter(item => item.date === dateKey);
      return `
        <article class="min-h-36 rounded-xl border border-slate-200 bg-white p-2 dark:border-slate-700 dark:bg-slate-900">
          <h4 class="mb-2 flex items-center justify-between gap-1 text-xs font-extrabold">
            <span>${day}</span><span class="font-normal text-slate-500">${date.getDate()} ${shortDate.format(date).split(" ")[1] || ""}</span>
          </h4>
          <div class="grid gap-1">
            ${presentMembers.map(member => `<div class="truncate rounded-md bg-emerald-50 px-1.5 py-1 text-[10px] text-emerald-800 dark:bg-emerald-950/50 dark:text-emerald-200" title="${esc(member.name)} — Présent">✓ ${esc(member.name)}</div>`).join("")}
            ${absentMembers.map(member => {
              const absence = away(member);
              const label = absence.type === "conge" ? "Congé" : "Absent";
              return `<div class="truncate rounded-md px-1.5 py-1 text-[10px] text-slate-800 dark:text-slate-100" style="border-left:3px solid ${absenceColor};background-color:${absenceColor}22" title="${esc(member.name)} — ${label}">✕ ${esc(member.name)} · ${label}</div>`;
            }).join("")}
            ${members.length ? "" : `<span class="text-[10px] text-slate-400">Aucun membre</span>`}
          </div>
          <div class="mt-2 border-t border-slate-100 pt-1.5 dark:border-slate-800">
            <span class="block text-[9px] font-extrabold uppercase tracking-wide text-indigo-600 dark:text-indigo-300">Astreinte</span>
            ${dailyRoutines.length
              ? dailyRoutines.map(item => {
                const member = members.find(person => person.id === item.memberId);
                const unavailable = member && away(member);
                const color = unavailable ? absenceColor : onCallColor;
                return `<span class="block truncate text-[10px]" style="color:${color}" title="${esc(member?.name || "Membre")}${unavailable ? " — absent, astreinte à remplacer" : ""}${item.label ? ` · ${esc(item.label)}` : ""}">${esc(member?.name || "Membre")}${unavailable ? " · à remplacer" : item.label ? ` · ${esc(item.label)}` : ""}</span>`;
              }).join("")
              : `<span class="text-[10px] text-slate-400">Aucune</span>`}
          </div>
        </article>`;
    }).join("");

    const sortedAbsences = [...absences].sort((a, b) => a.startDate.localeCompare(b.startDate));
    const sortedRoutines = [...routines].sort((a, b) =>
      (a.date || "9999-12-31").localeCompare(b.date || "9999-12-31")
    );
    adminLists.innerHTML = `
      <div class="grid content-start gap-1.5">
        <h4 class="m-0 text-[11px] font-extrabold uppercase tracking-wide text-slate-500">Absences enregistrées</h4>
        ${sortedAbsences.length ? sortedAbsences.map(item => {
          const member = members.find(person => person.id === item.memberId);
          return `<div class="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[10px] dark:border-slate-700 dark:bg-slate-900">
            <span class="min-w-0"><strong>${esc(member?.name || "Membre retiré")}</strong> · ${item.type === "conge" ? "Congé" : "Absent"} · ${esc(item.startDate)} → ${esc(item.endDate)}${item.note ? ` · ${esc(item.note)}` : ""}</span>
            ${editable ? `<button type="button" data-del-absence="${esc(item.id)}" class="shrink-0 rounded-md px-2 py-1 font-bold text-rose-700 dark:text-rose-300" aria-label="Supprimer l'absence de ${esc(member?.name || "ce membre")}">Supprimer</button>` : ""}
          </div>`;
        }).join("") : `<p class="m-0 text-[10px] text-slate-400">Aucune absence planifiée.</p>`}
      </div>
      <div class="grid content-start gap-1.5">
        <h4 class="m-0 text-[11px] font-extrabold uppercase tracking-wide text-slate-500">Astreintes par date</h4>
        ${sortedRoutines.length ? sortedRoutines.map(item => {
          const member = members.find(person => person.id === item.memberId);
          return `<div class="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-[10px] dark:border-slate-700 dark:bg-slate-900">
            <span><strong>${item.date ? esc(item.date) : `Ancienne rotation ${esc(item.day)} — désactivée`}</strong> · ${esc(member?.name || "Membre retiré")}${item.label ? ` · ${esc(item.label)}` : ""}</span>
            ${editable ? `<button type="button" data-del-oncall="${esc(item.id)}" class="shrink-0 rounded-md px-2 py-1 font-bold text-rose-700 dark:text-rose-300" aria-label="Supprimer l'astreinte de ${esc(member?.name || "ce membre")}">Supprimer</button>` : ""}
          </div>`;
        }).join("") : `<p class="m-0 text-[10px] text-slate-400">Aucune astreinte définie.</p>`}
      </div>`;
    const routineList = document.getElementById("teamRoutinesList");
    if (routineList) {
      const sortedTeamRoutines = [...teamRoutines].sort((a, b) =>
        (a.startTime || "").localeCompare(b.startTime || "") || a.label.localeCompare(b.label, "fr")
      );
      routineList.innerHTML = sortedTeamRoutines.length ? sortedTeamRoutines.map(routine => {
        const days = DAYS.filter(day => routine.days.includes(day)).join(", ");
        const schedule = routine.endTime ? `${routine.startTime}–${routine.endTime}` : `Dès ${routine.startTime}`;
        const teamLabel = routine.team === "all" ? "Toute l’équipe" : routine.team;
        return `<article class="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-900 ${routine.enabled === false ? "opacity-60" : ""}">
          <div class="min-w-0">
            <strong>${esc(routine.label)}</strong>
            <span class="block text-[10px] text-slate-500 dark:text-slate-400">${esc(days)} · ${esc(schedule)} · ${esc(teamLabel)}${routine.enabled === false ? " · Désactivée" : ""}</span>
          </div>
          ${editable ? `<div class="flex flex-wrap gap-1">
            <button type="button" data-edit-team-routine="${esc(routine.id)}" class="rounded-lg border border-slate-300 px-2 py-1 text-[10px] font-bold dark:border-slate-700">Modifier</button>
            <button type="button" data-toggle-team-routine="${esc(routine.id)}" class="rounded-lg border border-slate-300 px-2 py-1 text-[10px] font-bold dark:border-slate-700">${routine.enabled === false ? "Activer" : "Désactiver"}</button>
            <button type="button" data-delete-team-routine="${esc(routine.id)}" class="rounded-lg px-2 py-1 text-[10px] font-bold text-rose-700 dark:text-rose-300">Supprimer</button>
          </div>` : ""}
        </article>`;
      }).join("") : `<p class="m-0 rounded-xl border border-dashed border-slate-300 p-3 text-xs text-slate-500 dark:border-slate-700">Aucune routine n’est encore planifiée.</p>`;
    }
  }

  function renderTeamPipelineTimeline(tasks) {
    const timeline = document.getElementById("teamPipelineTimeline");
    const undatedList = document.getElementById("teamPipelineUndated");
    if (!timeline || !undatedList) return;

    const parseTaskDate = value => {
      if (!value) return null;
      const date = new Date(`${value}T12:00:00`);
      return Number.isFinite(date.getTime()) ? date : null;
    };
    const datedTasks = [];
    const undatedTasks = [];
    tasks.forEach(task => {
      const plannedDate = parseTaskDate(task.date);
      const dueDate = parseTaskDate(task.dueDate);
      if (!plannedDate && !dueDate) {
        undatedTasks.push(task);
        return;
      }
      const firstDate = plannedDate || dueDate;
      const lastDate = dueDate || plannedDate;
      datedTasks.push({
        task,
        startDate: firstDate <= lastDate ? firstDate : lastDate,
        endDate: firstDate <= lastDate ? lastDate : firstDate
      });
    });
    datedTasks.sort((left, right) =>
      left.startDate - right.startDate
      || left.endDate - right.endDate
      || String(left.task.title || "").localeCompare(String(right.task.title || ""), "fr")
    );

    if (!datedTasks.length) {
      timeline.setAttribute("viewBox", "0 0 980 120");
      timeline.setAttribute("width", "980");
      timeline.setAttribute("height", "120");
      timeline.innerHTML = `<text x="490" y="62" text-anchor="middle" fill="#64748b" font-size="13">Aucune tâche avec une date de planification ou une échéance.</text>`;
    } else {
      const firstDate = datedTasks[0].startDate;
      const lastDate = datedTasks.reduce((latest, item) => item.endDate > latest ? item.endDate : latest, datedTasks[0].endDate);
      const firstMonth = new Date(firstDate.getFullYear(), firstDate.getMonth(), 1, 12);
      const lastMonth = new Date(lastDate.getFullYear(), lastDate.getMonth(), 1, 12);
      const monthCount = (lastMonth.getFullYear() - firstMonth.getFullYear()) * 12 + lastMonth.getMonth() - firstMonth.getMonth() + 1;
      const taskLabelWidth = 240;
      const monthWidth = 220;
      const headerHeight = 48;
      const rowHeight = 54;
      const width = taskLabelWidth + monthCount * monthWidth + 24;
      const height = headerHeight + datedTasks.length * rowHeight + 16;
      const monthName = new Intl.DateTimeFormat("fr-FR", { month: "long", year: "numeric" });
      const monthX = monthIndex => taskLabelWidth + monthIndex * monthWidth;
      const dateX = date => {
        const monthIndex = (date.getFullYear() - firstMonth.getFullYear()) * 12 + date.getMonth() - firstMonth.getMonth();
        const daysInMonth = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
        return monthX(monthIndex) + ((date.getDate() - 1) / daysInMonth) * monthWidth;
      };
      const monthHeaders = Array.from({ length: monthCount }, (_, index) => {
        const date = new Date(firstMonth.getFullYear(), firstMonth.getMonth() + index, 1, 12);
        const x = monthX(index);
        return `<line x1="${x}" y1="0" x2="${x}" y2="${height}" stroke="#cbd5e1" stroke-width="1" />
          <text x="${x + 10}" y="29" fill="#475569" font-size="12" font-weight="700">${esc(monthName.format(date))}</text>`;
      }).join("");
      const today = new Date();
      const todayMonthIndex = (today.getFullYear() - firstMonth.getFullYear()) * 12 + today.getMonth() - firstMonth.getMonth();
      const todayInRange = todayMonthIndex >= 0 && todayMonthIndex < monthCount;
      const todayLine = todayInRange
        ? `<line x1="${dateX(today)}" y1="${headerHeight}" x2="${dateX(today)}" y2="${height}" stroke="#10b981" stroke-width="2" opacity="0.8" />`
        : "";
      const taskLayouts = datedTasks.map(({ task, startDate, endDate }, index) => {
        const rowTop = headerHeight + index * rowHeight;
        const centerY = rowTop + rowHeight / 2;
        const startX = dateX(startDate);
        const hasDuration = endDate > startDate;
        const endX = hasDuration
          ? dateX(endDate) + monthWidth / new Date(endDate.getFullYear(), endDate.getMonth() + 1, 0).getDate()
          : startX;
        return { task, rowTop, centerY, startX, endX, hasDuration };
      });
      const timelineCurves = taskLayouts.slice(1).map((current, index) => {
        const previous = taskLayouts[index];
        const startX = previous.hasDuration ? previous.endX : previous.startX + 8;
        const endX = current.startX - (current.hasDuration ? 2 : 8);
        const direction = endX >= startX ? 1 : -1;
        const curveOffset = Math.max(32, Math.min(100, Math.abs(endX - startX) * 0.4));
        const controlX1 = startX + direction * curveOffset;
        const controlX2 = endX - direction * curveOffset;
        return `<path d="M ${startX.toFixed(1)} ${previous.centerY.toFixed(1)} C ${controlX1.toFixed(1)} ${previous.centerY.toFixed(1)}, ${controlX2.toFixed(1)} ${current.centerY.toFixed(1)}, ${endX.toFixed(1)} ${current.centerY.toFixed(1)}" fill="none" stroke="#38bdf8" stroke-width="2" opacity="0.85" marker-end="url(#teamPipelineTimelineArrow)">
          <title>Progression chronologique : ${esc(previous.task.title || "Tâche sans titre")} vers ${esc(current.task.title || "Tâche sans titre")}</title>
        </path>`;
      }).join("");
      const taskRows = taskLayouts.map(({ task, rowTop, centerY, startX, endX, hasDuration }) => {
        const color = !isTaskDeployed(task) ? "#d97706" : task.done ? "#059669" : "#0284c7";
        const status = !isTaskDeployed(task) ? "Brouillon" : task.done ? "Terminée" : "En cours";
        const title = String(task.title || "Tâche sans titre");
        const titleCharacters = Array.from(title);
        const shortTitle = titleCharacters.slice(0, 30).join("") + (titleCharacters.length > 30 ? "…" : "");
        const selected = task.id === teamPipelineSelectedTaskId;
        const bar = hasDuration
          ? `<rect x="${startX.toFixed(1)}" y="${(centerY - 10).toFixed(1)}" width="${Math.max(14, endX - startX).toFixed(1)}" height="20" rx="6" fill="${color}" stroke="${selected ? "#0f172a" : "#ffffff"}" stroke-width="${selected ? 3 : 1}" />`
          : `<circle cx="${startX.toFixed(1)}" cy="${centerY.toFixed(1)}" r="8" fill="${color}" stroke="${selected ? "#0f172a" : "#ffffff"}" stroke-width="${selected ? 3 : 1}" />`;
        return `<g data-pipeline-task-node="${esc(task.id)}" role="button" tabindex="0" aria-pressed="${selected}" aria-label="${esc(`${title}, ${status}`)}" class="cursor-pointer">
          <title>${esc(title)} — ${status}</title>
          <rect x="0" y="${rowTop}" width="${width}" height="${rowHeight}" fill="transparent" />
          <line x1="0" y1="${rowTop + rowHeight}" x2="${width}" y2="${rowTop + rowHeight}" stroke="#e2e8f0" stroke-width="1" />
          <text x="12" y="${rowTop + 22}" fill="#1e293b" font-size="11" font-weight="700">${esc(shortTitle)}</text>
          <text x="12" y="${rowTop + 39}" fill="#64748b" font-size="9">${esc(task.project || status)}</text>
          ${bar}
        </g>`;
      }).join("");
      timeline.setAttribute("viewBox", `0 0 ${width} ${height}`);
      timeline.setAttribute("width", String(width));
      timeline.setAttribute("height", String(height));
      timeline.innerHTML = `<defs>
          <marker id="teamPipelineTimelineArrow" markerWidth="8" markerHeight="8" refX="7" refY="3" orient="auto" markerUnits="strokeWidth">
            <path d="M0,0 L0,6 L8,3 z" fill="#38bdf8" />
          </marker>
        </defs>
        <text x="12" y="29" fill="#475569" font-size="12" font-weight="700">Tâches</text>
        ${monthHeaders}
        <line x1="0" y1="${headerHeight}" x2="${width}" y2="${headerHeight}" stroke="#94a3b8" stroke-width="1" />
        ${todayLine}
        ${timelineCurves}
        ${taskRows}`;
    }

    undatedList.classList.toggle("hidden", undatedTasks.length === 0);
    undatedList.innerHTML = undatedTasks.length
      ? `<h4 class="mb-2 mt-0 text-xs font-bold">Sans date fixe</h4>
        <div class="flex flex-wrap gap-2">${undatedTasks.map(task => {
          const status = !isTaskDeployed(task) ? "Brouillon" : task.done ? "Terminée" : "En cours";
          return `<button type="button" data-pipeline-task-node="${esc(task.id)}" aria-pressed="${task.id === teamPipelineSelectedTaskId}" class="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-left text-[10px] hover:border-indigo-400 dark:border-slate-700 dark:bg-slate-900">
            <strong class="block">${esc(task.title || "Tâche sans titre")}</strong><span class="text-slate-500">${esc(task.day || status)}</span>
          </button>`;
        }).join("")}</div>`
      : "";
  }

  function renderTeamPipeline() {
    const memberSelect = document.getElementById("teamPipelineMemberSelect");
    const graph = document.getElementById("teamPipelineGraph");
    const graphView = document.getElementById("teamPipelineGraphView");
    const timelineView = document.getElementById("teamPipelineTimelineView");
    const graphTab = document.getElementById("teamPipelineGraphTab");
    const timelineTab = document.getElementById("teamPipelineTimelineTab");
    const details = document.getElementById("teamPipelineDetails");
    if (!memberSelect || !graph || !graphView || !timelineView || !graphTab || !timelineTab || !details) return;
    const timelineIsActive = teamPipelineViewMode === "timeline";
    graphView.classList.toggle("hidden", timelineIsActive);
    timelineView.classList.toggle("hidden", !timelineIsActive);
    graphTab.setAttribute("aria-selected", String(!timelineIsActive));
    graphTab.tabIndex = timelineIsActive ? -1 : 0;
    graphTab.className = timelineIsActive
      ? "rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700"
      : "rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white";
    timelineTab.setAttribute("aria-selected", String(timelineIsActive));
    timelineTab.tabIndex = timelineIsActive ? 0 : -1;
    timelineTab.className = timelineIsActive
      ? "rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white"
      : "rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700";

    const members = taskScopeFilter === "mine" && state.currentUser?.memberId
      ? state.members.filter(member => member.id === state.currentUser.memberId)
      : state.members;
    if (!members.length) {
      memberSelect.innerHTML = `<option value="">Aucun membre disponible</option>`;
      graph.setAttribute("viewBox", "0 0 760 600");
      graph.innerHTML = `<text x="380" y="300" text-anchor="middle" fill="currentColor" font-size="16">Aucun membre disponible</text>`;
      renderTeamPipelineTimeline([]);
      details.innerHTML = `<p class="m-0 text-xs text-slate-500">Aucun membre à afficher.</p>`;
      return;
    }

    if (!members.some(member => member.id === teamPipelineMemberId)) {
      teamPipelineMemberId = members.find(member => member.id === state.activeMemberId)?.id || members[0].id;
      teamPipelineSelectedTaskId = "";
    }
    memberSelect.innerHTML = members.map(member =>
      `<option value="${esc(member.id)}">${esc(member.name)}</option>`
    ).join("");
    memberSelect.value = teamPipelineMemberId;

    const member = members.find(item => item.id === teamPipelineMemberId);
    const tasks = tasksForCurrentScope().filter(task => taskAssignedTo(task, member.id));
    renderTeamPipelineTimeline(tasks);
    if (!tasks.some(task => task.id === teamPipelineSelectedTaskId)) teamPipelineSelectedTaskId = "";
    const selectedTask = tasks.find(task => task.id === teamPipelineSelectedTaskId);
    const ringCapacity = 10;
    const ringCount = Math.max(1, Math.ceil(tasks.length / ringCapacity));
    const outerRadius = 165 + (ringCount - 1) * 105;
    const padding = 100;
    const centerX = outerRadius + padding;
    const centerY = outerRadius + padding;
    const size = centerX * 2;
    graph.setAttribute("viewBox", `0 0 ${size} ${size}`);

    const taskPositions = tasks.map((task, index) => {
      const ringIndex = Math.floor(index / ringCapacity);
      const ringStart = ringIndex * ringCapacity;
      const ringLength = Math.min(ringCapacity, tasks.length - ringStart);
      const positionInRing = index - ringStart;
      const angle = -Math.PI / 2 + (Math.PI * 2 * positionInRing) / ringLength;
      const radius = 165 + ringIndex * 105;
      return {
        task,
        x: centerX + Math.cos(angle) * radius,
        y: centerY + Math.sin(angle) * radius
      };
    });
    const pipelineGroupTransform = `translate(${centerX * (1 - teamPipelineZoom)} ${centerY * (1 - teamPipelineZoom)}) scale(${teamPipelineZoom})`;
    const links = taskPositions.map(({ task, x, y }) => {
      const color = !isTaskDeployed(task) ? "#d97706" : task.done ? "#059669" : "#0284c7";
      return `<line x1="${centerX}" y1="${centerY}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="${color}" stroke-width="1.5" opacity="0.45" />`;
    }).join("");
    const taskNodes = taskPositions.map(({ task, x, y }) => {
      const deployed = isTaskDeployed(task);
      const color = !deployed ? "#d97706" : task.done ? "#059669" : "#0284c7";
      const status = !deployed ? "Brouillon" : task.done ? "Terminée" : "En cours";
      const title = String(task.title || "Tâche sans titre");
      const shortTitle = Array.from(title).slice(0, 20).join("") + (Array.from(title).length > 20 ? "…" : "");
      const selected = task.id === teamPipelineSelectedTaskId;
      return `<g data-pipeline-task-node="${esc(task.id)}" role="button" tabindex="0" aria-pressed="${selected}" aria-label="${esc(`${title}, ${status}`)}" class="cursor-pointer">
        <title>${esc(title)} — ${status}</title>
        <circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${selected ? 27 : 23}" fill="${color}" stroke="${selected ? "#0f172a" : "#ffffff"}" stroke-width="${selected ? 4 : 2}" />
        <text x="${x.toFixed(1)}" y="${(y + 4).toFixed(1)}" text-anchor="middle" fill="#ffffff" font-size="13" font-weight="700">${!deployed ? "B" : task.done ? "✓" : "•"}</text>
        <text x="${x.toFixed(1)}" y="${(y + 42).toFixed(1)}" text-anchor="middle" fill="currentColor" font-size="11">${esc(shortTitle)}</text>
      </g>`;
    }).join("");
    const memberInitial = Array.from(String(member.name || "?"))[0] || "?";
    graph.innerHTML = `<g transform="${pipelineGroupTransform}">
      <g id="teamPipelineRotationGroup" data-center-x="${centerX}" data-center-y="${centerY}" transform="rotate(0 ${centerX} ${centerY})">
      ${links}
      <g aria-label="${esc(member.name)}">
        <circle cx="${centerX}" cy="${centerY}" r="38" fill="${getMemberColor(member)}" stroke="#ffffff" stroke-width="3" />
        <text x="${centerX}" y="${centerY + 6}" text-anchor="middle" fill="#ffffff" font-size="20" font-weight="700">${esc(memberInitial)}</text>
        <text x="${centerX}" y="${centerY + 58}" text-anchor="middle" fill="currentColor" font-size="13" font-weight="700">${esc(member.name)}</text>
        <text x="${centerX}" y="${centerY + 76}" text-anchor="middle" fill="currentColor" font-size="10">${tasks.length} tâche${tasks.length === 1 ? "" : "s"}</text>
      </g>
      ${taskNodes}
      </g>
    </g>`;

    if (selectedTask) {
      const status = !isTaskDeployed(selectedTask) ? "Brouillon" : selectedTask.done ? "Terminée" : "En cours";
      const statusClass = !isTaskDeployed(selectedTask)
        ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200"
        : selectedTask.done
          ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
          : "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200";
      details.innerHTML = `
        <span class="rounded-full px-2.5 py-1 text-[10px] font-bold ${statusClass}">${status}</span>
        <h4 class="mb-0 mt-3 break-words text-sm font-extrabold">${esc(selectedTask.title || "Tâche sans titre")}</h4>
        <dl class="mt-3 grid gap-2 text-xs">
          <div><dt class="font-semibold text-slate-500">Projet</dt><dd class="m-0">${esc(selectedTask.project || "Sans projet")}</dd></div>
          <div><dt class="font-semibold text-slate-500">Membre de départ</dt><dd class="m-0">${esc(member.name)}</dd></div>
          ${getTaskScheduleLabel(selectedTask) ? `<div><dt class="font-semibold text-slate-500">Planification</dt><dd class="m-0">${esc(getTaskScheduleLabel(selectedTask))}${selectedTask.time ? ` · ${esc(selectedTask.time)}` : ""}</dd></div>` : ""}
          ${selectedTask.dueDate ? `<div><dt class="font-semibold text-slate-500">Échéance</dt><dd class="m-0">${esc(formatTaskDueDate(selectedTask))}</dd></div>` : ""}
          ${selectedTask.details ? `<div><dt class="font-semibold text-slate-500">Détails</dt><dd class="m-0 whitespace-pre-wrap break-words">${esc(selectedTask.details)}</dd></div>` : ""}
        </dl>
        <div class="mt-4 border-t border-slate-200 pt-3 dark:border-slate-700">
          ${isTaskDeployed(selectedTask)
            ? `<label class="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" data-toggle-tk="${esc(selectedTask.id)}" ${selectedTask.done ? "checked" : ""} ${canEditTask(selectedTask) ? "" : "disabled"} />${selectedTask.done ? "Rouvrir la tâche" : "Marquer comme terminée"}</label>`
            : canDeployTask(selectedTask)
              ? `<button type="button" data-deploy-task="${esc(selectedTask.id)}" class="rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white">Déployer la tâche</button>`
              : `<p class="m-0 text-xs text-slate-500">Ce brouillon ne peut pas être déployé depuis votre compte.</p>`}
        </div>`;
    } else {
      details.innerHTML = `
        <h4 class="m-0 text-sm font-extrabold">${esc(member.name)}</h4>
        <p class="mb-0 mt-1 text-xs text-slate-500 dark:text-slate-400">${esc(member.team || member.tableName || "Membre de l’équipe")}</p>
        <p class="mb-0 mt-4 text-xs text-slate-600 dark:text-slate-300">${tasks.length
          ? `${tasks.length} tâche${tasks.length === 1 ? "" : "s"} affectée${tasks.length === 1 ? "" : "s"}. Sélectionnez un nœud pour afficher ses détails.`
          : "Aucune tâche n’est affectée à ce membre."}</p>`;
    }
  }

  function rotateTeamPipelineView() {
    const rotationGroup = document.getElementById("teamPipelineRotationGroup");
    if (!rotationGroup) return;
    const centerX = Number(rotationGroup.dataset.centerX);
    const centerY = Number(rotationGroup.dataset.centerY);
    if (!Number.isFinite(centerX) || !Number.isFinite(centerY)) return;

    window.cancelAnimationFrame(teamPipelineRotationFrame);
    const startedAt = performance.now();
    const duration = 1800;
    const rotateFrame = now => {
      if (!rotationGroup.isConnected) {
        teamPipelineRotationFrame = 0;
        return;
      }
      const progress = Math.min(1, (now - startedAt) / duration);
      rotationGroup.setAttribute("transform", `rotate(${360 * progress} ${centerX} ${centerY})`);
      if (progress < 1) {
        teamPipelineRotationFrame = window.requestAnimationFrame(rotateFrame);
      } else {
        rotationGroup.setAttribute("transform", `rotate(0 ${centerX} ${centerY})`);
        teamPipelineRotationFrame = 0;
      }
    };
    teamPipelineRotationFrame = window.requestAnimationFrame(rotateFrame);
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

    renderTodayTaskBoard();
    renderPresenceBoard();
    renderCalendar();
    renderTeamPipeline();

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
        <div class="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex flex-col gap-2 ${t.done ? "opacity-60" : ""}" style="border-left:4px solid ${getMemberColor(owner)}">
          <div class="flex items-center justify-between gap-2">
            <label class="flex items-center gap-2 cursor-pointer text-xs font-bold">
              <input type="checkbox" data-toggle-tk="${esc(t.id)}" ${t.done ? "checked" : ""} ${canEditTask(t) && isTaskDeployed(t) ? "" : "disabled"} />
              <span class="${t.done ? "line-through" : ""}">${esc(t.title)}${!isTaskDeployed(t) ? ` <span class="text-amber-700">(Brouillon)</span>` : ""}</span>
            </label>
            <div class="flex items-center gap-1">
              ${canMoveTaskSchedule(t) ? `<button type="button" draggable="true" data-schedule-task-drag="${esc(t.id)}" title="Glisser vers une date du calendrier" aria-label="Déplacer ${esc(t.title)} dans le calendrier" class="cursor-grab rounded-lg px-2 py-1 text-sm font-bold text-indigo-700 active:cursor-grabbing dark:text-indigo-300">⠿</button>` : ""}
              ${t.time ? `<span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200">⏰ ${esc(t.time)}</span>` : ""}
              ${!isTaskDeployed(t) ? `<span class="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800 dark:bg-amber-950 dark:text-amber-200">Brouillon</span>` : ""}
              <span class="px-2 py-0.5 rounded-full text-[11px] font-bold bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">${esc(getTaskScheduleLabel(t))}</span>
              ${renderTaskDeadline(t)}
            </div>
          </div>
          <div class="flex items-center justify-between text-xs text-slate-500 dark:text-slate-400">
            <span>${esc(t.project)} • ${esc(owners.join(", ") || (owner ? owner.name : "Équipe"))} (${esc(tLabel)})</span>
            <div class="flex items-center gap-1">
              ${renderTaskDetailsButton(t, true)}
              ${canEditTask(t) && isTaskDeployed(t) ? `<button type="button" data-say-tk="${esc(t.id)}" class="px-2 py-1 rounded-lg bg-slate-200 dark:bg-slate-700 text-[11px] font-semibold">Rappeler</button>` : ""}
            </div>
          </div>
          ${renderTaskManagementOptions(t, true)}
        </div>
      `;
    }).join("");
  }

  function setWeekViewTab(tabName) {
    const tabs = Array.from(document.querySelectorAll("[data-week-tab]"));
    if (!tabs.some(tab => tab.dataset.weekTab === tabName)) return;
    tabs.forEach(tab => {
      const active = tab.dataset.weekTab === tabName;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      tab.className = active
        ? "rounded-lg bg-indigo-600 px-3 py-2 text-xs font-bold text-white shadow-sm"
        : "rounded-lg px-3 py-2 text-xs font-semibold text-slate-600 hover:bg-white dark:text-slate-300 dark:hover:bg-slate-700";
    });
    document.querySelectorAll("[data-week-panel]").forEach(panel => {
      panel.classList.toggle("hidden", panel.dataset.weekPanel !== tabName);
    });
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
    const onCallToggle = document.getElementById("calendarOnCallToggleBtn");
    const absenceToggle = document.getElementById("calendarAbsenceToggleBtn");
    const teamRoutineToggle = document.getElementById("calendarTeamRoutinesToggleBtn");
    const rotationControls = document.getElementById("calendarRotationControls");
    const rotationInput = document.getElementById("calendarRotationSeconds");
    const deadlineWarningControls = document.getElementById("taskDeadlineWarningControls");
    const deadlineWarningInput = document.getElementById("taskDeadlineWarningDays");
    if (!calendar || !period || !memberSelect) return;
    const absenceColor = getConfiguredColor(state.absenceColor, "#e11d48");
    const onCallColor = getConfiguredColor(state.onCallColor, "#d97706");
    const previousCardPositions = new Map(Array.from(calendar.querySelectorAll("[data-calendar-card-id]"), element => {
      const rect = element.getBoundingClientRect();
      return [element.dataset.calendarCardId, { left: rect.left, top: rect.top }];
    }));
    const arrivedTaskIds = new Set();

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
    if (onCallToggle) {
      onCallToggle.setAttribute("aria-pressed", String(calendarOnCallVisible));
      onCallToggle.textContent = calendarOnCallVisible ? "Astreintes : visibles" : "Astreintes : masquées";
      onCallToggle.className = calendarOnCallVisible
        ? "px-2.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white border border-indigo-600"
        : "px-2.5 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700";
    }
    if (absenceToggle) {
      absenceToggle.setAttribute("aria-pressed", String(calendarAbsencesVisible));
      absenceToggle.textContent = calendarAbsencesVisible
        ? "Congés / absences : visibles"
        : "Congés / absences : masqués";
      absenceToggle.className = calendarAbsencesVisible
        ? "px-2.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white border border-indigo-600"
        : "px-2.5 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700";
    }
    if (teamRoutineToggle) {
      teamRoutineToggle.setAttribute("aria-pressed", String(calendarTeamRoutinesVisible));
      teamRoutineToggle.textContent = calendarTeamRoutinesVisible ? "Routines : visibles" : "Routines : masquées";
      teamRoutineToggle.className = calendarTeamRoutinesVisible
        ? "px-2.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 text-white border border-indigo-600"
        : "px-2.5 py-1.5 rounded-xl text-xs font-bold bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-700";
    }
    if (rotationControls) {
      rotationControls.classList.toggle("hidden", !isAdmin());
      rotationControls.classList.toggle("flex", isAdmin());
    }
    if (deadlineWarningControls) {
      deadlineWarningControls.classList.toggle("hidden", !isAdmin());
      deadlineWarningControls.classList.toggle("flex", isAdmin());
    }
    const rotationSeconds = Number.isInteger(state.calendarRotationSeconds) ? state.calendarRotationSeconds : 60;
    if (rotationInput && document.activeElement !== rotationInput) rotationInput.value = String(rotationSeconds);
    const deadlineWarningDays = Number.isInteger(state.taskDeadlineWarningDays) ? state.taskDeadlineWarningDays : 3;
    if (deadlineWarningInput && document.activeElement !== deadlineWarningInput) {
      deadlineWarningInput.value = String(deadlineWarningDays);
    }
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
    const currentTime = new Date().toTimeString().slice(0, 5);
    const rotationSlot = Math.floor(Date.now() / (rotationSeconds * 1000));
    const weekdayLabels = DAYS.map(day => `<div class="px-1 py-1 text-center text-[10px] sm:text-xs font-bold text-slate-500">${day}</div>`).join("");
    const dayCount = calendarView === "month" ? 42 : 7;
    const daysHtml = Array.from({ length: dayCount }, (_, index) => {
      const date = new Date(firstDate);
      date.setDate(firstDate.getDate() + index);
      const dateKey = getDateKey(date);
      const tasks = state.tasks.filter(task =>
        isTaskDeployed(task) &&
        (task.date
          ? task.date === dateKey && (calendarView !== "month" || date.getMonth() === visibleMonth)
          : DAYS[(date.getDay() + 6) % 7] === task.day
            && (calendarView !== "month" || (date.getMonth() === visibleMonth && date.getDate() <= 7))) &&
        (taskScopeFilter !== "mine" || taskAssignedTo(task, state.currentUser?.memberId)) &&
        (calendarMemberFilter === "all" ||
          (calendarMemberFilter === "unassigned"
            ? !taskMemberIds(task).some(id => state.members.some(member => member.id === id))
            : taskAssignedTo(task, calendarMemberFilter)))
      );
      const onCallRoutines = calendarOnCallVisible
        ? (state.onCallRoutines || []).filter(routine =>
          routine.date === dateKey
          && (taskScopeFilter !== "mine" || routine.memberId === state.currentUser?.memberId)
          && (calendarMemberFilter === "all" || routine.memberId === calendarMemberFilter))
        : [];
      const dayAbsences = calendarAbsencesVisible
          ? (state.absences || []).filter(absence => {
            if (absence.startDate > dateKey || absence.endDate < dateKey) return false;
            if (taskScopeFilter === "mine" && absence.memberId !== state.currentUser?.memberId) return false;
            return calendarMemberFilter === "all" || absence.memberId === calendarMemberFilter;
          })
          : [];
      const dayTeamRoutines = calendarTeamRoutinesVisible && calendarMemberFilter !== "unassigned"
        ? (state.teamRoutines || []).filter(routine => {
          if (routine.enabled === false || !Array.isArray(routine.days)
            || !routine.days.includes(DAYS[(date.getDay() + 6) % 7])) return false;
          if (routine.team === "all") return true;
          return state.members.some(member =>
            (member.team === routine.team || member.tableName === routine.team)
            && (calendarMemberFilter === "all" || member.id === calendarMemberFilter)
            && (taskScopeFilter !== "mine" || member.id === state.currentUser?.memberId)
          );
        })
        : [];
      if (dateKey === todayKey) {
        tasks.forEach(task => {
          if (!task.time) return;
          const phaseKey = `${dateKey}:${task.id}`;
          const started = task.time <= currentTime;
          const previousPhase = calendarTaskPhases.get(phaseKey);
          if (previousPhase !== undefined && previousPhase !== started) arrivedTaskIds.add(String(task.id));
          calendarTaskPhases.set(phaseKey, started);
        });
        tasks.sort((left, right) => {
          const leftStarted = Boolean(left.time && left.time <= currentTime);
          const rightStarted = Boolean(right.time && right.time <= currentTime);
          if (leftStarted !== rightStarted) return leftStarted ? -1 : 1;
          return leftStarted
            ? (right.time || "").localeCompare(left.time || "")
            : (left.time || "").localeCompare(right.time || "");
        });
      } else {
        tasks.sort((left, right) => (left.time || "").localeCompare(right.time || ""));
      }
      const isOutsideMonth = visibleMonth !== null && date.getMonth() !== visibleMonth;
      const taskCards = tasks.map(task => {
        const owners = taskMemberNames(task);
        const owner = state.members.find(member => member.id === task.memberId);
        const color = getMemberColor(owner);
        const draggable = canMoveTaskSchedule(task);
        const spotlighted = activeTaskSpotlight === `${dateKey}:${task.id}`;
        return `
          <div data-calendar-task="${esc(task.id)}" data-calendar-task-id="${esc(task.id)}" data-calendar-card-id="${esc(dateKey)}:task:${esc(task.id)}" data-schedule-task="${esc(task.id)}" ${draggable ? 'draggable="true"' : ""} class="group relative rounded-lg border-l-[3px] p-1 text-[10px] leading-tight ${task.done ? "opacity-55 line-through" : ""} ${draggable ? "cursor-grab active:cursor-grabbing" : ""} ${spotlighted ? "calendar-task-spotlight" : ""}" style="border-color:${color};background-color:${color}20" title="${esc(task.title)} — ${esc(owners.join(", ") || (owner ? owner.name : "Utilisateur"))}${task.time ? `, ${esc(task.time)}` : ""}">
            <label class="flex cursor-pointer items-start gap-1 pr-4">
              <input type="checkbox" data-toggle-tk="${esc(task.id)}" ${task.done ? "checked" : ""} ${canEditTask(task) ? "" : "disabled"} class="mt-0.5 shrink-0" />
              <span class="min-w-0 break-words">${task.time ? `<strong>${esc(task.time)}</strong> ` : ""}${esc(task.title)}<span class="block text-slate-500 dark:text-slate-400">${esc(owners.join(", ") || "Sans utilisateur")}</span>${renderTaskDeadline(task)}</span>
            </label>
            ${renderTaskDetailsButton(task, true, true)}
          </div>
        `;
      });
      const onCallCards = onCallRoutines.map(routine => {
        const member = state.members.find(person => person.id === routine.memberId);
        const unavailable = member && (state.absences || []).some(absence =>
          absence.memberId === member.id && absence.startDate <= dateKey && absence.endDate >= dateKey
        );
        const color = unavailable ? absenceColor : onCallColor;
        return `
          <div data-calendar-oncall="${esc(routine.id)}" data-calendar-card-id="${esc(dateKey)}:oncall:${esc(routine.id)}" class="calendar-info-card rounded-lg border-l-[3px] p-1 text-[10px] leading-tight text-slate-800 dark:text-slate-100" style="border-color:${color};background-color:${color}22" title="${esc(member?.name || "Membre")}${routine.label ? ` · ${esc(routine.label)}` : ""}${unavailable ? " — absent, astreinte à remplacer" : ""}">
            <strong>Astreinte${unavailable ? " · À remplacer" : ""}</strong>
            <span class="block text-slate-600 dark:text-slate-300">${esc(member?.name || "Membre")}${routine.label && !unavailable ? ` · ${esc(routine.label)}` : ""}</span>
          </div>`;
      });
      const absenceCards = dayAbsences.map(absence => {
        const member = state.members.find(person => person.id === absence.memberId);
        const label = absence.type === "conge" ? "Congé" : "Absent";
        return `
          <div data-calendar-absence="${esc(absence.id)}" data-calendar-card-id="${esc(dateKey)}:absence:${esc(absence.id)}" class="calendar-info-card rounded-lg border-l-[3px] p-1 text-[10px] leading-tight text-slate-800 dark:text-slate-100" style="border-color:${absenceColor};background-color:${absenceColor}22" title="${esc(member?.name || "Membre")} · ${label} · ${esc(absence.startDate)} au ${esc(absence.endDate)}">
            <strong>${label}</strong>
            <span class="block">${esc(member?.name || "Membre")}</span>
          </div>`;
      });
      const teamRoutineCards = dayTeamRoutines.map(routine => `
        <div data-calendar-team-routine="${esc(routine.id)}" data-calendar-card-id="${esc(dateKey)}:team-routine:${esc(routine.id)}" class="calendar-info-card rounded-lg border-l-[3px] p-1 text-[10px] leading-tight text-slate-800 dark:text-slate-100" style="border-color:#0f766e;background-color:#0f766e22" title="${esc(routine.label)} · ${esc(routine.startTime)}${routine.endTime ? `–${esc(routine.endTime)}` : ""}">
          <strong>Routine</strong>
          <span class="block text-slate-600 dark:text-slate-300">${esc(routine.label)} · ${esc(routine.startTime)}${routine.endTime ? `–${esc(routine.endTime)}` : ""}</span>
        </div>`
      );
      const dayCards = [...taskCards, ...teamRoutineCards, ...onCallCards, ...absenceCards];
      if (dayCards.length > 1) {
        const rotationOffset = rotationSlot % dayCards.length;
        if (rotationOffset) dayCards.push(...dayCards.splice(0, rotationOffset));
      }
      if (activeTaskSpotlight.startsWith(`${dateKey}:`)) {
        const spotlightCard = `data-calendar-card-id="${activeTaskSpotlight.replace(`${dateKey}:`, `${dateKey}:task:`)}"`;
        const spotlightIndex = dayCards.findIndex(card => card.includes(spotlightCard));
        if (spotlightIndex > 0) dayCards.unshift(dayCards.splice(spotlightIndex, 1)[0]);
      }
      return `
        <div data-calendar-date="${dateKey}" class="min-h-24 sm:min-h-28 p-1 sm:p-1.5 rounded-xl border ${dateKey === todayKey ? "border-indigo-500 ring-1 ring-indigo-300" : "border-slate-200 dark:border-slate-700"} ${isOutsideMonth ? "opacity-45" : "bg-white dark:bg-slate-900"}">
          <div class="mb-1 text-right text-[10px] sm:text-xs font-bold">${date.getDate()}</div>
          <div class="flex flex-col gap-1">${dayCards.join("")}</div>
        </div>
      `;
    }).join("");

    calendar.innerHTML = `${weekdayLabels}${daysHtml}`;
    const shouldAnimateReflow = calendarRotationInProgress || arrivedTaskIds.size > 0;
    if (shouldAnimateReflow && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      calendar.querySelectorAll("[data-calendar-card-id]").forEach(element => {
        const previous = previousCardPositions.get(element.dataset.calendarCardId);
        if (!previous) return;
        const rect = element.getBoundingClientRect();
        const deltaX = previous.left - rect.left;
        const deltaY = previous.top - rect.top;
        if (deltaX || deltaY) {
          element.animate(
            [{ transform: `translate(${deltaX}px, ${deltaY}px)` }, { transform: "translate(0, 0)" }],
            { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" }
          );
        }
        if (element.dataset.calendarTaskId && arrivedTaskIds.has(element.dataset.calendarTaskId)) {
          element.classList.add("calendar-task-arrived");
        }
      });
    }
    calendarRotationInProgress = false;
  }

  function renderHistoryPage() {
    const wrap = document.getElementById("historyEntries");
    if (!wrap) return;
    document.getElementById("clearHistBtn")?.classList.toggle("hidden", !isAdmin());
    const history = Array.isArray(state.history) ? state.history : [];
    const pagination = document.getElementById("historyPagination");
    const pageSizeSelect = document.getElementById("historyPageSize");
    const previousButton = document.getElementById("historyPreviousBtn");
    const nextButton = document.getElementById("historyNextBtn");
    const status = document.getElementById("historyPaginationStatus");
    const pageCount = Math.max(1, Math.ceil(history.length / historyPageSize));
    historyCurrentPage = Math.min(historyCurrentPage, pageCount - 1);
    if (pageSizeSelect) pageSizeSelect.value = String(historyPageSize);
    if (pagination) pagination.classList.toggle("hidden", history.length === 0);
    if (previousButton) previousButton.disabled = historyCurrentPage === 0;
    if (nextButton) nextButton.disabled = historyCurrentPage >= pageCount - 1;
    if (status) {
      status.textContent = history.length
        ? `${historyCurrentPage * historyPageSize + 1} à ${Math.min((historyCurrentPage + 1) * historyPageSize, history.length)} sur ${history.length} événements`
        : "0 événement";
    }
    if (history.length === 0) {
      wrap.innerHTML = `<p class="text-xs text-slate-500 dark:text-slate-400">Aucun événement enregistré.</p>`;
      return;
    }
    const pageItems = history.slice(historyCurrentPage * historyPageSize, (historyCurrentPage + 1) * historyPageSize);
    wrap.innerHTML = pageItems.map(h => `
      <article class="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 dark:border-slate-700 dark:bg-slate-800/70">
        <div class="min-w-0 flex-1 text-xs">
          <span class="mr-2 inline-block rounded-full px-2 py-0.5 ${h.type === "task-status" ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200" : "bg-slate-200 dark:bg-slate-700"} font-bold">${esc(h.timestamp ? new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" }).format(new Date(h.timestamp)) : h.time)}</span>
          ${h.type === "task-status" ? `<span class="mr-1 font-bold">Statut</span>` : ""}
          <span>${esc(h.text || h.taskTitle || "Événement enregistré.")}</span>
        </div>
        <div class="flex shrink-0 items-center gap-2">
          ${h.task ? `<button type="button" data-restore-id="${esc(h.id)}" class="rounded-lg bg-indigo-600 px-2.5 py-1 text-xs font-bold text-white">Restaurer</button>` : ""}
          ${isAdmin() ? `<button type="button" data-delete-history-id="${esc(h.id)}" class="rounded-lg border border-rose-300 px-2.5 py-1 text-xs font-bold text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:text-rose-300 dark:hover:bg-rose-950" aria-label="Supprimer définitivement cet événement">Supprimer</button>` : ""}
        </div>
      </article>
    `).join("");
  }

  function renderTaskAnalytics() {
    const statsWrap = document.getElementById("analyticsTaskStats");
    const filtersWrap = document.getElementById("analyticsTaskFilters");
    const list = document.getElementById("analyticsTaskList");
    const searchInput = document.getElementById("analyticsTaskSearch");
    const memberFilter = document.getElementById("analyticsMemberFilter");
    if (!statsWrap || !filtersWrap || !list) return;

    const tasks = Array.isArray(state.tasks) ? state.tasks : [];
    const deployedTasks = tasks.filter(isTaskDeployed);
    const inProgressTasks = deployedTasks.filter(task => !task.done);
    const completedTasks = deployedTasks.filter(task => task.done);
    const overdueTasks = inProgressTasks.filter(task => getTaskDeadlineDays(task) < 0);
    const draftTasks = tasks.filter(task => !isTaskDeployed(task));
    const trackedTasks = inProgressTasks.length + completedTasks.length;
    const completionRate = trackedTasks ? Math.round((completedTasks.length / trackedTasks) * 100) : 0;
    const filterCounts = {
      all: tasks.length,
      open: inProgressTasks.length,
      completed: completedTasks.length,
      overdue: overdueTasks.length,
      drafts: draftTasks.length
    };
    const filterLabels = [
      ["open", "En cours"],
      ["completed", "Terminées"],
      ["overdue", "En retard"],
      ["drafts", "Brouillons"],
      ["all", "Toutes"]
    ];
    if (!filterLabels.some(([value]) => value === analyticsTaskFilter)) analyticsTaskFilter = "open";

    statsWrap.innerHTML = `
      <div class="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <div class="rounded-xl border border-sky-200 bg-sky-50 p-3 dark:border-sky-900 dark:bg-sky-950/40"><strong class="block text-xl text-sky-800 dark:text-sky-200">${inProgressTasks.length}</strong><span class="text-xs text-sky-800 dark:text-sky-200">En cours</span></div>
        <div class="rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-900 dark:bg-emerald-950/40"><strong class="block text-xl text-emerald-800 dark:text-emerald-200">${completedTasks.length}</strong><span class="text-xs text-emerald-800 dark:text-emerald-200">Terminées</span></div>
        <div class="rounded-xl border border-rose-200 bg-rose-50 p-3 dark:border-rose-900 dark:bg-rose-950/40"><strong class="block text-xl text-rose-800 dark:text-rose-200">${overdueTasks.length}</strong><span class="text-xs text-rose-800 dark:text-rose-200">En retard</span></div>
        <div class="rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/40"><strong class="block text-xl text-amber-800 dark:text-amber-200">${draftTasks.length}</strong><span class="text-xs text-amber-800 dark:text-amber-200">Brouillons</span></div>
      </div>
      <div class="mt-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
        <div class="mb-1 flex items-center justify-between gap-2 text-xs"><span class="font-semibold">Taux de tâches terminées</span><strong>${completionRate}%</strong></div>
        <div class="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" role="progressbar" aria-label="Taux de tâches terminées" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${completionRate}">
          <div class="h-full rounded-full bg-emerald-500 transition-all" style="width:${completionRate}%"></div>
        </div>
        <p class="mb-0 mt-1 text-[10px] text-slate-500 dark:text-slate-400">Calculé sur les tâches déployées; les brouillons sont exclus.</p>
      </div>`;

    filtersWrap.innerHTML = filterLabels.map(([value, label]) => `
      <button type="button" data-analytics-filter="${value}" aria-pressed="${analyticsTaskFilter === value}" class="rounded-lg px-3 py-1.5 text-xs font-semibold ${analyticsTaskFilter === value ? "bg-indigo-600 text-white" : "border border-slate-300 bg-white text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"}">${label} <span class="ml-1 opacity-80">${filterCounts[value]}</span></button>
    `).join("");

    if (memberFilter) {
      if (!state.members.some(member => member.id === analyticsMemberFilter)) analyticsMemberFilter = "all";
      memberFilter.innerHTML = `<option value="all">Tous les membres</option>${state.members.map(member => `<option value="${esc(member.id)}">${esc(member.name)}</option>`).join("")}`;
      memberFilter.value = analyticsMemberFilter;
    }
    const query = (searchInput?.value || "").trim().toLocaleLowerCase("fr");
    let filteredTasks = analyticsTaskFilter === "open" ? inProgressTasks
      : analyticsTaskFilter === "completed" ? completedTasks
        : analyticsTaskFilter === "overdue" ? overdueTasks
          : analyticsTaskFilter === "drafts" ? draftTasks
            : tasks;
    if (analyticsMemberFilter !== "all") {
      filteredTasks = filteredTasks.filter(task => taskAssignedTo(task, analyticsMemberFilter));
    }
    if (query) {
      filteredTasks = filteredTasks.filter(task => {
        const memberNames = taskMemberIds(task).map(id => state.members.find(member => member.id === id)?.name || id).join(" ");
        return `${task.title || ""} ${task.project || ""} ${task.details || ""} ${memberNames}`.toLocaleLowerCase("fr").includes(query);
      });
    }
    if (!filteredTasks.length) {
      list.innerHTML = `<p class="rounded-xl border border-dashed border-slate-300 p-4 text-center text-xs text-slate-500 dark:border-slate-700">Aucune tâche ne correspond à ces filtres.</p>`;
      return;
    }
    list.innerHTML = filteredTasks.map(task => {
      const isDraft = !isTaskDeployed(task);
      const status = isDraft ? "Brouillon" : task.done ? "Terminée" : "En cours";
      const statusClasses = isDraft ? "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-200"
        : task.done ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-200"
          : "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-200";
      const members = taskMemberIds(task).map(id => state.members.find(member => member.id === id)?.name || id);
      const scheduleLabel = getTaskScheduleLabel(task);
      return `
        <article class="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
          <div class="flex flex-wrap items-start justify-between gap-2">
            <div class="min-w-0">
              <h4 class="m-0 break-words text-sm font-bold">${esc(task.title || "Tâche sans titre")}</h4>
              <p class="mb-0 mt-1 text-[11px] text-slate-500 dark:text-slate-400">${esc(task.project || "Sans projet")} · ${esc(members.join(", ") || "Non affectée")}</p>
            </div>
            <span class="shrink-0 rounded-full px-2.5 py-1 text-[10px] font-bold ${statusClasses}">${status}</span>
          </div>
          ${task.details ? `<p class="mb-0 mt-2 whitespace-pre-wrap text-xs text-slate-600 dark:text-slate-300">${esc(task.details)}</p>` : ""}
          <div class="mt-2 flex flex-wrap items-center gap-2 text-[10px] text-slate-500 dark:text-slate-400">
            <span class="rounded-full bg-slate-100 px-2 py-1 dark:bg-slate-800">${task.date ? `Prévue : ${esc(scheduleLabel)}` : `Chaque ${esc(scheduleLabel || "semaine")}`}</span>
            ${task.time ? `<span class="rounded-full bg-slate-100 px-2 py-1 dark:bg-slate-800">À ${esc(task.time)}</span>` : ""}
            ${task.dueDate ? renderTaskDeadline(task) : `<span class="rounded-full bg-slate-100 px-2 py-1 dark:bg-slate-800">Sans échéance</span>`}
          </div>
        </article>`;
    }).join("");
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
      const tracked = Number(data.tasksTracked) || 0;
      const completedNow = Number(data.completedTasks) || 0;
      const openNow = Number(data.openTasks) || 0;
      const completionRate = tracked ? Math.round((completedNow / tracked) * 100) : 0;
      const byMember = Array.isArray(data.byMember) ? [...data.byMember] : [];
      byMember.sort((left, right) => (Number(right.openTasks) || 0) - (Number(left.openTasks) || 0));
      summary.innerHTML = `
        <div class="grid grid-cols-2 gap-2 sm:grid-cols-3 xl:grid-cols-5">
          <div class="rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900"><strong class="block text-xl">${tracked}</strong><span class="text-xs text-slate-500">Tâches suivies</span></div>
          <div class="rounded-xl border border-sky-200 bg-sky-50 p-3 dark:border-sky-900 dark:bg-sky-950/40"><strong class="block text-xl text-sky-800 dark:text-sky-200">${openNow}</strong><span class="text-xs text-sky-800 dark:text-sky-200">En cours actuellement</span></div>
          <div class="rounded-xl border border-emerald-200 bg-emerald-50 p-3 dark:border-emerald-900 dark:bg-emerald-950/40"><strong class="block text-xl text-emerald-800 dark:text-emerald-200">${Number(data.completedThisMonth) || 0}</strong><span class="text-xs text-emerald-800 dark:text-emerald-200">Terminées ce mois</span></div>
          <div class="rounded-xl border border-indigo-200 bg-indigo-50 p-3 dark:border-indigo-900 dark:bg-indigo-950/40"><strong class="block text-xl text-indigo-800 dark:text-indigo-200">${Number(data.createdThisMonth) || 0}</strong><span class="text-xs text-indigo-800 dark:text-indigo-200">Créées ce mois</span></div>
          <div class="rounded-xl border border-amber-200 bg-amber-50 p-3 dark:border-amber-900 dark:bg-amber-950/40"><strong class="block text-xl text-amber-800 dark:text-amber-200">${Number(data.reopenedThisMonth) || 0}</strong><span class="text-xs text-amber-800 dark:text-amber-200">Réouvertes ce mois</span></div>
        </div>
        <div class="mt-3 rounded-xl border border-slate-200 bg-white p-3 dark:border-slate-700 dark:bg-slate-900">
          <div class="mb-1 flex items-center justify-between gap-2 text-xs"><span class="font-semibold">Taux de tâches terminées actuellement</span><strong>${completionRate}%</strong></div>
          <div class="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" role="progressbar" aria-label="Taux de tâches terminées actuellement" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${completionRate}">
            <div class="h-full rounded-full bg-emerald-500" style="width:${completionRate}%"></div>
          </div>
        </div>
        <div class="mt-4">
          <h3 class="mb-2 text-xs font-extrabold uppercase tracking-wide text-slate-500 dark:text-slate-400">Charge et progression par membre</h3>
          <div class="grid gap-2 sm:grid-cols-2 xl:grid-cols-3">
          ${byMember.map(member => {
            const memberOpen = Number(member.openTasks) || 0;
            const memberCompleted = Number(member.completedTasks) || 0;
            const memberTotal = memberOpen + memberCompleted;
            const memberRate = memberTotal ? Math.round((memberCompleted / memberTotal) * 100) : 0;
            return `
            <article class="rounded-xl border border-slate-200 bg-white p-3 text-xs dark:border-slate-700 dark:bg-slate-900">
              <div class="flex items-center justify-between gap-2"><strong class="truncate">${esc(member.memberName)}</strong><span class="shrink-0 text-[10px] text-slate-500">${memberRate}% terminé</span></div>
              <div class="mt-2 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800" role="progressbar" aria-label="Progression de ${esc(member.memberName)}" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${memberRate}">
                <div class="h-full rounded-full bg-emerald-500" style="width:${memberRate}%"></div>
              </div>
              <p class="mb-0 mt-2 text-[10px] text-slate-500 dark:text-slate-400">${memberOpen} en cours · ${memberCompleted} terminée(s) · ${Number(member.completedThisMonth) || 0} achevée(s) ce mois · ${Number(member.createdThisMonth) || 0} créée(s)</p>
            </article>`;
          }).join("") || `<p class="text-xs text-slate-500">Aucune activité pour ce mois.</p>`}
          </div>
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
    const pageChanged = state.page !== lastRenderedPage;
    if (pageChanged) {
      closeFloatingChat();
      lockChatOnNavigation();
      lastRenderedPage = state.page;
      updateFloatingChatLauncher();
    }
    applyModes();
    if (pageChanged) {
      const activeSection = Array.from(document.querySelectorAll("[data-section]"))
        .find(section => section.dataset.section === state.page);
      if (activeSection) {
        activeSection.classList.remove("app-view-enter");
        const page = state.page;
        window.requestAnimationFrame(() => {
          if (state.page === page) activeSection.classList.add("app-view-enter");
        });
      }
    }
    renderSelects();
    renderLive();
    renderSceneSvgAndTokens();
    renderFocusedTasks();
    renderUsersPage();
    renderWeekPage();
    renderPresenceBoard();
    renderCalendar();
    renderHistoryPage();
    renderTaskAnalytics();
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

    document.getElementById("teamPipelineMemberSelect")?.addEventListener("change", event => {
      teamPipelineMemberId = event.target.value;
      teamPipelineSelectedTaskId = "";
      renderTeamPipeline();
    });
    const teamPipelineBoard = document.getElementById("teamPipelineBoard");
    document.querySelectorAll("[data-pipeline-view]").forEach(button => {
      button.addEventListener("click", () => {
        teamPipelineViewMode = button.dataset.pipelineView;
        renderTeamPipeline();
      });
      button.addEventListener("keydown", event => {
        if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
        event.preventDefault();
        const tabs = Array.from(document.querySelectorAll("[data-pipeline-view]"));
        const currentIndex = tabs.indexOf(button);
        const nextIndex = event.key === "Home" ? 0
          : event.key === "End" ? tabs.length - 1
            : (currentIndex + (event.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
        teamPipelineViewMode = tabs[nextIndex].dataset.pipelineView;
        renderTeamPipeline();
        tabs[nextIndex].focus();
      });
    });
    document.getElementById("teamPipelineRotateBtn")?.addEventListener("click", rotateTeamPipelineView);
    const selectPipelineTaskNode = event => {
      const node = event.target.closest("[data-pipeline-task-node]");
      if (!node) return;
      teamPipelineSelectedTaskId = node.dataset.pipelineTaskNode;
      renderTeamPipeline();
      const activeView = teamPipelineViewMode === "timeline"
        ? document.getElementById("teamPipelineTimelineView")
        : document.getElementById("teamPipelineGraphView");
      Array.from(activeView.querySelectorAll("[data-pipeline-task-node]"))
        .find(item => item.dataset.pipelineTaskNode === teamPipelineSelectedTaskId)
        ?.focus();
    };
    teamPipelineBoard?.addEventListener("click", selectPipelineTaskNode);
    teamPipelineBoard?.addEventListener("keydown", event => {
      if (event.key !== "Enter" && event.key !== " ") return;
      event.preventDefault();
      selectPipelineTaskNode(event);
    });
    document.querySelectorAll("[data-pipeline-zoom]").forEach(button => {
      button.addEventListener("click", () => {
        const zoom = button.dataset.pipelineZoom;
        teamPipelineZoom = zoom === "reset"
          ? 1
          : Math.max(0.65, Math.min(1.6, teamPipelineZoom + (zoom === "in" ? 0.15 : -0.15)));
        renderTeamPipeline();
      });
    });

    document.getElementById("chatGeneralRoomBtn")?.addEventListener("click", () => {
      chatRoomRecipientId = "";
      renderChatContacts();
      loadChatMessages();
    });
    document.getElementById("chatContactList")?.addEventListener("click", event => {
      const button = event.target.closest("[data-chat-recipient]");
      if (!button) return;
      chatRoomRecipientId = button.dataset.chatRecipient;
      renderChatContacts();
      loadChatMessages();
    });
    document.getElementById("chatNotificationToggle")?.addEventListener("click", event => {
      const panel = document.getElementById("chatNotificationPanel");
      if (!panel) return;
      panel.hidden = !panel.hidden;
      event.currentTarget.setAttribute("aria-expanded", String(!panel.hidden));
      if (!panel.hidden) renderChatNotifications();
    });
    document.getElementById("chatNotificationList")?.addEventListener("click", event => {
      const button = event.target.closest("[data-chat-notification-room]");
      if (!button) return;
      chatRoomRecipientId = button.dataset.chatNotificationRoom === "private"
        ? button.dataset.chatNotificationSender
        : "";
      const panel = document.getElementById("chatNotificationPanel");
      const toggle = document.getElementById("chatNotificationToggle");
      if (panel) panel.hidden = true;
      if (toggle) toggle.setAttribute("aria-expanded", "false");
      state.page = "chat";
      renderAll();
      loadChatContacts();
    });
    document.getElementById("chatMarkAllReadBtn")?.addEventListener("click", async () => {
      try {
        const response = await apiFetch("/api/chat/notifications/read", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ roomType: "all" })
        });
        const data = await readApiJson(response);
        if (!response.ok) throw new Error(data.error || "Impossible de marquer les notifications comme lues.");
        await refreshChatNotifications();
      } catch (error) {
        console.error("Impossible de marquer toutes les notifications comme lues.", error);
        showToast(error.message || "Impossible de marquer les notifications comme lues.");
      }
    });
    document.getElementById("chatThemeMenu")?.addEventListener("click", event => {
      const button = event.target.closest("[data-chat-theme-option]");
      if (!button) return;
      saveChatTheme(button.dataset.chatThemeOption);
      event.currentTarget.open = false;
    });
    document.getElementById("chatDensitySelect")?.addEventListener("change", event => {
      saveDashboardPreference("chatDensity", event.target.value);
    });
    document.addEventListener("click", event => {
      const popover = document.getElementById("chatNotificationPopover");
      if (popover && !popover.contains(event.target)) {
        const panel = document.getElementById("chatNotificationPanel");
        const toggle = document.getElementById("chatNotificationToggle");
        if (panel) panel.hidden = true;
        if (toggle) toggle.setAttribute("aria-expanded", "false");
      }
      const themeMenu = document.getElementById("chatThemeMenu");
      if (themeMenu && !themeMenu.contains(event.target)) themeMenu.open = false;
      const appMenu = document.getElementById("appMenu");
      if (appMenu && !appMenu.contains(event.target)) appMenu.open = false;
      const messageMenus = document.getElementById("chatMessages");
      const messageMenu = event.target.closest(".chat-message-menu");
      if (messageMenus) {
        messageMenus.querySelectorAll(".chat-message-menu[open]").forEach(menu => {
          if (menu !== messageMenu && !menu.contains(event.target)) menu.open = false;
        });
        const reactionPicker = event.target.closest(".chat-reaction-picker");
        messageMenus.querySelectorAll(".chat-reaction-picker[open]").forEach(picker => {
          if (picker !== reactionPicker && !picker.contains(event.target)) picker.open = false;
        });
      }
    });
    document.getElementById("chatPinSetupForm")?.addEventListener("submit", async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const pin = form.elements.namedItem("pin").value;
      const confirmPin = form.elements.namedItem("confirmPin").value;
      if (pin !== confirmPin) {
        showToast("Les deux codes PIN ne correspondent pas.");
        return;
      }
      try {
        const response = await apiFetch("/api/chat/pin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin })
        });
        const data = await readApiJson(response);
        if (!response.ok) throw new Error(data.error || "Impossible d’enregistrer le PIN.");
        chatServerLockRequired = false;
        chatAccessGeneration += 1;
        chatAccessRequestSequence += 1;
        chatLockPromise = Promise.resolve(true);
        form.reset();
        await loadChatContacts();
        showToast("PIN personnel enregistré. Saisissez-le pour ouvrir la discussion.");
      } catch (error) {
        showToast(error.message || "Impossible d’enregistrer le PIN.");
      }
    });
    document.getElementById("chatPinUnlockForm")?.addEventListener("submit", async event => {
      event.preventDefault();
      const form = event.currentTarget;
      try {
        if (chatServerLockRequired) {
          const locked = chatLockInProgress ? await chatLockPromise : await sendChatLockRequest();
          if (!locked) throw new Error("Impossible de confirmer le verrouillage. Réessayez avant de saisir votre PIN.");
        }
        const response = await apiFetch("/api/chat/unlock", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin: form.elements.namedItem("pin").value })
        });
        const data = await readApiJson(response);
        if (!response.ok) throw new Error(data.error || "Le PIN n’a pas pu déverrouiller la discussion.");
        chatServerLockRequired = false;
        chatAccessGeneration += 1;
        chatAccessRequestSequence += 1;
        chatLockPromise = Promise.resolve(true);
        chatAccess = data;
        form.reset();
        renderChatAccessGate();
        await loadChatContacts();
      } catch (error) {
        showToast(error.message || "Le PIN est incorrect.");
      }
    });
    document.getElementById("chatPinChangeForm")?.addEventListener("submit", async event => {
      event.preventDefault();
      const form = event.currentTarget;
      const pin = form.elements.namedItem("pin").value;
      if (pin !== form.elements.namedItem("confirmPin").value) {
        showToast("Les deux nouveaux codes PIN ne correspondent pas.");
        return;
      }
      try {
        const response = await apiFetch("/api/chat/pin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            currentPin: form.elements.namedItem("currentPin").value,
            pin
          })
        });
        const data = await readApiJson(response);
        if (!response.ok) throw new Error(data.error || "Impossible de modifier le PIN.");
        chatServerLockRequired = false;
        chatAccessGeneration += 1;
        chatAccessRequestSequence += 1;
        chatLockPromise = Promise.resolve(true);
        chatAccess = { ...chatAccess, pinConfigured: true, unlocked: false, unlockedUntil: null };
        chatContacts = [];
        chatRoomRequestSequence += 1;
        chatMessageTextById.clear();
        chatRenderedRoomKey = "";
        chatLatestRenderedMessageId = "";
        clearChatImageAttachment();
        renderChatAccessGate();
        form.reset();
        await loadChatContacts();
        showToast("PIN modifié. Saisissez le nouveau PIN pour rouvrir la discussion.");
      } catch (error) {
        showToast(error.message || "Impossible de modifier le PIN.");
      }
    });
    document.getElementById("chatNotificationPermissionBtn")?.addEventListener("click", async event => {
      if (!("Notification" in window)) {
        showToast("Les notifications du navigateur ne sont pas prises en charge.");
        return;
      }
      try {
        const permission = await Notification.requestPermission();
        const label = document.getElementById("chatNotificationPermissionLabel");
        if (label) {
          label.textContent = permission === "granted"
            ? "Notifications activées"
            : "Notifications non autorisées";
        }
        showToast(permission === "granted"
          ? "Les notifications navigateur sont activées."
          : "Autorisez les notifications dans les paramètres du navigateur.");
      } catch (error) {
        console.error("Impossible de demander l’autorisation des notifications.", error);
        showToast("Impossible d’activer les notifications navigateur.");
      }
    });
    document.getElementById("chatEmojiToggle")?.addEventListener("click", event => {
      const expanded = event.currentTarget.getAttribute("aria-expanded") === "true";
      setChatEmojiPickerOpen(!expanded);
    });
    document.getElementById("chatEmojiClose")?.addEventListener("click", () => {
      setChatEmojiPickerOpen(false);
      document.getElementById("chatEmojiToggle")?.focus();
    });
    document.getElementById("chatEmojiSearch")?.addEventListener("input", () => {
      if (document.getElementById("chatEmojiSearch").value.trim()) chatEmojiCategory = "all";
      chatEmojiVisibleLimit = 120;
      renderChatEmojiPicker();
    });
    document.getElementById("chatEmojiCategories")?.addEventListener("click", event => {
      const button = event.target.closest("[data-chat-emoji-category]");
      if (!button) return;
      chatEmojiCategory = button.dataset.chatEmojiCategory;
      chatEmojiVisibleLimit = 120;
      renderChatEmojiPicker();
    });
    document.getElementById("chatEmojiLoadMore")?.addEventListener("click", () => {
      chatEmojiVisibleLimit += 120;
      renderChatEmojiPicker();
    });
    document.getElementById("chatEmojiGrid")?.addEventListener("click", event => {
      const button = event.target.closest("[data-chat-emoji]");
      if (!button) return;
      insertChatEmoji(button.dataset.chatEmoji);
    });
    document.getElementById("floatingChatLauncher")?.addEventListener("click", openFloatingChat);
    document.getElementById("floatingChatCloseBtn")?.addEventListener("click", closeFloatingChat);
    document.getElementById("floatingNotesLauncher")?.addEventListener("click", openFloatingNotes);
    document.getElementById("floatingNotesCloseBtn")?.addEventListener("click", closeFloatingNotes);
    document.getElementById("notesNotificationToggleBtn")?.addEventListener("click", toggleNotesBrowserNotifications);
    document.getElementById("notesNotificationTestBtn")?.addEventListener("click", sendNotesNotificationTest);
    document.getElementById("teamNotesSearch")?.addEventListener("input", renderTeamNotes);
    const teamNoteForm = document.getElementById("teamNoteForm");
    const resetTeamNoteForm = () => {
      teamNoteEditingId = "";
      teamNoteForm?.reset();
      const submit = document.getElementById("teamNoteSubmitBtn");
      const cancel = document.getElementById("teamNoteCancelBtn");
      if (submit) submit.textContent = "+ Ajouter la note";
      cancel?.classList.add("hidden");
    };
    document.getElementById("teamNoteCancelBtn")?.addEventListener("click", resetTeamNoteForm);
    teamNoteForm?.addEventListener("submit", async event => {
      event.preventDefault();
      const title = document.getElementById("teamNoteTitle").value.trim();
      const content = document.getElementById("teamNoteContent").value.trim();
      const reminderValue = document.getElementById("teamNoteReminder").value;
      const reminderDate = reminderValue ? new Date(reminderValue) : null;
      if (!title) {
        showToast("Saisissez un titre pour la note.");
        return;
      }
      if (reminderDate && !Number.isFinite(reminderDate.getTime())) {
        showToast("Choisissez une date et une heure de rappel valides.");
        return;
      }
      const payload = {
        title,
        content,
        isShared: document.getElementById("teamNoteShared").checked,
        reminderAt: reminderDate ? reminderDate.toISOString() : null
      };
      const editingId = teamNoteEditingId;
      const submit = document.getElementById("teamNoteSubmitBtn");
      if (submit) submit.disabled = true;
      try {
        const response = await apiFetch(editingId ? `/api/notes/${encodeURIComponent(editingId)}` : "/api/notes", {
          method: editingId ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload)
        });
        const data = await readApiJson(response);
        if (!response.ok) throw new Error(data.error || "Impossible d’enregistrer la note.");
        resetTeamNoteForm();
        await loadTeamNotes();
        showToast(editingId ? "Note mise à jour." : "Note ajoutée.");
        await refreshNoteReminders();
      } catch (error) {
        console.error("Impossible d’enregistrer la note.", error);
        showToast(error.message || "Impossible d’enregistrer la note.");
      } finally {
        if (submit) submit.disabled = false;
      }
    });
    document.getElementById("teamNotesList")?.addEventListener("click", async event => {
      const editButton = event.target.closest("[data-edit-team-note]");
      if (editButton) {
        const note = teamNotes.find(item => item.id === editButton.dataset.editTeamNote);
        if (!note || !note.isOwner) return;
        teamNoteEditingId = note.id;
        document.getElementById("teamNoteTitle").value = note.title;
        document.getElementById("teamNoteContent").value = note.content || "";
        document.getElementById("teamNoteShared").checked = Boolean(note.isShared);
        document.getElementById("teamNoteReminder").value = note.reminderAt
          ? toLocalDateTimeValue(note.reminderAt)
          : "";
        document.getElementById("teamNoteSubmitBtn").textContent = "Enregistrer les modifications";
        document.getElementById("teamNoteCancelBtn").classList.remove("hidden");
        document.getElementById("teamNoteTitle").focus();
        return;
      }

      const shareButton = event.target.closest("[data-share-team-note]");
      const deleteButton = event.target.closest("[data-delete-team-note]");
      const noteId = shareButton?.dataset.shareTeamNote || deleteButton?.dataset.deleteTeamNote;
      if (!noteId) return;
      const note = teamNotes.find(item => item.id === noteId);
      if (!note || !note.isOwner) return;
      if (deleteButton && !confirm(`Supprimer la note « ${note.title} » ?`)) return;
      try {
        const response = await apiFetch(`/api/notes/${encodeURIComponent(noteId)}`, shareButton
          ? {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ isShared: !note.isShared })
          }
          : { method: "DELETE" }
        );
        const data = await readApiJson(response);
        if (!response.ok) throw new Error(data.error || (shareButton ? "Impossible de modifier le partage." : "Impossible de supprimer la note."));
        if (deleteButton && teamNoteEditingId === noteId) resetTeamNoteForm();
        if (shareButton && teamNoteEditingId === noteId) {
          document.getElementById("teamNoteShared").checked = !note.isShared;
        }
        await loadTeamNotes();
        showToast(deleteButton ? "Note supprimée." : note.isShared ? "Note redevenue privée." : "Note partagée avec l’équipe.");
      } catch (error) {
        console.error("Impossible de modifier la note.", error);
        showToast(error.message || "Impossible de modifier la note.");
      }
    });
    document.getElementById("chatLauncherVisibilityToggle")?.addEventListener("click", () => {
      floatingChatLauncherHidden = !floatingChatLauncherHidden;
      updateFloatingChatLauncher();
    });
    document.getElementById("floatingChatOpenPageBtn")?.addEventListener("click", () => {
      closeFloatingChat();
      state.page = "chat";
      persistState();
      renderAll();
      loadChatContacts();
    });
    document.addEventListener("click", event => {
      const detailsButton = event.target.closest("[data-view-task-details]");
      if (!detailsButton) return;
      event.preventDefault();
      event.stopPropagation();
      openTaskDetails(detailsButton.dataset.viewTaskDetails, detailsButton);
    });
    document.getElementById("taskDetailsCloseBtn")?.addEventListener("click", closeTaskDetails);
    document.getElementById("taskDetailsModal")?.addEventListener("click", event => {
      if (event.target === event.currentTarget) closeTaskDetails();
    });
    document.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      if (!document.getElementById("taskDetailsModal")?.classList.contains("hidden")) {
        closeTaskDetails();
        return;
      }
      const appMenu = document.getElementById("appMenu");
      if (appMenu?.open) {
        appMenu.open = false;
        appMenu.querySelector("summary")?.focus();
        return;
      }
      const picker = document.getElementById("chatEmojiPicker");
      if (picker && !picker.classList.contains("hidden")) {
        setChatEmojiPickerOpen(false);
        document.getElementById("chatEmojiToggle")?.focus();
      } else if (floatingNotesIsOpen) {
        closeFloatingNotes();
        document.getElementById("floatingNotesLauncher")?.focus();
      } else if (floatingChatIsOpen) {
        closeFloatingChat();
        document.getElementById("floatingChatLauncher")?.focus();
      }
    });
    document.getElementById("chatImageAttachBtn")?.addEventListener("click", () => {
      document.getElementById("chatImageInput")?.click();
    });
    document.getElementById("chatImageInput")?.addEventListener("change", async event => {
      const file = event.currentTarget.files?.[0];
      if (!file) {
        clearChatImageAttachment();
        return;
      }
      clearChatImageAttachment();
      const sequence = chatImageProcessingSequence;
      const preview = document.getElementById("chatImagePreview");
      const previewImage = document.getElementById("chatImagePreviewImage");
      const attachButton = document.getElementById("chatImageAttachBtn");
      chatImageProcessing = true;
      if (attachButton) attachButton.disabled = true;
      try {
        const imageData = await processChatImage(file);
        if (sequence !== chatImageProcessingSequence) return;
        chatPendingImageData = imageData;
        if (previewImage) previewImage.src = imageData;
        if (preview) preview.classList.remove("hidden");
      } catch (error) {
        if (sequence === chatImageProcessingSequence) {
          clearChatImageAttachment();
          showToast(error.message || "Impossible de préparer cette photo.");
        }
      } finally {
        if (sequence === chatImageProcessingSequence) {
          chatImageProcessing = false;
          if (attachButton) attachButton.disabled = false;
        }
      }
    });
    document.getElementById("chatImageRemoveBtn")?.addEventListener("click", clearChatImageAttachment);
    document.getElementById("chatMessageForm")?.addEventListener("submit", async event => {
      event.preventDefault();
      const input = document.getElementById("chatMessageInput");
      const message = input?.value.trim();
      if (chatImageProcessing) {
        showToast("Attendez la fin de la préparation de la photo.");
        return;
      }
      if (!message && !chatPendingImageData) return;
      const submit = event.currentTarget.querySelector('button[type="submit"]');
      if (submit) submit.disabled = true;
      try {
        const response = await apiFetch("/api/chat/messages", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            message,
            ...(chatPendingImageData ? { imageData: chatPendingImageData } : {}),
            ...(chatRoomRecipientId ? { recipientUserId: chatRoomRecipientId } : {})
          })
        });
        const data = await readApiJson(response);
        if (!response.ok) throw new Error(data.error || "Impossible d'envoyer le message.");
        input.value = "";
        clearChatImageAttachment();
        await loadChatMessages();
      } catch (error) {
        console.error("Impossible d'envoyer le message.", error);
        showToast(error.message || "Impossible d'envoyer le message.");
      } finally {
        if (submit) submit.disabled = false;
      }
    });
    document.getElementById("chatMessages")?.addEventListener("click", async event => {
      const reactionButton = event.target.closest("[data-chat-reaction-message]");
      if (reactionButton) {
        const messageId = reactionButton.dataset.chatReactionMessage;
        const reaction = reactionButton.dataset.chatReaction;
        reactionButton.closest(".chat-reaction-picker")?.removeAttribute("open");
        try {
          const response = await apiFetch(`/api/chat/messages/${encodeURIComponent(messageId)}/reactions`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ reaction })
          });
          const data = await readApiJson(response);
          if (!response.ok) throw new Error(data.error || "Impossible d’enregistrer la réaction.");
          await loadChatMessages();
        } catch (error) {
          console.error("Impossible d’enregistrer la réaction.", error);
          showToast(error.message || "Impossible d’enregistrer la réaction.");
        }
        return;
      }
      const copyButton = event.target.closest("[data-chat-copy]");
      if (copyButton) {
        const message = chatMessageTextById.get(copyButton.dataset.chatCopy);
        const menu = copyButton.closest("details");
        if (menu) menu.open = false;
        try {
          if (!message || !navigator.clipboard?.writeText) throw new Error("La copie n’est pas disponible dans ce navigateur.");
          await navigator.clipboard.writeText(message);
          showToast("Message copié.");
        } catch (error) {
          showToast(error.message || "Impossible de copier le message.");
        }
        return;
      }
      const deleteButton = event.target.closest("[data-chat-delete]");
      if (!deleteButton || !window.confirm("Supprimer ce message ?")) return;
      try {
        const response = await apiFetch(`/api/chat/messages/${encodeURIComponent(deleteButton.dataset.chatDelete)}`, { method: "DELETE" });
        const data = await readApiJson(response);
        if (!response.ok) throw new Error(data.error || "Impossible de supprimer le message.");
        await loadChatMessages();
      } catch (error) {
        console.error("Impossible de supprimer le message.", error);
        showToast(error.message || "Impossible de supprimer le message.");
      }
    });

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
        presenceIp: data.get("presenceIp"),
        name: data.get("name"),
        team: data.get("team"),
        color: data.get("color"),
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
      const chatPinResetButton = event.target.closest("[data-chat-reset-pin]");
      if (chatPinResetButton) {
        if (!window.confirm("Réinitialiser le PIN de cet utilisateur ? Il devra en créer un nouveau avant d’accéder au chat.")) return;
        try {
          const response = await apiFetch(`/api/admin/users/${encodeURIComponent(chatPinResetButton.dataset.chatResetPin)}/chat-pin`, { method: "DELETE" });
          const data = await readApiJson(response);
          if (!response.ok) throw new Error(data.error || "Impossible de réinitialiser ce PIN.");
          showToast("PIN réinitialisé. L’utilisateur devra en créer un nouveau.");
        } catch (error) {
          showToast(error.message || "Impossible de réinitialiser ce PIN.");
        }
        return;
      }
      const chatAccessButton = event.target.closest("[data-chat-access]");
      if (chatAccessButton) {
        try {
          const response = await apiFetch(`/api/admin/users/${encodeURIComponent(chatAccessButton.dataset.chatAccess)}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ chatEnabled: chatAccessButton.dataset.chatEnabled === "true" })
          });
          const data = await readApiJson(response);
          if (!response.ok) throw new Error(data.error || "Impossible de modifier l'accès au chat.");
          await loadAdminAccounts();
          showToast("Accès à la discussion mis à jour.");
        } catch (error) {
          showToast(error.message || "Impossible de modifier l'accès au chat.");
        }
        return;
      }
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
        chatAccess = { authorized: false, pinConfigured: false, unlocked: false };
        chatUnreadCount = 0;
        chatPendingLockedNotificationCount = 0;
        chatGeneralUnread = 0;
        chatUnreadByContact = {};
        chatNotifications = [];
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
    document.getElementById("historyPageSize")?.addEventListener("change", (event) => {
      const pageSize = Number(event.target.value);
      if (![10, 25, 50].includes(pageSize)) return;
      historyPageSize = pageSize;
      historyCurrentPage = 0;
      renderHistoryPage();
    });
    document.getElementById("accountHistoryPageSize")?.addEventListener("change", event => {
      const pageSize = Number(event.target.value);
      if (![10, 25, 50].includes(pageSize)) return;
      accountHistoryPageSize = pageSize;
      accountHistoryCurrentPage = 0;
      renderAccountHistory();
    });
    document.getElementById("analyticsTaskSearch")?.addEventListener("input", renderTaskAnalytics);
    document.getElementById("analyticsMemberFilter")?.addEventListener("change", (event) => {
      analyticsMemberFilter = event.target.value;
      renderTaskAnalytics();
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
      let avatarPointerId = null;
      let avatarMemberId = "";
      let avatarDidMove = false;

      sceneSvg.addEventListener("pointerdown", event => {
        const avatar = event.target.closest(".avatar-anim-group[data-pick-member]");
        if (!avatar || event.button !== 0 || avatarPointerId !== null) return;
        const memberId = avatar.dataset.pickMember;
        const member = state.members.find(item => item.id === memberId);
        if (!member) return;
        event.stopPropagation();
        if (!isAdmin() && member.id !== state.currentUser?.memberId) return;
        event.preventDefault();
        avatarPointerId = event.pointerId;
        avatarMemberId = memberId;
        avatarDidMove = false;
        sceneSvg.setPointerCapture(event.pointerId);
        selectActiveMember(memberId);
      }, true);

      sceneSvg.addEventListener("pointermove", event => {
        if (event.pointerId !== avatarPointerId) return;
        event.stopPropagation();
        const matrix = sceneSvg.getScreenCTM();
        if (!matrix) return;
        const point = sceneSvg.createSVGPoint();
        point.x = event.clientX;
        point.y = event.clientY;
        const scenePoint = point.matrixTransform(matrix.inverse());
        const member = state.members.find(item => item.id === avatarMemberId);
        if (!member) return;
        member.position = {
          x: Math.max(35, Math.min(885, scenePoint.x)),
          y: Math.max(300, Math.min(700, scenePoint.y))
        };
        avatarDidMove = true;
        renderSceneMembers();
      }, true);

      const finishAvatarDrag = async event => {
        if (event.pointerId !== avatarPointerId) return;
        event.stopPropagation();
        if (sceneSvg.hasPointerCapture(avatarPointerId)) sceneSvg.releasePointerCapture(avatarPointerId);
        avatarPointerId = null;
        avatarMemberId = "";
        if (!avatarDidMove) return;
        suppressClick = true;
        setTimeout(() => { suppressClick = false; }, 0);
        const saved = await persistState();
        if (!saved) {
          try {
            await loadServerState();
          } catch (error) {
            console.error("Impossible de restaurer la position de l'avatar après l'échec de sauvegarde.", error);
            showToast(error.message || "Impossible de restaurer la position de l'avatar.");
          }
        } else {
          showToast("Position de l'avatar enregistrée");
        }
        renderAll();
      };
      sceneSvg.addEventListener("pointerup", finishAvatarDrag, true);
      sceneSvg.addEventListener("pointercancel", finishAvatarDrag, true);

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
    const scene3dToggle = document.getElementById("scene3dToggleBtn");
    const setScene3dMode = enabled => {
      if (!scenePanel) return;
      scenePanel.classList.toggle("scene-3d-mode", enabled);
      scene3dToggle?.setAttribute("aria-pressed", String(enabled));
      if (scene3dToggle) {
        scene3dToggle.textContent = enabled ? "◇ Perspective 3D : activée" : "◇ Perspective 3D";
      }
    };
    const updateFullscreenButton = () => {
      if (!fullscreenBtn) return;
      fullscreenBtn.textContent = document.fullscreenElement === scenePanel
        ? "Quitter le plein écran"
        : "⛶ Plein écran 3D";
    };
    fullscreenBtn?.addEventListener("click", async () => {
      if (!scenePanel) return;
      try {
        if (document.fullscreenElement === scenePanel) {
          await document.exitFullscreen();
        } else {
          setScene3dMode(true);
          await scenePanel.requestFullscreen();
        }
      } catch (error) {
        console.error("Impossible de basculer en plein écran.", error);
        showToast("Le plein écran 3D n'est pas disponible dans ce navigateur.");
      }
    });
    document.addEventListener("fullscreenchange", updateFullscreenButton);
    updateFullscreenButton();

    const fullscreenPanels = [
      [document.getElementById("calendarFullscreenBtn"), document.getElementById("calendarPanel")],
      [document.getElementById("todayTaskFullscreenBtn"), document.getElementById("todayTaskPanel")],
      [document.getElementById("presenceFullscreenBtn"), document.getElementById("presencePanel")],
      [document.getElementById("usersFullscreenBtn"), document.querySelector('[data-section="users"]')]
    ];
    const updateSectionFullscreenButtons = () => {
      fullscreenPanels.forEach(([button, panel]) => {
        if (button && panel) {
          button.textContent = document.fullscreenElement === panel ? "Quitter le plein écran" : "⛶ Plein écran";
        }
      });
    };
    fullscreenPanels.forEach(([button, panel]) => {
      button?.addEventListener("click", async () => {
        if (!panel) return;
        try {
          if (document.fullscreenElement === panel) {
            await document.exitFullscreen();
          } else {
            await panel.requestFullscreen();
          }
        } catch (error) {
          console.error("Impossible de basculer cette vue en plein écran.", error);
          showToast("Le plein écran n'est pas disponible dans ce navigateur.");
        }
      });
    });
    document.addEventListener("fullscreenchange", updateSectionFullscreenButtons);
    updateSectionFullscreenButtons();

    scene3dToggle?.addEventListener("click", () => {
      if (!scenePanel) return;
      setScene3dMode(!scenePanel.classList.contains("scene-3d-mode"));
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
        renderPresenceBoard();
        renderCalendar();
      });
      document.getElementById("calendarNextBtn")?.addEventListener("click", () => {
        if (calendarView === "week") {
          calendarDate.setDate(calendarDate.getDate() + 7);
        } else {
          calendarDate = new Date(calendarDate.getFullYear(), calendarDate.getMonth() + 1, 1);
        }
        renderPresenceBoard();
        renderCalendar();
      });
      document.getElementById("calendarTodayBtn")?.addEventListener("click", () => {
        calendarDate = new Date();
        renderPresenceBoard();
        renderCalendar();
      });
      document.getElementById("calendarMemberFilter")?.addEventListener("change", (event) => {
        calendarMemberFilter = event.target.value;
        renderCalendar();
      });
    const calendar = document.getElementById("taskCalendar");
    const weekTasksList = document.getElementById("weekTasksList");
    const draftTaskPool = document.getElementById("draftTaskPool");
    const deployDropzone = document.getElementById("deployTaskDropzone");
    draftTaskPool?.addEventListener("dragstart", event => {
      const card = event.target.closest("[data-draft-task]");
      const task = state.tasks.find(item => item.id === card?.dataset.draftTask);
      if (!task || isTaskDeployed(task) || !canDeployTask(task)) {
        event.preventDefault();
        return;
      }
      event.dataTransfer.setData("text/plain", task.id);
      event.dataTransfer.effectAllowed = "move";
    });
    deployDropzone?.addEventListener("dragover", event => {
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      deployDropzone.classList.add("ring-2", "ring-indigo-500");
    });
    deployDropzone?.addEventListener("dragleave", event => {
      if (!deployDropzone.contains(event.relatedTarget)) {
        deployDropzone.classList.remove("ring-2", "ring-indigo-500");
      }
    });
    deployDropzone?.addEventListener("drop", async event => {
      event.preventDefault();
      deployDropzone.classList.remove("ring-2", "ring-indigo-500");
      const task = state.tasks.find(item => item.id === event.dataTransfer.getData("text/plain"));
      await deployTask(task);
    });
    const startScheduleDrag = event => {
      const taskElement = event.target.closest("[data-calendar-task], [data-schedule-task-drag]");
      const taskId = taskElement?.dataset.calendarTask || taskElement?.dataset.scheduleTaskDrag;
      const task = state.tasks.find(item => item.id === taskId);
      if (!task || !["week", "month"].includes(calendarView) || !canMoveTaskSchedule(task)) {
        event.preventDefault();
        return;
      }
      event.dataTransfer.setData("text/plain", task.id);
      event.dataTransfer.effectAllowed = "move";
    };
    calendar?.addEventListener("dragstart", startScheduleDrag);
    weekTasksList?.addEventListener("dragstart", startScheduleDrag);
    calendar?.addEventListener("dragover", event => {
      const dayElement = event.target.closest("[data-calendar-date]");
      if (!dayElement || !["week", "month"].includes(calendarView)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "move";
      dayElement.classList.add("ring-2", "ring-indigo-400");
    });
    calendar?.addEventListener("dragleave", event => {
      const dayElement = event.target.closest("[data-calendar-date]");
      if (dayElement && !dayElement.contains(event.relatedTarget)) {
        dayElement.classList.remove("ring-2", "ring-indigo-400");
      }
    });
    calendar?.addEventListener("drop", async event => {
      const dayElement = event.target.closest("[data-calendar-date]");
      if (!dayElement || !["week", "month"].includes(calendarView)) return;
      event.preventDefault();
      dayElement.classList.remove("ring-2", "ring-indigo-400");
      const task = state.tasks.find(item => item.id === event.dataTransfer.getData("text/plain"));
      if (!task || !canMoveTaskSchedule(task)) return;
      const date = new Date(`${dayElement.dataset.calendarDate}T12:00:00`);
      const nextDay = DAYS[(date.getDay() + 6) % 7];
      const nextDate = dayElement.dataset.calendarDate;
      const isMonthlyDrop = calendarView === "month";
      if (isMonthlyDrop ? task.date === nextDate : (task.date ? task.date === nextDate : task.day === nextDay)) return;
      const deadlineWasOverdue = !task.done && task.dueDate && task.dueDate < getDateKey(new Date());
      task.day = nextDay;
      if (isMonthlyDrop || task.date) task.date = nextDate;
      else delete task.date;
      if (deadlineWasOverdue) task.dueDate = nextDate;
      task.lastRemindedSlot = "";
      const saved = await persistState();
      if (!saved) {
        try {
          await loadServerState();
        } catch (error) {
          console.error("Impossible de restaurer la tâche après l'échec du déplacement.", error);
          showToast(error.message || "Impossible de restaurer la tâche.");
        }
      } else {
        const destinationLabel = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", year: "numeric" }).format(date);
        showToast((isMonthlyDrop
          ? `Tâche déplacée au ${destinationLabel}`
          : `Tâche déplacée au ${nextDay}`)
          + (deadlineWasOverdue ? ` Échéance reportée au ${destinationLabel}.` : ""));
      }
      renderAll();
    });
    document.getElementById("sceneAvatarActivity")?.addEventListener("change", async event => {
      const member = state.members.find(item => item.id === state.activeMemberId);
      if (!member || (!isAdmin() && member.id !== state.currentUser?.memberId)) return;
      member.avatarActivity = event.target.value;
      if (!await persistState()) {
        await loadServerState().catch(error => {
          console.error("Impossible de recharger l'activité de l'avatar.", error);
          showToast(error.message || "Impossible de recharger l'activité.");
        });
      }
      renderAll();
    });
    document.getElementById("resetAvatarPositionBtn")?.addEventListener("click", async () => {
      const member = state.members.find(item => item.id === state.activeMemberId);
      if (!member || (!isAdmin() && member.id !== state.currentUser?.memberId)) return;
      delete member.position;
      if (!await persistState()) {
        await loadServerState().catch(error => {
          console.error("Impossible de recharger la position de l'avatar.", error);
          showToast(error.message || "Impossible de recharger la position.");
        });
      }
      renderAll();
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
    document.getElementById("dashboardBackgroundSelect")?.addEventListener("change", event => {
      saveDashboardPreference("background", event.target.value);
    });
    document.getElementById("dashboardDensitySelect")?.addEventListener("change", event => {
      saveDashboardPreference("density", event.target.value);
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

    const toggleCompactView = enabled => {
      compactView = enabled;
      applyModes();
    };
    document.getElementById("compactViewBtn")?.addEventListener("click", () => toggleCompactView(!compactView));
    document.getElementById("compactViewExitBtn")?.addEventListener("click", () => toggleCompactView(false));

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
      const detailsInput = document.getElementById("inlineTaskDetails");
      const daySel = document.getElementById("inlineTaskDay");
      const dateInp = document.getElementById("inlineTaskDate");
      const dueDateInp = document.getElementById("inlineTaskDueDate");
      const timeInp = document.getElementById("inlineTaskTime");
      const reminderInput = document.getElementById("inlineTaskReminder");
      const title = (inp?.value || "").trim();
      const details = (detailsInput?.value || "").trim();
      const date = (dateInp?.value || "").trim();
      const dueDate = (dueDateInp?.value || "").trim();
      const time = (timeInp?.value || "").trim();
      if (reminderInput?.checked && !time) {
        showToast("Définissez l'heure de la tâche avant d'activer son rappel.");
        return;
      }
      const reminderEnabled = Boolean(reminderInput?.checked);
      if (!title || !state.activeMemberId) return;
      const ownerId = isAdmin() ? state.activeMemberId : state.currentUser?.memberId;
      if (!ownerId) return;

      state.tasks.unshift({
        id: `tk_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        project: "Table active",
        title,
        details,
        memberId: ownerId,
        memberIds: [ownerId],
        day: date ? getWeekdayForDate(date) : daySel?.value || "Lun",
        ...(date ? { date } : {}),
        ...(dueDate ? { dueDate } : {}),
        time,
        reminderEnabled,
        done: false,
        deployed: false,
        lastRemindedSlot: ""
      });
      pushHistory(`Tâche "${title}"${time ? ` prévue à ${time}` : ""} ajoutée.`, null);
      persistState();
      inp.value = "";
      if (detailsInput) detailsInput.value = "";
      if (dateInp) dateInp.value = "";
      if (dueDateInp) dueDateInp.value = "";
      if (timeInp) timeInp.value = "";
      if (reminderInput) reminderInput.checked = false;
      document.getElementById("inlineTaskDisclosure")?.removeAttribute("open");
      renderAll();
      checkScheduledReminders();
      showToast("Brouillon ajouté — déployez-le depuis la vue d'ensemble");
    });

    document.getElementById("createUserForm")?.addEventListener("submit", async (e) => {
      e.preventDefault();
      const nInp = document.getElementById("uName");
      const tInp = document.getElementById("uTeam");
      const tbInp = document.getElementById("uTableName");
      const stationInp = document.getElementById("uWorkspaceStation");
      const iconInp = document.getElementById("uIcon");
      const avatarInp = document.getElementById("uAvatarImage");
      const colorInp = document.getElementById("uColor");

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
        color: colorInp?.value || PALETTE[state.members.length % PALETTE.length],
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
      if (colorInp) colorInp.value = "#0284c7";
      state.page = "scene";
      renderAll();
      if (saved) showToast(`${name} (${tableName}) ajouté sur la scène`);
    });

    const taskBotMessage = document.getElementById("taskBotMessage");
    const taskBotFeedback = document.getElementById("taskBotFeedback");
    const taskBotPreview = document.getElementById("taskBotPreview");
    const taskBotAnalyzeBtn = document.getElementById("taskBotAnalyzeBtn");
    taskBotAnalyzeBtn?.addEventListener("click", () => {
      const mSel = document.getElementById("wMember");
      const sharedDetails = (document.getElementById("wDetails")?.value || "").trim();
      const selectedMemberIds = Array.from(mSel?.selectedOptions || []).map(option => option.value);
      const result = parseTaskBotMessage(taskBotMessage?.value, selectedMemberIds);
      if (!result.errors.length && sharedDetails) {
        result.drafts = result.drafts.map(draft => ({
          ...draft,
          details: [draft.details, sharedDetails].filter(Boolean).join("\n\n")
        }));
        if (result.drafts.some(draft => draft.details.length > 4000)) {
          result.errors.push("Les détails combinés dépassent 4 000 caractères.");
          result.drafts = [];
        }
      }
      taskBotDrafts = result.drafts;
      if (taskBotFeedback) {
        taskBotFeedback.textContent = result.errors.length
          ? result.errors.join(" ")
          : `${taskBotDrafts.length} tâche${taskBotDrafts.length > 1 ? "s" : ""} proposée${taskBotDrafts.length > 1 ? "s" : ""}. Vérifiez et complétez les titres, détails et affectations avant de créer.`;
        taskBotFeedback.className = `m-0 text-[11px] ${result.errors.length ? "text-rose-600 dark:text-rose-300" : "text-emerald-700 dark:text-emerald-300"}`;
      }
      renderTaskBotPreview();
    });

    taskBotMessage?.addEventListener("input", () => {
      taskBotDrafts = [];
      if (taskBotFeedback) taskBotFeedback.textContent = "";
      renderTaskBotPreview();
    });

    taskBotPreview?.addEventListener("input", event => {
      const titleInput = event.target.closest("[data-task-bot-title]");
      if (titleInput) {
        const index = Number(titleInput.dataset.taskBotTitle);
        if (Number.isInteger(index) && taskBotDrafts[index]) taskBotDrafts[index].title = titleInput.value;
        return;
      }
      const detailsInput = event.target.closest("[data-task-bot-details]");
      if (detailsInput) {
        const index = Number(detailsInput.dataset.taskBotDetails);
        if (Number.isInteger(index) && taskBotDrafts[index]) taskBotDrafts[index].details = detailsInput.value;
      }
    });

    taskBotPreview?.addEventListener("click", event => {
      const removeButton = event.target.closest("[data-remove-task-bot-draft]");
      if (!removeButton) return;
      const index = Number(removeButton.dataset.removeTaskBotDraft);
      if (!Number.isInteger(index)) return;
      taskBotDrafts.splice(index, 1);
      if (taskBotFeedback) {
        taskBotFeedback.textContent = taskBotDrafts.length
          ? `${taskBotDrafts.length} brouillon${taskBotDrafts.length > 1 ? "s" : ""} prêt${taskBotDrafts.length > 1 ? "s" : ""}.`
          : "Aucun brouillon à créer.";
      }
      renderTaskBotPreview();
    });

    document.getElementById("createWeekTaskForm")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const pInp = document.getElementById("wProject");
      const tInp = document.getElementById("wTitle");
      const mSel = document.getElementById("wMember");
      const dSel = document.getElementById("wDay");
      const tmInp = document.getElementById("wTime");
      const dateInp = document.getElementById("wDate");
      const dueDateInp = document.getElementById("wDueDate");
      const reminderInp = document.getElementById("wReminder");

      const title = (tInp?.value || "").trim();
      const details = (document.getElementById("wDetails")?.value || "").trim();
      const date = (dateInp?.value || "").trim();
      const dueDate = (dueDateInp?.value || "").trim();
      const time = (tmInp?.value || "").trim();
      const selectedMemberIds = Array.from(mSel?.selectedOptions || []).map(option => option.value);
      const hasBotMessage = Boolean((taskBotMessage?.value || "").trim());
      if (!taskBotDrafts.length && hasBotMessage) {
        showToast("Analysez le message et vérifiez les brouillons, ou effacez le message pour créer une tâche simple.");
        return;
      }
      if (!taskBotDrafts.length && title && !selectedMemberIds.length) {
        showToast("Sélectionnez au moins un membre pour la tâche.");
        return;
      }
      const drafts = taskBotDrafts.length
        ? taskBotDrafts
        : title
          ? [{
            title,
            details,
            memberId: isAdmin() ? selectedMemberIds[0] : state.currentUser?.memberId,
            memberIds: isAdmin()
              ? selectedMemberIds
              : [...new Set([state.currentUser?.memberId, ...selectedMemberIds].filter(Boolean))]
          }]
          : [];

      if (!drafts.length) {
        showToast("Saisissez une tâche ou analysez un message pour créer des brouillons.");
        return;
      }
      if (drafts.some(draft => !draft.title.trim())) {
        showToast("Chaque tâche doit avoir un titre.");
        return;
      }
      if (reminderInp?.checked && !time) {
        showToast("Définissez l'heure de la tâche avant d'activer son rappel.");
        return;
      }
      const reminderEnabled = Boolean(reminderInp?.checked);
      if (drafts.some(draft => !draft.memberId || !draft.memberIds.length)) {
        showToast("Chaque tâche doit être affectée à au moins un membre.");
        return;
      }
      const project = (pInp?.value || "").trim() || "Projet";
      const day = date ? getWeekdayForDate(date) : dSel?.value || "Lun";
      drafts.forEach((draft, index) => {
        state.tasks.unshift({
          id: `tk_${Date.now()}_${index}_${Math.random().toString(36).slice(2, 5)}`,
          project,
          title: draft.title.trim(),
          details: (draft.details || "").trim(),
          memberId: draft.memberId,
          memberIds: draft.memberIds,
          day,
          ...(date ? { date } : {}),
          ...(dueDate ? { dueDate } : {}),
          time,
          reminderEnabled,
          done: false,
          deployed: false,
          lastRemindedSlot: ""
        });
      });
      pushHistory(`${drafts.length} brouillon${drafts.length > 1 ? "s" : ""} de tâche${drafts.length > 1 ? "s" : ""} ajouté${drafts.length > 1 ? "s" : ""}${time ? ` (${time})` : ""}.`, null);
      persistState();
      tInp.value = "";
      const detailsInput = document.getElementById("wDetails");
      if (detailsInput) detailsInput.value = "";
      if (dateInp) dateInp.value = "";
      if (dueDateInp) dueDateInp.value = "";
      if (tmInp) tmInp.value = "";
      if (reminderInp) reminderInp.checked = false;
      if (taskBotMessage) taskBotMessage.value = "";
      taskBotDrafts = [];
      if (taskBotFeedback) taskBotFeedback.textContent = "";
      renderTaskBotPreview();
      document.getElementById("createWeekTaskDisclosure")?.removeAttribute("open");
      renderAll();
      checkScheduledReminders();
      showToast(`${drafts.length} brouillon${drafts.length > 1 ? "s" : ""} ajouté${drafts.length > 1 ? "s" : ""} — déployez-les depuis la vue d'ensemble`);
    });

    document.getElementById("createAbsenceForm")?.addEventListener("submit", async event => {
      event.preventDefault();
      const admin = isAdmin();
      const memberId = admin
        ? document.getElementById("absenceMember")?.value
        : state.currentUser?.memberId;
      const type = document.getElementById("absenceType")?.value;
      const startDate = document.getElementById("absenceStart")?.value;
      const endDate = document.getElementById("absenceEnd")?.value;
      const note = (document.getElementById("absenceNote")?.value || "").trim();
      if (!memberId || !startDate || !endDate || startDate > endDate) {
        showToast("Choisissez un membre et une période d'absence valide.");
        return;
      }
      const absences = state.absences || [];
      if (absences.some(item => item.memberId === memberId && item.startDate <= endDate && item.endDate >= startDate)) {
        showToast("Cette période chevauche déjà une absence enregistrée pour ce membre.");
        return;
      }
      try {
        const response = await apiFetch("/api/absences", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...(admin ? { memberId } : {}),
            type,
            startDate,
            endDate,
            ...(note ? { note } : {})
          })
        });
        const data = await readApiJson(response);
        if (!response.ok) throw new Error(data.error || "Impossible d'enregistrer cette absence.");
        state.absences = [...absences, data.absence];
        event.target.reset();
        renderAll();
        showToast("Demande de congé enregistrée.");
      } catch (error) {
        console.error("Impossible d'enregistrer l'absence.", error);
        showToast(error.message || "Impossible d'enregistrer l'absence.");
      }
    });

    document.getElementById("createOnCallForm")?.addEventListener("submit", async event => {
      event.preventDefault();
      if (!isAdmin()) return;
      const memberId = document.getElementById("onCallMember")?.value;
      const date = document.getElementById("onCallDate")?.value;
      const label = (document.getElementById("onCallLabel")?.value || "").trim();
      if (!memberId || !date || Number.isNaN(new Date(`${date}T12:00:00`).getTime())) {
        showToast("Sélectionnez un membre et une date valide pour l'astreinte.");
        return;
      }
      const routines = state.onCallRoutines || [];
      if (routines.some(item => item.memberId === memberId && item.date === date)) {
        showToast("Ce membre a déjà une astreinte enregistrée à cette date.");
        return;
      }
      const previousAbsences = state.absences || [];
      const previousRoutines = routines;
      state.onCallRoutines = [...routines, {
        id: `oncall_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        memberId,
        date,
        ...(label ? { label } : {})
      }];
      if (await savePresenceChanges(previousAbsences, previousRoutines, "Astreinte à date précise ajoutée.")) {
        event.target.reset();
      }
    });

    const teamRoutineForm = document.getElementById("teamRoutineForm");
    const resetTeamRoutineForm = () => {
      editingTeamRoutineId = "";
      teamRoutineForm?.reset();
      const title = document.getElementById("teamRoutineFormTitle");
      const submit = document.getElementById("teamRoutineSubmitBtn");
      const cancel = document.getElementById("teamRoutineCancelBtn");
      if (title) title.textContent = "Ajouter une routine";
      if (submit) submit.textContent = "+ Créer la routine";
      cancel?.classList.add("hidden");
    };
    document.getElementById("teamRoutineCancelBtn")?.addEventListener("click", resetTeamRoutineForm);
    teamRoutineForm?.addEventListener("submit", async event => {
      event.preventDefault();
      if (!isAdmin()) return;
      const label = (document.getElementById("teamRoutineLabel")?.value || "").trim();
      const team = document.getElementById("teamRoutineTeam")?.value || "all";
      const startTime = document.getElementById("teamRoutineStartTime")?.value || "";
      const endTime = document.getElementById("teamRoutineEndTime")?.value || "";
      const days = DAYS.filter(day =>
        Array.from(teamRoutineForm.querySelectorAll('input[name="teamRoutineDays"]:checked'))
          .some(input => input.value === day)
      );
      if (!label || !startTime || !days.length) {
        showToast("Indiquez un nom, une heure de début et au moins un jour.");
        return;
      }
      if (endTime && endTime <= startTime) {
        showToast("L’heure de fin doit être postérieure à l’heure de début.");
        return;
      }
      const previousRoutines = state.teamRoutines || [];
      const existing = previousRoutines.find(routine => routine.id === editingTeamRoutineId);
      const routine = {
        id: existing?.id || `routine_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        label,
        team,
        days,
        startTime,
        ...(endTime ? { endTime } : {}),
        enabled: Boolean(document.getElementById("teamRoutineEnabled")?.checked)
      };
      state.teamRoutines = existing
        ? previousRoutines.map(item => item.id === existing.id ? routine : item)
        : [...previousRoutines, routine];
      const submit = document.getElementById("teamRoutineSubmitBtn");
      if (submit) submit.disabled = true;
      const saved = await saveTeamRoutineChanges(
        previousRoutines,
        existing ? "Routine mise à jour." : "Routine créée."
      );
      if (submit) submit.disabled = false;
      if (saved) resetTeamRoutineForm();
    });

    document.getElementById("teamRoutinesList")?.addEventListener("click", async event => {
      if (!isAdmin()) return;
      const editButton = event.target.closest("[data-edit-team-routine]");
      if (editButton) {
        const routine = (state.teamRoutines || []).find(item => item.id === editButton.dataset.editTeamRoutine);
        if (!routine) return;
        editingTeamRoutineId = routine.id;
        document.getElementById("teamRoutineLabel").value = routine.label;
        document.getElementById("teamRoutineTeam").value = routine.team;
        document.getElementById("teamRoutineStartTime").value = routine.startTime;
        document.getElementById("teamRoutineEndTime").value = routine.endTime || "";
        document.getElementById("teamRoutineEnabled").checked = routine.enabled !== false;
        teamRoutineForm.querySelectorAll('input[name="teamRoutineDays"]').forEach(input => {
          input.checked = routine.days.includes(input.value);
        });
        document.getElementById("teamRoutineFormTitle").textContent = "Modifier la routine";
        document.getElementById("teamRoutineSubmitBtn").textContent = "Enregistrer les modifications";
        document.getElementById("teamRoutineCancelBtn").classList.remove("hidden");
        setWeekViewTab("routines");
        teamRoutineForm.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }

      const toggleButton = event.target.closest("[data-toggle-team-routine]");
      const deleteButton = event.target.closest("[data-delete-team-routine]");
      const routineId = toggleButton?.dataset.toggleTeamRoutine || deleteButton?.dataset.deleteTeamRoutine;
      if (!routineId) return;
      const previousRoutines = state.teamRoutines || [];
      const routine = previousRoutines.find(item => item.id === routineId);
      if (!routine) return;
      if (deleteButton && !confirm(`Supprimer la routine « ${routine.label} » ?`)) return;
      state.teamRoutines = deleteButton
        ? previousRoutines.filter(item => item.id !== routineId)
        : previousRoutines.map(item => item.id === routineId ? { ...item, enabled: item.enabled === false } : item);
      const saved = await saveTeamRoutineChanges(
        previousRoutines,
        deleteButton ? "Routine supprimée." : routine.enabled === false ? "Routine activée." : "Routine désactivée."
      );
      if (saved && editingTeamRoutineId === routineId) resetTeamRoutineForm();
    });

    for (const [inputId, stateKey, label] of [
      ["absenceColorPicker", "absenceColor", "congés et absences"],
      ["onCallColorPicker", "onCallColor", "astreintes"]
    ]) {
      document.getElementById(inputId)?.addEventListener("change", async event => {
        if (!isAdmin()) return;
        const previousColor = state[stateKey];
        state[stateKey] = event.target.value;
        if (await persistState()) {
          renderAll();
          showToast(`Couleur des ${label} mise à jour.`);
        } else {
          state[stateKey] = previousColor;
          renderAll();
        }
      });
    }

    document.getElementById("clearHistBtn")?.addEventListener("click", async () => {
      if (!isAdmin()) return;
      const confirmed = confirm("Supprimer définitivement les entrées d’historique, les changements de statut et les dates de création utilisées dans les bilans ? Les tâches ne seront pas supprimées. Cette action est irréversible.");
      if (!confirmed) return;
      try {
        const response = await apiFetch("/api/admin/history", { method: "DELETE" });
        const data = await readApiJson(response);
        if (!response.ok) throw new Error(data.error || "Impossible de supprimer l’historique.");
        state.history = [];
        historyCurrentPage = 0;
        renderHistoryPage();
        await loadMonthlyReport();
        showToast("L’historique a été supprimé définitivement.");
      } catch (error) {
        showToast(error.message || "Impossible de supprimer l’historique.");
      }
    });

    document.addEventListener("click", async (event) => {
      const filterButton = event.target.closest("[data-analytics-filter]");
      if (filterButton) {
        analyticsTaskFilter = filterButton.dataset.analyticsFilter;
        renderTaskAnalytics();
        return;
      }

      const historyPageButton = event.target.closest("#historyPreviousBtn, #historyNextBtn");
      if (historyPageButton) {
        historyCurrentPage += historyPageButton.id === "historyNextBtn" ? 1 : -1;
        const pageCount = Math.max(1, Math.ceil(state.history.length / historyPageSize));
        historyCurrentPage = Math.max(0, Math.min(historyCurrentPage, pageCount - 1));
        renderHistoryPage();
        return;
      }

      const accountHistoryPageButton = event.target.closest("#accountHistoryPreviousBtn, #accountHistoryNextBtn");
      if (accountHistoryPageButton) {
        accountHistoryCurrentPage += accountHistoryPageButton.id === "accountHistoryNextBtn" ? 1 : -1;
        const pageCount = Math.max(1, Math.ceil(accountHistory.length / accountHistoryPageSize));
        accountHistoryCurrentPage = Math.max(0, Math.min(accountHistoryCurrentPage, pageCount - 1));
        renderAccountHistory();
        return;
      }

      const deleteButton = event.target.closest("[data-delete-history-id]");
      if (!deleteButton || !isAdmin()) return;
      const eventId = deleteButton.dataset.deleteHistoryId;
      const historyEvent = state.history.find(item => String(item.id) === eventId);
      const confirmation = historyEvent?.task
        ? "Cet événement contient une tâche supprimée qui ne pourra plus être restaurée. Supprimer définitivement ?"
        : "Supprimer définitivement cet événement de l’historique ?";
      if (!confirm(confirmation)) return;
      try {
        const response = await apiFetch(`/api/admin/history/${encodeURIComponent(eventId)}`, { method: "DELETE" });
        const data = await readApiJson(response);
        if (!response.ok) throw new Error(data.error || "Impossible de supprimer cet événement.");
        state.history = state.history.filter(item => String(item.id) !== eventId);
        renderHistoryPage();
        await loadMonthlyReport();
        showToast("Événement supprimé définitivement.");
      } catch (error) {
        showToast(error.message || "Impossible de supprimer cet événement.");
      }
    });

    document.addEventListener("submit", async (e) => {
      const avatarForm = e.target.closest("[data-user-avatar-form]");
      if (avatarForm) {
        e.preventDefault();
        const memberId = avatarForm.dataset.userAvatarForm;
        const member = state.members.find(item => item.id === memberId);
        if (!member) return;
        const iconInput = avatarForm.querySelector('input[name="avatarIcon"]');
        const colorInput = avatarForm.querySelector('input[name="memberColor"]');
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
          member.color = colorInput?.value || getMemberColor(member);
          member.avatarActivity = activitySelect?.value || "tablet";
          const nextStation = stationSelect?.value || getMemberWorkspaceStation(member);
          if (member.workspaceStation !== nextStation) delete member.position;
          member.workspaceStation = nextStation;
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
      const detailsInput = form.querySelector('textarea[name="taskDetails"]');
      const daySelect = form.querySelector('select[name="taskDay"]');
      const dateInput = form.querySelector('input[name="taskDate"]');
      const dueDateInput = form.querySelector('input[name="taskDueDate"]');
      const timeInput = form.querySelector('input[name="taskTime"]');
      const reminderInput = form.querySelector('input[name="taskReminder"]');
      const title = (titleInput?.value || "").trim();
      const details = (detailsInput?.value || "").trim();
      const date = (dateInput?.value || "").trim();
      const dueDate = (dueDateInput?.value || "").trim();
      const time = (timeInput?.value || "").trim();
      if (!uid || !title) return;
      if (reminderInput?.checked && !time) {
        showToast("Définissez l'heure de la tâche avant d'activer son rappel.");
        return;
      }

      const member = state.members.find(m => m.id === uid);
      state.tasks.unshift({
        id: `tk_${Date.now()}_${Math.random().toString(36).slice(2, 5)}`,
        project: member?.tableName || "Table",
        title,
        details,
        memberId: uid,
        memberIds: [uid],
        day: date ? getWeekdayForDate(date) : daySelect?.value || "Lun",
        ...(date ? { date } : {}),
        ...(dueDate ? { dueDate } : {}),
        time,
        reminderEnabled: Boolean(reminderInput?.checked),
        done: false,
        deployed: false,
        lastRemindedSlot: ""
      });
      pushHistory(`Ligne "${title}"${time ? ` à ${time}` : ""} ajoutée dans la table de ${member ? member.name : "membre"}.`, null);
      persistState();
      titleInput.value = "";
      if (detailsInput) detailsInput.value = "";
      if (dateInput) dateInput.value = "";
      if (dueDateInput) dueDateInput.value = "";
      if (timeInput) timeInput.value = "";
      if (reminderInput) reminderInput.checked = false;
      usersTaskPages[uid] = 0;
      renderAll();
      checkScheduledReminders();
      showToast("Brouillon ajouté à la table");
    });

    document.addEventListener("change", async (e) => {
      if (e.target.id === "usersViewModeSelect") {
        usersViewMode = e.target.value === "single" ? "single" : "overview";
        usersCurrentIndex = 0;
        renderUsersPage();
        return;
      }
      if (e.target.matches("[data-users-task-page-size]")) {
        const pageSize = Number(e.target.value);
        if (![10, 25, 50].includes(pageSize)) return;
        usersTaskPageSize = pageSize;
        Object.keys(usersTaskPages).forEach(memberId => {
          usersTaskPages[memberId] = 0;
        });
        renderUsersPage();
        return;
      }

      if (e.target.id === "calendarRotationSeconds") {
        if (!isAdmin()) return;
        const input = e.target;
        const seconds = Number(input.value);
        if (!Number.isInteger(seconds) || seconds < 15 || seconds > 600 || seconds % 15 !== 0) {
          input.value = String(Number.isInteger(state.calendarRotationSeconds) ? state.calendarRotationSeconds : 60);
          showToast("Choisissez un intervalle de 15 à 600 secondes, par pas de 15.");
          return;
        }
        const previousSeconds = state.calendarRotationSeconds;
        state.calendarRotationSeconds = seconds;
        if (await persistState()) {
          lastCalendarRotationSlot = Math.floor(Date.now() / (seconds * 1000));
          showToast(`Rotation des cartes réglée sur ${seconds} secondes.`);
        } else {
          state.calendarRotationSeconds = previousSeconds;
          input.value = String(Number.isInteger(previousSeconds) ? previousSeconds : 60);
        }
        renderCalendar();
        return;
      }

      if (e.target.id === "taskDeadlineWarningDays") {
        if (!isAdmin()) return;
        const input = e.target;
        const days = Number(input.value);
        if (!Number.isInteger(days) || days < 0 || days > 30) {
          input.value = String(Number.isInteger(state.taskDeadlineWarningDays) ? state.taskDeadlineWarningDays : 3);
          showToast("Choisissez un délai de 0 à 30 jours.");
          return;
        }
        const previousDays = state.taskDeadlineWarningDays;
        state.taskDeadlineWarningDays = days;
        if (await persistState()) {
          showToast(days === 0
            ? "Les échéances seront signalées le jour même."
            : `Les échéances seront signalées ${days} jour${days > 1 ? "s" : ""} à l’avance.`);
        } else {
          state.taskDeadlineWarningDays = previousDays;
          input.value = String(Number.isInteger(previousDays) ? previousDays : 3);
        }
        renderCalendar();
        return;
      }

      const reminderEnabledInput = e.target.closest("[data-reminder-enabled]");
      const reminderTimeInput = e.target.closest("[data-reminder-time]");
      if (reminderEnabledInput || reminderTimeInput) {
        const taskId = reminderEnabledInput?.dataset.reminderEnabled || reminderTimeInput?.dataset.reminderTime;
        const task = state.tasks.find(item => item.id === taskId);
        if (!task || !(isAdmin() || task.memberId === state.currentUser?.memberId)) return;
        const previous = {
          time: task.time,
          reminderEnabled: task.reminderEnabled,
          lastRemindedSlot: task.lastRemindedSlot
        };
        const nextTime = reminderTimeInput ? reminderTimeInput.value : task.time || "";
        const nextEnabled = reminderEnabledInput ? reminderEnabledInput.checked : taskReminderEnabled(task);
        if (nextEnabled && !nextTime) {
          if (reminderEnabledInput) reminderEnabledInput.checked = false;
          showToast("Définissez d'abord l'heure de la tâche pour activer son rappel.");
          return;
        }
        task.time = nextTime;
        task.reminderEnabled = nextEnabled;
        task.lastRemindedSlot = "";
        const saved = await persistState();
        if (!saved) {
          Object.assign(task, previous);
          try {
            await loadServerState();
          } catch (error) {
            console.error("Impossible de restaurer le rappel après l'échec de sauvegarde.", error);
            showToast(error.message || "Impossible de restaurer le rappel.");
          }
        } else {
          showToast(nextEnabled ? `Rappel activé à ${nextTime}` : "Rappel désactivé");
        }
        renderAll();
        return;
      }
      if (e.target.id === "taskScopeFilter") {
        taskScopeFilter = e.target.value === "mine" ? "mine" : "all";
        if (taskScopeFilter === "mine") calendarMemberFilter = "all";
        renderAll();
        return;
      }
      const id = e.target.getAttribute("data-toggle-tk");
      if (id) {
        const item = state.tasks.find(x => x.id === id);
        if (item && isTaskDeployed(item) && canEditTask(item)) {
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
          historyCurrentPage = 0;
          persistState();
          renderAll();
          if (!wasDone && item.done) showMemberTaskProgress(item);
        }
      }
    });

    document.addEventListener("keydown", (e) => {
      const currentTab = e.target.closest("[data-week-tab]");
      if (currentTab && ["ArrowRight", "ArrowLeft", "Home", "End"].includes(e.key)) {
        e.preventDefault();
        const tabs = Array.from(document.querySelectorAll("[data-week-tab]"));
        const currentIndex = tabs.indexOf(currentTab);
        const nextIndex = e.key === "Home" ? 0
          : e.key === "End" ? tabs.length - 1
            : (currentIndex + (e.key === "ArrowRight" ? 1 : -1) + tabs.length) % tabs.length;
        const nextTab = tabs[nextIndex];
        setWeekViewTab(nextTab.dataset.weekTab);
        nextTab.focus();
        return;
      }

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

      if (btn.matches("[data-users-task-page]")) {
        const memberId = btn.dataset.memberId;
        const pageCount = Math.max(1, Math.ceil(
          tasksForCurrentScope(state.tasks.filter(task => taskAssignedTo(task, memberId))).length / usersTaskPageSize
        ));
        const currentPage = usersTaskPages[memberId] || 0;
        usersTaskPages[memberId] = Math.max(0, Math.min(currentPage + Number(btn.dataset.usersTaskPage), pageCount - 1));
        renderUsersPage();
        return;
      }

      if (btn.dataset.weekTab) {
        setWeekViewTab(btn.dataset.weekTab);
        return;
      }

      if (btn.dataset.deployTask) {
        const task = state.tasks.find(item => item.id === btn.dataset.deployTask);
        deployTask(task);
        return;
      }

      if (btn.id === "usersPreviousBtn" || btn.id === "usersNextBtn") {
        usersCurrentIndex += btn.id === "usersNextBtn" ? 1 : -1;
        renderUsersPage();
        return;
      }

      if (btn.dataset.calendarView) {
        calendarView = btn.dataset.calendarView;
        renderCalendar();
        return;
      }

      if (btn.id === "calendarOnCallToggleBtn") {
        calendarOnCallVisible = !calendarOnCallVisible;
        calendarRotationInProgress = true;
        renderCalendar();
        return;
      }

      if (btn.id === "calendarAbsenceToggleBtn") {
        calendarAbsencesVisible = !calendarAbsencesVisible;
        calendarRotationInProgress = true;
        renderCalendar();
        return;
      }

      if (btn.id === "calendarTeamRoutinesToggleBtn") {
        calendarTeamRoutinesVisible = !calendarTeamRoutinesVisible;
        calendarRotationInProgress = true;
        renderCalendar();
        return;
      }

      if (btn.id === "calendarPreviousBtn" || btn.id === "calendarNextBtn" || btn.id === "calendarTodayBtn") return;

      if (btn.dataset.nav) {
        const appMenu = document.getElementById("appMenu");
        if (appMenu) appMenu.open = false;
        state.page = btn.dataset.nav;
        persistState();
        renderAll();
        if (state.page === "chat") loadChatContacts();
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

      if (btn.dataset.delAbsence && isAdmin()) {
        const previousAbsences = state.absences || [];
        const previousRoutines = state.onCallRoutines || [];
        state.absences = previousAbsences.filter(item => item.id !== btn.dataset.delAbsence);
        savePresenceChanges(previousAbsences, previousRoutines, "Absence supprimée.");
        return;
      }

      if (btn.dataset.delOncall && isAdmin()) {
        const previousAbsences = state.absences || [];
        const previousRoutines = state.onCallRoutines || [];
        state.onCallRoutines = previousRoutines.filter(item => item.id !== btn.dataset.delOncall);
        savePresenceChanges(previousAbsences, previousRoutines, "Astreinte supprimée.");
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
        state.absences = (state.absences || []).filter(item => item.memberId !== uid);
        state.onCallRoutines = (state.onCallRoutines || []).filter(item => item.memberId !== uid);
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
        if (tk && isTaskDeployed(tk) && canEditTask(tk)) {
          const owner = state.members.find(x => x.id === tk.memberId);
          state.page = "scene";
          triggerTurn(
            tk.memberId,
            `Rappel pour ${owner ? owner.name : "équipe"} : ${tk.title}${tk.time ? ` à ${tk.time}` : ` (${tk.day})`}`,
            tk.time ? `RAPPEL ${tk.time}` : "RAPPEL",
            true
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
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        refreshServerState();
        refreshNoteReminders();
        if (floatingNotesIsOpen) loadTeamNotes();
        if (chatAccess.unlocked) refreshChatNotifications();
        else refreshChatNotificationCount();
      }
    });
    window.addEventListener("focus", () => {
      refreshServerState();
      refreshNoteReminders();
      renderNotesNotificationSettings();
      if (floatingNotesIsOpen) loadTeamNotes();
    });
    await initializeAuthentication();
    lastCalendarMinute = getClockInfo().slot;
    const rotationSeconds = Number.isInteger(state.calendarRotationSeconds) ? state.calendarRotationSeconds : 60;
    lastCalendarRotationSlot = Math.floor(Date.now() / (rotationSeconds * 1000));
    setInterval(refreshServerState, 5000);
    setInterval(() => {
      if (!document.body.classList.contains("authenticated")) return;
      if (!document.hidden) {
        if (state.page === "chat" || floatingChatIsOpen) {
          if (chatAccess.unlocked) loadChatMessages();
          else loadChatContacts();
        }
      }
      if (chatAccess.unlocked) refreshChatNotifications();
      else refreshChatNotificationCount();
    }, 10000);
    setInterval(() => {
      if (!document.body.classList.contains("authenticated")) return;
      refreshNoteReminders();
      if (floatingNotesIsOpen && !document.hidden) loadTeamNotes();
    }, 15000);
    setInterval(() => {
      if (!document.body.classList.contains("authenticated") || document.hidden) return;
      const { slot } = getClockInfo();
      const seconds = Number.isInteger(state.calendarRotationSeconds) ? state.calendarRotationSeconds : 60;
      const rotationSlot = Math.floor(Date.now() / (seconds * 1000));
      const rotationChanged = rotationSlot !== lastCalendarRotationSlot;
      const minuteChanged = slot !== lastCalendarMinute;
      if (!rotationChanged && !minuteChanged) return;
      if (rotationChanged) {
        lastCalendarRotationSlot = rotationSlot;
        calendarRotationInProgress = true;
      }
      if (minuteChanged) lastCalendarMinute = slot;
      renderCalendar();
    }, 1000);
    setInterval(() => {
      if (document.body.classList.contains("authenticated")) checkScheduledReminders();
    }, 15000);
  });
})();
