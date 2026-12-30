// Multi-user Disk-Database + localStorage Hybrid State & SM-2 Engine for CCNA 200-301 Study Hub
window.CCNA_STATE = (function () {
  const LEGACY_STORAGE_KEY = "ccna_200_301_study_hub_v1";
  const USERS_KEY = "ccna_200_301_users_v1";
  const ACTIVE_USER_KEY = "ccna_200_301_active_user_v1";
  const USER_DATA_PREFIX = "ccna_200_301_user_data_";

  const AVATAR_COLORS = [
    "#38bdf8", "#818cf8", "#34d399", "#fbbf24",
    "#fb923c", "#f472b6", "#2dd4bf", "#a78bfa"
  ];

  let dbConnected = false;
  let syncStatus = "checking"; // checking | saved | saving | offline | error
  let lastSavedTime = null;
  const syncListeners = [];
  const progressCache = {}; // { [userId]: progressObj }

  function notifySync(status) {
    syncStatus = status;
    if (status === "saved") {
      lastSavedTime = new Date().toLocaleTimeString("es-ES", { hour: "2-digit", minute: "2-digit", second: "2-digit" });
    }
    syncListeners.forEach((fn) => {
      try { fn({ dbConnected, syncStatus, lastSavedTime }); } catch {}
    });
  }

  function onSyncChange(fn) {
    syncListeners.push(fn);
    fn({ dbConnected, syncStatus, lastSavedTime });
  }

  function defaultProgress() {
    return {
      theme: "dark",
      chapterStatus: {},
      chapterNotes: {},
      quizHistory: [],
      missedQuestions: [],
      partStats: {},
      flashcardBoxes: {},
      customFlashcards: [],
      subnetStats: { solved: 0, correct: 0, streak: 0, bestStreak: 0 },
      completedLabs: [],
      multiLabsSolved: [],
      visualStats: { vlsmSolved: 0, stpSolved: [], packetSolved: [] },
      recallStats: { memoryTablesSolved: [], dragDropSolved: [] },
      diktaScores: {},
      studyPlan: { targetDate: null, hoursPerWeek: 8, startDate: null },
      pdfReading: { lastPage: null, lastVolume: 1, bookmarks: [], chapterPages: {}, highlights: {} },
      speedSubnet: { bestScore: 0, bestStreak: 0, gamesPlayed: 0 },
      pomodorosCompleted: 0,
      lastStudyDate: null,
      studyStreak: 0
    };
  }

  function mergeProgress(raw) {
    const base = defaultProgress();
    if (!raw || typeof raw !== "object") return base;
    return Object.assign(base, raw, {
      subnetStats: Object.assign(base.subnetStats, raw.subnetStats || {}),
      visualStats: Object.assign(base.visualStats, raw.visualStats || {}),
      recallStats: Object.assign(base.recallStats, raw.recallStats || {}),
      studyPlan: Object.assign(base.studyPlan, raw.studyPlan || {}),
      pdfReading: Object.assign(
        base.pdfReading,
        raw.pdfReading || {},
        {
          chapterPages: Object.assign({}, raw.pdfReading?.chapterPages || {}),
          highlights: Object.assign({}, raw.pdfReading?.highlights || {})
        }
      ),
      speedSubnet: Object.assign(base.speedSubnet, raw.speedSubnet || {})
    });
  }

  function hashPassword(pwd, salt) {
    if (!pwd) return "";
    const str = `${salt}::ccna200301::${pwd}`;
    let h1 = 0xdeadbeef ^ str.length;
    let h2 = 0x41c6ce57 ^ str.length;
    for (let i = 0; i < str.length; i++) {
      const ch = str.charCodeAt(i);
      h1 = Math.imul(h1 ^ ch, 2654435761);
      h2 = Math.imul(h2 ^ ch, 1597334677);
    }
    h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507) ^ Math.imul(h2 ^ (h2 >>> 13), 3266489909);
    h2 = Math.imul(h2 ^ (h2 >>> 16), 2246822507) ^ Math.imul(h1 ^ (h1 >>> 13), 3266489909);
    return ((4294967296 * (2097151 & h2)) + (h1 >>> 0)).toString(36);
  }

  function normalizeUsername(raw) {
    return String(raw || "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9._-]/g, "");
  }

  // ==================== LOCALSTORAGE HELPERS ====================
  function loadLocalUsers() {
    try {
      const raw = localStorage.getItem(USERS_KEY);
      if (!raw) return [];
      const arr = JSON.parse(raw);
      return Array.isArray(arr) ? arr : [];
    } catch {
      return [];
    }
  }

  function saveLocalUsers(list) {
    try { localStorage.setItem(USERS_KEY, JSON.stringify(list)); } catch {}
  }

  function loadLocalProgress(userId) {
    if (!userId) return defaultProgress();
    try {
      const raw = localStorage.getItem(USER_DATA_PREFIX + userId);
      return raw ? mergeProgress(JSON.parse(raw)) : defaultProgress();
    } catch {
      return defaultProgress();
    }
  }

  function saveLocalProgress(userId, data) {
    if (!userId) return;
    try { localStorage.setItem(USER_DATA_PREFIX + userId, JSON.stringify(data)); } catch {}
  }

  // ==================== DISK DATABASE API HELPERS ====================
  function pushToApi(url, method, obj) {
    if (!dbConnected) return Promise.resolve(false);
    notifySync("saving");
    const opts = { method, keepalive: true, headers: { "Content-Type": "application/json" } };
    if (obj !== undefined) opts.body = JSON.stringify(obj);
    return fetch(url, opts)
      .then((res) => {
        if (!res.ok) throw new Error("HTTP " + res.status);
        notifySync("saved");
        return true;
      })
      .catch((err) => {
        console.warn("Error guardando en base de datos en disco:", err);
        notifySync("error");
        return false;
      });
  }

  // ==================== IN-MEMORY INITIAL LOAD ====================
  let users = loadLocalUsers();
  let activeUserId = localStorage.getItem(ACTIVE_USER_KEY) || null;

  (function migrateLegacyIfNeeded() {
    if (users.length === 0) {
      const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
      if (legacyRaw) {
        try {
          const parsed = mergeProgress(JSON.parse(legacyRaw));
          const id = "u_" + Date.now().toString(36);
          const migratedUser = {
            id,
            name: "Estudiante Principal",
            username: "estudiante",
            color: AVATAR_COLORS[0],
            hasPassword: false,
            pinHash: "",
            createdAt: new Date().toISOString(),
            lastLoginAt: new Date().toISOString()
          };
          users.push(migratedUser);
          saveLocalUsers(users);
          saveLocalProgress(id, parsed);
          progressCache[id] = parsed;
          activeUserId = id;
          localStorage.setItem(ACTIVE_USER_KEY, id);
          localStorage.removeItem(LEGACY_STORAGE_KEY);
        } catch {}
      }
    }
    if (activeUserId && !users.some((u) => u.id === activeUserId)) {
      activeUserId = null;
      localStorage.removeItem(ACTIVE_USER_KEY);
    }
    users.forEach((u) => {
      progressCache[u.id] = loadLocalProgress(u.id);
    });
  })();

  let state = activeUserId ? (progressCache[activeUserId] || loadLocalProgress(activeUserId)) : defaultProgress();

  // ==================== SERVER BOOTSTRAP SYNC ====================
  async function initFromServer() {
    if (!window.location.protocol.startsWith("http")) {
      dbConnected = false;
      notifySync("offline");
      return false;
    }

    try {
      const res = await fetch("/api/state", { cache: "no-store" });
      if (!res.ok) throw new Error("HTTP " + res.status);
      const data = await res.json();
      if (!data || !data.ok) throw new Error("Invalid DB payload");

      dbConnected = true;
      const diskUsers = Array.isArray(data.users) ? data.users : [];
      const diskProgress = data.progressByUser || {};
      const diskActiveId = data.session?.activeUserId || null;

      if (diskUsers.length > 0) {
        // Disk database is authoritative
        users = diskUsers;
        saveLocalUsers(users);

        users.forEach((u) => {
          const prog = mergeProgress(diskProgress[u.id]);
          progressCache[u.id] = prog;
          saveLocalProgress(u.id, prog);
        });

        // Prefer disk active session if valid, else fall back to localStorage activeUserId if valid
        if (diskActiveId && users.some((u) => u.id === diskActiveId)) {
          activeUserId = diskActiveId;
        } else if (activeUserId && !users.some((u) => u.id === activeUserId)) {
          activeUserId = null;
        }

        if (activeUserId) {
          localStorage.setItem(ACTIVE_USER_KEY, activeUserId);
          state = progressCache[activeUserId] || defaultProgress();
        } else {
          localStorage.removeItem(ACTIVE_USER_KEY);
          state = defaultProgress();
        }
        notifySync("saved");
      } else if (users.length > 0) {
        // Disk DB is empty but browser had existing users: migrate automatically to disk!
        await pushToApi("/api/users", "PUT", users);
        await pushToApi("/api/session", "PUT", { activeUserId });
        for (const u of users) {
          const prog = progressCache[u.id] || loadLocalProgress(u.id);
          progressCache[u.id] = prog;
          await pushToApi(`/api/progress/${u.id}`, "PUT", prog);
        }
        notifySync("saved");
      } else {
        notifySync("saved");
      }

      return true;
    } catch (e) {
      console.warn("Modo sin servidor de base de datos (usando localStorage):", e);
      dbConnected = false;
      notifySync("offline");
      return false;
    }
  }

  function saveUsers(list) {
    saveLocalUsers(list);
    pushToApi("/api/users", "PUT", list);
  }

  function saveSession(uid) {
    if (uid) localStorage.setItem(ACTIVE_USER_KEY, uid);
    else localStorage.removeItem(ACTIVE_USER_KEY);
    pushToApi("/api/session", "PUT", { activeUserId: uid || null });
  }

  let saveTimer = null;
  function save(immediate = true) {
    if (!activeUserId) return;
    touchStreak();
    progressCache[activeUserId] = state;
    saveLocalProgress(activeUserId, state);

    if (immediate) {
      if (saveTimer) { clearTimeout(saveTimer); saveTimer = null; }
      pushToApi(`/api/progress/${activeUserId}`, "PUT", state);
    } else {
      if (saveTimer) clearTimeout(saveTimer);
      const uidSnap = activeUserId;
      saveTimer = setTimeout(() => {
        saveTimer = null;
        pushToApi(`/api/progress/${uidSnap}`, "PUT", progressCache[uidSnap] || state);
      }, 300);
    }
  }

  function flushPending() {
    if (saveTimer && activeUserId) {
      clearTimeout(saveTimer);
      saveTimer = null;
      pushToApi(`/api/progress/${activeUserId}`, "PUT", state);
    }
  }

  window.addEventListener("beforeunload", flushPending);

  function touchStreak() {
    const today = new Date().toISOString().slice(0, 10);
    if (state.lastStudyDate === today) return;
    if (state.lastStudyDate) {
      const prev = new Date(state.lastStudyDate + "T00:00:00");
      const curr = new Date(today + "T00:00:00");
      const diffDays = Math.round((curr - prev) / 86400000);
      state.studyStreak = diffDays === 1 ? (state.studyStreak || 0) + 1 : 1;
    } else {
      state.studyStreak = 1;
    }
    state.lastStudyDate = today;
  }

  // ==================== USER MANAGEMENT ====================
  function getUsers() {
    return users.map((u) => {
      const prog = u.id === activeUserId ? state : (progressCache[u.id] || loadLocalProgress(u.id));
      const doneChapters = Object.values(prog.chapterStatus || {}).filter((s) => s === "done").length;
      const labsDone = (prog.completedLabs || []).length;
      const quizzes = (prog.quizHistory || []).length;
      const avgQuiz = quizzes
        ? Math.round(prog.quizHistory.reduce((acc, h) => acc + (h.correct / h.total) * 100, 0) / quizzes)
        : 0;
      return Object.assign({}, u, {
        stats: {
          doneChapters,
          labsDone,
          quizzes,
          avgQuiz,
          streak: prog.studyStreak || 0,
          subnetCorrect: prog.subnetStats?.correct || 0,
          speedBest: prog.speedSubnet?.bestScore || 0,
          lastPdfPage: prog.pdfReading?.lastPage || null
        }
      });
    });
  }

  function getActiveUser() {
    if (!activeUserId) return null;
    return users.find((u) => u.id === activeUserId) || null;
  }

  function registerUser({ name, username, password, color }) {
    const cleanName = String(name || "").trim();
    const cleanUser = normalizeUsername(username || cleanName);
    if (!cleanName) return { ok: false, error: "Escribe un nombre para el perfil." };
    if (!cleanUser || cleanUser.length < 2) {
      return { ok: false, error: "El usuario debe tener al menos 2 caracteres válidos (letras o números)." };
    }
    if (users.some((u) => u.username === cleanUser)) {
      return { ok: false, error: `El usuario "@${cleanUser}" ya existe. Elige otro nombre de usuario.` };
    }

    const id = "u_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 6);
    const pwd = String(password || "");
    const user = {
      id,
      name: cleanName,
      username: cleanUser,
      color: color || AVATAR_COLORS[users.length % AVATAR_COLORS.length],
      hasPassword: pwd.length > 0,
      pinHash: pwd ? hashPassword(pwd, id) : "",
      createdAt: new Date().toISOString(),
      lastLoginAt: new Date().toISOString()
    };

    users.push(user);
    saveUsers(users);

    const fresh = defaultProgress();
    progressCache[id] = fresh;
    activeUserId = id;
    state = fresh;
    saveSession(id);
    save(true);

    return { ok: true, user };
  }

  function loginUser(usernameOrId, password) {
    const key = String(usernameOrId || "").trim();
    const norm = normalizeUsername(key);
    const user = users.find((u) => u.id === key || u.username === norm);
    if (!user) return { ok: false, error: "Usuario no encontrado." };

    if (user.hasPassword) {
      const provided = String(password || "");
      if (!provided) return { ok: false, needsPassword: true, error: "Este perfil requiere contraseña o PIN." };
      if (hashPassword(provided, user.id) !== user.pinHash) {
        return { ok: false, error: "Contraseña o PIN incorrecto." };
      }
    }

    user.lastLoginAt = new Date().toISOString();
    saveUsers(users);

    activeUserId = user.id;
    state = progressCache[user.id] || loadLocalProgress(user.id);
    progressCache[user.id] = state;
    saveSession(user.id);
    return { ok: true, user };
  }

  function logout() {
    flushPending();
    activeUserId = null;
    state = defaultProgress();
    saveSession(null);
  }

  function updateActiveUserProfile({ name, color, newPassword, removePassword }) {
    const user = getActiveUser();
    if (!user) return { ok: false, error: "No hay sesión activa." };
    if (name && name.trim()) user.name = name.trim();
    if (color) user.color = color;
    if (removePassword) {
      user.hasPassword = false;
      user.pinHash = "";
    } else if (newPassword && newPassword.trim()) {
      user.hasPassword = true;
      user.pinHash = hashPassword(newPassword.trim(), user.id);
    }
    saveUsers(users);
    return { ok: true, user };
  }

  function deleteUser(userId) {
    const idx = users.findIndex((u) => u.id === userId);
    if (idx === -1) return false;
    users.splice(idx, 1);
    saveUsers(users);
    delete progressCache[userId];
    localStorage.removeItem(USER_DATA_PREFIX + userId);
    pushToApi(`/api/progress/${userId}`, "DELETE");

    if (activeUserId === userId) {
      activeUserId = null;
      state = defaultProgress();
      saveSession(null);
    }
    return true;
  }

  function resetActiveUserProgress() {
    if (!activeUserId) return;
    const keepTheme = state.theme;
    state = defaultProgress();
    state.theme = keepTheme;
    save(true);
  }

  // ==================== PROGRESS METHODS ====================
  function get() { return state; }

  function setTheme(theme) {
    state.theme = theme;
    save(true);
  }

  function setChapterStatus(chapterId, status) {
    state.chapterStatus[chapterId] = status;
    save(true);
  }

  function getChapterStatus(chapterId) {
    return state.chapterStatus[chapterId] || "todo";
  }

  function setChapterNote(chapterId, text) {
    state.chapterNotes[chapterId] = text;
    save(false); // debounced 300ms while typing, flushed on blur/unload
  }

  function recordQuizAttempt(attempt, wrongIds, rightIds, partBreakdown, guessedIds) {
    state.quizHistory.unshift(attempt);
    if (state.quizHistory.length > 30) state.quizHistory.length = 30;

    const missed = new Set(state.missedQuestions);
    wrongIds.forEach((id) => missed.add(id));
    rightIds.forEach((id) => missed.delete(id));
    (guessedIds || []).forEach((id) => missed.add(id));
    state.missedQuestions = Array.from(missed);

    if (partBreakdown) {
      state.partStats = state.partStats || {};
      Object.entries(partBreakdown).forEach(([pid, counts]) => {
        if (!state.partStats[pid]) state.partStats[pid] = { correct: 0, total: 0 };
        state.partStats[pid].correct += counts.correct;
        state.partStats[pid].total += counts.total;
      });
    }
    save(true);
  }

  function clearMissedQuestions() {
    state.missedQuestions = [];
    save(true);
  }

  function rateFlashcard(fcId, rating) {
    const now = Date.now();
    const DAY_MS = 86400000;
    const prev = state.flashcardBoxes[fcId] || { box: 1, reps: 0, intervalDays: 0, easeFactor: 2.5 };
    let reps = prev.reps || 0;
    let ef = prev.easeFactor || 2.5;
    let intervalDays = prev.intervalDays || 0;

    if (rating === 1) {
      reps = 0;
      intervalDays = 0;
      ef = Math.max(1.3, +(ef - 0.2).toFixed(2));
    } else if (rating === 2) {
      reps += 1;
      if (reps === 1) intervalDays = 1;
      else if (reps === 2) intervalDays = 3;
      else intervalDays = Math.max(4, Math.round(intervalDays * ef));
    } else {
      reps += 1;
      ef = Math.min(2.8, +(ef + 0.15).toFixed(2));
      if (reps === 1) intervalDays = 3;
      else if (reps === 2) intervalDays = 7;
      else intervalDays = Math.max(8, Math.round(intervalDays * ef * 1.25));
    }

    state.flashcardBoxes[fcId] = {
      box: rating,
      reps,
      intervalDays,
      easeFactor: ef,
      lastReviewed: now,
      nextReviewAt: intervalDays === 0 ? now : now + intervalDays * DAY_MS
    };
    save(true);
    return state.flashcardBoxes[fcId];
  }

  function isFlashcardDue(fcId) {
    const info = state.flashcardBoxes[fcId];
    if (!info) return true;
    if (info.nextReviewAt) return info.nextReviewAt <= Date.now();
    return (info.box || 1) < 3;
  }

  function markRecallCompleted(kind, id) {
    state.recallStats = state.recallStats || { memoryTablesSolved: [], dragDropSolved: [] };
    const key = kind === "memory" ? "memoryTablesSolved" : "dragDropSolved";
    if (!state.recallStats[key].includes(id)) {
      state.recallStats[key].push(id);
      save(true);
      return true;
    }
    return false;
  }

  function recordDiktaScore(chapterId, correct, total) {
    state.diktaScores = state.diktaScores || {};
    state.diktaScores[chapterId] = {
      correct,
      total,
      date: new Date().toISOString().slice(0, 10)
    };
    save(true);
  }

  function setStudyPlan({ targetDate, hoursPerWeek }) {
    state.studyPlan = {
      targetDate: targetDate || null,
      hoursPerWeek: Math.max(1, Math.min(60, Number(hoursPerWeek) || 8)),
      startDate: state.studyPlan?.startDate || new Date().toISOString().slice(0, 10)
    };
    save(true);
  }

  function setPdfLastPage(pdfPage, volume = 1) {
    state.pdfReading = state.pdfReading || { lastPage: null, lastVolume: 1, bookmarks: [], chapterPages: {} };
    const p = Number(pdfPage);
    const v = Number(volume) || 1;
    if (state.pdfReading.lastPage === p && state.pdfReading.lastVolume === v) return;
    state.pdfReading.lastPage = p;
    state.pdfReading.lastVolume = v;
    save(false);
  }

  function setChapterPdfPage(chapterId, pdfPage) {
    if (!chapterId) return;
    state.pdfReading = state.pdfReading || { lastPage: null, lastVolume: 1, bookmarks: [], chapterPages: {} };
    state.pdfReading.chapterPages = state.pdfReading.chapterPages || {};
    const p = Number(pdfPage);
    if (state.pdfReading.chapterPages[chapterId] === p) return;
    state.pdfReading.chapterPages[chapterId] = p;
    save(false);
  }

  function getChapterPdfPage(chapterId) {
    const map = state.pdfReading?.chapterPages || {};
    return map[chapterId] ? Number(map[chapterId]) : null;
  }

  function togglePdfBookmark(pdfPage, label, bookPage) {
    state.pdfReading = state.pdfReading || { lastPage: null, bookmarks: [] };
    const list = state.pdfReading.bookmarks || [];
    const idx = list.findIndex((b) => b.page === pdfPage);
    let added = false;
    if (idx >= 0) {
      list.splice(idx, 1);
    } else {
      list.push({
        page: pdfPage,
        bookPage: bookPage > 0 ? bookPage : null,
        label: label || `Página PDF ${pdfPage}`,
        createdAt: new Date().toISOString().slice(0, 10)
      });
      list.sort((a, b) => a.page - b.page);
      added = true;
    }
    state.pdfReading.bookmarks = list;
    save(true);
    return added;
  }

  function removePdfBookmark(pdfPage) {
    state.pdfReading = state.pdfReading || { lastPage: null, lastVolume: 1, bookmarks: [], chapterPages: {}, highlights: {} };
    state.pdfReading.bookmarks = (state.pdfReading.bookmarks || []).filter((b) => b.page !== pdfPage);
    save(true);
  }

  function addPdfHighlight(pageKey, item) {
    state.pdfReading = state.pdfReading || { lastPage: null, lastVolume: 1, bookmarks: [], chapterPages: {}, highlights: {} };
    state.pdfReading.highlights = state.pdfReading.highlights || {};
    if (!state.pdfReading.highlights[pageKey]) state.pdfReading.highlights[pageKey] = [];
    const entry = Object.assign({ id: "hl_" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5) }, item);
    state.pdfReading.highlights[pageKey].push(entry);
    save(true);
    return entry;
  }

  function removePdfHighlight(pageKey, hlId) {
    const map = state.pdfReading?.highlights;
    if (!map || !map[pageKey]) return;
    map[pageKey] = map[pageKey].filter((h) => h.id !== hlId);
    if (map[pageKey].length === 0) delete map[pageKey];
    save(true);
  }

  function recordSpeedSubnet(score, bestStreak) {
    state.speedSubnet = state.speedSubnet || { bestScore: 0, bestStreak: 0, gamesPlayed: 0 };
    state.speedSubnet.gamesPlayed += 1;
    let isNewRecord = false;
    if (score > state.speedSubnet.bestScore) {
      state.speedSubnet.bestScore = score;
      isNewRecord = true;
    }
    if (bestStreak > state.speedSubnet.bestStreak) {
      state.speedSubnet.bestStreak = bestStreak;
    }
    save(true);
    return isNewRecord;
  }

  function addCustomFlashcard(partId, front, back) {
    const card = {
      id: "custom_" + Date.now(),
      partId: Number(partId),
      front: front.trim(),
      back: back.trim()
    };
    state.customFlashcards.push(card);
    save(true);
    return card;
  }

  function recordSubnetAttempt(isCorrect) {
    state.subnetStats.solved += 1;
    if (isCorrect) {
      state.subnetStats.correct += 1;
      state.subnetStats.streak += 1;
      if (state.subnetStats.streak > state.subnetStats.bestStreak) {
        state.subnetStats.bestStreak = state.subnetStats.streak;
      }
    } else {
      state.subnetStats.streak = 0;
    }
    save(true);
  }

  function markLabCompleted(labId) {
    if (!state.completedLabs.includes(labId)) {
      state.completedLabs.push(labId);
      save(true);
      return true;
    }
    return false;
  }

  function markMultiLabCompleted(labId) {
    state.multiLabsSolved = state.multiLabsSolved || [];
    if (!state.multiLabsSolved.includes(labId)) {
      state.multiLabsSolved.push(labId);
      save(true);
      return true;
    }
    return false;
  }

  function recordVlsmSolved() {
    state.visualStats = state.visualStats || { vlsmSolved: 0, stpSolved: [], packetSolved: [] };
    state.visualStats.vlsmSolved += 1;
    save(true);
  }

  function markVisualScenarioCompleted(kind, scenarioId) {
    state.visualStats = state.visualStats || { vlsmSolved: 0, stpSolved: [], packetSolved: [] };
    const key = kind === "stp" ? "stpSolved" : "packetSolved";
    if (!state.visualStats[key].includes(scenarioId)) {
      state.visualStats[key].push(scenarioId);
      save(true);
      return true;
    }
    return false;
  }

  function incrementPomodoro() {
    state.pomodorosCompleted += 1;
    save(true);
  }

  function exportJSON() {
    const u = getActiveUser();
    return JSON.stringify(
      {
        format: "ccna-study-hub-user-backup-v1",
        exportedAt: new Date().toISOString(),
        user: u ? { name: u.name, username: u.username } : null,
        progress: state
      },
      null,
      2
    );
  }

  function importJSON(jsonStr) {
    const parsed = JSON.parse(jsonStr);
    const incoming = parsed && parsed.progress ? parsed.progress : parsed;
    state = mergeProgress(incoming);
    save(true);
  }

  return {
    AVATAR_COLORS,
    initFromServer,
    isDbConnected: () => dbConnected,
    onSyncChange,
    flushPending,
    getUsers,
    getActiveUser,
    registerUser,
    loginUser,
    logout,
    updateActiveUserProfile,
    deleteUser,
    resetActiveUserProgress,
    get,
    setTheme,
    setChapterStatus,
    getChapterStatus,
    setChapterNote,
    recordQuizAttempt,
    clearMissedQuestions,
    rateFlashcard,
    isFlashcardDue,
    markRecallCompleted,
    recordDiktaScore,
    setStudyPlan,
    setPdfLastPage,
    setChapterPdfPage,
    getChapterPdfPage,
    togglePdfBookmark,
    removePdfBookmark,
    addPdfHighlight,
    removePdfHighlight,
    recordSpeedSubnet,
    addCustomFlashcard,
    recordSubnetAttempt,
    markLabCompleted,
    markMultiLabCompleted,
    recordVlsmSolved,
    markVisualScenarioCompleted,
    incrementPomodoro,
    exportJSON,
    importJSON
  };
})();
