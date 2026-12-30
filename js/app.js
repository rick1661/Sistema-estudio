// Main Application Controller for CCNA 200-301 Study Hub
window.CCNA_APP = (function () {
  let currentView = "dashboard";
  let selectedChapterId = 1;
  let chapterPartFilter = "all";
  let chapterStatusFilter = "all";
  let globalSearchTerm = "";

  // PDF State (Vol. 1 + Vol. 2)
  let pdfBlobUrl = null;
  let pdfVol2Url = null;
  let pdfIsObjectUrl = false;
  let pdfFileName = null;
  let currentPdfUrlWithPage = null;

  function getPdfPageForChapter(ch) {
    const offset = ch.volume === 2 ? (window.CCNA_DATA.PDF_OFFSET_VOL2 || 46) : window.CCNA_DATA.PDF_OFFSET;
    return ch.bookPage + offset;
  }

  // Quiz Session State
  let quizSession = null;
  let quizTimerHandle = null;

  // Flashcard State
  let fcPartFilter = "all";
  let fcDeck = [];
  let fcIndex = 0;

  // Pomodoro State
  let pomoSeconds = 25 * 60;
  let pomoRunning = false;
  let pomoIsBreak = false;
  let pomoInterval = null;

  function toast(msg) {
    const container = document.getElementById("toast-container");
    if (!container) return;
    const el = document.createElement("div");
    el.className = "toast";
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => el.remove(), 3500);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getPartById(id) {
    return window.CCNA_DATA.PARTS.find((p) => p.id === id);
  }

  function getAllFlashcards() {
    return window.CCNA_DATA.FLASHCARDS.concat(window.CCNA_STATE.get().customFlashcards || []);
  }

  // ==================== NAVIGATION ====================
  function switchView(viewId) {
    currentView = viewId;
    document.querySelectorAll(".view").forEach((v) => v.classList.remove("active"));
    const target = document.getElementById("view-" + viewId);
    if (target) target.classList.add("active");

    document.querySelectorAll(".nav-item").forEach((n) => {
      n.classList.toggle("active", n.dataset.view === viewId);
    });

    const sidebar = document.getElementById("sidebar");
    if (sidebar) sidebar.classList.remove("open");
    window.scrollTo({ top: 0, behavior: "instant" });

    if (viewId === "dashboard") renderDashboard();
    if (viewId === "chapters") renderChaptersView();
    if (viewId === "flashcards") buildFlashcardDeck();
    if (viewId === "quizzes") updateQuizPoolInfo();
  }

  // Study Plan editing toggle
  let editingStudyPlan = false;

  function renderStudyPlanCard() {
    const box = document.getElementById("dashboard-study-plan");
    if (!box) return;
    const st = window.CCNA_STATE.get();
    const plan = st.studyPlan || { targetDate: null, hoursPerWeek: 8, startDate: null };
    const chapters = window.CCNA_DATA.CHAPTERS;
    const pendingChapters = chapters.filter((c) => window.CCNA_STATE.getChapterStatus(c.id) !== "done");
    const doneCount = chapters.length - pendingChapters.length;

    if (!plan.targetDate || editingStudyPlan) {
      const defaultDate = plan.targetDate || new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10);
      box.innerHTML = `
        <p class="muted" style="font-size:0.84rem;margin-bottom:10px;">Define tu fecha objetivo del examen CCNA 200-301 para calcular tu ritmo semanal recomendado.</p>
        <form id="study-plan-form" style="display:flex;flex-direction:column;gap:10px;">
          <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px;">
            <div class="form-group">
              <label for="plan-date-input">Fecha meta del examen</label>
              <input type="date" id="plan-date-input" class="text-input" value="${defaultDate}" required />
            </div>
            <div class="form-group">
              <label for="plan-hours-input">Horas / semana</label>
              <input type="number" id="plan-hours-input" class="text-input" min="1" max="60" value="${plan.hoursPerWeek || 8}" required />
            </div>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="submit" class="btn btn-primary btn-sm">Guardar Plan</button>
            ${plan.targetDate ? `<button type="button" class="btn btn-ghost btn-sm" id="btn-cancel-plan">Cancelar</button>` : ""}
          </div>
        </form>
      `;
      document.getElementById("study-plan-form").addEventListener("submit", (e) => {
        e.preventDefault();
        window.CCNA_STATE.setStudyPlan({
          targetDate: document.getElementById("plan-date-input").value,
          hoursPerWeek: document.getElementById("plan-hours-input").value
        });
        editingStudyPlan = false;
        renderStudyPlanCard();
        toast("📅 Plan de estudio actualizado.");
      });
      const cancelBtn = document.getElementById("btn-cancel-plan");
      if (cancelBtn) cancelBtn.onclick = () => { editingStudyPlan = false; renderStudyPlanCard(); };
      return;
    }

    const todayMs = new Date(new Date().toISOString().slice(0, 10) + "T00:00:00").getTime();
    const targetMs = new Date(plan.targetDate + "T00:00:00").getTime();
    const startMs = new Date((plan.startDate || new Date().toISOString().slice(0, 10)) + "T00:00:00").getTime();
    const daysLeft = Math.max(0, Math.ceil((targetMs - todayMs) / 86400000));
    const weeksLeft = Math.max(1, +(daysLeft / 7).toFixed(1));
    const chPerWeek = pendingChapters.length ? Math.max(1, Math.ceil(pendingChapters.length / weeksLeft)) : 0;
    const remHours = Math.round(pendingChapters.reduce((a, c) => a + c.estMinutes, 0) / 60);

    // Linear pacing comparison
    const totalSpan = Math.max(86400000, targetMs - startMs);
    const elapsed = Math.max(0, Math.min(totalSpan, todayMs - startMs));
    const expectedDone = Math.round((elapsed / totalSpan) * chapters.length);
    const diff = doneCount - expectedDone;
    let pacingPill = `<span class="pill pill-success">🟢 Adelantado / En ruta</span>`;
    if (diff < -1) pacingPill = `<span class="pill pill-danger">🔴 Atrasado (${Math.abs(diff)} caps)</span>`;
    else if (diff === -1) pacingPill = `<span class="pill pill-warn">🟡 A tiempo (justo)</span>`;

    const weeklyTargets = pendingChapters.slice(0, Math.min(4, Math.max(1, chPerWeek)));

    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <span class="muted" style="font-size:0.82rem;">Meta: <strong>${plan.targetDate}</strong> · ${plan.hoursPerWeek}h/sem</span>
        ${pacingPill}
      </div>
      <div class="plan-metrics">
        <div class="plan-metric"><div class="plan-metric-val">${daysLeft}</div><div class="plan-metric-lbl">Días restantes</div></div>
        <div class="plan-metric"><div class="plan-metric-val">${chPerWeek}</div><div class="plan-metric-lbl">Caps / semana</div></div>
        <div class="plan-metric"><div class="plan-metric-val">~${remHours}h</div><div class="plan-metric-lbl">Lectura pend.</div></div>
      </div>
      ${
        weeklyTargets.length
          ? `<div style="font-size:0.8rem;font-weight:700;color:var(--text-muted);margin-top:6px;">Meta sugerida para esta semana:</div>
             <div class="plan-week-list">
               ${weeklyTargets
                 .map(
                   (c) => `<div class="plan-week-item" data-plan-ch="${c.id}">
                     <span><strong>Cap. ${c.id}:</strong> ${escapeHtml(c.titleEs)}</span>
                     <span class="muted">~${c.estMinutes}m →</span>
                   </div>`
                 )
                 .join("")}
             </div>`
          : `<div class="pill pill-success mt-8">🏆 ¡Completaste los 29 capítulos! Enfócate en simulacros y labs CLI.</div>`
      }
    `;

    box.querySelectorAll("[data-plan-ch]").forEach((el) => {
      el.addEventListener("click", () => {
        chapterPartFilter = "all";
        selectedChapterId = Number(el.dataset.planCh);
        switchView("chapters");
      });
    });
  }

  // ==================== DASHBOARD ====================
  function renderDashboard() {
    const st = window.CCNA_STATE.get();
    const chapters = window.CCNA_DATA.CHAPTERS;
    const doneChapters = chapters.filter((c) => window.CCNA_STATE.getChapterStatus(c.id) === "done").length;
    const inProgChapters = chapters.filter((c) => window.CCNA_STATE.getChapterStatus(c.id) === "in_progress").length;

    const allFc = getAllFlashcards();
    const masteredFc = allFc.filter((c) => st.flashcardBoxes[c.id]?.box === 3).length;

    const avgQuiz = st.quizHistory.length
      ? Math.round(st.quizHistory.reduce((acc, h) => acc + (h.correct / h.total) * 100, 0) / st.quizHistory.length)
      : 0;

    // Sidebar badges
    const bCh = document.getElementById("nav-chapters-badge");
    if (bCh) bCh.textContent = `${doneChapters}/${chapters.length}`;
    const bQz = document.getElementById("nav-quiz-badge");
    if (bQz) bQz.textContent = `${window.CCNA_DATA.QUIZZES.length}`;
    const bFc = document.getElementById("nav-fc-badge");
    if (bFc) bFc.textContent = `${allFc.length}`;
    const bCli = document.getElementById("nav-cli-badge");
    if (bCli) bCli.textContent = `${st.completedLabs.length}/${window.CCNA_DATA.CLI_LABS.length}`;

    // KPI Cards
    const pctChapters = Math.round((doneChapters / chapters.length) * 100);
    const kpiHtml = `
      <div class="kpi-card">
        <div class="kpi-label"><span>Capítulos Dominados</span><span>📚</span></div>
        <div class="kpi-value">${doneChapters} <span style="font-size:1rem;color:var(--text-muted)">/ ${chapters.length}</span></div>
        <div class="progress-track"><div class="progress-fill" style="width:${pctChapters}%"></div></div>
        <div class="kpi-sub">${pctChapters}% completado · ${inProgChapters} en progreso</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label"><span>Precisión en Quizzes</span><span>🎯</span></div>
        <div class="kpi-value">${avgQuiz}%</div>
        <div class="kpi-sub">${st.quizHistory.length} intentos · ${st.missedQuestions.length} por repasar</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label"><span>Flashcards Dominadas</span><span>🗂️</span></div>
        <div class="kpi-value">${masteredFc} <span style="font-size:1rem;color:var(--text-muted)">/ ${allFc.length}</span></div>
        <div class="kpi-sub">Repetición espaciada activa</div>
      </div>
      <div class="kpi-card">
        <div class="kpi-label"><span>Labs CLI y Subnetting</span><span>💻</span></div>
        <div class="kpi-value">${st.completedLabs.length}/${window.CCNA_DATA.CLI_LABS.length}</div>
        <div class="kpi-sub">Subnetting: ${st.subnetStats.correct}/${st.subnetStats.solved} · Racha: ${st.studyStreak || 1} día(s)</div>
      </div>
    `;
    document.getElementById("dashboard-kpis").innerHTML = kpiHtml;

    // Parts Breakdown
    const partsHtml = window.CCNA_DATA.PARTS.map((part) => {
      const partChs = chapters.filter((c) => c.partId === part.id);
      const partDone = partChs.filter((c) => window.CCNA_STATE.getChapterStatus(c.id) === "done").length;
      const pct = Math.round((partDone / partChs.length) * 100);
      return `
        <div class="part-row" data-part-jump="${part.id}">
          <div class="part-row-head">
            <div class="part-row-title">
              <span class="part-color-dot" style="background:${part.color}"></span>
              <span>Parte ${part.roman}: ${part.titleEs}</span>
            </div>
            <span class="muted">${partDone}/${partChs.length} caps (${pct}%)</span>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%;background:${part.color}"></div>
          </div>
        </div>
      `;
    }).join("");
    const partsContainer = document.getElementById("dashboard-parts-list");
    partsContainer.innerHTML = partsHtml;
    partsContainer.querySelectorAll(".part-row").forEach((row) => {
      row.addEventListener("click", () => {
        chapterPartFilter = Number(row.dataset.partJump);
        const firstCh = chapters.find((c) => c.partId === chapterPartFilter);
        if (firstCh) selectedChapterId = firstCh.id;
        switchView("chapters");
      });
    });

    // Continue reading PDF button in Dashboard header
    const contBtn = document.getElementById("btn-continue-pdf");
    const lastPdf = st.pdfReading?.lastPage;
    const lastVol = st.pdfReading?.lastVolume || 1;
    if (contBtn) {
      if (lastPdf) {
        const off = lastVol === 2 ? (window.CCNA_DATA.PDF_OFFSET_VOL2 || 46) : window.CCNA_DATA.PDF_OFFSET;
        const bookP = lastPdf - off;
        contBtn.textContent = `📖 Continuar lectura (Vol.${lastVol} p. ${bookP > 0 ? bookP : lastPdf})`;
        contBtn.classList.remove("hidden");
        contBtn.onclick = () => {
          const chs = window.CCNA_DATA.CHAPTERS.filter((c) => (c.volume || 1) === lastVol);
          const matchCh = chs.find((c) => {
            const r = window.CCNA_DATA.getChapterPageRange(c);
            return r && lastPdf >= r.startPdf && lastPdf <= r.endPdf;
          });
          openPdfAtPage(lastPdf, `Continuar lectura`, bookP > 0 ? bookP : lastPdf, lastVol, matchCh ? matchCh.id : null);
        };
      } else {
        contBtn.classList.add("hidden");
      }
    }

    // Domain Heatmap (real quiz accuracy per Part)
    const hmEl = document.getElementById("dashboard-heatmap");
    if (hmEl) {
      const pStats = st.partStats || {};
      hmEl.innerHTML = window.CCNA_DATA.PARTS.map((part) => {
        const ps = pStats[part.id];
        let cls = "";
        let scoreLabel = "Sin datos";
        let subLabel = "Haz un quiz";
        if (ps && ps.total > 0) {
          const pct = Math.round((ps.correct / ps.total) * 100);
          scoreLabel = `${pct}%`;
          subLabel = `${ps.correct}/${ps.total} aciertos`;
          cls = pct >= 85 ? "hm-strong" : pct >= 65 ? "hm-mid" : "hm-weak";
        }
        return `
          <div class="heatmap-tile ${cls}" data-hm-part="${part.id}" title="Practicar Parte ${part.roman}: ${part.titleEs}">
            <div class="hm-part">Parte ${part.roman}</div>
            <div class="hm-title">${escapeHtml(part.titleEs)}</div>
            <div class="hm-score">${scoreLabel}</div>
            <div class="muted" style="font-size:0.74rem;">${subLabel}</div>
          </div>
        `;
      }).join("");

      hmEl.querySelectorAll(".heatmap-tile").forEach((tile) => {
        tile.addEventListener("click", () => {
          switchView("quizzes");
          startQuiz({ part: tile.dataset.hmPart, mode: "study", count: 10 });
        });
      });
    }

    // Badges & Multi-User Ranking
    const badgesEl = document.getElementById("dashboard-badges-area");
    const badgesCountEl = document.getElementById("dashboard-badges-count");
    const rankEl = document.getElementById("dashboard-ranking-area");
    if (badgesEl) {
      const partBadges = window.CCNA_DATA.PARTS.map((p) => {
        const pChs = chapters.filter((c) => c.partId === p.id);
        const done = pChs.length > 0 && pChs.every((c) => window.CCNA_STATE.getChapterStatus(c.id) === "done");
        return { icon: done ? "🏅" : "🔒", label: p.volume === 2 ? p.roman : `Parte ${p.roman}`, title: `Dominar todos los capítulos de ${p.titleEs}`, unlocked: done };
      });
      const extraBadges = [
        {
          icon: (st.speedSubnet?.bestScore || 0) >= 60 || (st.visualStats?.vlsmSolved || 0) >= 1 ? "⚡" : "🔒",
          label: "Maestro Subnetting",
          title: "Logra ≥60 pts en Speed 60s o resuelve 1 reto VLSM",
          unlocked: (st.speedSubnet?.bestScore || 0) >= 60 || (st.visualStats?.vlsmSolved || 0) >= 1
        },
        {
          icon: (st.completedLabs || []).some((id) => id.startsWith("tlab")) ? "🔧" : "🔒",
          label: "Ingeniero Troubleshooting",
          title: "Resuelve al menos 1 laboratorio CLI de Red Rota",
          unlocked: (st.completedLabs || []).some((id) => id.startsWith("tlab"))
        }
      ];
      const allBadges = partBadges.concat(extraBadges);
      const unlockedCount = allBadges.filter((b) => b.unlocked).length;
      if (badgesCountEl) badgesCountEl.textContent = `${unlockedCount}/${allBadges.length}`;
      badgesEl.innerHTML = `<div class="badges-grid">${allBadges
        .map((b) => `<span class="badge-chip ${b.unlocked ? "unlocked" : ""}" title="${escapeHtml(b.title)}">${b.icon} ${escapeHtml(b.label)}</span>`)
        .join("")}</div>`;
    }

    if (rankEl) {
      const allUsers = window.CCNA_STATE.getUsers();
      const activeU = window.CCNA_STATE.getActiveUser();
      const scored = allUsers
        .map((u) => {
          const score =
            u.stats.doneChapters * 20 +
            u.stats.labsDone * 25 +
            Math.round(u.stats.avgQuiz * 0.5) +
            Math.round((u.stats.speedBest || 0) * 0.5) +
            u.stats.streak * 10;
          return { ...u, rankScore: score };
        })
        .sort((a, b) => b.rankScore - a.rankScore);

      const medals = ["🥇", "🥈", "🥉"];
      rankEl.innerHTML = `
        <div style="font-size:0.8rem;font-weight:700;color:var(--text-muted);">🏆 Comparativa entre Perfiles (${scored.length})</div>
        <div class="ranking-list">
          ${scored
            .map(
              (u, i) => `<div class="ranking-row ${activeU && activeU.id === u.id ? "me" : ""}">
                <div style="display:flex;align-items:center;gap:8px;min-width:0;">
                  <span>${medals[i] || `#${i + 1}`}</span>
                  <strong>${escapeHtml(u.name)}</strong>
                  <span class="muted" style="font-size:0.76rem;">📚 ${u.stats.doneChapters}/${chapters.length} · 💻 ${u.stats.labsDone}/${window.CCNA_DATA.CLI_LABS.length} · ⚡ ${u.stats.speedBest || 0}pts</span>
                </div>
                <span class="pill mono">${u.rankScore} XP</span>
              </div>`
            )
            .join("")}
        </div>
      `;
    }

    // Daily Review Queue (SM-2 Flashcards + Missed/Weak Quiz + Memory Table)
    const dailyEl = document.getElementById("dashboard-daily-review");
    if (dailyEl) {
      const dueFcCount = allFc.filter((c) => window.CCNA_STATE.isFlashcardDue(c.id)).length;
      const missedCount = (st.missedQuestions || []).length;
      const mtSolved = (st.recallStats?.memoryTablesSolved || []).length;
      const ddSolved = (st.recallStats?.dragDropSolved || []).length;

      // Find weakest part in heatmap if no missed questions
      let weakestPart = null;
      const pStats = st.partStats || {};
      let minPct = 101;
      Object.entries(pStats).forEach(([pid, ps]) => {
        if (ps.total > 0) {
          const pct = (ps.correct / ps.total) * 100;
          if (pct < minPct) { minPct = pct; weakestPart = Number(pid); }
        }
      });

      dailyEl.innerHTML = `
        <div class="daily-review-list">
          <div class="daily-row">
            <div>
              <strong>🗂️ ${dueFcCount} flashcards vencidas hoy</strong>
              <div class="muted" style="font-size:0.76rem;">Algoritmo SM-2 · intervalos por fecha</div>
            </div>
            <button class="btn btn-primary btn-xs" id="btn-daily-fc">Repasar</button>
          </div>
          <div class="daily-row">
            <div>
              <strong>📝 ${missedCount > 0 ? `${missedCount} preguntas falladas / adivinadas` : weakestPart ? `Reforzar Parte ${getPartById(weakestPart).roman}` : "Quiz diario rápido (10 preg.)"}</strong>
              <div class="muted" style="font-size:0.76rem;">Combate la curva del olvido</div>
            </div>
            <button class="btn btn-secondary btn-xs" id="btn-daily-quiz">Practicar</button>
          </div>
          <div class="daily-row">
            <div>
              <strong>✍️ Memory Tables (${mtSolved}/4) · Drag & Drop (${ddSolved}/6)</strong>
              <div class="muted" style="font-size:0.76rem;">Recuerdo activo estilo examen CCNA</div>
            </div>
            <button class="btn btn-secondary btn-xs" id="btn-daily-mt">Abrir</button>
          </div>
        </div>
      `;

      document.getElementById("btn-daily-fc").onclick = () => {
        fcPartFilter = "all";
        document.getElementById("fc-only-due").checked = true;
        switchView("flashcards");
      };
      document.getElementById("btn-daily-quiz").onclick = () => {
        switchView("quizzes");
        switchQuizMainTab("standard");
        if (missedCount > 0) startQuiz({ part: "all", mode: "missed", count: Math.min(10, missedCount) });
        else if (weakestPart) startQuiz({ part: String(weakestPart), mode: "study", count: 10 });
        else startQuiz({ part: "all", mode: "study", count: 10 });
      };
      document.getElementById("btn-daily-mt").onclick = () => {
        switchView("reference");
        document.querySelectorAll("#ref-tabs .tab-btn").forEach((b) => b.classList.toggle("active", b.dataset.reftab === "memory-tables"));
        renderReferenceTab("memory-tables");
      };
    }

    renderStudyPlanCard();

    // Next Recommended Chapter
    const nextCh =
      chapters.find((c) => window.CCNA_STATE.getChapterStatus(c.id) === "in_progress") ||
      chapters.find((c) => window.CCNA_STATE.getChapterStatus(c.id) === "todo") ||
      chapters[0];
    const nextPart = getPartById(nextCh.partId);
    const range = window.CCNA_DATA.getChapterPageRange(nextCh);
    const startPdfPage = range ? range.startPdf : getPdfPageForChapter(nextCh);
    const savedNextPdf = window.CCNA_STATE.getChapterPdfPage(nextCh.id);
    const resumePdfPage = savedNextPdf && savedNextPdf > startPdfPage ? savedNextPdf : startPdfPage;

    document.getElementById("dashboard-next-step").innerHTML = `
      <div class="next-step-box">
        <span class="pill">${nextPart.volume === 2 ? `Vol.2 ${nextPart.roman}` : `Parte ${nextPart.roman}`} · Capítulo ${nextCh.volChapter || nextCh.id}</span>
        <h3>${nextCh.titleEs}</h3>
        <p class="muted">${nextCh.title} · Libro p. ${range.startBook}–${range.endBook} (PDF p. ${range.startPdf}–${range.endPdf}) · ~${nextCh.estMinutes} min</p>
        <div class="next-step-actions">
          <button class="btn btn-primary btn-sm" id="btn-go-next-ch">Estudiar Capítulo</button>
          <button class="btn btn-secondary btn-sm" id="btn-open-next-pdf">${savedNextPdf && savedNextPdf > startPdfPage ? `📖 Continuar PDF (p. ${resumePdfPage})` : `📖 Abrir en PDF (p. ${startPdfPage}–${range.endPdf})`}</button>
        </div>
      </div>
    `;
    document.getElementById("btn-go-next-ch").onclick = () => {
      chapterPartFilter = "all";
      selectedChapterId = nextCh.id;
      switchView("chapters");
    };
    document.getElementById("btn-open-next-pdf").onclick = () => openPdfAtPage(resumePdfPage, `Capítulo ${nextCh.id}: ${nextCh.titleEs}`, nextCh.bookPage, nextCh.volume || 1, nextCh.id);

    // Recent Quizzes
    const recentEl = document.getElementById("dashboard-recent-quizzes");
    if (!st.quizHistory.length) {
      recentEl.innerHTML = `<p class="muted">Aún no has realizado ningún examen. ¡Inicia un Quiz Rápido para diagnosticar tu nivel!</p>`;
    } else {
      const modeNames = { exam: "Examen CCNA", strict: "Examen Estricto", show: "Salidas IOS", multi: "Elige 2", missed: "Repaso", study: "Estudio" };
      recentEl.innerHTML = st.quizHistory
        .slice(0, 5)
        .map((h) => {
          const pct = Math.round((h.correct / h.total) * 100);
          return `
            <div class="history-item">
              <div>
                <strong>${escapeHtml(h.partLabel)}</strong>
                <div class="muted" style="font-size:0.78rem;">${h.date} · ${modeNames[h.mode] || "Estudio"}</div>
              </div>
              <span class="pill ${pct >= 80 ? "pill-success" : pct >= 60 ? "pill-warn" : "pill-danger"}">
                ${h.correct}/${h.total} (${pct}%)
              </span>
            </div>
          `;
        })
        .join("");
    }
  }

  // ==================== CHAPTERS VIEW ====================
  function renderChaptersView() {
    // Part filter chips
    const chipsBox = document.getElementById("chapters-part-filters");
    chipsBox.innerHTML =
      `<button class="chip ${chapterPartFilter === "all" ? "active" : ""}" data-pf="all">Todas (${window.CCNA_DATA.CHAPTERS.length})</button>` +
      window.CCNA_DATA.PARTS.map(
        (p) => `<button class="chip ${chapterPartFilter === p.id ? "active" : ""}" data-pf="${p.id}">${p.volume === 2 ? p.roman : `Parte ${p.roman}`}</button>`
      ).join("");

    chipsBox.querySelectorAll(".chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        chapterPartFilter = btn.dataset.pf === "all" ? "all" : Number(btn.dataset.pf);
        renderChaptersView();
      });
    });

    const term = globalSearchTerm.toLowerCase();
    const filtered = window.CCNA_DATA.CHAPTERS.filter((ch) => {
      if (chapterPartFilter !== "all" && ch.partId !== chapterPartFilter) return false;
      if (chapterStatusFilter !== "all" && window.CCNA_STATE.getChapterStatus(ch.id) !== chapterStatusFilter) return false;
      if (term) {
        const hay = `${ch.id} ${ch.title} ${ch.titleEs} ${ch.summary} ${ch.keyPoints.join(" ")} ${ch.commands.join(" ")}`.toLowerCase();
        return hay.includes(term);
      }
      return true;
    });

    const listEl = document.getElementById("chapters-list");
    if (!filtered.length) {
      listEl.innerHTML = `<div class="empty-state"><p>No hay capítulos que coincidan con el filtro.</p></div>`;
    } else {
      const statusLabels = { todo: "Pendiente", in_progress: "En progreso", done: "Dominado" };
      const diktaMap = window.CCNA_STATE.get().diktaScores || {};
      listEl.innerHTML = filtered
        .map((ch) => {
          const st = window.CCNA_STATE.getChapterStatus(ch.id);
          const part = getPartById(ch.partId);
          const dk = diktaMap[ch.id];
          const rg = window.CCNA_DATA.getChapterPageRange(ch);
          const savedPg = window.CCNA_STATE.getChapterPdfPage(ch.id);
          let readPct = 0;
          if (savedPg && rg && savedPg >= rg.startPdf) {
            readPct = Math.min(100, Math.round(((Math.min(savedPg, rg.endPdf) - rg.startPdf + 1) / rg.pageCount) * 100));
          } else if (st === "done") {
            readPct = 100;
          }
          return `
            <div class="chapter-card ${ch.id === selectedChapterId ? "selected" : ""}" data-cid="${ch.id}">
              <div class="chapter-card-top">
                <span>${part.volume === 2 ? part.roman : `Parte ${part.roman}`} · Cap. ${ch.volChapter || ch.id} · Lib. p. ${rg.startBook}–${rg.endBook} (PDF ${rg.startPdf}–${rg.endPdf})${dk ? ` · 🎯 ${dk.correct}/${dk.total}` : ""}</span>
                <span class="status-pill status-${st}">${statusLabels[st]}</span>
              </div>
              <div class="chapter-card-title">${escapeHtml(ch.titleEs)}</div>
              <div class="chapter-card-en">${escapeHtml(ch.title)}</div>
              <div class="chapter-read-row">
                <div class="progress-track chapter-read-track">
                  <div class="progress-fill" style="width:${readPct}%;background:${readPct === 100 ? "var(--success)" : "var(--primary)"}"></div>
                </div>
                <span class="chapter-read-pct mono ${readPct > 0 ? "has-progress" : ""}">${readPct}% leído</span>
              </div>
            </div>
          `;
        })
        .join("");

      listEl.querySelectorAll(".chapter-card").forEach((card) => {
        card.addEventListener("click", () => {
          selectedChapterId = Number(card.dataset.cid);
          renderChaptersView();
        });
      });
    }

    renderChapterDetail(selectedChapterId);
  }

  function renderChapterDetail(chapterId) {
    const ch = window.CCNA_DATA.CHAPTERS.find((c) => c.id === chapterId);
    const detail = document.getElementById("chapter-detail");
    if (!ch || !detail) return;

    const part = getPartById(ch.partId);
    const rg = window.CCNA_DATA.getChapterPageRange(ch);
    const pdfPage = rg ? rg.startPdf : getPdfPageForChapter(ch);
    const savedChapterPage = window.CCNA_STATE.getChapterPdfPage(ch.id);
    const hasProgressInCh = Boolean(savedChapterPage && savedChapterPage > pdfPage && (!rg || savedChapterPage <= rg.endPdf));
    const resumePage = hasProgressInCh ? savedChapterPage : pdfPage;
    const status = window.CCNA_STATE.getChapterStatus(ch.id);
    let chPct = 0;
    if (savedChapterPage && rg && savedChapterPage >= rg.startPdf) {
      chPct = Math.min(100, Math.round(((Math.min(savedChapterPage, rg.endPdf) - rg.startPdf + 1) / rg.pageCount) * 100));
    } else if (status === "done") {
      chPct = 100;
    }
    const pagesReadInCh = savedChapterPage && rg && savedChapterPage >= rg.startPdf
      ? Math.min(rg.pageCount, Math.min(savedChapterPage, rg.endPdf) - rg.startPdf + 1)
      : (status === "done" && rg ? rg.pageCount : 0);
    const savedNote = window.CCNA_STATE.get().chapterNotes[ch.id] || "";
    const diktaPrev = (window.CCNA_STATE.get().diktaScores || {})[ch.id];
    const chapterQuestions = window.CCNA_DATA.QUIZZES.filter((q) => q.chapterId === ch.id && !q.multi).slice(0, 3);

    detail.innerHTML = `
      <div class="detail-header">
        <div>
          <span class="pill" style="background:${part.color}22;color:${part.color};">${part.volume === 2 ? `Vol. 2 · ${part.roman}` : `Parte ${part.roman}`}: ${part.titleEs}</span>
          <h2 style="margin-top:8px;font-size:1.3rem;">Capítulo ${ch.volChapter || ch.id}: ${escapeHtml(ch.titleEs)}</h2>
          <div class="muted">${escapeHtml(ch.title)} · 📖 Libro p. <strong>${rg.startBook}–${rg.endBook}</strong> · PDF p. <strong>${rg.startPdf}–${rg.endPdf}</strong> (${rg.pageCount} págs.) · ⏱️ ~${ch.estMinutes} min</div>
          <div class="chapter-detail-progress">
            <div class="progress-track" style="flex:1;max-width:260px;height:7px;">
              <div class="progress-fill" style="width:${chPct}%;background:${chPct === 100 ? "var(--success)" : "var(--primary)"}"></div>
            </div>
            <span class="mono" style="font-size:0.8rem;font-weight:700;color:${chPct === 100 ? "var(--success)" : "var(--primary)"};">${chPct}% leído</span>
            <span class="muted" style="font-size:0.78rem;">(${pagesReadInCh}/${rg.pageCount} págs.${hasProgressInCh ? ` · PDF p. ${resumePage}` : ""})</span>
          </div>
        </div>
        <div style="display:flex;flex-direction:column;gap:8px;align-items:flex-end;">
          <div class="status-selector">
            <button class="btn btn-xs ${status === "todo" ? "btn-primary" : "btn-ghost"}" data-set-st="todo">Pendiente</button>
            <button class="btn btn-xs ${status === "in_progress" ? "btn-warn-soft" : "btn-ghost"}" data-set-st="in_progress">En progreso</button>
            <button class="btn btn-xs ${status === "done" ? "btn-success-soft" : "btn-ghost"}" data-set-st="done">✓ Dominado</button>
          </div>
          <div style="display:flex;gap:6px;flex-wrap:wrap;">
            <button class="btn btn-xs ${hasProgressInCh ? "btn-primary" : "btn-secondary"}" id="btn-ch-pdf">${hasProgressInCh ? `📖 Continuar PDF (p. ${resumePage} de ${rg.startPdf}–${rg.endPdf})` : `📖 Ver en PDF (p. ${rg.startPdf}–${rg.endPdf})`}</button>
            ${hasProgressInCh ? `<button class="btn btn-xs btn-ghost" id="btn-ch-pdf-start" title="Abrir desde el inicio del capítulo (p. ${rg.startPdf})">↺ Inicio (${rg.startPdf})</button>` : ""}
            <button class="btn btn-xs btn-secondary" id="btn-ch-quiz">📝 Quiz ${part.volume === 2 ? part.roman : `Parte ${part.roman}`}</button>
            <button class="btn btn-xs btn-secondary" id="btn-ch-fc">🗂️ Flashcards</button>
          </div>
        </div>
      </div>

      <div class="detail-section">
        <div class="dikta-box" id="chapter-dikta-box">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;flex-wrap:wrap;">
            <div>
              <strong>🎯 Mini-Diagnóstico DIKTA ("Do I Know This Already?")</strong>
              <div class="muted" style="font-size:0.82rem;">${
                diktaPrev
                  ? `Último resultado: <strong>${diktaPrev.correct}/${diktaPrev.total}</strong> (${diktaPrev.date}) — método oficial de Wendell Odom.`
                  : "Evalúa en 1 minuto si ya dominas este capítulo o necesitas leerlo a fondo."
              }</div>
            </div>
            <button class="btn btn-primary btn-xs" id="btn-start-dikta">▶ Iniciar DIKTA (${chapterQuestions.length} preg.)</button>
          </div>
          <div id="chapter-dikta-body" class="hidden mt-8"></div>
        </div>
      </div>

      <div class="detail-section">
        <h3>Resumen del Capítulo</h3>
        <p>${escapeHtml(ch.summary)}</p>
      </div>

      <div class="detail-section">
        <h3>Conceptos Clave Obligatorios</h3>
        <ul class="bullet-list">
          ${ch.keyPoints.map((kp) => `<li>${escapeHtml(kp)}</li>`).join("")}
        </ul>
      </div>

      <div class="detail-section">
        <h3>⚠️ Consejos y Trampas del Examen CCNA 200-301</h3>
        <div class="exam-tip-box">
          <ul class="bullet-list">
            ${ch.examTips.map((tip) => `<li>${escapeHtml(tip)}</li>`).join("")}
          </ul>
        </div>
      </div>

      ${
        ch.commands && ch.commands.length
          ? `<div class="detail-section">
              <h3>💻 Comandos Cisco IOS Clave</h3>
              <div class="code-block"><button class="btn btn-xs btn-secondary code-copy-btn" id="btn-copy-cmds">Copiar</button>${escapeHtml(ch.commands.join("\n"))}</div>
            </div>`
          : ""
      }

      <div class="detail-section">
        <h3>🗒️ Mis Notas de Estudio (Guardado automático)</h3>
        <textarea id="chapter-note-input" class="textarea-input" style="width:100%;" rows="4" placeholder="Escribe tus resúmenes, dudas o mnemotecnias para el Capítulo ${ch.id}...">${escapeHtml(savedNote)}</textarea>
      </div>
    `;

    detail.querySelectorAll("[data-set-st]").forEach((btn) => {
      btn.addEventListener("click", () => {
        window.CCNA_STATE.setChapterStatus(ch.id, btn.dataset.setSt);
        renderChaptersView();
        renderDashboard();
        toast(`Capítulo ${ch.id} marcado como "${btn.textContent.trim()}".`);
      });
    });

    document.getElementById("btn-ch-pdf").onclick = () =>
      openPdfAtPage(resumePage, `${ch.volume === 2 ? "Vol.2 " : ""}Capítulo ${ch.volChapter || ch.id}: ${ch.titleEs}`, ch.bookPage, ch.volume || 1, ch.id);

    const startPdfBtn = document.getElementById("btn-ch-pdf-start");
    if (startPdfBtn) {
      startPdfBtn.onclick = () =>
        openPdfAtPage(pdfPage, `${ch.volume === 2 ? "Vol.2 " : ""}Capítulo ${ch.volChapter || ch.id}: ${ch.titleEs}`, ch.bookPage, ch.volume || 1, ch.id);
    }

    document.getElementById("btn-ch-quiz").onclick = () => {
      document.getElementById("quiz-part-select").value = String(ch.partId);
      document.getElementById("quiz-mode-select").value = "study";
      switchView("quizzes");
      startQuiz();
    };

    document.getElementById("btn-ch-fc").onclick = () => {
      fcPartFilter = ch.partId;
      switchView("flashcards");
    };

    const copyBtn = document.getElementById("btn-copy-cmds");
    if (copyBtn) {
      copyBtn.onclick = () => {
        navigator.clipboard?.writeText(ch.commands.join("\n"));
        toast("Comandos copiados al portapapeles.");
      };
    }

    const noteArea = document.getElementById("chapter-note-input");
    noteArea.addEventListener("input", () => {
      window.CCNA_STATE.setChapterNote(ch.id, noteArea.value);
    });
    noteArea.addEventListener("blur", () => {
      window.CCNA_STATE.flushPending();
    });

    // Inline DIKTA Mini-Diagnostic
    const startDiktaBtn = document.getElementById("btn-start-dikta");
    const diktaBody = document.getElementById("chapter-dikta-body");
    if (startDiktaBtn && diktaBody) {
      startDiktaBtn.onclick = () => {
        diktaBody.classList.remove("hidden");
        startDiktaBtn.classList.add("hidden");
        diktaBody.innerHTML = `
          <form id="dikta-form">
            ${chapterQuestions
              .map(
                (q, qi) => `
                <div class="dikta-q">
                  <div style="font-weight:650;font-size:0.88rem;">${qi + 1}. ${escapeHtml(q.question)}</div>
                  ${q.codeOutput ? `<div class="quiz-code-output" style="margin:6px 0;font-size:0.76rem;">${escapeHtml(q.codeOutput)}</div>` : ""}
                  ${q.options
                    .map(
                      (opt, oi) => `
                      <label class="dikta-opt">
                        <input type="radio" name="dk_${qi}" value="${oi}" required />
                        <span>${escapeHtml(opt)}</span>
                      </label>
                    `
                    )
                    .join("")}
                </div>
              `
              )
              .join("")}
            <div style="display:flex;gap:8px;margin-top:10px;">
              <button type="submit" class="btn btn-primary btn-sm">✓ Calificar DIKTA</button>
              <button type="button" class="btn btn-ghost btn-sm" id="btn-cancel-dikta">Cancelar</button>
            </div>
          </form>
        `;
        document.getElementById("btn-cancel-dikta").onclick = () => {
          diktaBody.classList.add("hidden");
          startDiktaBtn.classList.remove("hidden");
        };
        document.getElementById("dikta-form").addEventListener("submit", (e) => {
          e.preventDefault();
          let hits = 0;
          const detailsHtml = chapterQuestions
            .map((q, qi) => {
              const sel = Number(document.querySelector(`input[name="dk_${qi}"]:checked`).value);
              const ok = sel === q.answer;
              if (ok) hits++;
              return `<div style="font-size:0.82rem;margin-top:6px;">
                <strong>${qi + 1}. ${ok ? "✅" : "❌"}</strong> ${escapeHtml(q.explanation)}
              </div>`;
            })
            .join("");

          window.CCNA_STATE.recordDiktaScore(ch.id, hits, chapterQuestions.length);
          let rec = "";
          let pillCls = "pill-danger";
          if (hits === chapterQuestions.length) {
            pillCls = "pill-success";
            rec = `✅ ¡Dominas este capítulo (${hits}/${chapterQuestions.length})! Según el método de Wendell Odom, puedes hacer lectura rápida de las tablas clave y pasar a práctica.`;
          } else if (hits >= Math.ceil(chapterQuestions.length * 0.6)) {
            pillCls = "pill-warn";
            rec = `🟡 Nivel base sólido (${hits}/${chapterQuestions.length}). Repasa el resumen, los comandos IOS y las trampas de examen antes de marcarlo dominado.`;
          } else {
            rec = `🔴 Resultado ${hits}/${chapterQuestions.length}. Te conviene leer el capítulo a fondo en tu CCNA.pdf (pág. PDF ${pdfPage}) y reforzar sus flashcards.`;
          }

          diktaBody.innerHTML = `
            <div class="pill ${pillCls}" style="white-space:normal;">${rec}</div>
            <div class="mt-8">${detailsHtml}</div>
            <div style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
              ${hits === chapterQuestions.length ? `<button class="btn btn-success-soft btn-xs" id="btn-dikta-mark-done">✓ Marcar Cap. ${ch.id} como Dominado</button>` : ""}
              <button class="btn btn-ghost btn-xs" id="btn-dikta-retry">Repetir DIKTA</button>
            </div>
          `;
          const mdBtn = document.getElementById("btn-dikta-mark-done");
          if (mdBtn) {
            mdBtn.onclick = () => {
              window.CCNA_STATE.setChapterStatus(ch.id, "done");
              renderChaptersView();
              renderDashboard();
              toast(`Capítulo ${ch.id} marcado como Dominado.`);
            };
          }
          document.getElementById("btn-dikta-retry").onclick = () => renderChapterDetail(ch.id);
          renderDashboard();
        });
      };
    }
  }

  // ==================== QUIZZES ENGINE ====================
  function switchQuizMainTab(tab) {
    document.querySelectorAll("#quiz-main-tabs .tab-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.qtab === tab);
    });
    document.querySelectorAll(".quiz-main-panel").forEach((p) => p.classList.remove("active"));
    document.getElementById("quiz-panel-" + tab)?.classList.add("active");
    if (tab === "dragdrop" && window.CCNA_RECALL) {
      window.CCNA_RECALL.renderDragDrop(document.getElementById("quiz-dragdrop-area"));
    }
  }

  function initQuizControls() {
    document.querySelectorAll("#quiz-main-tabs .tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchQuizMainTab(btn.dataset.qtab));
    });
    const sel = document.getElementById("quiz-part-select");
    sel.innerHTML =
      `<option value="all">Todas las Partes (Volumen 1 + Volumen 2 · 100% CCNA)</option>` +
      window.CCNA_DATA.PARTS.map((p) => `<option value="${p.id}">${p.volume === 2 ? p.roman : `Parte ${p.roman}`}: ${p.titleEs}</option>`).join("");

    sel.addEventListener("change", updateQuizPoolInfo);
    document.getElementById("quiz-mode-select").addEventListener("change", updateQuizPoolInfo);
    document.getElementById("btn-start-quiz").addEventListener("click", () => startQuiz());
    document.getElementById("btn-clear-missed").addEventListener("click", () => {
      window.CCNA_STATE.clearMissedQuestions();
      updateQuizPoolInfo();
      toast("Lista de preguntas falladas limpiada.");
    });

    updateQuizPoolInfo();
    renderQuizHistory();
  }

  function getFilteredQuizPool() {
    const partVal = document.getElementById("quiz-part-select").value;
    const mode = document.getElementById("quiz-mode-select").value;
    const missed = window.CCNA_STATE.get().missedQuestions;

    return window.CCNA_DATA.QUIZZES.filter((q) => {
      if (partVal !== "all" && q.partId !== Number(partVal)) return false;
      if (mode === "missed" && !missed.includes(q.id)) return false;
      if (mode === "show" && q.tag !== "show-output") return false;
      if (mode === "multi" && !q.multi) return false;
      return true;
    });
  }

  function isQuestionCorrect(q, ans) {
    if (q.multi) {
      if (!Array.isArray(ans) || ans.length !== q.answer.length) return false;
      const a = ans.slice().sort((x, y) => x - y);
      const b = q.answer.slice().sort((x, y) => x - y);
      return a.every((v, i) => v === b[i]);
    }
    return ans === q.answer;
  }

  function updateQuizPoolInfo() {
    const pool = getFilteredQuizPool();
    const info = document.getElementById("quiz-pool-info");
    if (info) info.textContent = `${pool.length} preguntas disponibles con estos filtros`;
    renderQuizHistory();
  }

  function shuffle(arr) {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  function startQuiz(overrideConfig) {
    if (overrideConfig && !(overrideConfig instanceof Event)) {
      document.getElementById("quiz-part-select").value = overrideConfig.part || "all";
      document.getElementById("quiz-mode-select").value = overrideConfig.mode || "study";
      document.getElementById("quiz-count-select").value = String(overrideConfig.count || 10);
    }

    const pool = getFilteredQuizPool();
    if (!pool.length) {
      toast("No hay preguntas disponibles para ese filtro (ej. no tienes preguntas falladas pendientes).");
      return;
    }

    const count = Math.min(pool.length, Number(document.getElementById("quiz-count-select").value));
    const mode = document.getElementById("quiz-mode-select").value;
    const partSel = document.getElementById("quiz-part-select");
    const partLabel = partSel.options[partSel.selectedIndex].text;

    quizSession = {
      questions: shuffle(pool).slice(0, count),
      answers: {},
      checked: {},      // { [qId]: true } for multi-select check in study mode
      guessed: {},      // { [qId]: true } metacognition confidence flag
      idx: 0,
      mode,
      partLabel,
      secondsLeft: mode === "strict" ? count * 72 : mode === "exam" ? count * 75 : 0
    };

    document.getElementById("quiz-setup-panel").classList.add("hidden");
    document.getElementById("quiz-result-panel").classList.add("hidden");
    document.getElementById("quiz-active-panel").classList.remove("hidden");

    if (quizTimerHandle) clearInterval(quizTimerHandle);
    if (mode === "exam" || mode === "strict") {
      quizTimerHandle = setInterval(() => {
        if (!quizSession) return;
        quizSession.secondsLeft--;
        const tEl = document.getElementById("quiz-timer-display");
        if (tEl) tEl.textContent = formatMMSS(Math.max(0, quizSession.secondsLeft));
        if (quizSession.secondsLeft <= 0) finishQuiz();
      }, 1000);
    }

    renderActiveQuizQuestion();
  }

  function formatMMSS(sec) {
    const m = String(Math.floor(sec / 60)).padStart(2, "0");
    const s = String(sec % 60).padStart(2, "0");
    return `${m}:${s}`;
  }

  function renderActiveQuizQuestion() {
    const panel = document.getElementById("quiz-active-panel");
    const q = quizSession.questions[quizSession.idx];
    const part = getPartById(q.partId);
    const chosen = quizSession.answers[q.id];
    const isMulti = Boolean(q.multi);
    const chosenArr = isMulti ? (Array.isArray(chosen) ? chosen : []) : [];
    const isExamMode = quizSession.mode === "exam" || quizSession.mode === "strict";
    const isStrict = quizSession.mode === "strict";
    const isAnswered = isMulti ? Boolean(quizSession.checked[q.id]) : chosen !== undefined;
    const hasSelection = isMulti ? chosenArr.length === q.answer.length : chosen !== undefined;
    const revealNow = !isExamMode && isAnswered;
    const isGuessed = Boolean(quizSession.guessed[q.id]);
    const letters = ["A", "B", "C", "D", "E"];
    const correctNow = revealNow ? isQuestionCorrect(q, chosen) : false;

    panel.innerHTML = `
      <div class="quiz-top-bar">
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <span class="pill">Pregunta ${quizSession.idx + 1} / ${quizSession.questions.length}</span>
          <span class="pill" style="background:${part.color}22;color:${part.color};">Parte ${part.roman} · Cap. ${q.chapterId}</span>
          ${isStrict ? `<span class="pill pill-danger">🔒 Estricto Cisco (sin volver atrás)</span>` : ""}
          ${q.tag === "show-output" ? `<span class="pill pill-warn">💻 Salida IOS</span>` : ""}
          ${isMulti ? `<span class="pill pill-warn">☑️ Elige ${q.answer.length}</span>` : ""}
          <span class="muted">${q.difficulty}</span>
        </div>
        <div style="display:flex;gap:10px;align-items:center;">
          ${isExamMode ? `<span class="pill pill-warn mono">⏱️ <span id="quiz-timer-display">${formatMMSS(quizSession.secondsLeft)}</span></span>` : ""}
          <button class="btn btn-xs btn-ghost" id="btn-quit-quiz">Salir</button>
        </div>
      </div>

      <div class="progress-track">
        <div class="progress-fill" style="width:${Math.round(((quizSession.idx + 1) / quizSession.questions.length) * 100)}%"></div>
      </div>

      <div class="quiz-question-text">${escapeHtml(q.question)}</div>

      ${q.codeOutput ? `<div class="quiz-code-output">${escapeHtml(q.codeOutput)}</div>` : ""}

      <div class="quiz-options">
        ${q.options
          .map((opt, i) => {
            let cls = "quiz-option";
            const isSelected = isMulti ? chosenArr.includes(i) : chosen === i;
            if (revealNow) {
              const isCorrectOpt = isMulti ? q.answer.includes(i) : i === q.answer;
              if (isCorrectOpt) cls += " correct";
              else if (isSelected) cls += " wrong";
            } else if (isSelected) {
              cls += " selected";
            }
            return `
              <button class="${cls}" data-opt="${i}" ${revealNow ? "disabled" : ""}>
                <span class="opt-letter">${isMulti ? (isSelected ? "✓" : letters[i]) : letters[i]}</span>
                <span>${escapeHtml(opt)}</span>
              </button>
            `;
          })
          .join("")}
      </div>

      <div class="confidence-bar">
        <label class="toggle-label">
          <input type="checkbox" id="chk-quiz-guessed" ${isGuessed ? "checked" : ""} />
          <span>🤔 Adiviné / No estoy seguro (agregar a repaso incluso si acierto)</span>
        </label>
        ${
          isMulti && !isExamMode && !revealNow
            ? `<button class="btn btn-primary btn-sm" id="btn-check-multi" ${chosenArr.length !== q.answer.length ? "disabled" : ""}>Comprobar (${chosenArr.length}/${q.answer.length})</button>`
            : ""
        }
      </div>

      ${
        revealNow
          ? `<div class="quiz-explanation">
              <strong>${
                correctNow
                  ? isGuessed
                    ? "✅ Acertaste, pero como marcaste 'Adiviné', la guardaremos para repasar."
                    : "✅ ¡Correcto!"
                  : "❌ Incorrecto."
              }</strong>
              <p class="mt-8">${escapeHtml(q.explanation)}</p>
              ${
                q.distractors && q.distractors.length
                  ? `<div class="distractor-box">
                      <strong>🔍 Por qué las otras opciones son incorrectas:</strong>
                      <ul>${q.distractors.map((d) => `<li>${escapeHtml(d)}</li>`).join("")}</ul>
                    </div>`
                  : ""
              }
            </div>`
          : ""
      }

      <div style="display:flex;justify-content:space-between;margin-top:20px;gap:10px;">
        ${isStrict ? `<span class="muted" style="font-size:0.8rem;">En el examen oficial CCNA no se permite regresar a preguntas previas.</span>` : `<button class="btn btn-ghost" id="btn-q-prev" ${quizSession.idx === 0 ? "disabled" : ""}>← Anterior</button>`}
        ${
          quizSession.idx < quizSession.questions.length - 1
            ? `<button class="btn btn-primary" id="btn-q-next" ${isStrict && !hasSelection ? "disabled" : ""}>Siguiente →</button>`
            : `<button class="btn btn-primary" id="btn-q-finish" ${isStrict && !hasSelection ? "disabled" : ""}>Finalizar y Calificar ✓</button>`
        }
      </div>
    `;

    panel.querySelectorAll("[data-opt]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const optIdx = Number(btn.dataset.opt);
        if (isMulti) {
          let cur = Array.isArray(quizSession.answers[q.id]) ? quizSession.answers[q.id].slice() : [];
          if (cur.includes(optIdx)) {
            cur = cur.filter((x) => x !== optIdx);
          } else if (cur.length < q.answer.length) {
            cur.push(optIdx);
          } else {
            toast(`Solo puedes elegir ${q.answer.length} opciones. Desmarca una primero.`);
          }
          quizSession.answers[q.id] = cur;
        } else {
          quizSession.answers[q.id] = optIdx;
        }
        renderActiveQuizQuestion();
      });
    });

    const chkGuess = document.getElementById("chk-quiz-guessed");
    if (chkGuess) {
      chkGuess.addEventListener("change", () => {
        quizSession.guessed[q.id] = chkGuess.checked;
        if (revealNow) renderActiveQuizQuestion();
      });
    }

    const chkMultiBtn = document.getElementById("btn-check-multi");
    if (chkMultiBtn) {
      chkMultiBtn.addEventListener("click", () => {
        quizSession.checked[q.id] = true;
        renderActiveQuizQuestion();
      });
    }

    document.getElementById("btn-quit-quiz").onclick = () => {
      if (quizTimerHandle) clearInterval(quizTimerHandle);
      quizSession = null;
      document.getElementById("quiz-active-panel").classList.add("hidden");
      document.getElementById("quiz-setup-panel").classList.remove("hidden");
    };

    const prevBtnEl = document.getElementById("btn-q-prev");
    if (prevBtnEl) {
      prevBtnEl.onclick = () => {
        if (quizSession.idx > 0) {
          quizSession.idx--;
          renderActiveQuizQuestion();
        }
      };
    }

    const nextBtn = document.getElementById("btn-q-next");
    if (nextBtn) {
      nextBtn.onclick = () => {
        quizSession.idx++;
        renderActiveQuizQuestion();
      };
    }

    const finBtn = document.getElementById("btn-q-finish");
    if (finBtn) finBtn.onclick = finishQuiz;
  }

  function finishQuiz() {
    if (quizTimerHandle) clearInterval(quizTimerHandle);
    const qs = quizSession.questions;
    let correct = 0;
    const wrongIds = [];
    const rightIds = [];
    const guessedIds = [];
    const partBreakdown = {};

    qs.forEach((q) => {
      const ok = isQuestionCorrect(q, quizSession.answers[q.id]);
      if (!partBreakdown[q.partId]) partBreakdown[q.partId] = { correct: 0, total: 0 };
      partBreakdown[q.partId].total++;
      if (ok) {
        correct++;
        rightIds.push(q.id);
        partBreakdown[q.partId].correct++;
      } else {
        wrongIds.push(q.id);
      }
      if (quizSession.guessed[q.id]) guessedIds.push(q.id);
    });

    const pct = Math.round((correct / qs.length) * 100);
    // Cisco CCNA score scale 300 - 1000 (passing ~825)
    const ciscoScore = Math.round(300 + (correct / qs.length) * 700);
    const passed = ciscoScore >= 825;

    window.CCNA_STATE.recordQuizAttempt(
      {
        date: new Date().toLocaleString("es-ES", { dateStyle: "short", timeStyle: "short" }),
        partLabel: quizSession.partLabel,
        mode: quizSession.mode,
        correct,
        total: qs.length,
        scoreCisco: ciscoScore
      },
      wrongIds,
      rightIds,
      partBreakdown,
      guessedIds
    );

    const resPanel = document.getElementById("quiz-result-panel");
    document.getElementById("quiz-active-panel").classList.add("hidden");
    resPanel.classList.remove("hidden");

    const formatAnsText = (q, ans) => {
      if (q.multi) {
        if (!Array.isArray(ans) || !ans.length) return "Sin responder";
        return ans.map((i) => q.options[i]).join(" + ");
      }
      return ans !== undefined ? q.options[ans] : "Sin responder";
    };
    const formatCorrectText = (q) =>
      q.multi ? q.answer.map((i) => q.options[i]).join(" + ") : q.options[q.answer];

    const reviewCount = new Set([...wrongIds, ...guessedIds]).size;

    resPanel.innerHTML = `
      <div class="score-hero">
        <span class="pill ${passed ? "pill-success" : "pill-danger"}">
          ${passed ? "🏆 APROBADO (Nivel Examen CCNA)" : "📚 REQUIERE REPASO (Corte oficial ~825/1000)"}
        </span>
        <div class="score-big">${ciscoScore} <span style="font-size:1.1rem;color:var(--text-muted)">/ 1000</span></div>
        <div class="muted">${correct} de ${qs.length} respuestas correctas (${pct}%)${guessedIds.length ? ` · 🤔 ${guessedIds.length} marcadas como adivinadas (agregadas a repaso)` : ""}</div>
        <div style="display:flex;justify-content:center;gap:10px;margin-top:16px;flex-wrap:wrap;">
          <button class="btn btn-primary" id="btn-new-quiz">Nuevo Examen</button>
          <button class="btn btn-secondary" id="btn-result-report">🖨️ Ver Reporte de Preparación</button>
          ${reviewCount ? `<button class="btn btn-secondary" id="btn-retry-missed">Repasar ${reviewCount} Pendientes</button>` : ""}
        </div>
      </div>
      <hr class="divider" />
      <h3 style="margin-bottom:12px;">Revisión Detallada</h3>
      <div style="display:flex;flex-direction:column;gap:12px;">
        ${qs
          .map((q, idx) => {
            const ans = quizSession.answers[q.id];
            const ok = isQuestionCorrect(q, ans);
            const guessed = Boolean(quizSession.guessed[q.id]);
            return `
              <div class="part-row" style="cursor:default;border-left:4px solid ${ok ? (guessed ? "var(--warn)" : "var(--success)") : "var(--danger)"};">
                <div style="font-weight:650;margin-bottom:4px;">${idx + 1}. ${escapeHtml(q.question)} ${guessed ? `<span class="pill pill-warn">🤔 Adivinada</span>` : ""}</div>
                ${q.codeOutput ? `<div class="quiz-code-output" style="margin:8px 0;">${escapeHtml(q.codeOutput)}</div>` : ""}
                <div class="muted" style="font-size:0.84rem;">
                  Tu respuesta: <strong>${escapeHtml(formatAnsText(q, ans))}</strong>
                  ${!ok ? ` · Correcta: <strong style="color:var(--success)">${escapeHtml(formatCorrectText(q))}</strong>` : ""}
                </div>
                <div style="font-size:0.86rem;margin-top:6px;">💡 ${escapeHtml(q.explanation)}</div>
              </div>
            `;
          })
          .join("")}
      </div>
    `;

    document.getElementById("btn-new-quiz").onclick = () => {
      resPanel.classList.add("hidden");
      document.getElementById("quiz-setup-panel").classList.remove("hidden");
      updateQuizPoolInfo();
    };
    document.getElementById("btn-result-report").onclick = () => openReadinessReport({ ciscoScore, pct, correct, total: qs.length });

    const retryBtn = document.getElementById("btn-retry-missed");
    if (retryBtn) {
      retryBtn.onclick = () => startQuiz({ part: "all", mode: "missed", count: reviewCount });
    }

    renderQuizHistory();
    renderDashboard();
  }

  function openReadinessReport(lastExam) {
    const modal = document.getElementById("report-modal");
    const body = document.getElementById("report-printable-body");
    if (!modal || !body) return;

    const st = window.CCNA_STATE.get();
    const user = window.CCNA_STATE.getActiveUser();
    const chapters = window.CCNA_DATA.CHAPTERS;
    const doneCh = chapters.filter((c) => window.CCNA_STATE.getChapterStatus(c.id) === "done").length;
    const pStats = st.partStats || {};

    const domains = [
      { name: "1.0 Network Fundamentals (20%)", partIds: [1, 12] },
      { name: "2.0 Network Access — Switching, VLANs, STP & Wireless (20%)", partIds: [2, 3, 8] },
      { name: "3.0 IP Connectivity — IPv4, Routing, OSPF & IPv6 (25%)", partIds: [4, 5, 6, 7] },
      { name: "4.0 IP Services — NAT, NTP, Syslog, SNMP, QoS & HSRP (10%)", partIds: [11] },
      { name: "5.0 Security Fundamentals — ACLs, Port-Security, DHCP Snooping/DAI (15%)", partIds: [9, 10] },
      { name: "6.0 Automation and Programmability — SDN, SDA, REST/JSON, Ansible (10%)", partIds: [13] }
    ];

    const domainRows = domains.map((d) => {
      let c = 0, t = 0;
      d.partIds.forEach((pid) => {
        if (pStats[pid]) { c += pStats[pid].correct; t += pStats[pid].total; }
      });
      const pct = t > 0 ? Math.round((c / t) * 100) : null;
      return { ...d, correct: c, total: t, pct };
    });

    const avgAll = st.quizHistory.length
      ? Math.round(st.quizHistory.reduce((a, h) => a + (h.correct / h.total) * 100, 0) / st.quizHistory.length)
      : 0;
    const estCisco = lastExam ? lastExam.ciscoScore : Math.round(300 + (avgAll / 100) * 700);
    const verdict =
      estCisco >= 825 && doneCh >= 20
        ? { pill: "pill-success", text: "✅ LISTO PARA AGENDAR EL EXAMEN CCNA 200-301" }
        : estCisco >= 720
        ? { pill: "pill-warn", text: "🟡 CASI LISTO — Refuerza tus dominios débiles y haz 2 simulacros estrictos" }
        : { pill: "pill-danger", text: "🔴 EN PREPARACIÓN — Continúa capítulos, labs CLI y repaso diario SM-2" };

    const weakParts = window.CCNA_DATA.PARTS
      .map((p) => {
        const ps = pStats[p.id];
        return { part: p, pct: ps && ps.total ? Math.round((ps.correct / ps.total) * 100) : -1 };
      })
      .filter((x) => x.pct >= 0)
      .sort((a, b) => a.pct - b.pct)
      .slice(0, 2);

    body.innerHTML = `
      <div class="report-header-card">
        <div>
          <h2 style="font-size:1.18rem;">Reporte de Preparación — CCNA 200-301 (Vol. 1 y 2)</h2>
          <div class="muted">Candidato: <strong>${escapeHtml(user ? user.name : "Estudiante")}</strong>${user ? ` (@${escapeHtml(user.username)})` : ""} · Fecha: ${new Date().toLocaleDateString("es-ES")}</div>
        </div>
        <div style="text-align:right;">
          <div style="font-size:1.7rem;font-weight:800;font-family:var(--font-mono);color:var(--primary);">${estCisco} / 1000</div>
          <div class="muted" style="font-size:0.76rem;">Puntaje estimado Cisco (corte 825)</div>
        </div>
      </div>

      <div class="pill ${verdict.pill}" style="white-space:normal;padding:8px 12px;">${verdict.text}</div>

      <div class="plan-metrics">
        <div class="plan-metric"><div class="plan-metric-val">${doneCh}/${chapters.length}</div><div class="plan-metric-lbl">Capítulos Dominados</div></div>
        <div class="plan-metric"><div class="plan-metric-val">${(st.completedLabs || []).length}/${window.CCNA_DATA.CLI_LABS.length} · ${(st.multiLabsSolved || []).length}/5</div><div class="plan-metric-lbl">Labs CLI · Multi-Dev</div></div>
        <div class="plan-metric"><div class="plan-metric-val">${avgAll}% · ${st.speedSubnet?.bestScore || 0}pts</div><div class="plan-metric-lbl">Prom. Quiz · Speed 60s</div></div>
      </div>

      <div>
        <h3 style="font-size:0.95rem;margin-bottom:8px;">Desglose por Dominios Oficiales CCNA 200-301</h3>
        ${domainRows
          .map(
            (d) => `<div class="report-domain-row">
              <div style="display:flex;justify-content:space-between;font-size:0.86rem;margin-bottom:5px;">
                <strong>${d.name}</strong>
                <span class="mono">${d.pct !== null ? `${d.pct}% (${d.correct}/${d.total})` : "Sin evaluar"}</span>
              </div>
              <div class="progress-track"><div class="progress-fill" style="width:${d.pct || 0}%;background:${d.pct >= 80 ? "var(--success)" : d.pct >= 60 ? "var(--warn)" : "var(--danger)"}"></div></div>
            </div>`
          )
          .join("")}
      </div>

      <div class="report-domain-row">
        <strong>🎯 Plan de Acción Recomendado</strong>
        <ul class="bullet-list mt-8" style="font-size:0.84rem;">
          ${
            weakParts.length
              ? weakParts.map((w) => `<li>Reforzar <strong>Parte ${w.part.roman}: ${w.part.titleEs}</strong> (precisión actual: ${w.pct}%).</li>`).join("")
              : `<li>Realiza al menos un examen diagnóstico en <strong>Modo Examen Real Cisco (Estricto)</strong> para medir todos los dominios.</li>`
          }
          <li>Completa las 4 Memory Tables (${(st.recallStats?.memoryTablesSolved || []).length}/4), 6 Drag & Drop (${(st.recallStats?.dragDropSolved || []).length}/6) y 5 Topologías Mini Packet Tracer (${(st.multiLabsSolved || []).length}/5).</li>
        </ul>
      </div>
    `;

    modal.classList.remove("hidden");
  }

  function buildStudyNotebookData() {
    const st = window.CCNA_STATE.get();
    const user = window.CCNA_STATE.getActiveUser();
    const notesList = window.CCNA_DATA.CHAPTERS
      .filter((ch) => st.chapterNotes && st.chapterNotes[ch.id] && st.chapterNotes[ch.id].trim())
      .map((ch) => ({ ch, text: st.chapterNotes[ch.id].trim() }));

    const highlightsList = [];
    Object.entries(st.pdfReading?.highlights || {}).forEach(([key, arr]) => {
      const m = key.match(/^v(\d+):(\d+)$/);
      const vol = m ? Number(m[1]) : 1;
      const page = m ? Number(m[2]) : 1;
      (arr || []).forEach((h) => highlightsList.push({ vol, page, color: h.color, text: h.text }));
    });
    highlightsList.sort((a, b) => (a.vol - b.vol) || (a.page - b.page));

    const bookmarks = st.pdfReading?.bookmarks || [];
    const missedQs = (st.missedQuestions || [])
      .map((id) => window.CCNA_DATA.QUIZZES.find((q) => q.id === id))
      .filter(Boolean);

    return { user, notesList, highlightsList, bookmarks, missedQs };
  }

  function openStudyNotebook() {
    const modal = document.getElementById("notebook-modal");
    const body = document.getElementById("notebook-printable-body");
    if (!modal || !body) return;
    const { user, notesList, highlightsList, bookmarks, missedQs } = buildStudyNotebookData();

    body.innerHTML = `
      <div class="report-header-card">
        <div>
          <h2 style="font-size:1.18rem;">📓 Cuaderno de Apuntes — CCNA 200-301</h2>
          <div class="muted">Estudiante: <strong>${escapeHtml(user ? user.name : "Estudiante")}</strong> · Generado: ${new Date().toLocaleDateString("es-ES")}</div>
        </div>
        <div class="muted" style="font-size:0.82rem;text-align:right;">
          ${notesList.length} capítulos con notas · ${highlightsList.length} resaltados · ${bookmarks.length} marcadores · ${missedQs.length} preguntas de repaso
        </div>
      </div>

      <div>
        <h3 style="font-size:0.96rem;margin-bottom:8px;">📝 Mis Notas por Capítulo (${notesList.length})</h3>
        ${
          notesList.length
            ? notesList
                .map(
                  (n) => `<div class="report-domain-row">
                    <strong>${n.ch.volume === 2 ? `Vol.2 Cap.${n.ch.volChapter}` : `Cap.${n.ch.id}`}: ${escapeHtml(n.ch.titleEs)}</strong> <span class="muted">(Libro p. ${n.ch.bookPage})</span>
                    <div style="white-space:pre-wrap;font-size:0.86rem;margin-top:6px;">${escapeHtml(n.text)}</div>
                  </div>`
                )
                .join("")
            : `<p class="muted">Aún no has escrito notas en los capítulos (o guardado traducciones desde el PDF).</p>`
        }
      </div>

      <div>
        <h3 style="font-size:0.96rem;margin-bottom:8px;">🖍️ Mis Resaltados del PDF (${highlightsList.length})</h3>
        ${
          highlightsList.length
            ? highlightsList
                .map(
                  (h) => `<div class="report-domain-row" style="border-left:4px solid ${h.color};">
                    <div class="muted" style="font-size:0.78rem;">Volumen ${h.vol} · Página PDF ${h.page}</div>
                    <div style="font-size:0.86rem;margin-top:3px;">${escapeHtml(h.text)}</div>
                  </div>`
                )
                .join("")
            : `<p class="muted">Sin resaltados guardados todavía.</p>`
        }
      </div>

      <div>
        <h3 style="font-size:0.96rem;margin-bottom:8px;">⭐ Mis Marcadores del PDF (${bookmarks.length})</h3>
        ${
          bookmarks.length
            ? `<ul class="bullet-list" style="font-size:0.86rem;">${bookmarks.map((b) => `<li><strong>PDF p. ${b.page}${b.bookPage ? ` (Libro p. ${b.bookPage})` : ""}:</strong> ${escapeHtml(b.label)}</li>`).join("")}</ul>`
            : `<p class="muted">Sin marcadores guardados todavía.</p>`
        }
      </div>

      <div>
        <h3 style="font-size:0.96rem;margin-bottom:8px;">🎯 Preguntas Falladas / Adivinadas para Repaso (${missedQs.length})</h3>
        ${
          missedQs.length
            ? missedQs
                .map((q, idx) => {
                  const ansTxt = q.multi ? q.answer.map((i) => q.options[i]).join(" + ") : q.options[q.answer];
                  return `<div class="report-domain-row">
                    <strong>${idx + 1}. ${escapeHtml(q.question)}</strong>
                    <div style="font-size:0.84rem;color:var(--success);margin-top:4px;"><strong>Respuesta:</strong> ${escapeHtml(ansTxt)}</div>
                    <div class="muted" style="font-size:0.82rem;margin-top:3px;">${escapeHtml(q.explanation)}</div>
                  </div>`;
                })
                .join("")
            : `<p class="muted">¡Excelente! No tienes preguntas pendientes en tu lista de repaso.</p>`
        }
      </div>
    `;

    modal.classList.remove("hidden");
  }

  function downloadNotebookMarkdown() {
    const { user, notesList, highlightsList, bookmarks, missedQs } = buildStudyNotebookData();
    const lines = [
      `# Cuaderno de Apuntes — CCNA 200-301`,
      `- **Estudiante:** ${user ? user.name : "Estudiante"}`,
      `- **Fecha:** ${new Date().toLocaleDateString("es-ES")}`,
      ``,
      `## Notas por Capítulo (${notesList.length})`
    ];
    if (!notesList.length) lines.push("_Sin notas registradas._");
    notesList.forEach((n) => {
      lines.push(`\n### ${n.ch.volume === 2 ? `Vol.2 Cap.${n.ch.volChapter}` : `Cap.${n.ch.id}`}: ${n.ch.titleEs} (Libro p. ${n.ch.bookPage})\n${n.text}`);
    });

    lines.push(`\n## Resaltados del PDF (${highlightsList.length})`);
    if (!highlightsList.length) lines.push("_Sin resaltados._");
    highlightsList.forEach((h) => lines.push(`- **[Vol.${h.vol} · PDF p.${h.page}]** ${h.text}`));

    lines.push(`\n## Marcadores del PDF (${bookmarks.length})`);
    if (!bookmarks.length) lines.push("_Sin marcadores._");
    bookmarks.forEach((b) => lines.push(`- **PDF p.${b.page}${b.bookPage ? ` (Libro p.${b.bookPage})` : ""}:** ${b.label}`));

    lines.push(`\n## Preguntas para Repaso (${missedQs.length})`);
    if (!missedQs.length) lines.push("_Sin preguntas pendientes._");
    missedQs.forEach((q, idx) => {
      const ansTxt = q.multi ? q.answer.map((i) => q.options[i]).join(" + ") : q.options[q.answer];
      lines.push(`\n${idx + 1}. **${q.question}**\n   - **Respuesta:** ${ansTxt}\n   - **Explicación:** ${q.explanation}`);
    });

    const slug = user ? `-${user.username}` : "";
    const blob = new Blob([lines.join("\n")], { type: "text/markdown;charset=utf-8" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `cuaderno-ccna${slug}-${new Date().toISOString().slice(0, 10)}.md`;
    a.click();
    toast("📓 Cuaderno Markdown descargado.");
  }

  function renderQuizHistory() {
    const list = document.getElementById("quiz-history-list");
    const hist = window.CCNA_STATE.get().quizHistory;
    if (!hist.length) {
      list.innerHTML = `<p class="muted">Sin intentos registrados todavía.</p>`;
      return;
    }
    list.innerHTML = hist
      .map((h) => {
        const pct = Math.round((h.correct / h.total) * 100);
        return `
          <div class="history-item">
            <div>
              <strong>${escapeHtml(h.partLabel)}</strong>
              <span class="muted"> · ${h.date}</span>
            </div>
            <div style="display:flex;gap:8px;align-items:center;">
              <span class="mono muted">${h.scoreCisco}/1000</span>
              <span class="pill ${pct >= 80 ? "pill-success" : pct >= 60 ? "pill-warn" : "pill-danger"}">${h.correct}/${h.total} (${pct}%)</span>
            </div>
          </div>
        `;
      })
      .join("");
  }

  // ==================== FLASHCARDS SRS ====================
  function buildFlashcardDeck() {
    const chipsBox = document.getElementById("fc-part-filters");
    chipsBox.innerHTML =
      `<button class="chip ${fcPartFilter === "all" ? "active" : ""}" data-fcp="all">Todas</button>` +
      window.CCNA_DATA.PARTS.map(
        (p) => `<button class="chip ${fcPartFilter === p.id ? "active" : ""}" data-fcp="${p.id}">Parte ${p.roman}</button>`
      ).join("");

    chipsBox.querySelectorAll(".chip").forEach((btn) => {
      btn.addEventListener("click", () => {
        fcPartFilter = btn.dataset.fcp === "all" ? "all" : Number(btn.dataset.fcp);
        buildFlashcardDeck();
      });
    });

    const onlyDue = document.getElementById("fc-only-due").checked;
    let cards = getAllFlashcards().filter((c) => fcPartFilter === "all" || c.partId === fcPartFilter);

    if (onlyDue) {
      const due = cards.filter((c) => window.CCNA_STATE.isFlashcardDue(c.id));
      cards = due;
    }

    fcDeck = cards;
    if (fcIndex >= fcDeck.length) fcIndex = 0;
    renderCurrentFlashcard();
  }

  function renderCurrentFlashcard() {
    const fcEl = document.getElementById("flashcard-el");
    fcEl.classList.remove("flipped");
    if (!fcDeck.length) {
      const onlyDue = document.getElementById("fc-only-due").checked;
      document.getElementById("fc-front-text").textContent = onlyDue
        ? "🎉 ¡Al día! No tienes flashcards vencidas hoy en este filtro."
        : "No hay tarjetas en este filtro.";
      document.getElementById("fc-back-text").textContent = onlyDue ? "Desmarca 'Solo vencidas hoy (SM-2)' si deseas repasar tarjetas adelantadas." : "";
      document.getElementById("fc-counter").textContent = "0 de 0";
      document.getElementById("fc-box-badge").textContent = "Al día ✓";
      return;
    }

    const card = fcDeck[fcIndex];
    const part = getPartById(card.partId);
    const boxInfo = window.CCNA_STATE.get().flashcardBoxes[card.id];
    const isDue = window.CCNA_STATE.isFlashcardDue(card.id);

    let badgeText = "Nueva · SM-2";
    if (boxInfo) {
      if (isDue) {
        badgeText = "Vencida hoy · SM-2";
      } else {
        const daysLeft = Math.max(1, Math.ceil((boxInfo.nextReviewAt - Date.now()) / 86400000));
        badgeText = `Próximo repaso en ${daysLeft}d · EF ${(boxInfo.easeFactor || 2.5).toFixed(1)}`;
      }
    }

    // Preview next SM-2 intervals on rating buttons
    const reps = boxInfo?.reps || 0;
    const prevInt = boxInfo?.intervalDays || 0;
    const ef = boxInfo?.easeFactor || 2.5;
    const nextGood = reps === 0 ? 1 : reps === 1 ? 3 : Math.max(4, Math.round(prevInt * ef));
    const nextEasy = reps === 0 ? 3 : reps === 1 ? 7 : Math.max(8, Math.round(prevInt * ef * 1.25));
    const b2 = document.getElementById("fc-btn-r2");
    const b3 = document.getElementById("fc-btn-r3");
    if (b2) b2.textContent = `2 · Bien (+${nextGood}d)`;
    if (b3) b3.textContent = `3 · Fácil (+${nextEasy}d)`;

    document.getElementById("fc-counter").textContent = `Tarjeta ${fcIndex + 1} de ${fcDeck.length}`;
    document.getElementById("fc-box-badge").textContent = badgeText;
    document.getElementById("fc-front-part").textContent = `Parte ${part.roman} · ${part.titleEs}`;
    document.getElementById("fc-front-text").textContent = card.front;
    document.getElementById("fc-back-text").textContent = card.back;
  }

  function rateCurrentFlashcard(rating) {
    if (!fcDeck.length) return;
    const card = fcDeck[fcIndex];
    const updated = window.CCNA_STATE.rateFlashcard(card.id, rating);
    const onlyDue = document.getElementById("fc-only-due").checked;
    if (onlyDue && updated.intervalDays > 0) {
      fcDeck.splice(fcIndex, 1);
      if (fcIndex >= fcDeck.length) fcIndex = 0;
    } else {
      fcIndex = (fcIndex + 1) % fcDeck.length;
    }
    renderCurrentFlashcard();
    renderDashboard();
  }

  // ==================== REFERENCE TABLES & APPENDIX A ====================
  function renderReferenceTab(tab) {
    const container = document.getElementById("ref-content");
    const cs = window.CCNA_DATA.CHEATSHEETS;

    if (tab === "cidr") {
      container.innerHTML = `
        <div class="card">
          <div class="card-header"><h2>Tabla Rápida CIDR, Máscaras, Wildcard y Magic Number</h2></div>
          <div class="ref-table-wrap">
            <table class="data-table mono">
              <thead><tr><th>Prefijo</th><th>Máscara Decimal</th><th>Wildcard (OSPF/ACL)</th><th>Hosts Utilizables</th><th>Magic Number</th></tr></thead>
              <tbody>
                ${cs.cidr.map((r) => `<tr><td><strong>${r.prefix}</strong></td><td>${r.mask}</td><td>${r.wildcard}</td><td>${r.hosts}</td><td>${r.block}</td></tr>`).join("")}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } else if (tab === "ad-ports") {
      container.innerHTML = `
        <div class="two-col-grid">
          <div class="card">
            <div class="card-header"><h2>Distancias Administrativas (Cisco IOS)</h2></div>
            <table class="data-table">
              <thead><tr><th>Fuente de Ruta</th><th>AD por Defecto</th></tr></thead>
              <tbody>
                ${cs.adminDistance.map((r) => `<tr><td>${r.source}</td><td class="mono"><strong>${r.ad}</strong></td></tr>`).join("")}
              </tbody>
            </table>
          </div>
          <div class="card">
            <div class="card-header"><h2>Puertos TCP / UDP Esenciales</h2></div>
            <div class="ref-table-wrap">
              <table class="data-table">
                <thead><tr><th>Puerto</th><th>Proto</th><th>Servicio</th><th>Uso</th></tr></thead>
                <tbody>
                  ${cs.ports.map((r) => `<tr><td class="mono"><strong>${r.port}</strong></td><td>${r.proto}</td><td><strong>${r.service}</strong></td><td>${r.desc}</td></tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    } else if (tab === "ipv6-wifi") {
      container.innerHTML = `
        <div class="stack-col">
          <div class="card">
            <div class="card-header"><h2>Prefijos y Direcciones IPv6 Clave</h2></div>
            <div class="ref-table-wrap">
              <table class="data-table">
                <thead><tr><th>Tipo</th><th>Prefijo</th><th>Alcance</th><th>Notas</th></tr></thead>
                <tbody>
                  ${cs.ipv6Prefixes.map((r) => `<tr><td><strong>${r.type}</strong></td><td class="mono">${r.prefix}</td><td>${r.scope}</td><td>${r.notes}</td></tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>
          <div class="card">
            <div class="card-header"><h2>Estándares Wi-Fi IEEE 802.11</h2></div>
            <div class="ref-table-wrap">
              <table class="data-table">
                <thead><tr><th>Estándar</th><th>Generación</th><th>Banda</th><th>Velocidad Máx.</th><th>Características</th></tr></thead>
                <tbody>
                  ${cs.wifiStandards.map((r) => `<tr><td class="mono"><strong>${r.std}</strong></td><td>${r.gen}</td><td>${r.band}</td><td>${r.maxRate}</td><td>${r.note}</td></tr>`).join("")}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      `;
    } else if (tab === "appendix-a") {
      container.innerHTML = `
        <div class="card">
          <div class="card-header">
            <h2>Apéndice A — Conversor y Tabla Decimal / Binario / Hex (0–255)</h2>
            <span class="pill">Libro p. 694 · PDF p. 748</span>
          </div>
          <div class="form-group mb-12" style="max-width:340px;">
            <label for="appa-filter">Filtrar número decimal, binario o hex:</label>
            <input type="text" id="appa-filter" class="text-input mono" placeholder="ej. 192, 11000000, c0..." />
          </div>
          <div class="ref-table-wrap" style="max-height:460px;overflow-y:auto;">
            <table class="data-table mono">
              <thead><tr><th>Decimal</th><th>Binario (8 bits)</th><th>Hexadecimal</th><th>Nota Subnetting</th></tr></thead>
              <tbody id="appa-tbody"></tbody>
            </table>
          </div>
        </div>
      `;
      const maskNotes = { 0: "/0 o /8 /16 /24", 128: "1 bit (.128)", 192: "2 bits (.192)", 224: "3 bits (.224)", 240: "4 bits (.240)", 248: "5 bits (.248)", 252: "6 bits (.252)", 254: "7 bits (.254)", 255: "8 bits (.255)" };
      const renderRows = (q = "") => {
        const low = q.trim().toLowerCase();
        let html = "";
        for (let i = 0; i <= 255; i++) {
          const dec = String(i);
          const bin = i.toString(2).padStart(8, "0");
          const hex = "0x" + i.toString(16).toUpperCase().padStart(2, "0");
          if (low && !dec.includes(low) && !bin.includes(low) && !hex.toLowerCase().includes(low)) continue;
          html += `<tr><td><strong>${dec}</strong></td><td>${bin}</td><td>${hex}</td><td>${maskNotes[i] ? `<span class="pill">${maskNotes[i]}</span>` : ""}</td></tr>`;
        }
        document.getElementById("appa-tbody").innerHTML = html;
      };
      renderRows();
      document.getElementById("appa-filter").addEventListener("input", (e) => renderRows(e.target.value));
    } else if (tab === "memory-tables" && window.CCNA_RECALL) {
      window.CCNA_RECALL.renderMemoryTables(container);
    }
  }

  // ==================== PDF VIEWER (VOL. 1 & VOL. 2) ====================
  function openPdfAtPage(pdfPage, title, bookPage, volume = 1, chapterId = null) {
    const targetUrl = volume === 2 ? (pdfVol2Url || pdfBlobUrl) : (pdfBlobUrl || pdfVol2Url);
    if (!targetUrl) {
      toast(`Libro p. ${bookPage} (PDF p. ${pdfPage}). Vincula tu PDF en el panel izquierdo para abrirlo aquí.`);
      document.getElementById("pdf-file-input").click();
      return;
    }
    currentPdfUrlWithPage = `${targetUrl}#page=${pdfPage}`;
    if (window.CCNA_PDF_READER) {
      window.CCNA_PDF_READER.open(targetUrl, pdfPage, title || pdfFileName, bookPage, volume, chapterId);
    }
  }

  function setLinkedPdf(url, name, isObjUrl, autoDetected) {
    if (pdfBlobUrl && pdfIsObjectUrl) URL.revokeObjectURL(pdfBlobUrl);
    pdfBlobUrl = url;
    pdfIsObjectUrl = Boolean(isObjUrl);
    pdfFileName = name;
    document.getElementById("pdf-status-dot").classList.add("online");
    document.getElementById("pdf-status-text").textContent = autoDetected
      ? (pdfVol2Url ? "Conectados: Vol. 1 y Vol. 2" : `Conectado automáticamente: ${name}`)
      : `Vinculado: ${name} (salto directo a página listo)`;
    const linkBtn = document.getElementById("btn-link-pdf");
    if (linkBtn) linkBtn.textContent = "Cambiar PDF";
    document.getElementById("btn-open-pdf-toc").classList.remove("hidden");
  }

  async function autoDetectLocalPdf() {
    if (!window.location.protocol.startsWith("http")) {
      setLinkedPdf("CCNA.pdf", "CCNA.pdf", false, true);
      return;
    }
    try {
      const res = await fetch("/api/pdf-info", { cache: "no-store" });
      if (res.ok) {
        const info = await res.json();
        if (info && info.found) {
          if (info.vol2 && info.vol2.url) pdfVol2Url = info.vol2.url;
          if (info.vol1 && info.vol1.url) {
            setLinkedPdf(info.vol1.url, info.vol1.name || "CCNA.pdf", false, true);
            return;
          } else if (info.url) {
            setLinkedPdf(info.url, info.name || "CCNA.pdf", false, true);
            return;
          }
        }
        return;
      }
    } catch {}
    setLinkedPdf("/CCNA.pdf", "CCNA.pdf", false, true);
  }

  // ==================== POMODORO ====================
  function updatePomoUI() {
    document.getElementById("pomo-time").textContent = formatMMSS(pomoSeconds);
    document.getElementById("pomo-mode").textContent = pomoIsBreak ? "Descanso" : "Estudio";
    document.getElementById("pomo-toggle").textContent = pomoRunning ? "⏸" : "▶";
  }

  function togglePomodoro() {
    pomoRunning = !pomoRunning;
    if (pomoRunning) {
      pomoInterval = setInterval(() => {
        pomoSeconds--;
        if (pomoSeconds <= 0) {
          clearInterval(pomoInterval);
          pomoRunning = false;
          if (!pomoIsBreak) {
            window.CCNA_STATE.incrementPomodoro();
            toast("🍅 ¡Sesión Pomodoro completada! Tómate 5 minutos de descanso.");
            pomoIsBreak = true;
            pomoSeconds = 5 * 60;
          } else {
            toast("⚡ Descanso terminado. ¡Listo para otra sesión CCNA!");
            pomoIsBreak = false;
            pomoSeconds = 25 * 60;
          }
        }
        updatePomoUI();
      }, 1000);
    } else {
      clearInterval(pomoInterval);
    }
    updatePomoUI();
  }

  // Auth Modal State
  let pendingPinUserId = null;
  let selectedRegColor = window.CCNA_STATE.AVATAR_COLORS[0];
  let selectedAccColor = window.CCNA_STATE.AVATAR_COLORS[0];

  function getInitials(name) {
    const parts = String(name || "?").trim().split(/\s+/);
    if (parts.length >= 2) return (parts[0][0] + parts[1][0]).toUpperCase();
    return parts[0].slice(0, 2).toUpperCase();
  }

  function applyCurrentTheme() {
    const savedTheme = window.CCNA_STATE.get().theme || "dark";
    document.documentElement.setAttribute("data-theme", savedTheme);
    const themeBtn = document.getElementById("btn-theme-toggle");
    if (themeBtn) themeBtn.textContent = savedTheme === "dark" ? "🌙" : "☀️";
  }

  function renderUserCard() {
    const user = window.CCNA_STATE.getActiveUser();
    const avatar = document.getElementById("sidebar-user-avatar");
    const nameEl = document.getElementById("sidebar-user-name");
    const handleEl = document.getElementById("sidebar-user-handle");
    if (!avatar || !nameEl || !handleEl) return;

    if (!user) {
      avatar.textContent = "?";
      avatar.style.background = "var(--border-strong)";
      nameEl.textContent = "Sin sesión";
      handleEl.textContent = "Haz clic para entrar";
    } else {
      avatar.textContent = getInitials(user.name);
      avatar.style.background = user.color || "var(--primary)";
      nameEl.textContent = user.name;
      handleEl.textContent = `@${user.username}${user.hasPassword ? " · 🔒" : ""}`;
    }
  }

  function onUserChanged(message) {
    // Cancel any active quiz from previous user
    if (quizTimerHandle) clearInterval(quizTimerHandle);
    quizSession = null;
    document.getElementById("quiz-active-panel")?.classList.add("hidden");
    document.getElementById("quiz-result-panel")?.classList.add("hidden");
    document.getElementById("quiz-setup-panel")?.classList.remove("hidden");

    applyCurrentTheme();
    renderUserCard();
    renderDashboard();
    renderChaptersView();
    updateQuizPoolInfo();
    buildFlashcardDeck();
    if (window.CCNA_SUBNET && window.CCNA_SUBNET.refreshStats) window.CCNA_SUBNET.refreshStats();
    if (window.CCNA_VISUAL && window.CCNA_VISUAL.refresh) window.CCNA_VISUAL.refresh();
    if (window.CCNA_PDF_READER && window.CCNA_PDF_READER.refreshBookmarks) window.CCNA_PDF_READER.refreshBookmarks();
    if (window.CCNA_RECALL) window.CCNA_RECALL.renderDragDrop(document.getElementById("quiz-dragdrop-area"));
    if (window.CCNA_CLI && window.CCNA_CLI.refreshUserState) window.CCNA_CLI.refreshUserState();
    if (window.CCNA_MULTI_CLI && window.CCNA_MULTI_CLI.refresh) window.CCNA_MULTI_CLI.refresh();

    if (message) toast(message);
  }

  function switchAuthTab(tab) {
    document.querySelectorAll("#auth-tabs .tab-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.authtab === tab);
    });
    document.querySelectorAll(".auth-panel").forEach((p) => p.classList.remove("active"));
    document.getElementById("auth-panel-" + tab)?.classList.add("active");
    if (tab === "profiles") renderProfilesList();
    if (tab === "account") populateAccountForm();
  }

  function renderColorPicker(containerId, currentColor, onSelect) {
    const box = document.getElementById(containerId);
    if (!box) return;
    box.innerHTML = window.CCNA_STATE.AVATAR_COLORS.map(
      (c) => `<button type="button" class="color-swatch ${c === currentColor ? "selected" : ""}" style="background:${c}" data-color="${c}" aria-label="Color ${c}"></button>`
    ).join("");
    box.querySelectorAll(".color-swatch").forEach((sw) => {
      sw.addEventListener("click", () => {
        onSelect(sw.dataset.color);
        renderColorPicker(containerId, sw.dataset.color, onSelect);
      });
    });
  }

  function renderProfilesList() {
    const list = document.getElementById("auth-profiles-list");
    const pinForm = document.getElementById("auth-pin-form");
    const logoutBtn = document.getElementById("btn-logout-user");
    const active = window.CCNA_STATE.getActiveUser();
    const users = window.CCNA_STATE.getUsers();

    pinForm.classList.add("hidden");
    pendingPinUserId = null;
    logoutBtn.classList.toggle("hidden", !active);

    if (!users.length) {
      list.innerHTML = `
        <div class="empty-state" style="padding:24px 12px;">
          <div class="empty-icon">👤</div>
          <h3>Crea tu primer perfil de estudio</h3>
          <p>Cada estudiante tendrá su propio avance en los 29 capítulos, notas, exámenes, flashcards y laboratorios.</p>
        </div>
      `;
      return;
    }

    list.innerHTML = users
      .map((u) => {
        const isCurrent = active && active.id === u.id;
        return `
          <div class="profile-item ${isCurrent ? "current" : ""}" data-uid="${u.id}">
            <div class="user-avatar" style="background:${u.color}">${escapeHtml(getInitials(u.name))}</div>
            <div class="profile-info">
              <div class="profile-title-row">
                <span>${escapeHtml(u.name)}</span>
                <span class="muted" style="font-size:0.78rem;">@${escapeHtml(u.username)}</span>
                ${u.hasPassword ? `<span title="Protegido con contraseña">🔒</span>` : ""}
                ${isCurrent ? `<span class="pill pill-success">Activo</span>` : ""}
              </div>
              <div class="profile-stats-row">
                📚 ${u.stats.doneChapters}/29 caps · 💻 ${u.stats.labsDone}/8 labs · 📝 ${u.stats.avgQuiz}% prom. · 🔥 Racha ${u.stats.streak}d
              </div>
            </div>
            <span class="muted" style="font-size:0.82rem;">${isCurrent ? "Actual" : "Entrar →"}</span>
          </div>
        `;
      })
      .join("");

    list.querySelectorAll(".profile-item").forEach((el) => {
      el.addEventListener("click", () => {
        const uid = el.dataset.uid;
        if (active && active.id === uid) {
          closeAuthModal();
          return;
        }
        const target = users.find((u) => u.id === uid);
        if (target && target.hasPassword) {
          pendingPinUserId = uid;
          document.getElementById("auth-pin-label").textContent = `Contraseña / PIN para ${target.name} (@${target.username})`;
          document.getElementById("auth-pin-input").value = "";
          document.getElementById("auth-pin-error").classList.add("hidden");
          pinForm.classList.remove("hidden");
          document.getElementById("auth-pin-input").focus();
        } else {
          const res = window.CCNA_STATE.loginUser(uid, "");
          if (res.ok) {
            closeAuthModal();
            onUserChanged(`Sesión iniciada como ${res.user.name}.`);
          }
        }
      });
    });
  }

  function populateAccountForm() {
    const user = window.CCNA_STATE.getActiveUser();
    if (!user) return;
    document.getElementById("acc-name").value = user.name;
    document.getElementById("acc-password").value = "";
    document.getElementById("acc-remove-pwd").checked = false;
    selectedAccColor = user.color || window.CCNA_STATE.AVATAR_COLORS[0];
    renderColorPicker("acc-color-picker", selectedAccColor, (c) => (selectedAccColor = c));
  }

  function openAuthModal(defaultTab) {
    const modal = document.getElementById("auth-modal");
    const active = window.CCNA_STATE.getActiveUser();
    const users = window.CCNA_STATE.getUsers();
    const closeBtn = document.getElementById("btn-close-auth-modal");
    const accountTab = document.getElementById("tab-btn-account");

    // Must select or create a user if none active
    closeBtn.classList.toggle("hidden", !active);
    accountTab.classList.toggle("hidden", !active);

    selectedRegColor = window.CCNA_STATE.AVATAR_COLORS[users.length % window.CCNA_STATE.AVATAR_COLORS.length];
    renderColorPicker("reg-color-picker", selectedRegColor, (c) => (selectedRegColor = c));

    const tabToOpen = defaultTab || (users.length === 0 ? "register" : "profiles");
    switchAuthTab(tabToOpen);
    modal.classList.remove("hidden");
  }

  function closeAuthModal() {
    if (!window.CCNA_STATE.getActiveUser()) return;
    document.getElementById("auth-modal").classList.add("hidden");
  }

  function initAuthSystem() {
    document.getElementById("sidebar-user-card").addEventListener("click", () => openAuthModal("profiles"));
    document.getElementById("btn-open-users").addEventListener("click", (e) => {
      e.stopPropagation();
      openAuthModal("profiles");
    });
    document.getElementById("btn-close-auth-modal").addEventListener("click", closeAuthModal);

    document.querySelectorAll("#auth-tabs .tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchAuthTab(btn.dataset.authtab));
    });

    document.getElementById("btn-goto-register").addEventListener("click", () => switchAuthTab("register"));

    document.getElementById("btn-cancel-pin").addEventListener("click", () => {
      document.getElementById("auth-pin-form").classList.add("hidden");
      pendingPinUserId = null;
    });

    document.getElementById("auth-pin-form").addEventListener("submit", (e) => {
      e.preventDefault();
      if (!pendingPinUserId) return;
      const pwd = document.getElementById("auth-pin-input").value;
      const res = window.CCNA_STATE.loginUser(pendingPinUserId, pwd);
      const errEl = document.getElementById("auth-pin-error");
      if (!res.ok) {
        errEl.textContent = res.error;
        errEl.classList.remove("hidden");
        return;
      }
      errEl.classList.add("hidden");
      closeAuthModal();
      onUserChanged(`Bienvenido de nuevo, ${res.user.name}.`);
    });

    // Auto-fill username suggestion from full name
    const regName = document.getElementById("reg-name");
    const regUsername = document.getElementById("reg-username");
    let usernameManuallyEdited = false;
    regUsername.addEventListener("input", () => {
      usernameManuallyEdited = regUsername.value.trim().length > 0;
    });
    regName.addEventListener("input", () => {
      if (!usernameManuallyEdited) {
        regUsername.value = regName.value
          .trim()
          .toLowerCase()
          .normalize("NFD")
          .replace(/[\u0300-\u036f]/g, "")
          .replace(/[^a-z0-9]+/g, "");
      }
    });

    document.getElementById("auth-register-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const errEl = document.getElementById("auth-reg-error");
      const res = window.CCNA_STATE.registerUser({
        name: regName.value,
        username: regUsername.value,
        password: document.getElementById("reg-password").value,
        color: selectedRegColor
      });
      if (!res.ok) {
        errEl.textContent = res.error;
        errEl.classList.remove("hidden");
        return;
      }
      errEl.classList.add("hidden");
      e.target.reset();
      usernameManuallyEdited = false;
      closeAuthModal();
      onUserChanged(`Perfil "${res.user.name}" creado. ¡Éxito estudiando CCNA!`);
    });

    document.getElementById("auth-account-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const res = window.CCNA_STATE.updateActiveUserProfile({
        name: document.getElementById("acc-name").value,
        color: selectedAccColor,
        newPassword: document.getElementById("acc-password").value,
        removePassword: document.getElementById("acc-remove-pwd").checked
      });
      if (res.ok) {
        renderUserCard();
        closeAuthModal();
        toast("Perfil actualizado.");
      }
    });

    document.getElementById("btn-logout-user").addEventListener("click", () => {
      window.CCNA_STATE.logout();
      onUserChanged("Sesión cerrada.");
      openAuthModal("profiles");
    });

    document.getElementById("btn-reset-user-progress").addEventListener("click", () => {
      const u = window.CCNA_STATE.getActiveUser();
      if (!u) return;
      if (confirm(`¿Seguro que deseas reiniciar TODO el progreso de "${u.name}"? Esta acción no se puede deshacer.`)) {
        window.CCNA_STATE.resetActiveUserProgress();
        closeAuthModal();
        onUserChanged("Progreso reiniciado a cero.");
      }
    });

    document.getElementById("btn-delete-active-user").addEventListener("click", () => {
      const u = window.CCNA_STATE.getActiveUser();
      if (!u) return;
      if (confirm(`¿Seguro que deseas ELIMINAR el perfil "${u.name}" (@${u.username}) y todos sus datos?`)) {
        window.CCNA_STATE.deleteUser(u.id);
        onUserChanged(`Perfil "${u.name}" eliminado.`);
        openAuthModal();
      }
    });

    renderUserCard();
    if (!window.CCNA_STATE.getActiveUser()) {
      openAuthModal();
    }
  }

  function renderDbStatus({ dbConnected, syncStatus, lastSavedTime }) {
    const dot = document.getElementById("db-status-dot");
    const txt = document.getElementById("db-status-text");
    if (!dot || !txt) return;
    dot.classList.remove("online", "warn");
    if (dbConnected) {
      dot.classList.add("online");
      if (syncStatus === "saving") txt.textContent = "💾 Guardando en disco...";
      else if (syncStatus === "error") {
        dot.classList.remove("online");
        dot.classList.add("warn");
        txt.textContent = "⚠️ Error al guardar en disco";
      } else {
        txt.textContent = lastSavedTime ? `💾 BD en disco · ${lastSavedTime}` : "💾 BD en disco conectada";
      }
    } else {
      dot.classList.add("warn");
      txt.textContent = "⚠️ Solo navegador (usa localhost:8301)";
    }
  }

  // ==================== BOOTSTRAP ====================
  async function init() {
    window.CCNA_STATE.onSyncChange(renderDbStatus);
    await window.CCNA_STATE.initFromServer();

    // Theme
    applyCurrentTheme();
    const themeBtn = document.getElementById("btn-theme-toggle");
    themeBtn.addEventListener("click", () => {
      const next = document.documentElement.getAttribute("data-theme") === "dark" ? "light" : "dark";
      document.documentElement.setAttribute("data-theme", next);
      window.CCNA_STATE.setTheme(next);
      themeBtn.textContent = next === "dark" ? "🌙" : "☀️";
    });

    // Sidebar nav
    document.querySelectorAll(".nav-item").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.view));
    });
    document.querySelectorAll("[data-goto]").forEach((btn) => {
      btn.addEventListener("click", () => switchView(btn.dataset.goto));
    });
    document.getElementById("btn-toggle-sidebar").addEventListener("click", () => {
      document.getElementById("sidebar").classList.toggle("open");
    });

    // Quick dashboard actions
    document.getElementById("btn-quick-quiz").addEventListener("click", () => {
      switchView("quizzes");
      startQuiz({ part: "all", mode: "study", count: 10 });
    });
    document.getElementById("btn-quick-subnet").addEventListener("click", () => switchView("subnetting"));
    const editPlanBtn = document.getElementById("btn-edit-plan");
    if (editPlanBtn) {
      editPlanBtn.addEventListener("click", () => {
        editingStudyPlan = !editingStudyPlan;
        renderStudyPlanCard();
      });
    }

    // Global Search
    document.getElementById("global-search").addEventListener("input", (e) => {
      globalSearchTerm = e.target.value;
      if (globalSearchTerm.trim() && currentView !== "chapters") {
        switchView("chapters");
      } else if (currentView === "chapters") {
        renderChaptersView();
      }
    });

    // Chapter status filter
    document.getElementById("chapters-status-filter").addEventListener("change", (e) => {
      chapterStatusFilter = e.target.value;
      renderChaptersView();
    });

    // Flashcards events
    const fcScene = document.getElementById("flashcard-scene");
    fcScene.addEventListener("click", () => document.getElementById("flashcard-el").classList.toggle("flipped"));
    document.querySelectorAll("[data-rate]").forEach((btn) => {
      btn.addEventListener("click", () => rateCurrentFlashcard(Number(btn.dataset.rate)));
    });
    document.getElementById("fc-prev").addEventListener("click", () => {
      if (!fcDeck.length) return;
      fcIndex = (fcIndex - 1 + fcDeck.length) % fcDeck.length;
      renderCurrentFlashcard();
    });
    document.getElementById("fc-next").addEventListener("click", () => {
      if (!fcDeck.length) return;
      fcIndex = (fcIndex + 1) % fcDeck.length;
      renderCurrentFlashcard();
    });
    document.getElementById("fc-shuffle").addEventListener("click", () => {
      fcDeck = shuffle(fcDeck);
      fcIndex = 0;
      renderCurrentFlashcard();
      toast("Tarjetas mezcladas.");
    });
    document.getElementById("fc-only-due").addEventListener("change", buildFlashcardDeck);

    // Keyboard shortcuts for Flashcards
    document.addEventListener("keydown", (e) => {
      if (currentView !== "flashcards") return;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
      if (e.code === "Space") {
        e.preventDefault();
        document.getElementById("flashcard-el").classList.toggle("flipped");
      } else if (e.key === "1") rateCurrentFlashcard(1);
      else if (e.key === "2") rateCurrentFlashcard(2);
      else if (e.key === "3") rateCurrentFlashcard(3);
    });

    // Custom Flashcard Modal
    const fcModal = document.getElementById("fc-modal");
    const newFcPartSel = document.getElementById("new-fc-part");
    newFcPartSel.innerHTML = window.CCNA_DATA.PARTS.map((p) => `<option value="${p.id}">Parte ${p.roman}: ${p.titleEs}</option>`).join("");
    document.getElementById("btn-open-new-fc").addEventListener("click", () => fcModal.classList.remove("hidden"));
    document.getElementById("btn-close-fc-modal").addEventListener("click", () => fcModal.classList.add("hidden"));
    document.getElementById("btn-cancel-fc-modal").addEventListener("click", () => fcModal.classList.add("hidden"));
    document.getElementById("new-fc-form").addEventListener("submit", (e) => {
      e.preventDefault();
      window.CCNA_STATE.addCustomFlashcard(
        newFcPartSel.value,
        document.getElementById("new-fc-front").value,
        document.getElementById("new-fc-back").value
      );
      e.target.reset();
      fcModal.classList.add("hidden");
      buildFlashcardDeck();
      renderDashboard();
      toast("Flashcard personalizada agregada.");
    });

    // Reference Tabs
    document.querySelectorAll("#ref-tabs .tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#ref-tabs .tab-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        renderReferenceTab(btn.dataset.reftab);
      });
    });
    renderReferenceTab("cidr");

    // PDF Linker & Modal
    const pdfInput = document.getElementById("pdf-file-input");
    document.getElementById("btn-link-pdf").addEventListener("click", () => pdfInput.click());
    pdfInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      setLinkedPdf(URL.createObjectURL(file), file.name, true, false);
      toast(`📖 ${file.name} vinculado. Ahora puedes abrir cualquier capítulo en su página exacta.`);
    });
    autoDetectLocalPdf();
    document.getElementById("btn-open-pdf-toc").addEventListener("click", () => openPdfAtPage(10, "Tabla de Contenidos — CCNA Vol. 1", "viii"));
    document.getElementById("btn-close-pdf-modal").addEventListener("click", () => document.getElementById("pdf-modal").classList.add("hidden"));
    document.getElementById("btn-pdf-newtab").addEventListener("click", () => {
      const url = (window.CCNA_PDF_READER && window.CCNA_PDF_READER.getCurrentPageUrl()) || currentPdfUrlWithPage;
      if (url) window.open(url, "_blank");
    });
    if (window.CCNA_PDF_READER) window.CCNA_PDF_READER.init();

    // Export / Import JSON
    document.getElementById("btn-export-progress").addEventListener("click", () => {
      const activeUser = window.CCNA_STATE.getActiveUser();
      const slug = activeUser ? `-${activeUser.username}` : "";
      const blob = new Blob([window.CCNA_STATE.exportJSON()], { type: "application/json" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `ccna-progreso${slug}-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      toast("Respaldo JSON descargado.");
    });
    const importInput = document.getElementById("import-json-input");
    document.getElementById("btn-import-progress").addEventListener("click", () => importInput.click());
    importInput.addEventListener("change", (e) => {
      const file = e.target.files[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          window.CCNA_STATE.importJSON(reader.result);
          onUserChanged("Progreso importado correctamente en el perfil activo.");
        } catch {
          toast("Error: archivo JSON inválido.");
        }
      };
      reader.readAsText(file);
    });

    // Pomodoro
    document.getElementById("pomo-toggle").addEventListener("click", togglePomodoro);
    document.getElementById("pomo-reset").addEventListener("click", () => {
      clearInterval(pomoInterval);
      pomoRunning = false;
      pomoIsBreak = false;
      pomoSeconds = 25 * 60;
      updatePomoUI();
    });
    updatePomoUI();

    // Init sub-modules
    initQuizControls();
    document.getElementById("btn-open-report")?.addEventListener("click", () => openReadinessReport());
    document.getElementById("btn-close-report-modal")?.addEventListener("click", () => document.getElementById("report-modal").classList.add("hidden"));
    document.getElementById("btn-print-report")?.addEventListener("click", () => window.print());
    document.getElementById("btn-open-notebook")?.addEventListener("click", openStudyNotebook);
    document.getElementById("btn-open-notebook-ch")?.addEventListener("click", openStudyNotebook);
    document.getElementById("btn-close-notebook-modal")?.addEventListener("click", () => document.getElementById("notebook-modal").classList.add("hidden"));
    document.getElementById("btn-download-notebook-md")?.addEventListener("click", downloadNotebookMarkdown);
    document.getElementById("btn-print-notebook")?.addEventListener("click", () => window.print());
    window.CCNA_SUBNET.init();
    if (window.CCNA_VISUAL) window.CCNA_VISUAL.init();
    window.CCNA_CLI.init();
    if (window.CCNA_MULTI_CLI) window.CCNA_MULTI_CLI.init();
    renderDashboard();
    renderChaptersView();
    buildFlashcardDeck();
    initAuthSystem();
  }

  document.addEventListener("DOMContentLoaded", init);

  return {
    toast,
    refreshDashboard: renderDashboard,
    refreshChapters: renderChaptersView,
    openPdfVolumePage: (pdfPage, volume) => openPdfAtPage(pdfPage, `Volumen ${volume}`, pdfPage, volume),
    switchView
  };
})();
