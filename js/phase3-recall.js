// Phase 3: Active Recall Modules — Memory Tables (Wendell Odom style) & CCNA Drag & Drop Challenges
window.CCNA_RECALL = (function () {
  // =========================================================================
  // 1. FILL-IN-THE-BLANK MEMORY TABLES (Active Recall)
  // =========================================================================
  const MEMORY_TABLES = [
    {
      id: "mt-ad",
      title: "Distancias Administrativas (Cisco IOS)",
      chapters: "Cap. 16",
      hint: "Escribe el número exacto de Distancia Administrativa por defecto.",
      colPrompt: "Fuente de Ruta",
      colAnswer: "AD por Defecto",
      rows: [
        { prompt: "Directly Connected (C)", accept: ["0"], display: "0" },
        { prompt: "Static Route (S)", accept: ["1"], display: "1" },
        { prompt: "External BGP (eBGP)", accept: ["20"], display: "20" },
        { prompt: "Internal EIGRP (D)", accept: ["90"], display: "90" },
        { prompt: "OSPF (O)", accept: ["110"], display: "110" },
        { prompt: "IS-IS (i)", accept: ["115"], display: "115" },
        { prompt: "RIP (R)", accept: ["120"], display: "120" },
        { prompt: "Internal BGP (iBGP)", accept: ["200"], display: "200" }
      ]
    },
    {
      id: "mt-ports",
      title: "Puertos TCP / UDP Esenciales del Examen",
      chapters: "Caps. 1, 6, 27",
      hint: "Escribe el número de puerto principal (ej. 22, 53, 5246).",
      colPrompt: "Protocolo / Servicio",
      colAnswer: "Número de Puerto",
      rows: [
        { prompt: "SSH (TCP)", accept: ["22"], display: "22" },
        { prompt: "Telnet (TCP)", accept: ["23"], display: "23" },
        { prompt: "SMTP (TCP)", accept: ["25"], display: "25" },
        { prompt: "DNS (UDP/TCP)", accept: ["53"], display: "53" },
        { prompt: "TFTP (UDP)", accept: ["69"], display: "69" },
        { prompt: "HTTP (TCP)", accept: ["80"], display: "80" },
        { prompt: "NTP (UDP)", accept: ["123"], display: "123" },
        { prompt: "HTTPS (TCP)", accept: ["443"], display: "443" },
        { prompt: "Syslog (UDP)", accept: ["514"], display: "514" },
        { prompt: "CAPWAP Control (UDP)", accept: ["5246"], display: "5246" },
        { prompt: "CAPWAP Datos (UDP)", accept: ["5247"], display: "5247" }
      ]
    },
    {
      id: "mt-stp-cidr",
      title: "Costos STP (802.1D) y Octetos de Máscara IPv4",
      chapters: "Caps. 9 y 13",
      hint: "Escribe el costo numérico STP o el último octeto decimal de la máscara.",
      colPrompt: "Concepto / Prefijo",
      colAnswer: "Valor Exacto",
      rows: [
        { prompt: "Costo STP para 10 Mbps", accept: ["100"], display: "100" },
        { prompt: "Costo STP para 100 Mbps (FastEthernet)", accept: ["19"], display: "19" },
        { prompt: "Costo STP para 1 Gbps (GigabitEthernet)", accept: ["4"], display: "4" },
        { prompt: "Costo STP para 10 Gbps", accept: ["2"], display: "2" },
        { prompt: "Último octeto de máscara /25", accept: ["128", "255.255.255.128"], display: "128" },
        { prompt: "Último octeto de máscara /26", accept: ["192", "255.255.255.192"], display: "192" },
        { prompt: "Último octeto de máscara /27", accept: ["224", "255.255.255.224"], display: "224" },
        { prompt: "Último octeto de máscara /28", accept: ["240", "255.255.255.240"], display: "240" },
        { prompt: "Último octeto de máscara /29", accept: ["248", "255.255.255.248"], display: "248" },
        { prompt: "Último octeto de máscara /30", accept: ["252", "255.255.255.252"], display: "252" }
      ]
    },
    {
      id: "mt-ipv6",
      title: "Prefijos y Direcciones Especiales IPv6",
      chapters: "Caps. 22–24",
      hint: "Escribe el prefijo o dirección IPv6 estándar (mayúsculas o minúsculas).",
      colPrompt: "Tipo de Dirección IPv6",
      colAnswer: "Prefijo / Dirección",
      rows: [
        { prompt: "Global Unicast (GUA)", accept: ["2000::/3"], display: "2000::/3" },
        { prompt: "Unique Local (ULA)", accept: ["fc00::/7", "fd00::/8"], display: "FC00::/7" },
        { prompt: "Link-Local (LLA)", accept: ["fe80::/10", "fe80::/64"], display: "FE80::/10" },
        { prompt: "Multicast (Rango general)", accept: ["ff00::/8"], display: "FF00::/8" },
        { prompt: "Multicast Todos los Nodos (Link-Local)", accept: ["ff02::1"], display: "FF02::1" },
        { prompt: "Multicast Todos los Routers (Link-Local)", accept: ["ff02::2"], display: "FF02::2" },
        { prompt: "Loopback IPv6", accept: ["::1", "::1/128"], display: "::1/128" },
        { prompt: "Ruta por Defecto IPv6", accept: ["::/0"], display: "::/0" }
      ]
    }
  ];

  let activeMtIdx = 0;

  function renderMemoryTables(container) {
    if (!container) return;
    const mt = MEMORY_TABLES[activeMtIdx];
    const solved = (window.CCNA_STATE.get().recallStats?.memoryTablesSolved) || [];

    container.innerHTML = `
      <div class="card">
        <div class="drill-top">
          <div>
            <span class="pill">Active Recall · Memory Tables</span>
            <h2 style="margin-top:6px;">${mt.title} <span class="muted" style="font-size:0.85rem;">(${mt.chapters})</span></h2>
            <p class="muted" style="font-size:0.86rem;">${mt.hint}</p>
          </div>
          <div class="chip-group">
            ${MEMORY_TABLES.map((t, i) => `<button class="chip ${i === activeMtIdx ? "active" : ""}" data-mt-idx="${i}">${i + 1}. ${t.title.split(" ")[0]}${solved.includes(t.id) ? " ✓" : ""}</button>`).join("")}
          </div>
        </div>

        <form id="mt-form">
          <div class="ref-table-wrap">
            <table class="data-table">
              <thead><tr><th>${mt.colPrompt}</th><th>${mt.colAnswer}</th><th>Resultado</th></tr></thead>
              <tbody>
                ${mt.rows
                  .map(
                    (r, i) => `
                    <tr>
                      <td><strong>${r.prompt}</strong></td>
                      <td><input type="text" class="text-input mono mt-input" data-row="${i}" placeholder="Escribe de memoria..." autocomplete="off" style="width:200px;" /></td>
                      <td id="mt-res-${i}" class="muted">—</td>
                    </tr>
                  `
                  )
                  .join("")}
              </tbody>
            </table>
          </div>
          <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap;">
            <button type="submit" class="btn btn-primary">✓ Comprobar Memoria</button>
            <button type="button" class="btn btn-secondary" id="btn-mt-reveal">💡 Revelar Faltantes</button>
            <button type="button" class="btn btn-ghost" id="btn-mt-clear">↺ Limpiar</button>
          </div>
        </form>
        <div id="mt-summary" class="mt-16"></div>
      </div>
    `;

    container.querySelectorAll("[data-mt-idx]").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeMtIdx = Number(btn.dataset.mtIdx);
        renderMemoryTables(container);
      });
    });

    document.getElementById("btn-mt-clear").onclick = () => renderMemoryTables(container);

    document.getElementById("btn-mt-reveal").onclick = () => {
      mt.rows.forEach((r, i) => {
        const inp = container.querySelector(`.mt-input[data-row="${i}"]`);
        const res = document.getElementById(`mt-res-${i}`);
        if (!inp.classList.contains("correct")) {
          inp.value = r.display;
          res.innerHTML = `<span class="pill">Respuesta: ${r.display}</span>`;
        }
      });
    };

    document.getElementById("mt-form").addEventListener("submit", (e) => {
      e.preventDefault();
      let hits = 0;
      mt.rows.forEach((r, i) => {
        const inp = container.querySelector(`.mt-input[data-row="${i}"]`);
        const res = document.getElementById(`mt-res-${i}`);
        const val = inp.value.trim().toLowerCase();
        inp.classList.remove("correct", "wrong");
        if (r.accept.includes(val)) {
          hits++;
          inp.classList.add("correct");
          res.innerHTML = `<span class="pill pill-success">✓ Correcto</span>`;
        } else {
          inp.classList.add("wrong");
          res.innerHTML = `<span class="pill pill-danger">✕ Esperado: ${r.display}</span>`;
        }
      });

      const pct = Math.round((hits / mt.rows.length) * 100);
      const sum = document.getElementById("mt-summary");
      if (hits === mt.rows.length) {
        window.CCNA_STATE.markRecallCompleted("memory", mt.id);
        sum.innerHTML = `<div class="pill pill-success">🏆 ¡100% de memoria exacta (${hits}/${mt.rows.length})! Tabla dominada.</div>`;
        if (window.CCNA_APP) window.CCNA_APP.toast(`🏆 Memory Table dominada: ${mt.title}`);
      } else {
        sum.innerHTML = `<div class="pill ${pct >= 70 ? "pill-warn" : "pill-danger"}">Resultado: ${hits}/${mt.rows.length} (${pct}%). Repasa los campos en rojo y vuelve a intentarlo.</div>`;
      }
    });
  }

  // =========================================================================
  // 2. CCNA DRAG & DROP / MATCHING CHALLENGES (6 Official-Style Exercises)
  // =========================================================================
  const DRAG_DROP_CHALLENGES = [
    {
      id: "dd-osi",
      title: "Emparejar Capas OSI con su PDU / Protocolo",
      part: "Parte I · Cap. 1",
      instruction: "Arrastra cada ficha (o haz clic en una ficha y luego en su destino) para emparejar cada capa con su elemento correcto.",
      targets: [
        { id: "l1", label: "Capa 1 · Física", accept: "bits" },
        { id: "l2", label: "Capa 2 · Enlace de Datos", accept: "frame" },
        { id: "l3", label: "Capa 3 · Red", accept: "packet" },
        { id: "l4", label: "Capa 4 · Transporte", accept: "segment" },
        { id: "l7", label: "Capa 7 · Aplicación", accept: "http" }
      ],
      items: [
        { id: "segment", text: "Segmento / TCP & UDP (puertos)" },
        { id: "http", text: "HTTP, HTTPS, DNS, SSH" },
        { id: "bits", text: "Bits / Cable UTP, Fibra, RF" },
        { id: "packet", text: "Paquete / IPv4, IPv6, OSPF" },
        { id: "frame", text: "Trama (Frame) / Ethernet 802.3, MAC, FCS" }
      ]
    },
    {
      id: "dd-wifi",
      title: "Seguridad Inalámbrica: WEP, WPA, WPA2 y WPA3",
      part: "Parte VIII · Cap. 28",
      instruction: "Relaciona cada estándar de seguridad Wi-Fi con su tecnología de cifrado o autenticación característica.",
      targets: [
        { id: "wep", label: "WEP (Obsoleto)", accept: "rc4" },
        { id: "wpa", label: "WPA (Original)", accept: "tkip" },
        { id: "wpa2", label: "WPA2 (Estándar clásico)", accept: "ccmp" },
        { id: "wpa3", label: "WPA3 (Moderno)", accept: "sae" },
        { id: "8021x", label: "802.1X Enterprise", accept: "radius" }
      ],
      items: [
        { id: "sae", text: "SAE (Dragonfly) + PMF obligatorio + GCMP" },
        { id: "rc4", text: "Cifrado RC4 con IV débil (roto)" },
        { id: "radius", text: "Supplicant + Authenticator + Servidor RADIUS" },
        { id: "ccmp", text: "AES con protocolo de integridad CCMP" },
        { id: "tkip", text: "TKIP (parche temporal sobre hardware WEP)" }
      ]
    },
    {
      id: "dd-stp",
      title: "Roles, Estados y Protecciones de STP / RSTP",
      part: "Parte III · Caps. 9–10",
      instruction: "Asocia cada término de Spanning Tree con su función exacta.",
      targets: [
        { id: "rp", label: "Root Port (RP)", accept: "bestpath" },
        { id: "altn", label: "Alternate Port (RSTP)", accept: "backup_rp" },
        { id: "pf", label: "PortFast", accept: "fast_fwd" },
        { id: "bg", label: "BPDU Guard", accept: "err_dis" },
        { id: "lacp", label: "LACP (802.3ad)", accept: "act_pas" }
      ],
      items: [
        { id: "err_dis", text: "Coloca el puerto en err-disabled si recibe una BPDU" },
        { id: "act_pas", text: "Modos active / passive para EtherChannel estándar" },
        { id: "bestpath", text: "Puerto del switch no-root con menor costo hacia el Root Bridge" },
        { id: "fast_fwd", text: "Salta directo a Forwarding en puertos hacia PCs/hosts" },
        { id: "backup_rp", text: "Puerto bloqueado (Discarding) listo como respaldo del Root Port" }
      ]
    },
    {
      id: "dd-ospf",
      title: "Conceptos Clave de OSPFv2",
      part: "Parte VI · Caps. 19–21",
      instruction: "Empareja cada concepto o dirección de OSPFv2 con su descripción correcta.",
      targets: [
        { id: "m5", label: "224.0.0.5", accept: "allspf" },
        { id: "m6", label: "224.0.0.6", accept: "alldr" },
        { id: "p0", label: "ip ospf priority 0", accept: "nodr" },
        { id: "pass", label: "passive-interface", accept: "nohello" },
        { id: "p2p", label: "network point-to-point", accept: "fastconv" }
      ],
      items: [
        { id: "nohello", text: "Anuncia la subred pero deja de enviar/procesar Hellos" },
        { id: "alldr", text: "Multicast escuchada únicamente por el DR y el BDR" },
        { id: "fastconv", text: "Evita la elección de DR/BDR en enlaces Ethernet entre 2 routers" },
        { id: "allspf", text: "Multicast AllSPFRouters escuchada por todos los routers OSPF" },
        { id: "nodr", text: "Impide que esa interfaz sea elegida DR o BDR" }
      ]
    },
    {
      id: "dd-ipv6",
      title: "Mensajes NDP y Direcciones IPv6",
      part: "Parte VII · Caps. 23–24",
      instruction: "Empareja cada mecanismo o prefijo de IPv6 con su rol.",
      targets: [
        { id: "rsra", label: "RS y RA (ICMPv6)", accept: "slaac" },
        { id: "nsna", label: "NS y NA (ICMPv6)", accept: "ndp_arp" },
        { id: "eui", label: "EUI-64", accept: "fffe" },
        { id: "ula", label: "FC00::/7 (FD00::/8)", accept: "priv6" },
        { id: "lla", label: "FE80::/10", accept: "linkloc" }
      ],
      items: [
        { id: "fffe", text: "Inserta FFFE en la MAC e invierte el 7º bit (U/L)" },
        { id: "linkloc", text: "Obligatoria en toda interfaz IPv6; no enrutable fuera del enlace" },
        { id: "slaac", text: "Permite autoconfiguración SLAAC anunciando prefijo /64 y gateway" },
        { id: "priv6", text: "Unique Local Address (equivalente a RFC 1918 privado)" },
        { id: "ndp_arp", text: "Reemplaza a ARP resolviendo IPv6 → MAC y ejecuta DAD" }
      ]
    },
    {
      id: "dd-ios",
      title: "Memoria de Switch/Router y Modos Cisco IOS",
      part: "Parte II · Caps. 4–5",
      instruction: "Relaciona cada memoria o acción de Cisco IOS con su contenido/función.",
      targets: [
        { id: "ram", label: "RAM", accept: "run" },
        { id: "nvram", label: "NVRAM", accept: "start" },
        { id: "flash", label: "Flash", accept: "ios_img" },
        { id: "srcmac", label: "MAC Origen (Switch L2)", accept: "learn" },
        { id: "dstmac", label: "MAC Destino (Switch L2)", accept: "fwd" }
      ],
      items: [
        { id: "ios_img", text: "Almacena la imagen del sistema operativo IOS y vlan.dat" },
        { id: "fwd", text: "Se consulta para decidir Forward, Flood o Filter" },
        { id: "start", text: "Guarda el archivo startup-config (persiste al reiniciar)" },
        { id: "learn", text: "Se examina para poblar y refrescar la tabla MAC (300s)" },
        { id: "run", text: "Guarda running-config, tabla MAC y tabla de rutas (volátil)" }
      ]
    }
  ];

  let ddIdx = 0;
  let ddAssignments = {}; // { targetId: itemId }
  let ddSelectedItem = null; // for click-to-assign accessibility
  let ddChecked = false;

  function renderDragDrop(container) {
    if (!container) return;
    const ch = DRAG_DROP_CHALLENGES[ddIdx];
    const solved = (window.CCNA_STATE.get().recallStats?.dragDropSolved) || [];
    const assignedIds = new Set(Object.values(ddAssignments));
    const poolItems = ch.items.filter((it) => !assignedIds.has(it.id));

    container.innerHTML = `
      <div class="card">
        <div class="drill-top">
          <div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <span class="pill">Reto ${ddIdx + 1} / ${DRAG_DROP_CHALLENGES.length}</span>
              <span class="pill">${ch.part}</span>
              ${solved.includes(ch.id) ? `<span class="pill pill-success">✅ Completado</span>` : ""}
            </div>
            <h2 style="margin-top:6px;">${ch.title}</h2>
            <p class="muted" style="font-size:0.86rem;">${ch.instruction}</p>
          </div>
          <div class="chip-group">
            ${DRAG_DROP_CHALLENGES.map((d, i) => `<button class="chip ${i === ddIdx ? "active" : ""}" data-dd-jump="${i}">${i + 1}${solved.includes(d.id) ? " ✓" : ""}</button>`).join("")}
          </div>
        </div>

        <div class="dd-layout">
          <div>
            <div class="muted" style="font-size:0.8rem;font-weight:700;margin-bottom:8px;text-transform:uppercase;">Fichas disponibles (arrastra o haz clic)</div>
            <div class="dd-pool" id="dd-pool">
              ${
                poolItems.length
                  ? poolItems
                      .map(
                        (it) => `<div class="dd-chip ${ddSelectedItem === it.id ? "selected" : ""}" draggable="true" data-dd-item="${it.id}">⠿ ${it.text}</div>`
                      )
                      .join("")
                  : `<div class="muted" style="font-size:0.84rem;padding:12px;">Todas las fichas han sido ubicadas. Haz clic en "Comprobar".</div>`
              }
            </div>
          </div>

          <div>
            <div class="muted" style="font-size:0.8rem;font-weight:700;margin-bottom:8px;text-transform:uppercase;">Categorías / Destinos</div>
            <div class="dd-targets">
              ${ch.targets
                .map((t) => {
                  const placedId = ddAssignments[t.id];
                  const placedItem = placedId ? ch.items.find((x) => x.id === placedId) : null;
                  let cls = "dd-slot";
                  if (placedItem) cls += " filled";
                  if (ddChecked) cls += placedId === t.accept ? " correct" : " wrong";
                  return `
                    <div class="${cls}" data-dd-target="${t.id}">
                      <div class="dd-slot-label">${t.label}</div>
                      <div class="dd-slot-value">
                        ${
                          placedItem
                            ? `<span>${placedItem.text}</span><button type="button" class="btn btn-xs btn-ghost" data-dd-remove="${t.id}" title="Quitar">✕</button>`
                            : `<span class="muted">Suelta aquí o haz clic tras seleccionar una ficha</span>`
                        }
                      </div>
                    </div>
                  `;
                })
                .join("")}
            </div>
          </div>
        </div>

        <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap;">
          <button class="btn btn-primary" id="btn-dd-check">✓ Comprobar Emparejamiento</button>
          <button class="btn btn-secondary" id="btn-dd-solve">💡 Ver Solución</button>
          <button class="btn btn-ghost" id="btn-dd-reset">↺ Reiniciar</button>
        </div>

        <div id="dd-feedback" class="mt-16"></div>
      </div>
    `;

    // Challenge switcher
    container.querySelectorAll("[data-dd-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        ddIdx = Number(btn.dataset.ddJump);
        ddAssignments = {};
        ddSelectedItem = null;
        ddChecked = false;
        renderDragDrop(container);
      });
    });

    // Item click & dragstart
    container.querySelectorAll("[data-dd-item]").forEach((el) => {
      el.addEventListener("click", () => {
        const id = el.dataset.ddItem;
        ddSelectedItem = ddSelectedItem === id ? null : id;
        renderDragDrop(container);
      });
      el.addEventListener("dragstart", (e) => {
        e.dataTransfer.setData("text/plain", el.dataset.ddItem);
        ddSelectedItem = el.dataset.ddItem;
      });
    });

    // Target click & drop
    container.querySelectorAll("[data-dd-target]").forEach((slot) => {
      const tid = slot.dataset.ddTarget;
      slot.addEventListener("dragover", (e) => {
        e.preventDefault();
        slot.classList.add("drag-over");
      });
      slot.addEventListener("dragleave", () => slot.classList.remove("drag-over"));
      slot.addEventListener("drop", (e) => {
        e.preventDefault();
        slot.classList.remove("drag-over");
        const itemId = e.dataTransfer.getData("text/plain") || ddSelectedItem;
        if (itemId) {
          ddAssignments[tid] = itemId;
          ddSelectedItem = null;
          ddChecked = false;
          renderDragDrop(container);
        }
      });
      slot.addEventListener("click", (e) => {
        if (e.target.closest("[data-dd-remove]")) return;
        if (ddSelectedItem) {
          ddAssignments[tid] = ddSelectedItem;
          ddSelectedItem = null;
          ddChecked = false;
          renderDragDrop(container);
        }
      });
    });

    // Remove button
    container.querySelectorAll("[data-dd-remove]").forEach((btn) => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        delete ddAssignments[btn.dataset.ddRemove];
        ddChecked = false;
        renderDragDrop(container);
      });
    });

    document.getElementById("btn-dd-reset").onclick = () => {
      ddAssignments = {};
      ddSelectedItem = null;
      ddChecked = false;
      renderDragDrop(container);
    };

    document.getElementById("btn-dd-solve").onclick = () => {
      ch.targets.forEach((t) => (ddAssignments[t.id] = t.accept));
      ddSelectedItem = null;
      ddChecked = true;
      renderDragDrop(container);
      document.getElementById("dd-feedback").innerHTML = `<div class="pill">💡 Solución correcta mostrada arriba.</div>`;
    };

    document.getElementById("btn-dd-check").onclick = () => {
      ddChecked = true;
      const correctCount = ch.targets.filter((t) => ddAssignments[t.id] === t.accept).length;
      const allOk = correctCount === ch.targets.length;
      if (allOk) {
        window.CCNA_STATE.markRecallCompleted("dragdrop", ch.id);
        if (window.CCNA_APP) window.CCNA_APP.toast(`🏆 ¡Drag & Drop completado: ${ch.title}!`);
      }
      renderDragDrop(container);
      const fb = document.getElementById("dd-feedback");
      if (allOk) {
        fb.innerHTML = `<div class="pill pill-success">🏆 ¡Excelente! ${correctCount}/${ch.targets.length} emparejamientos correctos.</div>`;
      } else {
        fb.innerHTML = `<div class="pill pill-danger">✕ ${correctCount}/${ch.targets.length} correctos. Revisa los bloques marcados en rojo y ajusta las fichas.</div>`;
      }
    };
  }

  return {
    renderMemoryTables,
    renderDragDrop
  };
})();
