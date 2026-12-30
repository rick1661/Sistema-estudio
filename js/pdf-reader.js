// Interactive PDF.js Reader with Instant EN->ES Translation, Night Mode, Notes & Flashcard Integration
window.CCNA_PDF_READER = (function () {
  const OFFLINE_GLOSSARY = [
    { en: "Switch / LAN Switch", es: "Conmutador de Capa 2 que aprende direcciones MAC origen y reenvía tramas según la MAC destino." },
    { en: "Router", es: "Enrutador de Capa 3 que reenvía paquetes IP entre distintas subredes reescribiendo las cabeceras de Capa 2." },
    { en: "Frame (Trama)", es: "Unidad de datos (PDU) de Capa 2 (Enlace de Datos); incluye cabecera MAC y cola FCS." },
    { en: "Packet (Paquete)", es: "Unidad de datos (PDU) de Capa 3 (Red); contiene direcciones IP origen y destino." },
    { en: "Segment (Segmento)", es: "Unidad de datos (PDU) de Capa 4 (TCP); utiliza números de puerto, secuencia y ACK." },
    { en: "Encapsulation", es: "Proceso de envolver datos con cabeceras (y tráiler en L2) al bajar por las capas OSI/TCP-IP." },
    { en: "Collision Domain", es: "Dominio de colisión: conjunto de dispositivos cuyas tramas pueden colisionar (cada puerto de switch es uno independiente)." },
    { en: "Broadcast Domain", es: "Dominio de broadcast: alcance de las tramas broadcast L2 (delimitado por routers y VLANs)." },
    { en: "VLAN (Virtual LAN)", es: "Red LAN lógica que segmenta dominios de broadcast dentro de uno o varios switches." },
    { en: "Trunk / 802.1Q", es: "Enlace entre switches (o router) que transporta múltiples VLANs agregando una etiqueta de 4 bytes." },
    { en: "Native VLAN", es: "VLAN cuyas tramas viajan sin etiqueta (untagged) en un trunk 802.1Q (por defecto VLAN 1)." },
    { en: "Root Bridge", es: "Switch raíz elegido por STP con el menor Bridge ID (Prioridad + MAC); todos sus puertos son Designated." },
    { en: "Root Port (RP)", es: "Único puerto en cada switch no-root con el menor costo de ruta hacia el Root Bridge." },
    { en: "Designated Port (DP)", es: "Puerto en Forwarding que representa el mejor camino hacia el Root Bridge en un segmento de red." },
    { en: "PortFast", es: "Función STP que pasa un puerto de acceso hacia un host directamente a estado Forwarding." },
    { en: "BPDU Guard", es: "Protección que coloca en estado err-disabled un puerto PortFast si recibe una trama BPDU." },
    { en: "EtherChannel (LACP/PAgP)", es: "Agrupación lógica de hasta 8 enlaces físicos en un único Port-Channel para ancho de banda y redundancia." },
    { en: "Subnet Mask", es: "Máscara de 32 bits que separa la porción de red/subred (bits 1) de la porción de host (bits 0)." },
    { en: "Wildcard Mask", es: "Máscara inversa (255.255.255.255 - Máscara) usada en OSPF y ACLs (0 = debe coincidir, 1 = ignorar)." },
    { en: "VLSM", es: "Variable Length Subnet Mask: uso de diferentes longitudes de prefijo dentro de una red para optimizar IPs." },
    { en: "Default Gateway", es: "Dirección IP del router local al que un host envía paquetes destinados a subredes remotas." },
    { en: "Longest Prefix Match", es: "Regla de enrutamiento: la ruta con prefijo más específico (más bits) siempre gana al reenviar un paquete." },
    { en: "Administrative Distance (AD)", es: "Nivel de confiabilidad de una fuente de ruta (menor valor = más confiable; Connected 0, Static 1, OSPF 110)." },
    { en: "SVI (Switch Virtual Interface)", es: "Interfaz lógica de Capa 3 asociada a una VLAN ('interface vlan X') para gestión o enrutamiento Inter-VLAN." },
    { en: "Router-on-a-Stick (ROAS)", es: "Enrutamiento Inter-VLAN usando un único enlace trunk y subinterfaces 802.1Q en un router." },
    { en: "Link-State / LSDB", es: "Tipo de protocolo (como OSPF) donde todos los routers del área comparten el mismo mapa topológico (LSDB)." },
    { en: "DR / BDR", es: "Designated Router / Backup DR: elegidos en redes OSPF multiacceso para reducir el intercambio de LSAs." },
    { en: "Passive Interface", es: "Interfaz que anuncia su subred en OSPF pero no envía ni procesa mensajes Hello." },
    { en: "Global Unicast (GUA)", es: "Dirección IPv6 enrutable globalmente en Internet (prefijo 2000::/3)." },
    { en: "Link-Local (LLA)", es: "Dirección IPv6 (FE80::/10) obligatoria en cada interfaz, válida solo en el enlace local." },
    { en: "SLAAC", es: "Autoconfiguración IPv6 sin estado mediante mensajes Router Solicitation (RS) y Router Advertisement (RA)." },
    { en: "EUI-64", es: "Método para derivar un Interface ID IPv6 de 64 bits desde la MAC de 48 bits (inserta FFFE e invierte el 7º bit)." },
    { en: "NDP (Neighbor Discovery)", es: "Protocolo sobre ICMPv6 que reemplaza a ARP y realiza detección de direcciones duplicadas (DAD)." },
    { en: "CSMA/CA", es: "Acceso al medio con prevención de colisiones usado en redes inalámbricas Wi-Fi 802.11 (Half-Duplex)." },
    { en: "Split-MAC / CAPWAP", es: "Arquitectura Cisco donde Lightweight APs envían control (UDP 5246) y datos (UDP 5247) al WLC." },
    { en: "FlexConnect", es: "Modo de Lightweight AP en sucursales que conmuta tráfico localmente si cae el enlace hacia el WLC." },
    { en: "WPA2 / WPA3", es: "Estándares de seguridad Wi-Fi: WPA2 usa AES-CCMP; WPA3 añade SAE (Dragonfly) y PMF obligatorio." },
    { en: "802.1X / Supplicant", es: "Control de acceso empresarial: Supplicant (cliente), Authenticator (AP/switch) y Authentication Server (RADIUS)." }
  ];

  let pdfDoc = null;
  let loadedUrl = null;
  let currentVolume = 1;
  let currentPage = 1;
  let totalPages = 0;
  let lockedRange = null; // { chapter, startPdf, endPdf, startBook, endBook, pageCount } when locked to a chapter
  let currentScale = 1.2;
  let nightMode = false;
  let twoPageMode = false;
  let nativeFallback = false;
  let renderTask = null;
  let renderTask2 = null;
  let lastOriginalText = "";
  let lastTranslatedText = "";
  let autoTranslateSelection = true;
  let selectionDebounce = null;
  let lastSelectionMeta = null; // { text, pageNum, rects: [{x,y,w,h}] }
  let activeSearchQuery = "";
  let ttsSpeaking = false;
  let ttsRate = 1.05;
  const pageTranslationCache = {};

  function getPdfLib() {
    return window.pdfjsLib || null;
  }

  function detectChapterForPdfPage(pdfPage) {
    const offset = currentVolume === 2 ? (window.CCNA_DATA?.PDF_OFFSET_VOL2 || 46) : (window.CCNA_DATA?.PDF_OFFSET || 54);
    const bookPage = pdfPage - offset;
    const chapters = (window.CCNA_DATA?.CHAPTERS || []).filter((c) => (c.volume || 1) === currentVolume);
    let match = null;
    for (let i = 0; i < chapters.length; i++) {
      if (bookPage >= chapters[i].bookPage) match = chapters[i];
      else break;
    }
    return { bookPage, chapter: match };
  }

  function cleanPdfItemsToParagraphs(items) {
    // Reconstruct clean paragraphs by grouping text spans by Y baseline & filtering publisher noise
    const lines = [];
    let curLine = null;

    items.forEach((it) => {
      const str = (it.str || "").replace(/\u00a0/g, " ");
      if (!str.trim()) {
        if (curLine && str === " ") curLine.text += " ";
        return;
      }
      const y = Math.round(it.transform[5]);
      const x = Math.round(it.transform[4]);
      const h = Math.max(8, Math.round(Math.abs(it.height || it.transform[3] || 11)));

      if (!curLine || Math.abs(curLine.y - y) > Math.max(4, h * 0.45)) {
        curLine = { y, x, h, text: str };
        lines.push(curLine);
      } else {
        const needsSpace = curLine.text && !curLine.text.endsWith(" ") && !str.startsWith(" ");
        curLine.text += (needsSpace ? " " : "") + str;
      }
    });

    // Filter boilerplate watermarks/barcodes in CCNA.pdf
    const cleanLines = lines.filter((ln) => {
      const t = ln.text.trim();
      if (!t) return false;
      if (/^ptg\d+$/i.test(t)) return false;
      if (/^\|{4,}$/.test(t)) return false;
      if (/^Technet24$/i.test(t)) return false;
      return true;
    });

    // Join lines into paragraphs based on vertical gap
    const paragraphs = [];
    let buf = "";
    let prev = null;
    cleanLines.forEach((ln) => {
      const t = ln.text.trim();
      if (!prev) {
        buf = t;
      } else {
        const gap = Math.abs(prev.y - ln.y);
        const isNewPara = gap > Math.max(prev.h * 1.65, 20) || /^[■•●▪\-]\s/.test(t) || /^(Chapter|Part|Table|Figure|Example|Step|Note|Tip)\s/i.test(t);
        if (isNewPara) {
          if (buf.trim()) paragraphs.push(buf.trim());
          buf = t;
        } else if (buf.endsWith("-") && /^[a-z]/.test(t)) {
          buf = buf.slice(0, -1) + t;
        } else {
          buf += " " + t;
        }
      }
      prev = ln;
    });
    if (buf.trim()) paragraphs.push(buf.trim());
    return paragraphs.join("\n\n");
  }

  async function requestTranslation(text, extraPayload = {}) {
    const clean = String(text || "")
      .replace(/([a-zA-Z])-\s+([a-z])/g, "$1$2")
      .replace(/\s+/g, " ")
      .trim();
    if (!clean) return { ok: false, error: "No hay texto para traducir." };

    let serverError = null;
    // Try our local server /api/translate first (zero CORS, multi-provider, chunked, disk-cached)
    if (window.location.protocol.startsWith("http")) {
      try {
        const res = await fetch("/api/translate", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(Object.assign({ text: clean }, extraPayload))
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data && data.ok) return data;
        if (data && data.error) serverError = data.error;
      } catch (e) {
        serverError = "No se pudo conectar con /api/translate.";
      }
    }

    // Direct browser fallback to MyMemory (with de= higher quota) for short selections (<450 chars)
    if (clean.length <= 450) {
      try {
        const url = `https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=en|es&de=ccnastudyhub@example.org`;
        const res = await fetch(url);
        const data = await res.json();
        if (data && data.responseData && data.responseData.translatedText && !/MYMEMORY WARNING/i.test(data.responseData.translatedText)) {
          const tmp = document.createElement("textarea");
          tmp.innerHTML = data.responseData.translatedText;
          return { ok: true, translated: tmp.value, cached: false };
        }
      } catch {}
    }

    return {
      ok: false,
      error: serverError || "No se pudo traducir en este momento. Verifica tu conexión a Internet o usa el Glosario Técnico Offline."
    };
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function getNavBounds() {
    const minPage = lockedRange ? Math.max(1, lockedRange.startPdf) : 1;
    const maxPage = lockedRange
      ? Math.min(totalPages || lockedRange.endPdf, lockedRange.endPdf)
      : (totalPages || 1);
    return { minPage, maxPage: Math.max(minPage, maxPage) };
  }

  function updateHeaderInfo() {
    const detected = detectChapterForPdfPage(currentPage);
    const chapter = (lockedRange && lockedRange.chapter) || detected.chapter;
    const bookPage = detected.bookPage;
    const rg = lockedRange || (chapter && window.CCNA_DATA?.getChapterPageRange ? window.CCNA_DATA.getChapterPageRange(chapter) : null);
    const { minPage, maxPage } = getNavBounds();
    const titleEl = document.getElementById("pdf-modal-title");
    const subEl = document.getElementById("pdf-modal-subtitle");
    const pageInput = document.getElementById("pdf-page-input");
    const totalEl = document.getElementById("pdf-page-total");
    const prevBtn = document.getElementById("pdf-btn-prev");
    const nextBtn = document.getElementById("pdf-btn-next");
    const zoomLabel = document.getElementById("pdf-zoom-label");
    const saveNoteBtn = document.getElementById("btn-tr-save-note");
    const chBar = document.getElementById("pdf-chapter-range-bar");

    if (titleEl) {
      titleEl.textContent = chapter
        ? `${chapter.volume === 2 ? "Vol.2 " : ""}Cap. ${chapter.volChapter || chapter.id}: ${chapter.titleEs}`
        : `Lector Interactivo CCNA (Vol. ${currentVolume})`;
    }
    if (subEl) {
      if (rg) {
        const inChIdx = Math.max(1, Math.min(rg.pageCount, currentPage - rg.startPdf + 1));
        subEl.textContent = `Rango del capítulo: Libro p. ${rg.startBook}–${rg.endBook} (PDF ${rg.startPdf}–${rg.endPdf}) · Pág. ${inChIdx} de ${rg.pageCount}`;
      } else {
        const bookTxt = bookPage > 0 ? `Libro p. ${bookPage} · ` : "";
        subEl.textContent = `${bookTxt}PDF p. ${currentPage}${totalPages ? " de " + totalPages : ""}`;
      }
    }
    if (chBar) {
      if (rg) {
        const inChIdx = Math.max(1, Math.min(rg.pageCount, currentPage - rg.startPdf + 1));
        const pct = Math.min(100, Math.round((inChIdx / rg.pageCount) * 100));
        chBar.classList.remove("hidden");
        chBar.innerHTML = `
          <div class="pdf-ch-range-info">
            <span class="pill">📖 Cap. ${chapter.volChapter || chapter.id} · Inicia p. ${rg.startPdf} (Lib. ${rg.startBook}) → Termina p. ${rg.endPdf} (Lib. ${rg.endBook})</span>
            <span class="muted mono" style="font-size:0.78rem;">Pág. ${inChIdx}/${rg.pageCount} (${pct}%)</span>
          </div>
          <div class="pdf-ch-range-actions">
            <div class="progress-track" style="width:110px;height:6px;"><div class="progress-fill" style="width:${pct}%"></div></div>
            <button type="button" class="btn btn-xs btn-ghost" id="btn-pdf-ch-start" title="Ir al inicio del capítulo">⏮ Inicio (${rg.startPdf})</button>
            <button type="button" class="btn btn-xs btn-ghost" id="btn-pdf-ch-end" title="Ir al final del capítulo">Fin (${rg.endPdf}) ⏭</button>
            <button type="button" class="btn btn-xs ${lockedRange ? "btn-primary" : "btn-ghost"}" id="btn-pdf-ch-lock" title="Bloquear o desbloquear navegación solo a este capítulo">${lockedRange ? "🔒 Solo este cap." : "🔓 Libro libre"}</button>
          </div>
        `;
        document.getElementById("btn-pdf-ch-start").onclick = () => renderPage(rg.startPdf);
        document.getElementById("btn-pdf-ch-end").onclick = () => renderPage(Math.min(totalPages || rg.endPdf, rg.endPdf));
        document.getElementById("btn-pdf-ch-lock").onclick = () => {
          if (lockedRange) {
            lockedRange = null;
            window.CCNA_APP?.toast("🔓 Navegación libre por todo el libro activada.");
          } else if (chapter && rg) {
            lockedRange = Object.assign({ chapter }, rg);
            window.CCNA_APP?.toast(`🔒 Bloqueado al Capítulo ${chapter.volChapter || chapter.id} (PDF p. ${rg.startPdf}–${rg.endPdf}).`);
          }
          updateHeaderInfo();
        };
      } else {
        chBar.classList.add("hidden");
      }
    }
    if (pageInput) {
      pageInput.min = String(minPage);
      pageInput.max = String(maxPage);
      pageInput.value = currentPage;
    }
    if (totalEl) totalEl.textContent = lockedRange ? `(${minPage}–${maxPage})` : `/ ${totalPages || "?"}`;
    if (prevBtn) prevBtn.disabled = currentPage <= minPage;
    if (nextBtn) nextBtn.disabled = currentPage >= maxPage;
    if (zoomLabel) zoomLabel.textContent = `${Math.round(currentScale * 100)}%`;
    if (saveNoteBtn) {
      saveNoteBtn.textContent = chapter ? `📝 Guardar en notas (Cap. ${chapter.volChapter || chapter.id})` : "📝 Guardar en notas";
    }
    updateBookmarkBtn();
  }

  function updateBookmarkBtn() {
    const btn = document.getElementById("pdf-btn-bookmark");
    if (!btn) return;
    const bms = window.CCNA_STATE.get().pdfReading?.bookmarks || [];
    const marked = bms.some((b) => b.page === currentPage);
    btn.classList.toggle("btn-warn-soft", marked);
    btn.classList.toggle("btn-ghost", !marked);
    btn.textContent = marked ? "★ Marcada" : "☆ Marcar";
  }

  function renderBookmarksList() {
    const list = document.getElementById("pdf-bookmarks-list");
    if (!list) return;
    const bms = window.CCNA_STATE.get().pdfReading?.bookmarks || [];
    if (!bms.length) {
      list.innerHTML = `<div class="empty-state" style="padding:24px 10px;"><div class="empty-icon">⭐</div><p style="font-size:0.84rem;">Aún no tienes marcadores. Haz clic en <strong>☆ Marcar</strong> arriba para guardar páginas clave del libro.</p></div>`;
      return;
    }
    list.innerHTML = bms
      .map(
        (b) => `<div class="glossary-item bookmark-row" data-bm-page="${b.page}" style="cursor:pointer;display:flex;justify-content:space-between;align-items:center;gap:8px;">
          <div>
            <div class="glossary-en">★ PDF p. ${b.page}${b.bookPage ? ` (Libro p. ${b.bookPage})` : ""}</div>
            <div class="glossary-es">${escapeHtml(b.label)}</div>
          </div>
          <button type="button" class="btn btn-xs btn-ghost" data-bm-del="${b.page}" title="Quitar marcador">✕</button>
        </div>`
      )
      .join("");

    list.querySelectorAll("[data-bm-page]").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (e.target.closest("[data-bm-del]")) return;
        renderPage(Number(el.dataset.bmPage));
      });
    });
    list.querySelectorAll("[data-bm-del]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        window.CCNA_STATE.removePdfBookmark(Number(btn.dataset.bmDel));
        updateBookmarkBtn();
        renderBookmarksList();
      });
    });
    renderHighlightsSideList();
  }

  function renderHighlightsSideList() {
    const box = document.getElementById("pdf-highlights-list");
    if (!box) return;
    const allMap = window.CCNA_STATE.get().pdfReading?.highlights || {};
    const entries = [];
    Object.entries(allMap).forEach(([key, arr]) => {
      const m = key.match(/^v(\d+):(\d+)$/);
      const vol = m ? Number(m[1]) : 1;
      const pg = m ? Number(m[2]) : 1;
      (arr || []).forEach((h) => entries.push({ ...h, pageKey: key, vol, page: pg }));
    });
    entries.sort((a, b) => (a.vol - b.vol) || (a.page - b.page));

    if (!entries.length) {
      box.innerHTML = `<p class="muted" style="font-size:0.8rem;">Subraya texto en el PDF y elige un color (🟡 🟢 🌸) para guardarlo como resaltado persistente.</p>`;
      return;
    }

    box.innerHTML = entries
      .map(
        (h) => `<div class="glossary-item" data-hl-jump="${h.page}" data-hl-vol="${h.vol}" style="cursor:pointer;border-left:4px solid ${h.color};display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
          <div>
            <div class="glossary-en">🖍️ Vol.${h.vol} · PDF p. ${h.page}</div>
            <div class="glossary-es">${escapeHtml(h.text)}</div>
          </div>
          <button type="button" class="btn btn-xs btn-ghost" data-hl-del-key="${h.pageKey}" data-hl-del-id="${h.id}" title="Borrar resaltado">✕</button>
        </div>`
      )
      .join("");

    box.querySelectorAll("[data-hl-jump]").forEach((el) => {
      el.addEventListener("click", (e) => {
        if (e.target.closest("[data-hl-del-id]")) return;
        const targetVol = Number(el.dataset.hlVol);
        const targetPage = Number(el.dataset.hlJump);
        if (targetVol === currentVolume) renderPage(targetPage);
        else window.CCNA_APP?.openPdfVolumePage?.(targetPage, targetVol);
      });
    });

    box.querySelectorAll("[data-hl-del-id]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        window.CCNA_STATE.removePdfHighlight(btn.dataset.hlDelKey, btn.dataset.hlDelId);
        renderHighlightsOnPage(currentPage, document.getElementById("pdf-highlight-layer"));
        if (twoPageMode) renderHighlightsOnPage(currentPage + 1, document.getElementById("pdf-highlight-layer-2"));
        renderHighlightsSideList();
      });
    });
  }

  function renderHighlightsOnPage(pageNum, hlLayerEl) {
    if (!hlLayerEl) return;
    hlLayerEl.innerHTML = "";
    const key = `v${currentVolume}:${pageNum}`;
    const list = (window.CCNA_STATE.get().pdfReading?.highlights || {})[key] || [];
    list.forEach((h) => {
      (h.rects || []).forEach((r) => {
        const div = document.createElement("div");
        div.className = "pdf-hl-rect";
        div.style.left = `${(r.x * 100).toFixed(3)}%`;
        div.style.top = `${(r.y * 100).toFixed(3)}%`;
        div.style.width = `${(r.w * 100).toFixed(3)}%`;
        div.style.height = `${(r.h * 100).toFixed(3)}%`;
        div.style.background = h.color || "#fde047";
        div.title = h.text;
        hlLayerEl.appendChild(div);
      });
    });
  }

  function applySearchHighlightsToTextLayer(textLayerEl) {
    if (!textLayerEl) return;
    const q = activeSearchQuery.trim().toLowerCase();
    textLayerEl.querySelectorAll("span").forEach((sp) => {
      sp.classList.toggle("pdf-search-hit", Boolean(q && sp.textContent.toLowerCase().includes(q)));
    });
  }

  async function searchInChapter(query) {
    activeSearchQuery = String(query || "").trim();
    const resBox = document.getElementById("pdf-search-results");
    applySearchHighlightsToTextLayer(document.getElementById("pdf-text-layer"));
    if (twoPageMode) applySearchHighlightsToTextLayer(document.getElementById("pdf-text-layer-2"));

    if (!activeSearchQuery || !pdfDoc) {
      if (resBox) resBox.innerHTML = "";
      return;
    }

    if (resBox) resBox.innerHTML = `<span class="muted" style="font-size:0.78rem;">Buscando "${escapeHtml(activeSearchQuery)}"...</span>`;
    const qLow = activeSearchQuery.toLowerCase();
    const { minPage, maxPage } = getNavBounds();
    const start = lockedRange ? minPage : currentPage;
    const end = lockedRange ? maxPage : Math.min(totalPages, currentPage + 24);
    const matches = [];

    for (let p = start; p <= end; p++) {
      try {
        const pg = await pdfDoc.getPage(p);
        const tc = await pg.getTextContent();
        const full = tc.items.map((it) => it.str || "").join(" ").toLowerCase();
        if (full.includes(qLow)) {
          let count = 0;
          let idx = 0;
          while ((idx = full.indexOf(qLow, idx)) !== -1) { count++; idx += qLow.length; }
          matches.push({ page: p, count });
        }
      } catch {}
    }

    if (!resBox) return;
    if (!matches.length) {
      resBox.innerHTML = `<span class="muted" style="font-size:0.78rem;">Sin coincidencias en las próximas 25 páginas (p. ${start}–${end}).</span>`;
      return;
    }

    resBox.innerHTML = `<span class="muted" style="font-size:0.76rem;">Coincidencias:</span> ` +
      matches
        .slice(0, 10)
        .map((m) => `<button type="button" class="chip ${m.page === currentPage ? "active" : ""}" data-srch-pg="${m.page}" style="padding:2px 8px;font-size:0.74rem;">p. ${m.page} (${m.count})</button>`)
        .join("");

    resBox.querySelectorAll("[data-srch-pg]").forEach((b) => {
      b.addEventListener("click", () => renderPage(Number(b.dataset.srchPg)));
    });
  }

  function stopTts() {
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    ttsSpeaking = false;
    const btn = document.getElementById("btn-tr-speak");
    if (btn) btn.textContent = "🔊 Escuchar ES";
  }

  function toggleTts() {
    if (!("speechSynthesis" in window)) {
      window.CCNA_APP?.toast("Tu navegador no soporta lectura en voz alta.");
      return;
    }
    if (ttsSpeaking) {
      stopTts();
      return;
    }
    if (!lastTranslatedText) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(lastTranslatedText);
    utter.lang = "es-ES";
    utter.rate = ttsRate;
    const voices = window.speechSynthesis.getVoices();
    const esVoice = voices.find((v) => /^es(-MX|-ES|-US|-419)?/i.test(v.lang));
    if (esVoice) utter.voice = esVoice;
    utter.onend = () => stopTts();
    utter.onerror = () => stopTts();
    ttsSpeaking = true;
    const btn = document.getElementById("btn-tr-speak");
    if (btn) btn.textContent = "⏹ Detener voz";
    window.speechSynthesis.speak(utter);
  }

  function showTranslationOutput({ original, translated, modeLabel, cached, savedLocally, isFullPage, loading, error }) {
    const out = document.getElementById("pdf-tr-output");
    const actions = document.getElementById("pdf-tr-actions");
    if (!out) return;

    if (loading) {
      out.innerHTML = `<div class="tr-loading">⏳ ${escapeHtml(modeLabel || "Traduciendo al español...")}</div>`;
      if (actions) actions.classList.add("hidden");
      return;
    }

    if (error) {
      out.innerHTML = `<div class="pill pill-danger" style="white-space:normal;">${escapeHtml(error)}</div>`;
      if (actions) actions.classList.add("hidden");
      return;
    }

    lastOriginalText = original || "";
    lastTranslatedText = translated || "";

    const paragraphs = lastTranslatedText.split(/\n{2,}/).filter((p) => p.trim());
    out.innerHTML = `
      <div class="tr-meta-row">
        <span class="pill">${escapeHtml(modeLabel || "Traducción EN → ES")}</span>
        <div style="display:flex;gap:6px;align-items:center;">
          ${savedLocally || cached ? `<span class="pill pill-success" title="Guardada en tu PC para lectura offline instantánea">💾 Guardada local</span>` : ""}
          ${isFullPage ? `<button type="button" class="btn btn-xs btn-ghost" id="btn-tr-retranslate" title="Volver a traducir esta página">↻</button>` : ""}
        </div>
      </div>
      ${
        original && original.length <= 500
          ? `<div class="tr-original-quote"><strong>Original (EN):</strong> ${escapeHtml(original)}</div>`
          : ""
      }
      <div class="tr-es-body">
        ${paragraphs.map((p) => `<p>${escapeHtml(p)}</p>`).join("")}
      </div>
    `;
    const reBtn = document.getElementById("btn-tr-retranslate");
    if (reBtn) reBtn.onclick = () => translateCurrentPage(true);
    if (actions) actions.classList.remove("hidden");
  }

  function showEmptyTranslationPrompt() {
    const out = document.getElementById("pdf-tr-output");
    const actions = document.getElementById("pdf-tr-actions");
    if (out) {
      out.innerHTML = `
        <div class="empty-state" style="padding:26px 10px;">
          <div class="empty-icon">🌐</div>
          <p style="font-size:0.86rem;"><strong>Subraya cualquier texto</strong> en el PDF para traducirlo al instante, o haz clic en <strong>🌐 Traducir Página</strong> para traducir y <strong>guardar esta página localmente</strong>.</p>
        </div>
      `;
    }
    if (actions) actions.classList.add("hidden");
  }

  async function translateTextAndShow(text, modeLabel) {
    showTranslationOutput({ loading: true, modeLabel: modeLabel || "Traduciendo selección..." });
    const res = await requestTranslation(text);
    if (!res.ok) {
      showTranslationOutput({ error: res.error });
      return;
    }
    showTranslationOutput({
      original: text,
      translated: res.translated,
      modeLabel: modeLabel || "Traducción de selección (EN → ES)",
      cached: res.cached
    });
  }

  async function loadSavedPageTranslationIfExists(vol, pageNum) {
    const cacheKey = `v${vol}_p${pageNum}`;
    const trBtn = document.getElementById("pdf-btn-tr-page");

    // 1. Check in-memory or localStorage mirror first
    if (pageTranslationCache[cacheKey]) {
      if (trBtn) trBtn.textContent = "💾 Traducción Guardada";
      showTranslationOutput({
        original: pageTranslationCache[cacheKey].original || "",
        translated: pageTranslationCache[cacheKey].translated,
        modeLabel: `Vol.${vol} · Página PDF ${pageNum} (ES)`,
        cached: true,
        savedLocally: true,
        isFullPage: true
      });
      return;
    }

    // 2. Check disk database via local server
    if (window.location.protocol.startsWith("http")) {
      try {
        const res = await fetch(`/api/page-translation/v${vol}/${pageNum}`, { cache: "no-store" });
        if (res.ok) {
          const data = await res.json();
          if (data && data.ok && data.found && data.translated) {
            // Make sure user didn't already flip away to another page while fetching
            if (currentVolume !== vol || currentPage !== pageNum) return;
            pageTranslationCache[cacheKey] = { original: "", translated: data.translated };
            if (trBtn) trBtn.textContent = "💾 Traducción Guardada";
            showTranslationOutput({
              original: "",
              translated: data.translated,
              modeLabel: `Vol.${vol} · Página PDF ${pageNum} (ES)`,
              cached: true,
              savedLocally: true,
              isFullPage: true
            });
            return;
          }
        }
      } catch {}
    }

    // 3. Fallback localStorage check
    try {
      const ls = localStorage.getItem("ccna_tr_" + cacheKey);
      if (ls && currentVolume === vol && currentPage === pageNum) {
        pageTranslationCache[cacheKey] = { original: "", translated: ls };
        if (trBtn) trBtn.textContent = "💾 Traducción Guardada";
        showTranslationOutput({
          original: "",
          translated: ls,
          modeLabel: `Vol.${vol} · Página PDF ${pageNum} (ES)`,
          cached: true,
          savedLocally: true,
          isFullPage: true
        });
        return;
      }
    } catch {}

    if (currentVolume === vol && currentPage === pageNum) {
      if (trBtn) trBtn.textContent = "🌐 Traducir Página";
      showEmptyTranslationPrompt();
    }
  }

  async function translateCurrentPage(force = false) {
    if (!pdfDoc) return;
    const vol = currentVolume;
    const pg = currentPage;
    const cacheKey = `v${vol}_p${pg}`;
    if (!force && pageTranslationCache[cacheKey]) {
      showTranslationOutput({
        original: pageTranslationCache[cacheKey].original,
        translated: pageTranslationCache[cacheKey].translated,
        modeLabel: `Vol.${vol} · Página PDF ${pg} (ES)`,
        cached: true,
        savedLocally: true,
        isFullPage: true
      });
      return;
    }

    showTranslationOutput({ loading: true, modeLabel: `Extrayendo y traduciendo página ${pg}...` });
    try {
      const page = await pdfDoc.getPage(pg);
      const tc = await page.getTextContent();
      const cleanText = cleanPdfItemsToParagraphs(tc.items);
      if (!cleanText.trim()) {
        showTranslationOutput({ error: "Esta página parece ser una imagen escaneada sin capa de texto seleccionable." });
        return;
      }
      const res = await requestTranslation(cleanText, { vol, page: pg, force });
      if (!res.ok) {
        showTranslationOutput({ error: res.error });
        return;
      }
      pageTranslationCache[cacheKey] = { original: cleanText, translated: res.translated };
      try { localStorage.setItem("ccna_tr_" + cacheKey, res.translated); } catch {}
      const trBtn = document.getElementById("pdf-btn-tr-page");
      if (trBtn) trBtn.textContent = "💾 Traducción Guardada";
      showTranslationOutput({
        original: cleanText,
        translated: res.translated,
        modeLabel: `Vol.${vol} · Página PDF ${pg} (ES)`,
        cached: res.cached,
        savedLocally: true,
        isFullPage: true
      });
      window.CCNA_APP?.toast(`💾 Traducción de página ${pg} guardada localmente en disco.`);
    } catch (err) {
      showTranslationOutput({ error: "Error leyendo texto de la página: " + err.message });
    }
  }

  async function renderSinglePageToSlot(pageNum, canvasEl, textLayerEl, hlLayerEl, wrapEl, scaleToUse) {
    const page = await pdfDoc.getPage(pageNum);
    const viewport = page.getViewport({ scale: scaleToUse });
    const dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvasEl.width = Math.floor(viewport.width * dpr);
    canvasEl.height = Math.floor(viewport.height * dpr);
    canvasEl.style.width = `${Math.floor(viewport.width)}px`;
    canvasEl.style.height = `${Math.floor(viewport.height)}px`;

    wrapEl.style.width = `${Math.floor(viewport.width)}px`;
    wrapEl.style.height = `${Math.floor(viewport.height)}px`;
    wrapEl.classList.toggle("night-mode", nightMode);

    const ctx = canvasEl.getContext("2d");
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    const task = page.render({ canvasContext: ctx, viewport });
    await task.promise;

    textLayerEl.innerHTML = "";
    textLayerEl.style.width = `${Math.floor(viewport.width)}px`;
    textLayerEl.style.height = `${Math.floor(viewport.height)}px`;
    textLayerEl.style.setProperty("--scale-factor", String(viewport.scale));

    const textContent = await page.getTextContent();
    const lib = getPdfLib();
    if (lib && typeof lib.renderTextLayer === "function") {
      const tlTask = lib.renderTextLayer({
        textContentSource: textContent,
        container: textLayerEl,
        viewport,
        textDivs: []
      });
      if (tlTask && tlTask.promise) await tlTask.promise;
    }

    renderHighlightsOnPage(pageNum, hlLayerEl);
    applySearchHighlightsToTextLayer(textLayerEl);
  }

  async function renderPage(num) {
    if (!pdfDoc) return;
    const { minPage, maxPage } = getNavBounds();
    const clamped = Math.max(minPage, Math.min(maxPage, Number(num) || minPage));
    currentPage = clamped;
    window.CCNA_STATE.setPdfLastPage(currentPage, currentVolume);
    const chapterToSave = (lockedRange && lockedRange.chapter) || detectChapterForPdfPage(currentPage).chapter;
    if (chapterToSave) {
      window.CCNA_STATE.setChapterPdfPage(chapterToSave.id, currentPage);
    }
    if (window.CCNA_APP && window.CCNA_APP.refreshDashboard) window.CCNA_APP.refreshDashboard();
    updateHeaderInfo();
    hideSelectionPopover();
    loadSavedPageTranslationIfExists(currentVolume, currentPage);

    const stage = document.getElementById("pdf-canvas-stage");
    const nativeBox = document.getElementById("pdf-native-iframe-wrap");
    if (nativeFallback) {
      if (stage) stage.classList.add("hidden");
      if (nativeBox) {
        nativeBox.classList.remove("hidden");
        nativeBox.innerHTML = `<iframe src="${loadedUrl}#page=${currentPage}" title="CCNA PDF"></iframe>`;
      }
      return;
    } else {
      if (stage) stage.classList.remove("hidden");
      if (nativeBox) nativeBox.classList.add("hidden");
    }

    if (renderTask) { try { renderTask.cancel(); } catch {} renderTask = null; }
    if (renderTask2) { try { renderTask2.cancel(); } catch {} renderTask2 = null; }

    const canvas = document.getElementById("pdf-canvas");
    const textLayerDiv = document.getElementById("pdf-text-layer");
    const pageWrap = document.getElementById("pdf-page-container");
    const pageWrap2 = document.getElementById("pdf-page-container-2");
    const canvas2 = document.getElementById("pdf-canvas-2");
    const textLayer2 = document.getElementById("pdf-text-layer-2");
    const loadingBanner = document.getElementById("pdf-page-loading");
    if (!canvas || !textLayerDiv || !pageWrap) return;

    if (loadingBanner) loadingBanner.classList.remove("hidden");

    try {
      const effectiveScale = twoPageMode ? Math.min(currentScale, 0.95) : currentScale;
      await renderSinglePageToSlot(currentPage, canvas, textLayerDiv, document.getElementById("pdf-highlight-layer"), pageWrap, effectiveScale);

      if (twoPageMode && currentPage + 1 <= maxPage && pageWrap2 && canvas2 && textLayer2) {
        pageWrap2.classList.remove("hidden");
        await renderSinglePageToSlot(currentPage + 1, canvas2, textLayer2, document.getElementById("pdf-highlight-layer-2"), pageWrap2, effectiveScale);
      } else if (pageWrap2) {
        pageWrap2.classList.add("hidden");
      }

      if (loadingBanner) loadingBanner.classList.add("hidden");
      if (stage) stage.scrollTop = 0;
    } catch (err) {
      if (err && err.name === "RenderingCancelledException") return;
      console.warn("Error renderizando página PDF:", err);
      if (loadingBanner) loadingBanner.classList.add("hidden");
    }
  }

  function hideSelectionPopover() {
    const pop = document.getElementById("pdf-selection-popover");
    if (pop) pop.classList.add("hidden");
  }

  function handleTextSelection() {
    const sel = window.getSelection();
    const text = sel ? sel.toString().replace(/([a-zA-Z])-\s+([a-z])/g, "$1$2").replace(/\s+/g, " ").trim() : "";
    const textLayer1 = document.getElementById("pdf-text-layer");
    const textLayer2 = document.getElementById("pdf-text-layer-2");
    if (!text || text.length < 2 || !sel.rangeCount) {
      hideSelectionPopover();
      return;
    }
    const range = sel.getRangeAt(0);
    const inside1 = textLayer1 && textLayer1.contains(range.commonAncestorContainer);
    const inside2 = textLayer2 && textLayer2.contains(range.commonAncestorContainer);
    if (!inside1 && !inside2) {
      hideSelectionPopover();
      return;
    }

    // Capture normalized [0..1] highlight rectangles so highlights scale cleanly at any zoom
    const hostWrap = document.getElementById(inside2 ? "pdf-page-container-2" : "pdf-page-container");
    const hostRect = hostWrap ? hostWrap.getBoundingClientRect() : null;
    const rawRects = Array.from(range.getClientRects()).filter((r) => r.width > 2 && r.height > 2);
    const normRects = hostRect && hostRect.width > 0 && hostRect.height > 0
      ? rawRects.map((r) => ({
          x: Math.max(0, (r.left - hostRect.left) / hostRect.width),
          y: Math.max(0, (r.top - hostRect.top) / hostRect.height),
          w: Math.min(1, r.width / hostRect.width),
          h: Math.min(1, r.height / hostRect.height)
        }))
      : [];
    lastSelectionMeta = { text, pageNum: inside2 ? currentPage + 1 : currentPage, isSlot2: inside2, rects: normRects };

    // Show floating quick-action popover above selection
    const pop = document.getElementById("pdf-selection-popover");
    const rect = range.getBoundingClientRect();
    const modalRect = document.getElementById("pdf-reader-shell").getBoundingClientRect();
    if (pop && rect.width > 0) {
      pop.style.left = `${Math.max(12, Math.min(modalRect.width - 260, rect.left - modalRect.left))}px`;
      pop.style.top = `${Math.max(10, rect.top - modalRect.top - 42)}px`;
      pop.dataset.selText = text;
      pop.classList.remove("hidden");
    }

    // If auto-translate on selection is enabled, translate immediately (debounced 250ms)
    if (autoTranslateSelection) {
      if (selectionDebounce) clearTimeout(selectionDebounce);
      selectionDebounce = setTimeout(() => {
        switchReaderTab("translate");
        translateTextAndShow(text, "Selección traducida al instante (EN → ES)");
      }, 250);
    }
  }

  function switchReaderTab(tab) {
    document.querySelectorAll("#pdf-side-tabs .tab-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.pdftab === tab);
    });
    document.querySelectorAll(".pdf-side-panel").forEach((p) => p.classList.remove("active"));
    document.getElementById("pdf-side-" + tab)?.classList.add("active");
  }

  function renderGlossary(query = "") {
    const list = document.getElementById("pdf-glossary-list");
    if (!list) return;
    const q = query.trim().toLowerCase();
    const items = OFFLINE_GLOSSARY.filter(
      (g) => !q || g.en.toLowerCase().includes(q) || g.es.toLowerCase().includes(q)
    );
    list.innerHTML = items.length
      ? items
          .map(
            (g) => `<div class="glossary-item">
              <div class="glossary-en">${escapeHtml(g.en)}</div>
              <div class="glossary-es">${escapeHtml(g.es)}</div>
            </div>`
          )
          .join("")
      : `<p class="muted">Sin coincidencias en el glosario offline.</p>`;
  }

  async function open(url, pdfPage, title, bookPage, volume = 1, chapterId = null) {
    const modal = document.getElementById("pdf-modal");
    if (!modal) return;
    modal.classList.remove("hidden");
    currentVolume = volume || 1;
    currentPage = Math.max(1, Number(pdfPage) || 1);
    nativeFallback = false;

    // Lock navigation strictly to chapter range when opened for a specific chapter
    if (chapterId && window.CCNA_DATA?.CHAPTERS && window.CCNA_DATA?.getChapterPageRange) {
      const ch = window.CCNA_DATA.CHAPTERS.find((c) => c.id === chapterId);
      const rg = ch ? window.CCNA_DATA.getChapterPageRange(ch) : null;
      lockedRange = ch && rg ? Object.assign({ chapter: ch }, rg) : null;
    } else {
      lockedRange = null;
    }
    updateHeaderInfo();

    const lib = getPdfLib();
    if (!lib) {
      nativeFallback = true;
      loadedUrl = url;
      renderPage(currentPage);
      return;
    }

    lib.GlobalWorkerOptions.workerSrc = "vendor/pdfjs/pdf.worker.min.js";

    if (loadedUrl !== url || !pdfDoc) {
      const loadingBanner = document.getElementById("pdf-page-loading");
      if (loadingBanner) {
        loadingBanner.textContent = `Cargando PDF Volumen ${currentVolume}...`;
        loadingBanner.classList.remove("hidden");
      }
      try {
        loadedUrl = url;
        const task = lib.getDocument({ url, disableAutoFetch: false });
        pdfDoc = await task.promise;
        totalPages = pdfDoc.numPages;
        if (loadingBanner) loadingBanner.textContent = "Renderizando página...";
      } catch (err) {
        console.warn("PDF.js fallback a visor nativo:", err);
        nativeFallback = true;
        renderPage(currentPage);
        return;
      }
    }

    if (currentPage > totalPages) {
      window.CCNA_APP?.toast(`Este PDF del Volumen ${currentVolume} tiene ${totalPages} páginas. Mostrando última página disponible (${totalPages}).`);
      currentPage = totalPages;
    }

    // Fit width nicely on first open
    const stage = document.getElementById("pdf-canvas-stage");
    if (stage && stage.clientWidth > 100) {
      const p = await pdfDoc.getPage(currentPage);
      const baseVp = p.getViewport({ scale: 1 });
      const fitScale = Math.min(1.6, Math.max(0.85, (stage.clientWidth - 40) / baseVp.width));
      currentScale = +fitScale.toFixed(2);
    }

    renderPage(currentPage);
  }

  function init() {
    const prevBtn = document.getElementById("pdf-btn-prev");
    const nextBtn = document.getElementById("pdf-btn-next");
    const pageInput = document.getElementById("pdf-page-input");
    const zoomIn = document.getElementById("pdf-zoom-in");
    const zoomOut = document.getElementById("pdf-zoom-out");
    const zoomFit = document.getElementById("pdf-zoom-fit");
    const nightBtn = document.getElementById("pdf-btn-night");
    const toggleSideBtn = document.getElementById("pdf-btn-toggle-side");
    const nativeBtn = document.getElementById("pdf-btn-native");
    const trPageBtn = document.getElementById("pdf-btn-tr-page");
    const autoChk = document.getElementById("pdf-auto-translate");

    if (toggleSideBtn) {
      toggleSideBtn.addEventListener("click", () => {
        const body = document.querySelector(".pdf-reader-body");
        if (!body) return;
        const hidden = body.classList.toggle("side-hidden");
        toggleSideBtn.textContent = hidden ? "◧ Mostrar Traductor" : "◧ Traductor";
      });
    }

    if (prevBtn) prevBtn.addEventListener("click", () => renderPage(currentPage - (twoPageMode ? 2 : 1)));
    if (nextBtn) nextBtn.addEventListener("click", () => renderPage(currentPage + (twoPageMode ? 2 : 1)));
    if (pageInput) {
      pageInput.addEventListener("change", () => {
        const val = Number(pageInput.value);
        const { minPage, maxPage } = getNavBounds();
        if (!Number.isNaN(val)) {
          renderPage(Math.max(minPage, Math.min(maxPage, val)));
        }
      });
    }
    if (zoomIn) zoomIn.addEventListener("click", () => { currentScale = Math.min(2.4, +(currentScale + 0.15).toFixed(2)); renderPage(currentPage); });
    if (zoomOut) zoomOut.addEventListener("click", () => { currentScale = Math.max(0.6, +(currentScale - 0.15).toFixed(2)); renderPage(currentPage); });
    if (zoomFit) {
      zoomFit.addEventListener("click", async () => {
        if (!pdfDoc) return;
        const stage = document.getElementById("pdf-canvas-stage");
        const p = await pdfDoc.getPage(currentPage);
        const baseVp = p.getViewport({ scale: 1 });
        currentScale = +Math.min(2.0, Math.max(0.75, (stage.clientWidth - 40) / baseVp.width)).toFixed(2);
        renderPage(currentPage);
      });
    }
    if (nightBtn) {
      nightBtn.addEventListener("click", () => {
        nightMode = !nightMode;
        nightBtn.classList.toggle("btn-primary", nightMode);
        document.getElementById("pdf-page-container")?.classList.toggle("night-mode", nightMode);
        document.getElementById("pdf-page-container-2")?.classList.toggle("night-mode", nightMode);
      });
    }
    const twoPageBtn = document.getElementById("pdf-btn-twopage");
    if (twoPageBtn) {
      twoPageBtn.addEventListener("click", () => {
        twoPageMode = !twoPageMode;
        twoPageBtn.classList.toggle("btn-primary", twoPageMode);
        twoPageBtn.classList.toggle("btn-ghost", !twoPageMode);
        renderPage(currentPage);
      });
    }
    const bmBtn = document.getElementById("pdf-btn-bookmark");
    if (bmBtn) {
      bmBtn.addEventListener("click", () => {
        const { bookPage, chapter } = detectChapterForPdfPage(currentPage);
        const label = chapter ? `Cap. ${chapter.id}: ${chapter.titleEs}` : `Página PDF ${currentPage}`;
        const added = window.CCNA_STATE.togglePdfBookmark(currentPage, label, bookPage);
        updateBookmarkBtn();
        renderBookmarksList();
        window.CCNA_APP?.toast(added ? `★ Página ${currentPage} guardada en marcadores.` : `Marcador de página ${currentPage} eliminado.`);
      });
    }
    if (nativeBtn) {
      nativeBtn.addEventListener("click", () => {
        nativeFallback = !nativeFallback;
        nativeBtn.textContent = nativeFallback ? "✨ Lector Interactivo" : "📄 Vista Nativa";
        renderPage(currentPage);
      });
    }
    if (trPageBtn) {
      trPageBtn.addEventListener("click", () => {
        switchReaderTab("translate");
        translateCurrentPage();
      });
    }
    if (autoChk) {
      autoChk.checked = autoTranslateSelection;
      autoChk.addEventListener("change", () => {
        autoTranslateSelection = autoChk.checked;
      });
    }

    // Side tabs
    document.querySelectorAll("#pdf-side-tabs .tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        switchReaderTab(btn.dataset.pdftab);
        if (btn.dataset.pdftab === "bookmarks") renderBookmarksList();
      });
    });
    renderBookmarksList();

    document.getElementById("btn-tr-speak")?.addEventListener("click", toggleTts);
    document.getElementById("btn-close-pdf-modal")?.addEventListener("click", () => {
      stopTts();
      window.CCNA_STATE.flushPending();
      if (window.CCNA_APP && window.CCNA_APP.refreshChapters) window.CCNA_APP.refreshChapters();
    });

    // Manual translate box
    const manualForm = document.getElementById("pdf-manual-tr-form");
    if (manualForm) {
      manualForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const txt = document.getElementById("pdf-manual-tr-input").value.trim();
        if (txt) translateTextAndShow(txt, "Traducción manual (EN → ES)");
      });
    }

    // Text selection handler inside PDF stage
    const stage = document.getElementById("pdf-canvas-stage");
    if (stage) {
      stage.addEventListener("mouseup", handleTextSelection);
      stage.addEventListener("scroll", hideSelectionPopover);
    }

    // Floating popover buttons
    document.getElementById("pop-btn-translate")?.addEventListener("click", () => {
      const txt = document.getElementById("pdf-selection-popover").dataset.selText;
      hideSelectionPopover();
      if (txt) {
        switchReaderTab("translate");
        translateTextAndShow(txt, "Selección traducida (EN → ES)");
      }
    });

    document.getElementById("pop-btn-note")?.addEventListener("click", () => {
      const txt = document.getElementById("pdf-selection-popover").dataset.selText;
      hideSelectionPopover();
      if (txt) saveSnippetToChapterNotes(txt, "");
    });

    document.querySelectorAll("[data-hl-color]").forEach((btn) => {
      btn.addEventListener("click", () => {
        if (!lastSelectionMeta || !lastSelectionMeta.rects.length) return;
        const color = btn.dataset.hlColor;
        const key = `v${currentVolume}:${lastSelectionMeta.pageNum}`;
        window.CCNA_STATE.addPdfHighlight(key, {
          text: lastSelectionMeta.text.slice(0, 320),
          color,
          rects: lastSelectionMeta.rects
        });
        renderHighlightsOnPage(
          lastSelectionMeta.pageNum,
          document.getElementById(lastSelectionMeta.isSlot2 ? "pdf-highlight-layer-2" : "pdf-highlight-layer")
        );
        renderHighlightsSideList();
        hideSelectionPopover();
        window.getSelection()?.removeAllRanges();
        window.CCNA_APP?.toast("🖍️ Resaltado guardado en tu base de datos.");
      });
    });

    const searchForm = document.getElementById("pdf-search-form");
    if (searchForm) {
      searchForm.addEventListener("submit", (e) => {
        e.preventDefault();
        searchInChapter(document.getElementById("pdf-search-input").value);
      });
    }
    document.getElementById("pdf-search-clear")?.addEventListener("click", () => {
      const inp = document.getElementById("pdf-search-input");
      if (inp) inp.value = "";
      searchInChapter("");
    });

    // Translation action buttons
    document.getElementById("btn-tr-copy")?.addEventListener("click", () => {
      if (!lastTranslatedText) return;
      navigator.clipboard?.writeText(lastTranslatedText);
      window.CCNA_APP?.toast("Traducción copiada al portapapeles.");
    });

    document.getElementById("btn-tr-save-note")?.addEventListener("click", () => {
      if (!lastTranslatedText) return;
      saveSnippetToChapterNotes(lastOriginalText, lastTranslatedText);
    });

    document.getElementById("btn-tr-flashcard")?.addEventListener("click", () => {
      if (!lastTranslatedText) return;
      const { chapter } = detectChapterForPdfPage(currentPage);
      const partSel = document.getElementById("new-fc-part");
      if (partSel && chapter) partSel.value = String(chapter.partId);
      document.getElementById("new-fc-front").value = (lastOriginalText || "").slice(0, 240);
      document.getElementById("new-fc-back").value = lastTranslatedText.slice(0, 400);
      document.getElementById("fc-modal")?.classList.remove("hidden");
    });

    // Offline glossary filter
    const glSearch = document.getElementById("pdf-glossary-search");
    if (glSearch) glSearch.addEventListener("input", () => renderGlossary(glSearch.value));
    renderGlossary();

    // Keyboard page navigation when PDF modal is open
    document.addEventListener("keydown", (e) => {
      const modal = document.getElementById("pdf-modal");
      if (!modal || modal.classList.contains("hidden")) return;
      if (["INPUT", "TEXTAREA", "SELECT"].includes(document.activeElement.tagName)) return;
      if (e.key === "ArrowRight") renderPage(currentPage + (twoPageMode ? 2 : 1));
      else if (e.key === "ArrowLeft") renderPage(currentPage - (twoPageMode ? 2 : 1));
      else if (e.key === "Escape") {
        stopTts();
        window.CCNA_STATE.flushPending();
        modal.classList.add("hidden");
        window.CCNA_APP?.refreshChapters?.();
      }
    });
  }

  function saveSnippetToChapterNotes(original, translated) {
    const { bookPage, chapter } = detectChapterForPdfPage(currentPage);
    const chId = chapter ? chapter.id : 1;
    const prev = window.CCNA_STATE.get().chapterNotes[chId] || "";
    const snippet = translated
      ? `[Libro p.${bookPage > 0 ? bookPage : currentPage}] ${translated}`
      : `[Libro p.${bookPage > 0 ? bookPage : currentPage}] ${original}`;
    const updated = prev ? `${prev}\n\n${snippet}` : snippet;
    window.CCNA_STATE.setChapterNote(chId, updated);
    window.CCNA_STATE.flushPending();
    window.CCNA_APP?.toast(`📝 Guardado en las notas del Capítulo ${chId} (BD en disco).`);
  }

  return { init, open, translateCurrentPage, stopTts, refreshBookmarks: renderBookmarksList, getCurrentPageUrl: () => (loadedUrl ? `${loadedUrl}#page=${currentPage}` : null) };
})();
