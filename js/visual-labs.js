// Visual Interactive Simulators: Spanning Tree (STP) & Packet Walkthrough (L2/L3 + MAC Table)
window.CCNA_VISUAL = (function () {
  // =========================================================================
  // 1. SPANNING TREE PROTOCOL (STP / RSTP) INTERACTIVE TOPOLOGY SIMULATOR
  // =========================================================================
  const STP_SCENARIOS = [
    {
      id: "stp1",
      title: "Escenario 1: Elección por Menor Prioridad (3 Switches · Gigabit)",
      level: "Básico",
      description: "Todos los enlaces son GigabitEthernet (Costo STP = 4). Identifica el Root Bridge y asigna el rol correcto (RP, DP o BLK) a cada puerto.",
      switches: [
        { id: "SW1", x: 310, y: 65, prio: 24576, mac: "0011.1111.1111" },
        { id: "SW2", x: 115, y: 245, prio: 32768, mac: "0022.2222.2222" },
        { id: "SW3", x: 505, y: 245, prio: 32768, mac: "0033.3333.3333" }
      ],
      links: [
        { id: "L1", a: "SW1", portA: "Gi0/1", b: "SW2", portB: "Gi0/1", speed: "1 Gbps (Costo 4)", cost: 4 },
        { id: "L2", a: "SW1", portA: "Gi0/2", b: "SW3", portB: "Gi0/1", speed: "1 Gbps (Costo 4)", cost: 4 },
        { id: "L3", a: "SW2", portA: "Gi0/2", b: "SW3", portB: "Gi0/2", speed: "1 Gbps (Costo 4)", cost: 4 }
      ],
      solution: {
        root: "SW1",
        ports: {
          "SW1:Gi0/1": "DP",
          "SW1:Gi0/2": "DP",
          "SW2:Gi0/1": "RP",
          "SW3:Gi0/1": "RP",
          "SW2:Gi0/2": "DP",
          "SW3:Gi0/2": "BLK"
        }
      },
      explanation: [
        "1) Root Bridge: SW1 gana porque tiene la prioridad más baja (24576 < 32768). Todos los puertos del Root Bridge (SW1:Gi0/1 y SW1:Gi0/2) son siempre Designated Ports (DP).",
        "2) Root Ports (uno por switch no-root): SW2 elige Gi0/1 (costo 4 directo a SW1 vs costo 8 vía SW3). SW3 elige Gi0/1 (costo 4 directo a SW1).",
        "3) Segmento SW2–SW3: ambos tienen igual Root Path Cost (4). Se desempata por menor Bridge ID: SW2 (32768.0022...) < SW3 (32768.0033...). Por tanto SW2:Gi0/2 es DP y SW3:Gi0/2 pasa a Blocked/Alternate (BLK)."
      ]
    },
    {
      id: "stp2",
      title: "Escenario 2: Empate de Prioridad (Desempate por MAC)",
      level: "Básico",
      description: "Los tres switches mantienen la prioridad por defecto (32768) y enlaces de 100 Mbps (Costo 19). Determina el Root Bridge y cada rol de puerto.",
      switches: [
        { id: "SW1", x: 310, y: 65, prio: 32768, mac: "00cc.0000.0001" },
        { id: "SW2", x: 115, y: 245, prio: 32768, mac: "00aa.0000.0002" },
        { id: "SW3", x: 505, y: 245, prio: 32768, mac: "00bb.0000.0003" }
      ],
      links: [
        { id: "L1", a: "SW1", portA: "Fa0/1", b: "SW2", portB: "Fa0/1", speed: "100M (Costo 19)", cost: 19 },
        { id: "L2", a: "SW1", portA: "Fa0/2", b: "SW3", portB: "Fa0/1", speed: "100M (Costo 19)", cost: 19 },
        { id: "L3", a: "SW2", portA: "Fa0/2", b: "SW3", portB: "Fa0/2", speed: "100M (Costo 19)", cost: 19 }
      ],
      solution: {
        root: "SW2",
        ports: {
          "SW2:Fa0/1": "DP",
          "SW2:Fa0/2": "DP",
          "SW1:Fa0/1": "RP",
          "SW3:Fa0/2": "RP",
          "SW3:Fa0/1": "DP",
          "SW1:Fa0/2": "BLK"
        }
      },
      explanation: [
        "1) Root Bridge: Empate en prioridad (32768). Desempata la menor dirección MAC → SW2 (00aa...) gana y sus puertos Fa0/1 y Fa0/2 son DP.",
        "2) Root Ports: SW1 elige Fa0/1 (costo 19 directo a SW2). SW3 elige Fa0/2 (costo 19 directo a SW2).",
        "3) Segmento SW1–SW3: Ambos tienen Root Path Cost = 19. Desempata el menor BID: SW3 (00bb...) < SW1 (00cc...). Así, SW3:Fa0/1 es DP y SW1:Fa0/2 queda BLK."
      ]
    },
    {
      id: "stp3",
      title: "Escenario 3: Trampa de Costos (2×1 Gbps vence a 1×100 Mbps)",
      level: "Intermedio",
      description: "¡Atención a las velocidades! El enlace directo SW1–SW3 es FastEthernet (100 Mbps, Costo 19), mientras los otros dos son Gigabit (Costo 4).",
      switches: [
        { id: "SW1", x: 310, y: 65, prio: 4096, mac: "0011.aaaa.1111" },
        { id: "SW2", x: 115, y: 245, prio: 32768, mac: "0022.bbbb.2222" },
        { id: "SW3", x: 505, y: 245, prio: 32768, mac: "0033.cccc.3333" }
      ],
      links: [
        { id: "L1", a: "SW1", portA: "Gi0/1", b: "SW2", portB: "Gi0/1", speed: "1G (Costo 4)", cost: 4 },
        { id: "L2", a: "SW1", portA: "Fa0/1", b: "SW3", portB: "Fa0/1", speed: "100M (Costo 19)", cost: 19 },
        { id: "L3", a: "SW2", portA: "Gi0/2", b: "SW3", portB: "Gi0/2", speed: "1G (Costo 4)", cost: 4 }
      ],
      solution: {
        root: "SW1",
        ports: {
          "SW1:Gi0/1": "DP",
          "SW1:Fa0/1": "DP",
          "SW2:Gi0/1": "RP",
          "SW2:Gi0/2": "DP",
          "SW3:Gi0/2": "RP",
          "SW3:Fa0/1": "BLK"
        }
      },
      explanation: [
        "1) Root Bridge: SW1 (prioridad 4096). Ambos puertos de SW1 (Gi0/1 y Fa0/1) son DP.",
        "2) Root Port de SW2: Gi0/1 con costo 4.",
        "3) ¡Trampa del examen en SW3!: Por Fa0/1 directo el costo es 19, pero por Gi0/2 vía SW2 el costo total es 4 + 4 = 8 (< 19). ¡Por eso SW3:Gi0/2 es el Root Port y SW3:Fa0/1 (el enlace directo lento) pasa a BLK!"
      ]
    },
    {
      id: "stp4",
      title: "Escenario 4: Topología en Anillo de 4 Switches (Desempate por BID Vecino)",
      level: "Avanzado",
      description: "Anillo de 4 switches con enlaces Gigabit (Costo 4). Analiza cuidadosamente cómo SW4 elige su Root Port cuando tiene dos caminos de costo 8.",
      switches: [
        { id: "SW1", x: 310, y: 42, prio: 8192, mac: "0001.0001.0001" },
        { id: "SW2", x: 78, y: 165, prio: 32768, mac: "0002.0002.0002" },
        { id: "SW3", x: 542, y: 165, prio: 32768, mac: "0003.0003.0003" },
        { id: "SW4", x: 310, y: 288, prio: 32768, mac: "0004.0004.0004" }
      ],
      links: [
        { id: "L1", a: "SW1", portA: "Gi0/1", b: "SW2", portB: "Gi0/1", speed: "1G (4)", cost: 4 },
        { id: "L2", a: "SW1", portA: "Gi0/2", b: "SW3", portB: "Gi0/1", speed: "1G (4)", cost: 4 },
        { id: "L3", a: "SW2", portA: "Gi0/2", b: "SW4", portB: "Gi0/1", speed: "1G (4)", cost: 4 },
        { id: "L4", a: "SW3", portA: "Gi0/2", b: "SW4", portB: "Gi0/2", speed: "1G (4)", cost: 4 }
      ],
      solution: {
        root: "SW1",
        ports: {
          "SW1:Gi0/1": "DP",
          "SW1:Gi0/2": "DP",
          "SW2:Gi0/1": "RP",
          "SW3:Gi0/1": "RP",
          "SW2:Gi0/2": "DP",
          "SW3:Gi0/2": "DP",
          "SW4:Gi0/1": "RP",
          "SW4:Gi0/2": "BLK"
        }
      },
      explanation: [
        "1) Root Bridge: SW1 (prioridad 8192). SW1:Gi0/1 y SW1:Gi0/2 son DP.",
        "2) SW2 y SW3 eligen Gi0/1 como RP (costo 4). Sus enlaces hacia SW4 (SW2:Gi0/2 y SW3:Gi0/2) son DP porque SW2 y SW3 tienen costo 4 vs SW4 costo 8.",
        "3) SW4 recibe costo 8 tanto por Gi0/1 (vía SW2) como por Gi0/2 (vía SW3). Desempata el menor Bridge ID del vecino: SW2 (0002...) < SW3 (0003...). Por tanto SW4:Gi0/1 es RP y SW4:Gi0/2 queda BLK."
      ]
    }
  ];

  let stpIdx = 0;
  let stpSelectedRoot = null;
  let stpPortRoles = {}; // { "SW1:Gi0/1": "DP" | "RP" | "BLK" }
  let stpEvaluated = false;

  const ROLE_CYCLE = ["", "RP", "DP", "BLK"];

  function getPortEndpointPos(swA, swB, ratio = 0.28) {
    return {
      x: Math.round(swA.x + (swB.x - swA.x) * ratio),
      y: Math.round(swA.y + (swB.y - swA.y) * ratio)
    };
  }

  function renderStpSimulator() {
    const area = document.getElementById("visual-stp-area");
    if (!area) return;
    const sc = STP_SCENARIOS[stpIdx];
    const solvedList = (window.CCNA_STATE.get().visualStats?.stpSolved) || [];

    const swMap = {};
    sc.switches.forEach((s) => (swMap[s.id] = s));

    // Build SVG links + port badges
    let linksSvg = "";
    let portBadgesSvg = "";
    const allPortKeys = [];

    sc.links.forEach((lk) => {
      const a = swMap[lk.a];
      const b = swMap[lk.b];
      const mx = Math.round((a.x + b.x) / 2);
      const my = Math.round((a.y + b.y) / 2);
      linksSvg += `
        <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="#475569" stroke-width="3" />
        <rect x="${mx - 46}" y="${my - 11}" width="92" height="20" rx="6" fill="#0f172a" stroke="#334155" />
        <text x="${mx}" y="${my + 3}" text-anchor="middle" fill="#cbd5e1" font-size="10.5" font-family="Consolas, monospace">${lk.speed}</text>
      `;

      [
        { sw: a, other: b, port: lk.portA },
        { sw: b, other: a, port: lk.portB }
      ].forEach(({ sw, other, port }) => {
        const key = `${sw.id}:${port}`;
        allPortKeys.push(key);
        const pos = getPortEndpointPos(sw, other, sc.switches.length > 3 ? 0.34 : 0.28);
        const role = stpPortRoles[key] || "?";
        let fill = "#1e293b";
        let stroke = "#64748b";
        let textCol = "#e2e8f0";
        if (role === "RP") { fill = "#0c4a6e"; stroke = "#38bdf8"; textCol = "#7dd3fc"; }
        else if (role === "DP") { fill = "#064e3b"; stroke = "#34d399"; textCol = "#6ee7b7"; }
        else if (role === "BLK") { fill = "#7f1d1d"; stroke = "#f87171"; textCol = "#fca5a5"; }

        if (stpEvaluated) {
          const ok = role === sc.solution.ports[key];
          stroke = ok ? "#22c55e" : "#ef4444";
        }

        portBadgesSvg += `
          <g class="svg-port-btn" data-port-key="${key}" style="cursor:pointer;">
            <rect x="${pos.x - 28}" y="${pos.y - 16}" width="56" height="32" rx="7" fill="${fill}" stroke="${stroke}" stroke-width="${stpEvaluated ? 2.5 : 1.8}" />
            <text x="${pos.x}" y="${pos.y - 2}" text-anchor="middle" fill="#94a3b8" font-size="9" font-family="Consolas, monospace">${port}</text>
            <text x="${pos.x}" y="${pos.y + 11}" text-anchor="middle" fill="${textCol}" font-size="11" font-weight="700" font-family="Consolas, monospace">${role}</text>
          </g>
        `;
      });
    });

    const switchesSvg = sc.switches
      .map((sw) => {
        const isSelRoot = stpSelectedRoot === sw.id;
        let stroke = isSelRoot ? "#fbbf24" : "#38bdf8";
        if (stpEvaluated && isSelRoot) {
          stroke = sw.id === sc.solution.root ? "#22c55e" : "#ef4444";
        }
        return `
          <g class="svg-sw-btn" data-sw-id="${sw.id}" style="cursor:pointer;">
            <rect x="${sw.x - 66}" y="${sw.y - 28}" width="132" height="56" rx="10" fill="#0f172a" stroke="${stroke}" stroke-width="${isSelRoot ? 3 : 2}" />
            <text x="${sw.x}" y="${sw.y - 8}" text-anchor="middle" fill="#f8fafc" font-size="13" font-weight="700">${sw.id}${isSelRoot ? " 👑" : ""}</text>
            <text x="${sw.x}" y="${sw.y + 7}" text-anchor="middle" fill="#93c5fd" font-size="10" font-family="Consolas, monospace">Prio: ${sw.prio}</text>
            <text x="${sw.x}" y="${sw.y + 20}" text-anchor="middle" fill="#94a3b8" font-size="9.5" font-family="Consolas, monospace">${sw.mac}</text>
          </g>
        `;
      })
      .join("");

    area.innerHTML = `
      <div class="drill-top">
        <div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span class="pill">Escenario ${stpIdx + 1} / ${STP_SCENARIOS.length}</span>
            <span class="pill">${sc.level}</span>
            ${solvedList.includes(sc.id) ? `<span class="pill pill-success">✅ Completado</span>` : ""}
          </div>
          <h3 style="margin-top:6px;">${sc.title}</h3>
          <p class="muted" style="font-size:0.86rem;">${sc.description}</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${STP_SCENARIOS.map((s, i) => `<button class="chip ${i === stpIdx ? "active" : ""}" data-stp-jump="${i}">${i + 1}${solvedList.includes(s.id) ? " ✓" : ""}</button>`).join("")}
        </div>
      </div>

      <div class="stp-instructions">
        <span><strong>Paso 1:</strong> Haz clic en el switch que es el <strong>Root Bridge (👑)</strong>.</span>
        <span><strong>Paso 2:</strong> Haz clic en cada puerto para alternar <code>? → RP → DP → BLK</code>.</span>
      </div>

      <div class="svg-stage">
        <svg viewBox="0 0 620 330" class="topology-svg" role="img" aria-label="Topología Spanning Tree">
          ${linksSvg}
          ${switchesSvg}
          ${portBadgesSvg}
        </svg>
      </div>

      <div class="stp-legend">
        <span><strong style="color:#7dd3fc">RP</strong> = Root Port (Forwarding)</span>
        <span><strong style="color:#6ee7b7">DP</strong> = Designated Port (Forwarding)</span>
        <span><strong style="color:#fca5a5">BLK</strong> = Blocked / Alternate (Discarding)</span>
      </div>

      <div style="display:flex;gap:10px;margin-top:16px;flex-wrap:wrap;">
        <button class="btn btn-primary" id="btn-stp-check">✓ Validar Topología STP</button>
        <button class="btn btn-secondary" id="btn-stp-solve">💡 Ver Solución Explicada</button>
        <button class="btn btn-ghost" id="btn-stp-reset">↺ Limpiar</button>
      </div>

      <div id="stp-feedback" class="mt-16"></div>
    `;

    area.querySelectorAll("[data-stp-jump]").forEach((btn) => {
      btn.addEventListener("click", () => {
        stpIdx = Number(btn.dataset.stpJump);
        stpSelectedRoot = null;
        stpPortRoles = {};
        stpEvaluated = false;
        renderStpSimulator();
      });
    });

    area.querySelectorAll(".svg-sw-btn").forEach((g) => {
      g.addEventListener("click", () => {
        stpSelectedRoot = g.dataset.swId;
        stpEvaluated = false;
        renderStpSimulator();
      });
    });

    area.querySelectorAll(".svg-port-btn").forEach((g) => {
      g.addEventListener("click", () => {
        const key = g.dataset.portKey;
        const cur = stpPortRoles[key] || "";
        const next = ROLE_CYCLE[(ROLE_CYCLE.indexOf(cur) + 1) % ROLE_CYCLE.length];
        stpPortRoles[key] = next;
        stpEvaluated = false;
        renderStpSimulator();
      });
    });

    document.getElementById("btn-stp-reset").onclick = () => {
      stpSelectedRoot = null;
      stpPortRoles = {};
      stpEvaluated = false;
      renderStpSimulator();
    };

    document.getElementById("btn-stp-solve").onclick = () => {
      stpSelectedRoot = sc.solution.root;
      stpPortRoles = Object.assign({}, sc.solution.ports);
      stpEvaluated = true;
      renderStpSimulator();
      showStpFeedback(sc, true, true);
    };

    document.getElementById("btn-stp-check").onclick = () => {
      stpEvaluated = true;
      const rootOk = stpSelectedRoot === sc.solution.root;
      const portsOk = Object.entries(sc.solution.ports).every(([k, expected]) => stpPortRoles[k] === expected);
      const allOk = rootOk && portsOk;
      if (allOk) {
        window.CCNA_STATE.markVisualScenarioCompleted("stp", sc.id);
        if (window.CCNA_APP) window.CCNA_APP.toast(`🏆 ¡Topología STP ${stpIdx + 1} resuelta!`);
      }
      renderStpSimulator();
      showStpFeedback(sc, allOk, false);
    };
  }

  function showStpFeedback(sc, allOk, wasReveal) {
    const fb = document.getElementById("stp-feedback");
    if (!fb) return;
    const wrongPorts = Object.entries(sc.solution.ports)
      .filter(([k, exp]) => stpPortRoles[k] !== exp)
      .map(([k]) => k);
    const rootOk = stpSelectedRoot === sc.solution.root;

    fb.innerHTML = `
      <div class="pill ${allOk ? "pill-success" : "pill-danger"}">
        ${
          wasReveal
            ? `💡 Solución cargada en el diagrama (Root Bridge: ${sc.solution.root}).`
            : allOk
            ? "🏆 ¡Perfecto! Elegiste el Root Bridge y todos los roles de puerto correctamente."
            : `✕ Revisa: ${!rootOk ? "El Root Bridge es incorrecto. " : ""}${wrongPorts.length ? "Puertos con error: " + wrongPorts.join(", ") : ""}`
        }
      </div>
      ${
        allOk || wasReveal
          ? `<div class="magic-box">
              <strong>📘 Explicación del Algoritmo STP:</strong>
              <ul class="bullet-list mt-8">${sc.explanation.map((line) => `<li>${line}</li>`).join("")}</ul>
            </div>`
          : ""
      }
    `;
  }

  // =========================================================================
  // 2. PACKET WALKTHROUGH SIMULATOR (L2/L3 + LIVE MAC TABLE + ACTIVE PREDICTION)
  // =========================================================================
  const PACKET_SCENARIOS = [
    {
      id: "pkt-inter",
      title: "Enrutamiento Inter-Subred: PC1 (192.168.10.10) → PC2 (192.168.20.20)",
      description: "Sigue el paquete salto a salto a través de SW1, el router R1 y SW2. Predice en cada paso qué ocurre con las direcciones MAC, las IP y las tablas MAC.",
      steps: [
        {
          hopNode: "PC1",
          phase: "Paso 1/5 · Encapsulación en PC1",
          header: { srcMac: "AA:11 (PC1)", dstMac: "?", srcIp: "192.168.10.10", dstIp: "192.168.20.20" },
          sw1Macs: [],
          sw2Macs: [],
          prompt: "PC1 (192.168.10.10/24) detecta que PC2 (192.168.20.20) está en OTRA subred. ¿Qué dirección MAC DESTINO coloca PC1 en la trama Ethernet?",
          options: [
            "La MAC de PC2 (BB:22)",
            "La MAC de la interfaz Gi0/0 de su Default Gateway R1 (R1:AA)",
            "La MAC de Broadcast (FFFF.FFFF.FFFF)"
          ],
          answer: 1,
          afterHeader: { srcMac: "AA:11 (PC1)", dstMac: "R1:AA (GW)", srcIp: "192.168.10.10", dstIp: "192.168.20.20" },
          explain: "Correcto: cuando el destino está en una subred remota, el host mantiene la IP destino final (192.168.20.20), pero coloca en Capa 2 la MAC de su Default Gateway (R1:AA)."
        },
        {
          hopNode: "SW1",
          phase: "Paso 2/5 · Conmutación en SW1",
          header: { srcMac: "AA:11 (PC1)", dstMac: "R1:AA (GW)", srcIp: "192.168.10.10", dstIp: "192.168.20.20" },
          sw1Macs: [{ mac: "R1:AA", port: "Gi0/24", vlan: 10 }],
          sw2Macs: [],
          prompt: "La trama entra a SW1 por Gi0/1. SW1 ya conoce R1:AA en Gi0/24, pero NO tiene a AA:11 en su tabla. ¿Qué dos acciones realiza SW1?",
          options: [
            "Aprende AA:11 en Gi0/1 y reenvía (Forward) la trama únicamente por Gi0/24 hacia R1",
            "Aprende R1:AA en Gi0/1 e inunda (Flood) por todos los puertos",
            "Cambia la MAC origen a la suya y la envía a R1"
          ],
          answer: 0,
          afterHeader: { srcMac: "AA:11 (PC1)", dstMac: "R1:AA (GW)", srcIp: "192.168.10.10", dstIp: "192.168.20.20" },
          afterSw1Macs: [
            { mac: "R1:AA", port: "Gi0/24", vlan: 10 },
            { mac: "AA:11", port: "Gi0/1", vlan: 10, isNew: true }
          ],
          explain: "Un switch Capa 2 SIEMPRE aprende por MAC ORIGEN (agrega AA:11 → Gi0/1), nunca modifica las MAC ni las IP, y reenvía solo por Gi0/24 porque R1:AA sí está en su tabla."
        },
        {
          hopNode: "R1",
          phase: "Paso 3/5 · Enrutamiento en R1",
          header: { srcMac: "AA:11 (PC1)", dstMac: "R1:AA (GW)", srcIp: "192.168.10.10", dstIp: "192.168.20.20" },
          sw1Macs: [{ mac: "R1:AA", port: "Gi0/24", vlan: 10 }, { mac: "AA:11", port: "Gi0/1", vlan: 10 }],
          sw2Macs: [],
          prompt: "R1 recibe la trama en Gi0/0, verifica FCS y busca 192.168.20.20 en su tabla de rutas (salida por Gi0/1). ¿Cómo queda la cabecera al salir por Gi0/1?",
          options: [
            "Mantiene MAC AA:11 → R1:AA, pero cambia las direcciones IP",
            "Mantiene IP 192.168.10.10 → 192.168.20.20 intactas, y crea NUEVA cabecera L2 con MAC R1:BB → BB:22",
            "Mantiene tanto las MAC como las IP exactamente iguales"
          ],
          answer: 1,
          afterHeader: { srcMac: "R1:BB (R1)", dstMac: "BB:22 (PC2)", srcIp: "192.168.10.10", dstIp: "192.168.20.20" },
          explain: "Regla fundamental de IP Routing (Cap. 3): sin NAT, las IP origen y destino NUNCA cambian de extremo a extremo, mientras el router reescribe totalmente la cabecera L2 (MAC origen R1:BB, MAC destino BB:22) y decrementa el TTL."
        },
        {
          hopNode: "SW2",
          phase: "Paso 4/5 · Unknown Unicast en SW2",
          header: { srcMac: "R1:BB (R1)", dstMac: "BB:22 (PC2)", srcIp: "192.168.10.10", dstIp: "192.168.20.20" },
          sw1Macs: [{ mac: "R1:AA", port: "Gi0/24", vlan: 10 }, { mac: "AA:11", port: "Gi0/1", vlan: 10 }],
          sw2Macs: [],
          prompt: "La trama entra a SW2 por Gi0/24. La tabla MAC de SW2 está VACÍA (no sabe en qué puerto está BB:22). ¿Qué hace SW2?",
          options: [
            "Descarta la trama y envía ICMP Host Unreachable a R1",
            "Aprende R1:BB en Gi0/24 e inunda (Flood) la trama por todos los puertos activos de VLAN 20 excepto Gi0/24",
            "Envía una solicitud ARP en nombre de R1"
          ],
          answer: 1,
          afterHeader: { srcMac: "R1:BB (R1)", dstMac: "BB:22 (PC2)", srcIp: "192.168.10.10", dstIp: "192.168.20.20" },
          afterSw2Macs: [{ mac: "R1:BB", port: "Gi0/24", vlan: 20, isNew: true }],
          explain: "Ante una MAC destino desconocida (Unknown Unicast), SW2 aprende la MAC origen (R1:BB en Gi0/24) e inunda la trama por todos los puertos de la misma VLAN excepto el de entrada."
        },
        {
          hopNode: "PC2",
          phase: "Paso 5/5 · Entrega final en PC2",
          header: { srcMac: "R1:BB (R1)", dstMac: "BB:22 (PC2)", srcIp: "192.168.10.10", dstIp: "192.168.20.20" },
          sw1Macs: [{ mac: "R1:AA", port: "Gi0/24", vlan: 10 }, { mac: "AA:11", port: "Gi0/1", vlan: 10 }],
          sw2Macs: [{ mac: "R1:BB", port: "Gi0/24", vlan: 20 }],
          prompt: "PC2 recibe la trama. ¿En qué orden desencapsula PC2 los datos para entregarlos a la aplicación?",
          options: [
            "Capa 4 (Segmento) → Capa 3 (IP) → Capa 2 (Ethernet)",
            "Capa 2 (verifica FCS y MAC BB:22) → Capa 3 (verifica IP 192.168.20.20) → Capa 4 (puerto TCP/UDP) → Aplicación",
            "Solo revisa la dirección IP porque la MAC ya la verificó SW2"
          ],
          answer: 1,
          afterHeader: { srcMac: "R1:BB (R1)", dstMac: "BB:22 (PC2)", srcIp: "192.168.10.10", dstIp: "192.168.20.20" },
          explain: "¡Viaje completado! La desencapsulación siempre sube de L1 → L2 (FCS y MAC destino) → L3 (IP destino) → L4 (puerto) → Aplicación."
        }
      ]
    },
    {
      id: "pkt-intra",
      title: "Comunicación Intra-VLAN + ARP: PC1 (192.168.10.10) → PC3 (192.168.10.30)",
      description: "Ambos hosts están en la MISMA subred (VLAN 10) conectados a SW1. Observa cómo trabaja ARP y el aprendizaje MAC sin necesidad de pasar por el router.",
      steps: [
        {
          hopNode: "PC1",
          phase: "Paso 1/3 · Solicitud ARP en PC1",
          header: { srcMac: "AA:11 (PC1)", dstMac: "FFFF.FFFF.FFFF", srcIp: "192.168.10.10", dstIp: "192.168.10.30 (ARP)" },
          sw1Macs: [],
          sw2Macs: [],
          prompt: "PC1 necesita la MAC de PC3 (192.168.10.30), que está en su MISMA subred. ¿Qué trama envía PC1?",
          options: [
            "Una solicitud ARP a Broadcast FFFF.FFFF.FFFF preguntando directamente por 192.168.10.30",
            "Una solicitud ARP preguntando por su Default Gateway R1",
            "Un paquete ICMP directo sin dirección MAC"
          ],
          answer: 0,
          afterHeader: { srcMac: "AA:11 (PC1)", dstMac: "FFFF.FFFF.FFFF", srcIp: "192.168.10.10", dstIp: "192.168.10.30 (ARP)" },
          explain: "Como PC3 está en la misma subred 192.168.10.0/24, PC1 envía un ARP Request en Broadcast L2 preguntando directamente por la IP de PC3."
        },
        {
          hopNode: "SW1",
          phase: "Paso 2/3 · Broadcast ARP en SW1 y Respuesta Unicast de PC3",
          header: { srcMac: "CC:33 (PC3)", dstMac: "AA:11 (PC1)", srcIp: "192.168.10.30", dstIp: "192.168.10.10 (ARP Reply)" },
          sw1Macs: [{ mac: "AA:11", port: "Gi0/1", vlan: 10 }],
          sw2Macs: [],
          prompt: "SW1 inundó el ARP Request (y aprendió AA:11 en Gi0/1). R1 NO reenvía broadcasts a otras subredes. Ahora PC3 responde con ARP Reply hacia AA:11 por Gi0/2. ¿Qué hace SW1?",
          options: [
            "Inunda también el ARP Reply por todos los puertos",
            "Aprende CC:33 en Gi0/2 y reenvía (Forward) el ARP Reply Unicast exclusivamente por Gi0/1 a PC1",
            "Envía el ARP Reply al router R1"
          ],
          answer: 1,
          afterHeader: { srcMac: "CC:33 (PC3)", dstMac: "AA:11 (PC1)", srcIp: "192.168.10.30", dstIp: "192.168.10.10 (ARP Reply)" },
          afterSw1Macs: [
            { mac: "AA:11", port: "Gi0/1", vlan: 10 },
            { mac: "CC:33", port: "Gi0/2", vlan: 10, isNew: true }
          ],
          explain: "El ARP Reply siempre es Unicast. SW1 aprende CC:33 en Gi0/2 y reenvía directo por Gi0/1 porque ya conocía AA:11."
        },
        {
          hopNode: "PC3",
          phase: "Paso 3/3 · Tráfico Directo PC1 → PC3",
          header: { srcMac: "AA:11 (PC1)", dstMac: "CC:33 (PC3)", srcIp: "192.168.10.10", dstIp: "192.168.10.30" },
          sw1Macs: [{ mac: "AA:11", port: "Gi0/1", vlan: 10 }, { mac: "CC:33", port: "Gi0/2", vlan: 10 }],
          sw2Macs: [],
          prompt: "Ahora PC1 envía el paquete de datos a PC3. ¿Interviene el router R1 en esta comunicación?",
          options: [
            "Sí, todo paquete IP debe pasar por el Default Gateway",
            "No, el tráfico se conmuta directamente en Capa 2 por SW1 sin tocar el router R1",
            "Solo si usan TCP en lugar de UDP"
          ],
          answer: 1,
          afterHeader: { srcMac: "AA:11 (PC1)", dstMac: "CC:33 (PC3)", srcIp: "192.168.10.10", dstIp: "192.168.10.30" },
          explain: "¡Exacto! Dos hosts en la misma VLAN/subred se comunican directamente a través del switch Capa 2; el router nunca procesa ese tráfico."
        }
      ]
    }
  ];

  let pktScIdx = 0;
  let pktStepIdx = 0;
  let pktAnswered = false;
  let pktChosen = null;

  function renderPacketSimulator() {
    const area = document.getElementById("visual-packet-area");
    if (!area) return;
    const sc = PACKET_SCENARIOS[pktScIdx];
    const st = sc.steps[pktStepIdx];
    const solved = (window.CCNA_STATE.get().visualStats?.packetSolved) || [];

    const activeHeader = pktAnswered && pktChosen === st.answer ? st.afterHeader : st.header;
    const sw1Macs = pktAnswered && pktChosen === st.answer && st.afterSw1Macs ? st.afterSw1Macs : st.sw1Macs;
    const sw2Macs = pktAnswered && pktChosen === st.answer && st.afterSw2Macs ? st.afterSw2Macs : st.sw2Macs;

    const nodes = [
      { id: "PC1", x: 65, y: 70, label: "PC1", sub: ".10.10 · AA:11" },
      { id: "PC3", x: 65, y: 180, label: "PC3", sub: ".10.30 · CC:33" },
      { id: "SW1", x: 205, y: 125, label: "SW1 (VLAN 10)", sub: "Gi0/1, Gi0/2, Gi0/24" },
      { id: "R1", x: 355, y: 125, label: "Router R1", sub: "R1:AA | R1:BB" },
      { id: "SW2", x: 500, y: 125, label: "SW2 (VLAN 20)", sub: "Gi0/24, Gi0/1" },
      { id: "PC2", x: 635, y: 125, label: "PC2", sub: ".20.20 · BB:22" }
    ];

    const topoSvg = `
      <svg viewBox="0 0 700 235" class="topology-svg" role="img" aria-label="Topología de Viaje del Paquete">
        <line x1="65" y1="70" x2="205" y2="125" stroke="#475569" stroke-width="2.5" />
        <line x1="65" y1="180" x2="205" y2="125" stroke="#475569" stroke-width="2.5" />
        <line x1="205" y1="125" x2="355" y2="125" stroke="#38bdf8" stroke-width="3" />
        <line x1="355" y1="125" x2="500" y2="125" stroke="#34d399" stroke-width="3" />
        <line x1="500" y1="125" x2="635" y2="125" stroke="#475569" stroke-width="2.5" />
        <text x="145" y="218" text-anchor="middle" fill="#38bdf8" font-size="11" font-family="Consolas, monospace">Subred 192.168.10.0/24 (VLAN 10)</text>
        <text x="565" y="218" text-anchor="middle" fill="#34d399" font-size="11" font-family="Consolas, monospace">Subred 192.168.20.0/24 (VLAN 20)</text>
        ${nodes
          .map((n) => {
            const active = st.hopNode === n.id;
            return `
              <g>
                <rect x="${n.x - 54}" y="${n.y - 26}" width="108" height="52" rx="9" fill="${active ? "#0c4a6e" : "#0f172a"}" stroke="${active ? "#fbbf24" : "#334155"}" stroke-width="${active ? 3 : 1.8}" />
                <text x="${n.x}" y="${n.y - 4}" text-anchor="middle" fill="#f8fafc" font-size="11.5" font-weight="700">${n.label}${active ? " 📦" : ""}</text>
                <text x="${n.x}" y="${n.y + 13}" text-anchor="middle" fill="#94a3b8" font-size="9" font-family="Consolas, monospace">${n.sub}</text>
              </g>
            `;
          })
          .join("")}
      </svg>
    `;

    const macTableHtml = (title, rows) => `
      <div class="calc-stat">
        <div class="calc-stat-label">${title}</div>
        ${
          rows.length
            ? rows.map((r) => `<div class="mono" style="font-size:0.8rem;margin-top:4px;color:${r.isNew ? "var(--success)" : "var(--text)"}">VLAN ${r.vlan} · ${r.mac} → ${r.port}${r.isNew ? " (NUEVA)" : ""}</div>`).join("")
            : `<div class="muted" style="font-size:0.8rem;margin-top:4px;">(Tabla vacía)</div>`
        }
      </div>
    `;

    area.innerHTML = `
      <div class="drill-top">
        <div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
            <span class="pill">${st.phase}</span>
            ${solved.includes(sc.id) ? `<span class="pill pill-success">✅ Completado</span>` : ""}
          </div>
          <h3 style="margin-top:6px;">${sc.title}</h3>
          <p class="muted" style="font-size:0.86rem;">${sc.description}</p>
        </div>
        <div style="display:flex;gap:8px;">
          ${PACKET_SCENARIOS.map((s, i) => `<button class="chip ${i === pktScIdx ? "active" : ""}" data-pkt-sc="${i}">Escenario ${i + 1}${solved.includes(s.id) ? " ✓" : ""}</button>`).join("")}
        </div>
      </div>

      <div class="svg-stage">${topoSvg}</div>

      <div class="packet-inspector">
        <div class="pkt-field pkt-l2"><span class="pkt-lbl">L2 MAC Origen</span><strong>${activeHeader.srcMac}</strong></div>
        <div class="pkt-field pkt-l2"><span class="pkt-lbl">L2 MAC Destino</span><strong>${activeHeader.dstMac}</strong></div>
        <div class="pkt-field pkt-l3"><span class="pkt-lbl">L3 IP Origen</span><strong>${activeHeader.srcIp}</strong></div>
        <div class="pkt-field pkt-l3"><span class="pkt-lbl">L3 IP Destino</span><strong>${activeHeader.dstIp}</strong></div>
      </div>

      <div class="two-col-grid mt-8" style="gap:10px;">
        ${macTableHtml("Tabla MAC · SW1", sw1Macs)}
        ${macTableHtml("Tabla MAC · SW2", sw2Macs)}
      </div>

      <div class="card mt-16" style="background:var(--bg-input);">
        <div style="font-weight:700;margin-bottom:10px;">🤔 Predicción Activa: ${st.prompt}</div>
        <div class="quiz-options">
          ${st.options
            .map((opt, i) => {
              let cls = "quiz-option";
              if (pktAnswered) {
                if (i === st.answer) cls += " correct";
                else if (i === pktChosen) cls += " wrong";
              }
              return `<button class="${cls}" data-pkt-opt="${i}" ${pktAnswered && pktChosen === st.answer ? "disabled" : ""}>
                <span class="opt-letter">${["A", "B", "C"][i]}</span>
                <span>${opt}</span>
              </button>`;
            })
            .join("")}
        </div>

        ${
          pktAnswered
            ? `<div class="quiz-explanation">
                <strong>${pktChosen === st.answer ? "✅ ¡Predicción correcta!" : "❌ Intenta de nuevo o revisa el principio clave:"}</strong>
                <p class="mt-8">${pktChosen === st.answer ? st.explain : "Revisa la regla de Capa 2 vs Capa 3 y elige otra opción para avanzar."}</p>
              </div>`
            : ""
        }

        <div style="display:flex;justify-content:space-between;margin-top:14px;">
          <button class="btn btn-ghost btn-sm" id="btn-pkt-prev" ${pktStepIdx === 0 ? "disabled" : ""}>← Paso anterior</button>
          <button class="btn btn-primary btn-sm" id="btn-pkt-next" ${!(pktAnswered && pktChosen === st.answer) ? "disabled" : ""}>
            ${pktStepIdx < sc.steps.length - 1 ? "Avanzar al siguiente salto →" : "Finalizar Escenario 🏆"}
          </button>
        </div>
      </div>
    `;

    area.querySelectorAll("[data-pkt-sc]").forEach((b) => {
      b.addEventListener("click", () => {
        pktScIdx = Number(b.dataset.pktSc);
        pktStepIdx = 0;
        pktAnswered = false;
        pktChosen = null;
        renderPacketSimulator();
      });
    });

    area.querySelectorAll("[data-pkt-opt]").forEach((b) => {
      b.addEventListener("click", () => {
        pktChosen = Number(b.dataset.pktOpt);
        pktAnswered = true;
        renderPacketSimulator();
      });
    });

    document.getElementById("btn-pkt-prev").onclick = () => {
      if (pktStepIdx > 0) {
        pktStepIdx--;
        pktAnswered = false;
        pktChosen = null;
        renderPacketSimulator();
      }
    };

    document.getElementById("btn-pkt-next").onclick = () => {
      if (pktStepIdx < sc.steps.length - 1) {
        pktStepIdx++;
        pktAnswered = false;
        pktChosen = null;
        renderPacketSimulator();
      } else {
        window.CCNA_STATE.markVisualScenarioCompleted("packet", sc.id);
        if (window.CCNA_APP) window.CCNA_APP.toast("🏆 ¡Recorrido del paquete completado!");
        pktScIdx = (pktScIdx + 1) % PACKET_SCENARIOS.length;
        pktStepIdx = 0;
        pktAnswered = false;
        pktChosen = null;
        renderPacketSimulator();
      }
    };
  }

  function init() {
    document.querySelectorAll("#visual-tabs .tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#visual-tabs .tab-btn").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".visual-panel").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById("visual-panel-" + btn.dataset.vtab).classList.add("active");
      });
    });
    renderStpSimulator();
    renderPacketSimulator();
  }

  function refresh() {
    renderStpSimulator();
    renderPacketSimulator();
  }

  return { init, refresh };
})();
