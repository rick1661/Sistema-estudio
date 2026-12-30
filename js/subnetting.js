// IPv4 Subnetting Engine, Binary Visualizer, Magic Number Drill, IPv6 & EUI-64 Trainer
window.CCNA_SUBNET = (function () {
  function ipToInt(ip) {
    const parts = ip.trim().split(".");
    if (parts.length !== 4) return null;
    let num = 0;
    for (let i = 0; i < 4; i++) {
      if (!/^\d+$/.test(parts[i])) return null;
      const n = Number(parts[i]);
      if (n < 0 || n > 255) return null;
      num = ((num << 8) | n) >>> 0;
    }
    return num;
  }

  function intToIp(num) {
    return [
      (num >>> 24) & 255,
      (num >>> 16) & 255,
      (num >>> 8) & 255,
      num & 255
    ].join(".");
  }

  function prefixToMaskInt(prefix) {
    if (prefix === 0) return 0;
    return (0xffffffff << (32 - prefix)) >>> 0;
  }

  function analyzeIPv4(ipStr, prefix) {
    const ipInt = ipToInt(ipStr);
    if (ipInt === null || prefix < 8 || prefix > 32) return null;

    const maskInt = prefixToMaskInt(prefix);
    const wildcardInt = (~maskInt) >>> 0;
    const networkInt = (ipInt & maskInt) >>> 0;
    const broadcastInt = (networkInt | wildcardInt) >>> 0;
    const totalAddresses = Math.pow(2, 32 - prefix);
    const usableHosts = prefix === 32 ? 1 : prefix === 31 ? 2 : Math.max(0, totalAddresses - 2);
    const firstHostInt = prefix >= 31 ? networkInt : (networkInt + 1) >>> 0;
    const lastHostInt = prefix >= 31 ? broadcastInt : (broadcastInt - 1) >>> 0;

    const firstOctet = (ipInt >>> 24) & 255;
    let ipClass = "E (Experimental)";
    if (firstOctet <= 126) ipClass = "Clase A";
    else if (firstOctet === 127) ipClass = "Loopback";
    else if (firstOctet <= 191) ipClass = "Clase B";
    else if (firstOctet <= 223) ipClass = "Clase C";
    else if (firstOctet <= 239) ipClass = "Clase D (Multicast)";

    const secondOctet = (ipInt >>> 16) & 255;
    let scope = "Pública";
    if (
      firstOctet === 10 ||
      (firstOctet === 172 && secondOctet >= 16 && secondOctet <= 31) ||
      (firstOctet === 192 && secondOctet === 168)
    ) {
      scope = "Privada (RFC 1918)";
    } else if (firstOctet === 169 && secondOctet === 254) {
      scope = "APIPA / Link-Local";
    }

    // Magic number details
    const maskOctets = intToIp(maskInt).split(".").map(Number);
    const ipOctets = intToIp(ipInt).split(".").map(Number);
    let interestingIdx = maskOctets.findIndex((o) => o !== 255 && o !== 0);
    if (interestingIdx === -1) {
      interestingIdx = prefix === 32 ? 3 : Math.min(3, Math.floor(prefix / 8) - 1);
      if (interestingIdx < 0) interestingIdx = 0;
    }
    const maskVal = maskOctets[interestingIdx];
    const magicNumber = maskVal === 255 ? 1 : 256 - maskVal;
    const multiple = Math.floor(ipOctets[interestingIdx] / magicNumber) * magicNumber;

    return {
      ip: intToIp(ipInt),
      prefix,
      mask: intToIp(maskInt),
      wildcard: intToIp(wildcardInt),
      network: intToIp(networkInt),
      broadcast: intToIp(broadcastInt),
      firstHost: intToIp(firstHostInt),
      lastHost: intToIp(lastHostInt),
      totalAddresses,
      usableHosts,
      ipClass,
      scope,
      interestingIdx,
      maskVal,
      magicNumber,
      multiple,
      ipOctets,
      maskOctets
    };
  }

  let currentDrill = null;

  function randomInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function generateDrill(difficulty) {
    let prefix;
    if (difficulty === "easy") {
      const choices = [24, 25, 26, 27, 28, 30];
      prefix = choices[randomInt(0, choices.length - 1)];
    } else if (difficulty === "medium") {
      prefix = randomInt(17, 30);
    } else {
      prefix = randomInt(9, 30);
    }

    const basePools = [
      () => `192.168.${randomInt(1, 254)}.${randomInt(1, 254)}`,
      () => `172.${randomInt(16, 31)}.${randomInt(0, 255)}.${randomInt(1, 254)}`,
      () => `10.${randomInt(0, 255)}.${randomInt(0, 255)}.${randomInt(1, 254)}`
    ];
    let ip = basePools[difficulty === "easy" ? 0 : randomInt(0, 2)]();
    let info = analyzeIPv4(ip, prefix);
    // Avoid landing directly on network or broadcast for host-analysis realism
    if (ip === info.network || ip === info.broadcast) {
      ip = info.firstHost;
      info = analyzeIPv4(ip, prefix);
    }
    currentDrill = info;
    renderDrill();
  }

  function renderDrill() {
    const box = document.getElementById("drill-problem-box");
    const feedback = document.getElementById("drill-feedback");
    if (!box || !currentDrill) return;

    box.innerHTML = `
      <div class="muted">Analiza la siguiente dirección IPv4 y máscara:</div>
      <div class="drill-ip-big">${currentDrill.ip} /${currentDrill.prefix}</div>
      <div class="muted">Máscara decimal: <code class="mono">${currentDrill.mask}</code> · ${currentDrill.ipClass} · ${currentDrill.scope}</div>
    `;

    ["ans-network", "ans-first", "ans-last", "ans-broadcast", "ans-hosts", "ans-wildcard"].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.value = "";
        el.classList.remove("correct", "wrong");
      }
    });
    if (feedback) {
      feedback.className = "hidden";
      feedback.innerHTML = "";
    }
    updateDrillStatsPill();
  }

  function updateDrillStatsPill() {
    const pill = document.getElementById("drill-stats-pill");
    if (!pill) return;
    const st = window.CCNA_STATE.get().subnetStats;
    pill.textContent = `Aciertos: ${st.correct}/${st.solved} · Racha: ${st.streak} (Mejor: ${st.bestStreak})`;
  }

  function renderMagicExplanation(info) {
    const octNames = ["1º", "2º", "3º", "4º"];
    const nextMult = info.multiple + info.magicNumber;
    return `
      <div class="magic-box">
        <strong>✨ Método del Número Mágico (Wendell Odom · Cap. 14)</strong>
        <ol class="bullet-list mt-8">
          <li>Máscara <code>/${info.prefix}</code> = <code>${info.mask}</code>. El <strong>octeto interesante</strong> es el <strong>${octNames[info.interestingIdx]} octeto</strong> (valor de máscara: <code>${info.maskVal}</code>).</li>
          <li><strong>Magic Number</strong> = <code>256 - ${info.maskVal} = ${info.magicNumber}</code>.</li>
          <li>En el ${octNames[info.interestingIdx]} octeto la IP tiene <code>${info.ipOctets[info.interestingIdx]}</code>. El múltiplo de <code>${info.magicNumber}</code> inmediatamente menor o igual es <strong>${info.multiple}</strong> (siguiente subred: ${nextMult}).</li>
          <li><strong>ID de Subred:</strong> <code>${info.network}</code> · <strong>Broadcast:</strong> <code>${info.broadcast}</code></li>
          <li><strong>Rango de hosts:</strong> <code>${info.firstHost}</code> — <code>${info.lastHost}</code> (<code>2^${32 - info.prefix} - 2 = ${info.usableHosts.toLocaleString()}</code> hosts).</li>
          <li><strong>Wildcard Mask:</strong> <code>255.255.255.255 - ${info.mask} = ${info.wildcard}</code>.</li>
        </ol>
      </div>
    `;
  }

  function checkDrill(e) {
    e.preventDefault();
    if (!currentDrill) return;

    const checks = [
      { id: "ans-network", expected: currentDrill.network, required: true },
      { id: "ans-first", expected: currentDrill.firstHost, required: true },
      { id: "ans-last", expected: currentDrill.lastHost, required: true },
      { id: "ans-broadcast", expected: currentDrill.broadcast, required: true },
      { id: "ans-hosts", expected: String(currentDrill.usableHosts), required: true },
      { id: "ans-wildcard", expected: currentDrill.wildcard, required: false }
    ];

    let allGood = true;
    checks.forEach((c) => {
      const el = document.getElementById(c.id);
      const val = el.value.trim();
      el.classList.remove("correct", "wrong");
      if (!val && !c.required) return;
      if (val === c.expected) {
        el.classList.add("correct");
      } else {
        el.classList.add("wrong");
        allGood = false;
      }
    });

    window.CCNA_STATE.recordSubnetAttempt(allGood);
    updateDrillStatsPill();
    if (window.CCNA_APP && window.CCNA_APP.refreshDashboard) window.CCNA_APP.refreshDashboard();

    const feedback = document.getElementById("drill-feedback");
    feedback.className = "mt-16";
    feedback.innerHTML = `
      <div class="pill ${allGood ? "pill-success" : "pill-danger"}">
        ${allGood ? "✓ ¡Excelente! Todos los cálculos son correctos." : "✕ Hay errores marcados en rojo. Revisa el procedimiento paso a paso abajo:"}
      </div>
      ${renderMagicExplanation(currentDrill)}
    `;
  }

  // Binary Calculator
  function renderCalculator() {
    const ipInput = document.getElementById("calc-ip");
    const prefixSlider = document.getElementById("calc-prefix");
    const prefixLabel = document.getElementById("calc-prefix-label");
    const out = document.getElementById("calc-results");
    if (!ipInput || !prefixSlider || !out) return;

    const prefix = Number(prefixSlider.value);
    prefixLabel.textContent = "/" + prefix;
    const info = analyzeIPv4(ipInput.value, prefix);

    if (!info) {
      out.innerHTML = `<div class="pill pill-danger">Introduce una dirección IPv4 válida (ej. 172.16.75.40)</div>`;
      return;
    }

    let bitIndex = 0;
    const binaryOctetsHtml = info.ipOctets
      .map((oct, idx) => {
        const bin = oct.toString(2).padStart(8, "0");
        const bitsHtml = bin
          .split("")
          .map((b) => {
            const cls = bitIndex < prefix ? "bit bit-net" : "bit bit-host";
            bitIndex++;
            return `<span class="${cls}">${b}</span>`;
          })
          .join("");
        return `
          <div class="octet-box">
            <div class="muted" style="font-size:0.75rem;margin-bottom:4px;">Octeto ${idx + 1} (${oct})</div>
            <div class="octet-bits">${bitsHtml}</div>
          </div>
        `;
      })
      .join("");

    out.innerHTML = `
      <div style="display:flex;gap:14px;justify-content:center;font-size:0.8rem;margin-bottom:6px;">
        <span><span class="bit bit-net" style="display:inline-grid;width:14px;height:14px;">1</span> Bits de Red/Subred (${prefix})</span>
        <span><span class="bit bit-host" style="display:inline-grid;width:14px;height:14px;">0</span> Bits de Host (${32 - prefix})</span>
      </div>
      <div class="binary-grid">${binaryOctetsHtml}</div>
      <div class="calc-grid">
        <div class="calc-stat"><div class="calc-stat-label">ID de Subred</div><div class="calc-stat-val">${info.network}/${info.prefix}</div></div>
        <div class="calc-stat"><div class="calc-stat-label">Dirección de Broadcast</div><div class="calc-stat-val">${info.broadcast}</div></div>
        <div class="calc-stat"><div class="calc-stat-label">Primer Host</div><div class="calc-stat-val">${info.firstHost}</div></div>
        <div class="calc-stat"><div class="calc-stat-label">Último Host</div><div class="calc-stat-val">${info.lastHost}</div></div>
        <div class="calc-stat"><div class="calc-stat-label">Máscara Decimal</div><div class="calc-stat-val">${info.mask}</div></div>
        <div class="calc-stat"><div class="calc-stat-label">Wildcard Mask</div><div class="calc-stat-val">${info.wildcard}</div></div>
        <div class="calc-stat"><div class="calc-stat-label">Hosts Utilizables</div><div class="calc-stat-val">${info.usableHosts.toLocaleString()}</div></div>
        <div class="calc-stat"><div class="calc-stat-label">Magic Number</div><div class="calc-stat-val">${info.magicNumber} (Octeto ${info.interestingIdx + 1})</div></div>
      </div>
    `;
  }

  // IPv6 Compress / Expand Trainer
  const IPV6_SAMPLES = [
    { full: "2001:0db8:0000:0000:0000:0000:0000:0001", short: "2001:db8::1" },
    { full: "fe80:0000:0000:0000:021a:2bff:fe3c:4d5e", short: "fe80::21a:2bff:fe3c:4d5e" },
    { full: "2001:0db8:000a:0000:0000:0000:0050:0000", short: "2001:db8:a::50:0" },
    { full: "fd00:0010:0000:0000:0001:0000:0000:000a", short: "fd00:10::1:0:0:a" },
    { full: "2001:0000:0000:0001:0000:0000:0000:0100", short: "2001:0:0:1::100" },
    { full: "ff02:0000:0000:0000:0000:0001:ff12:3456", short: "ff02::1:ff12:3456" },
    { full: "2001:0db8:acad:0001:0000:0000:0000:0010", short: "2001:db8:acad:1::10" }
  ];
  let currentIpv6Task = null;

  function renderIpv6Drill() {
    const area = document.getElementById("ipv6-drill-area");
    if (!area) return;
    const sample = IPV6_SAMPLES[randomInt(0, IPV6_SAMPLES.length - 1)];
    const mode = Math.random() < 0.5 ? "compress" : "expand";
    currentIpv6Task = { sample, mode };

    area.innerHTML = `
      <p class="muted mb-12">${mode === "compress" ? "Abrevia al máximo esta dirección IPv6 (reglas RFC 5952):" : "Expande completamente a 8 hextetos de 4 dígitos hexadecimales:"}</p>
      <div class="drill-problem" style="padding:14px;">
        <div class="mono" style="font-size:1.12rem;font-weight:700;color:var(--primary);word-break:break-all;">
          ${mode === "compress" ? sample.full : sample.short}
        </div>
      </div>
      <div class="form-group">
        <label for="ipv6-answer">Tu respuesta</label>
        <input type="text" id="ipv6-answer" class="text-input mono" placeholder="${mode === "compress" ? "ej. 2001:db8::1" : "ej. 2001:0db8:0000:..."}" autocomplete="off" />
      </div>
      <div style="display:flex;gap:8px;margin-top:10px;">
        <button class="btn btn-primary btn-sm" id="btn-check-ipv6">Comprobar</button>
        <button class="btn btn-ghost btn-sm" id="btn-reveal-ipv6">Mostrar solución</button>
      </div>
      <div id="ipv6-feedback" class="mt-8"></div>
    `;

    document.getElementById("btn-check-ipv6").onclick = () => {
      const val = document.getElementById("ipv6-answer").value.trim().toLowerCase();
      const expected = (mode === "compress" ? sample.short : sample.full).toLowerCase();
      const fb = document.getElementById("ipv6-feedback");
      if (val === expected) {
        fb.innerHTML = `<div class="pill pill-success">✓ ¡Correcto! <code>${expected}</code></div>`;
      } else {
        fb.innerHTML = `<div class="pill pill-danger">✕ Incorrecto. Respuesta esperada: <code>${expected}</code></div>`;
      }
    };
    document.getElementById("btn-reveal-ipv6").onclick = () => {
      const expected = mode === "compress" ? sample.short : sample.full;
      document.getElementById("ipv6-feedback").innerHTML = `<div class="pill">Solución: <code>${expected}</code></div>`;
    };
  }

  // EUI-64 Calculator
  function calcEui64() {
    const prefixInput = document.getElementById("eui-prefix").value.trim().replace(/::$/, "");
    const macRaw = document.getElementById("eui-mac").value.trim().replace(/[^0-9a-fA-F]/g, "").toLowerCase();
    const out = document.getElementById("eui-output");

    if (macRaw.length !== 12) {
      out.innerHTML = `<div class="pill pill-danger">Introduce una MAC válida de 12 dígitos hex (ej. 00:1A:2B:3C:4D:5E o 001a.2b3c.4d5e)</div>`;
      return;
    }

    const firstByte = parseInt(macRaw.slice(0, 2), 16);
    const flippedByte = (firstByte ^ 0x02).toString(16).padStart(2, "0");
    const step1 = `${macRaw.slice(0, 4)}:${macRaw.slice(4, 6)}ff:fe${macRaw.slice(6, 8)}:${macRaw.slice(8, 12)}`;
    const interfaceId = `${flippedByte}${macRaw.slice(2, 4)}:${macRaw.slice(4, 6)}ff:fe${macRaw.slice(6, 8)}:${macRaw.slice(8, 12)}`;
    const cleanPrefix = prefixInput || "2001:db8:acad:1";

    out.innerHTML = `
      <div class="magic-box" style="margin-top:0;">
        <ol class="bullet-list">
          <li><strong>MAC limpia:</strong> <code>${macRaw.match(/.{2}/g).join(":")}</code></li>
          <li><strong>Insertar FFFE en el centro:</strong> <code>${step1}</code></li>
          <li><strong>Invertir 7º bit (XOR 0x02):</strong> byte <code>${macRaw.slice(0, 2)}</code> (${firstByte.toString(2).padStart(8, "0")}) → <code>${flippedByte}</code> (${(firstByte ^ 0x02).toString(2).padStart(8, "0")})</li>
          <li><strong>Interface ID (64 bits):</strong> <code>${interfaceId}</code></li>
          <li><strong>Dirección IPv6 final:</strong> <code style="color:var(--success);font-weight:700;">${cleanPrefix}:${interfaceId}/64</code></li>
        </ol>
      </div>
    `;
  }

  // ==================== VLSM DESIGNER (Cap. 11) ====================
  const VLSM_CHALLENGES = [
    {
      title: "Oficina Corporativa (Bloque /24)",
      baseIp: "192.168.10.0",
      basePrefix: 24,
      reqs: [
        { name: "Wi-Fi Invitados", hosts: 12 },
        { name: "Ventas", hosts: 60 },
        { name: "Enlace WAN R1–R2", hosts: 2 },
        { name: "Departamento TI", hosts: 28 },
        { name: "Enlace WAN R2–R3", hosts: 2 }
      ]
    },
    {
      title: "Sucursal Regional (Bloque /24)",
      baseIp: "172.16.50.0",
      basePrefix: 24,
      reqs: [
        { name: "Servidores", hosts: 14 },
        { name: "Administración", hosts: 110 },
        { name: "Impresoras / IoT", hosts: 6 },
        { name: "Soporte Técnico", hosts: 25 },
        { name: "Enlace ISP", hosts: 2 }
      ]
    },
    {
      title: "Campus Universitario (Bloque /23)",
      baseIp: "10.20.0.0",
      basePrefix: 23,
      reqs: [
        { name: "Laboratorios", hosts: 120 },
        { name: "Estudiantes Wi-Fi", hosts: 240 },
        { name: "Docentes", hosts: 55 },
        { name: "Gestión Red", hosts: 10 },
        { name: "Enlace Core–Edge", hosts: 2 }
      ]
    },
    {
      title: "Red de Hospital (Bloque /24)",
      baseIp: "192.168.99.0",
      basePrefix: 24,
      reqs: [
        { name: "Urgencias", hosts: 50 },
        { name: "Farmacia", hosts: 18 },
        { name: "Laboratorio", hosts: 10 },
        { name: "Enlace WAN Principal", hosts: 2 },
        { name: "Enlace WAN Respaldo", hosts: 2 }
      ]
    }
  ];

  let currentVlsmIdx = 0;

  function optimalPrefixForHosts(hosts) {
    for (let p = 30; p >= 8; p--) {
      const usable = Math.pow(2, 32 - p) - 2;
      if (usable >= hosts) return p;
    }
    return 8;
  }

  function computeOptimalVlsm(challenge) {
    const baseInfo = analyzeIPv4(challenge.baseIp, challenge.basePrefix);
    const sorted = challenge.reqs
      .map((r, origIdx) => ({ ...r, origIdx, optPrefix: optimalPrefixForHosts(r.hosts) }))
      .sort((a, b) => b.hosts - a.hosts);

    let cursor = ipToInt(baseInfo.network);
    const results = sorted.map((r) => {
      const size = Math.pow(2, 32 - r.optPrefix);
      // Align cursor to block boundary just in case
      if (cursor % size !== 0) cursor = Math.ceil(cursor / size) * size;
      const netIp = intToIp(cursor >>> 0);
      const info = analyzeIPv4(netIp, r.optPrefix);
      cursor += size;
      return { ...r, assigned: info };
    });
    return { baseInfo, results };
  }

  function renderVlsmMapBar(challenge, assignedItems) {
    const baseInfo = analyzeIPv4(challenge.baseIp, challenge.basePrefix);
    const baseStart = ipToInt(baseInfo.network);
    const baseSize = baseInfo.totalAddresses;
    const colors = ["#38bdf8", "#34d399", "#a78bfa", "#fbbf24", "#fb923c", "#f472b6"];

    // Detect overlaps
    const segments = assignedItems
      .filter((it) => it && it.info && it.inRange)
      .map((it, idx) => {
        const start = ipToInt(it.info.network);
        const end = ipToInt(it.info.broadcast);
        return { ...it, start, end, color: colors[idx % colors.length] };
      });

    segments.forEach((s) => {
      s.overlaps = segments.some((o) => o !== s && s.start <= o.end && o.start <= s.end);
    });

    const bars = segments
      .map((s) => {
        const leftPct = ((s.start - baseStart) / baseSize) * 100;
        const widthPct = Math.max(1.5, ((s.end - s.start + 1) / baseSize) * 100);
        return `<div class="vlsm-seg ${s.overlaps ? "overlap" : ""}" style="left:${leftPct}%;width:${widthPct}%;background:${s.overlaps ? "var(--danger)" : s.color};" title="${s.name}: ${s.info.network}/${s.info.prefix} (${s.info.network} - ${s.info.broadcast})">
          <span>${s.info.prefix <= 28 ? "/" + s.info.prefix : ""}</span>
        </div>`;
      })
      .join("");

    return `
      <div class="vlsm-bar-wrap">
        <div class="vlsm-bar-labels mono">
          <span>${baseInfo.network}</span>
          <span>Bloque base: ${baseInfo.network}/${baseInfo.prefix} (${baseSize} IPs totales)</span>
          <span>${baseInfo.broadcast}</span>
        </div>
        <div class="vlsm-bar-track">${bars}</div>
      </div>
    `;
  }

  function renderVlsmDesigner() {
    const container = document.getElementById("vlsm-designer-area");
    if (!container) return;
    const ch = VLSM_CHALLENGES[currentVlsmIdx];
    const baseInfo = analyzeIPv4(ch.baseIp, ch.basePrefix);

    const prefixOptions = [];
    for (let p = ch.basePrefix; p <= 30; p++) {
      const usable = Math.pow(2, 32 - p) - 2;
      prefixOptions.push(`<option value="${p}">/${p} (${usable} hosts)</option>`);
    }

    container.innerHTML = `
      <div class="drill-top">
        <div>
          <span class="pill">Escenario ${currentVlsmIdx + 1} de ${VLSM_CHALLENGES.length}</span>
          <h3 style="margin-top:6px;">${ch.title}: <code class="mono" style="color:var(--primary)">${baseInfo.network}/${baseInfo.prefix}</code></h3>
          <p class="muted" style="font-size:0.86rem;">Regla de oro VLSM: ordena los requerimientos de <strong>mayor a menor</strong> y asigna bloques contiguos sin solapamientos.</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-secondary btn-sm" id="btn-vlsm-solution">💡 Ver Solución Óptima</button>
          <button class="btn btn-ghost btn-sm" id="btn-vlsm-next">Siguiente Escenario →</button>
        </div>
      </div>

      <div id="vlsm-visual-bar">${renderVlsmMapBar(ch, [])}</div>

      <form id="vlsm-form" class="mt-16">
        <div class="ref-table-wrap">
          <table class="data-table">
            <thead>
              <tr>
                <th>Segmento / Departamento</th>
                <th>Hosts Requeridos</th>
                <th>ID de Subred Asignado</th>
                <th>Prefijo CIDR</th>
                <th>Estado</th>
              </tr>
            </thead>
            <tbody>
              ${ch.reqs
                .map(
                  (r, i) => `
                  <tr>
                    <td><strong>${r.name}</strong></td>
                    <td class="mono">${r.hosts} hosts</td>
                    <td><input type="text" class="text-input mono vlsm-ip-input" data-idx="${i}" placeholder="ej. ${baseInfo.network}" style="width:170px;" autocomplete="off" /></td>
                    <td>
                      <select class="select-input mono vlsm-pref-input" data-idx="${i}">
                        <option value="">Elegir /CIDR</option>
                        ${prefixOptions.join("")}
                      </select>
                    </td>
                    <td id="vlsm-row-status-${i}" class="muted">Pendiente</td>
                  </tr>
                `
                )
                .join("")}
            </tbody>
          </table>
        </div>
        <div style="display:flex;gap:10px;margin-top:14px;flex-wrap:wrap;">
          <button type="submit" class="btn btn-primary">✓ Validar Diseño VLSM</button>
          <button type="button" class="btn btn-ghost" id="btn-vlsm-clear">Limpiar Campos</button>
        </div>
      </form>
      <div id="vlsm-feedback" class="mt-16 hidden"></div>
    `;

    const updateLiveBar = () => {
      const baseStart = ipToInt(baseInfo.network);
      const baseEnd = ipToInt(baseInfo.broadcast);
      const assigned = ch.reqs.map((r, i) => {
        const ipVal = container.querySelector(`.vlsm-ip-input[data-idx="${i}"]`).value.trim();
        const prefVal = Number(container.querySelector(`.vlsm-pref-input[data-idx="${i}"]`).value);
        if (!ipVal || !prefVal) return null;
        const info = analyzeIPv4(ipVal, prefVal);
        if (!info) return null;
        const s = ipToInt(info.network);
        const e = ipToInt(info.broadcast);
        return { name: r.name, info, inRange: s >= baseStart && e <= baseEnd };
      });
      document.getElementById("vlsm-visual-bar").innerHTML = renderVlsmMapBar(ch, assigned);
    };

    container.querySelectorAll(".vlsm-ip-input, .vlsm-pref-input").forEach((el) => {
      el.addEventListener("input", updateLiveBar);
      el.addEventListener("change", updateLiveBar);
    });

    document.getElementById("btn-vlsm-next").onclick = () => {
      currentVlsmIdx = (currentVlsmIdx + 1) % VLSM_CHALLENGES.length;
      renderVlsmDesigner();
    };

    document.getElementById("btn-vlsm-clear").onclick = () => renderVlsmDesigner();

    document.getElementById("btn-vlsm-solution").onclick = () => {
      const opt = computeOptimalVlsm(ch);
      const fb = document.getElementById("vlsm-feedback");
      fb.className = "mt-16";
      let usedTotal = 0;
      const rows = opt.results
        .map((r) => {
          usedTotal += r.assigned.totalAddresses;
          return `<tr>
            <td><strong>${r.name}</strong></td>
            <td class="mono">${r.hosts}</td>
            <td class="mono"><strong>${r.assigned.network}/${r.assigned.prefix}</strong></td>
            <td class="mono">${r.assigned.firstHost} — ${r.assigned.lastHost}</td>
            <td class="mono">${r.assigned.broadcast}</td>
          </tr>`;
        })
        .join("");
      const eff = Math.round((usedTotal / baseInfo.totalAddresses) * 100);
      fb.innerHTML = `
        <div class="magic-box" style="margin-top:0;">
          <strong>✨ Solución Óptima VLSM (ordenada de mayor a menor · ${eff}% del bloque utilizado)</strong>
          <div class="ref-table-wrap mt-8">
            <table class="data-table">
              <thead><tr><th>Segmento</th><th>Req.</th><th>Subred Óptima</th><th>Rango de Hosts</th><th>Broadcast</th></tr></thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </div>
      `;
    };

    document.getElementById("vlsm-form").addEventListener("submit", (e) => {
      e.preventDefault();
      const baseStart = ipToInt(baseInfo.network);
      const baseEnd = ipToInt(baseInfo.broadcast);
      const parsed = [];
      let allValid = true;
      let anySuboptimal = false;

      ch.reqs.forEach((r, i) => {
        const ipEl = container.querySelector(`.vlsm-ip-input[data-idx="${i}"]`);
        const prefEl = container.querySelector(`.vlsm-pref-input[data-idx="${i}"]`);
        const stEl = document.getElementById(`vlsm-row-status-${i}`);
        const ipVal = ipEl.value.trim();
        const prefVal = Number(prefEl.value);
        ipEl.classList.remove("correct", "wrong");

        const info = prefVal ? analyzeIPv4(ipVal, prefVal) : null;
        if (!info) {
          ipEl.classList.add("wrong");
          stEl.innerHTML = `<span class="pill pill-danger">IP o /CIDR inválido</span>`;
          allValid = false;
          parsed.push(null);
          return;
        }
        const start = ipToInt(info.network);
        const end = ipToInt(info.broadcast);
        const optPref = optimalPrefixForHosts(r.hosts);

        if (ipVal !== info.network) {
          ipEl.classList.add("wrong");
          stEl.innerHTML = `<span class="pill pill-danger">No es ID de subred (debería iniciar en ${info.network})</span>`;
          allValid = false;
        } else if (start < baseStart || end > baseEnd) {
          ipEl.classList.add("wrong");
          stEl.innerHTML = `<span class="pill pill-danger">Fuera del bloque ${baseInfo.network}/${baseInfo.prefix}</span>`;
          allValid = false;
        } else if (info.usableHosts < r.hosts) {
          ipEl.classList.add("wrong");
          stEl.innerHTML = `<span class="pill pill-danger">Insuficiente (solo ${info.usableHosts} hosts)</span>`;
          allValid = false;
        } else {
          ipEl.classList.add("correct");
          if (prefVal < optPref) {
            anySuboptimal = true;
            stEl.innerHTML = `<span class="pill pill-warn">Válida (desperdicia IPs; óptimo /${optPref})</span>`;
          } else {
            stEl.innerHTML = `<span class="pill pill-success">✓ Óptima (${info.usableHosts} hosts)</span>`;
          }
        }
        parsed.push({ name: r.name, info, start, end, inRange: start >= baseStart && end <= baseEnd, idx: i });
      });

      // Check overlaps among valid entries
      let hasOverlap = false;
      for (let i = 0; i < parsed.length; i++) {
        for (let j = i + 1; j < parsed.length; j++) {
          const a = parsed[i];
          const b = parsed[j];
          if (a && b && a.start <= b.end && b.start <= a.end) {
            hasOverlap = true;
            allValid = false;
            document.getElementById(`vlsm-row-status-${a.idx}`).innerHTML = `<span class="pill pill-danger">⚠️ Solapada con ${b.name}</span>`;
            document.getElementById(`vlsm-row-status-${b.idx}`).innerHTML = `<span class="pill pill-danger">⚠️ Solapada con ${a.name}</span>`;
            container.querySelector(`.vlsm-ip-input[data-idx="${a.idx}"]`).classList.add("wrong");
            container.querySelector(`.vlsm-ip-input[data-idx="${b.idx}"]`).classList.add("wrong");
          }
        }
      }

      document.getElementById("vlsm-visual-bar").innerHTML = renderVlsmMapBar(ch, parsed);

      const fb = document.getElementById("vlsm-feedback");
      fb.className = "mt-16";
      if (allValid && !hasOverlap) {
        window.CCNA_STATE.recordVlsmSolved();
        fb.innerHTML = `<div class="pill pill-success">🏆 ¡Diseño VLSM válido y sin solapamientos!${anySuboptimal ? " (Puedes optimizar aún más las máscaras marcadas en amarillo)." : " ¡Eficiencia óptima de direcciones IP!"}</div>`;
        if (window.CCNA_APP) window.CCNA_APP.toast("🏆 ¡Diseño VLSM validado correctamente!");
      } else {
        fb.innerHTML = `<div class="pill pill-danger">✕ ${hasOverlap ? "Hay subredes solapadas (marcadas en rojo en la barra superior)." : "Corrige los campos marcados en rojo y vuelve a validar."}</div>`;
      }
    });
  }

  // ==================== SPEED SUBNETTING 60s (Exam Speed Drill) ====================
  let speedActive = false;
  let speedSeconds = 60;
  let speedScore = 0;
  let speedCorrect = 0;
  let speedTotal = 0;
  let speedStreak = 0;
  let speedBestStreakRun = 0;
  let speedTimer = null;
  let speedCurrentQ = null;

  function makeSpeedQuestion() {
    const prefixes = [20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30];
    const prefix = prefixes[randomInt(0, prefixes.length - 1)];
    const ip =
      prefix <= 23
        ? `172.${randomInt(16, 31)}.${randomInt(1, 250)}.${randomInt(1, 254)}`
        : `192.168.${randomInt(1, 200)}.${randomInt(1, 254)}`;
    const info = analyzeIPv4(ip, prefix);
    const kind = randomInt(0, 4);

    let prompt = "";
    let correct = "";
    const distractors = new Set();

    if (kind === 0) {
      prompt = `¿Cuál es el ID de Subred de ${info.ip}/${info.prefix}?`;
      correct = info.network;
      const netInt = ipToInt(info.network);
      const step = Math.max(4, info.totalAddresses);
      distractors.add(intToIp((netInt + step) >>> 0));
      distractors.add(intToIp(Math.max(0, netInt - step) >>> 0));
      distractors.add(info.broadcast);
      distractors.add(info.firstHost);
    } else if (kind === 1) {
      prompt = `¿Cuál es la dirección de Broadcast de ${info.ip}/${info.prefix}?`;
      correct = info.broadcast;
      const bInt = ipToInt(info.broadcast);
      const step = Math.max(4, info.totalAddresses);
      distractors.add(info.lastHost);
      distractors.add(info.network);
      distractors.add(intToIp((bInt + step) >>> 0));
      distractors.add(intToIp(Math.max(0, bInt - 1) >>> 0));
    } else if (kind === 2) {
      prompt = `¿Cuántos hosts utilizables ofrece una subred /${info.prefix}?`;
      correct = String(info.usableHosts);
      [2, 6, 14, 30, 62, 126, 254, 510, 1022, 2046, 4094].forEach((v) => {
        if (String(v) !== correct && distractors.size < 4) distractors.add(String(v));
      });
    } else if (kind === 3) {
      prompt = `¿Cuál es la máscara decimal punteada del prefijo /${info.prefix}?`;
      correct = info.mask;
      [20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30].forEach((p) => {
        const m = intToIp(prefixToMaskInt(p));
        if (m !== correct && distractors.size < 4) distractors.add(m);
      });
    } else {
      prompt = `¿Cuál es la Wildcard Mask (OSPF/ACL) para /${info.prefix}?`;
      correct = info.wildcard;
      [20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30].forEach((p) => {
        const w = intToIp((~prefixToMaskInt(p)) >>> 0);
        if (w !== correct && distractors.size < 4) distractors.add(w);
      });
    }

    const opts = [correct, ...Array.from(distractors).filter((d) => d !== correct).slice(0, 3)];
    for (let i = opts.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [opts[i], opts[j]] = [opts[j], opts[i]];
    }
    return { prompt, correct, opts };
  }

  function renderSpeedIdle() {
    const area = document.getElementById("speed-subnet-area");
    if (!area) return;
    const sp = window.CCNA_STATE.get().speedSubnet || { bestScore: 0, bestStreak: 0, gamesPlayed: 0 };
    area.innerHTML = `
      <div class="score-hero">
        <span class="pill pill-warn">⚡ Reto Velocidad de Examen CCNA</span>
        <h2 style="margin:10px 0 6px;">Speed Subnetting — 60 Segundos</h2>
        <p class="muted" style="max-width:560px;margin:0 auto 18px;">Responde la mayor cantidad de preguntas rápidas de subnetting IPv4 en 60 segundos. ¡Mantén racha para multiplicar puntos (×2, ×3)! Atajos: teclas <kbd>1</kbd> <kbd>2</kbd> <kbd>3</kbd> <kbd>4</kbd>.</p>
        <div class="plan-metrics" style="max-width:460px;margin:0 auto 18px;">
          <div class="plan-metric"><div class="plan-metric-val">${sp.bestScore}</div><div class="plan-metric-lbl">Mejor Puntaje</div></div>
          <div class="plan-metric"><div class="plan-metric-val">${sp.bestStreak}</div><div class="plan-metric-lbl">Mejor Racha</div></div>
          <div class="plan-metric"><div class="plan-metric-val">${sp.gamesPlayed}</div><div class="plan-metric-lbl">Partidas</div></div>
        </div>
        <button class="btn btn-primary btn-lg" id="btn-start-speed">⚡ Iniciar Reto de 60s</button>
      </div>
    `;
    document.getElementById("btn-start-speed").onclick = startSpeedRun;
  }

  function startSpeedRun() {
    if (speedTimer) clearInterval(speedTimer);
    speedActive = true;
    speedSeconds = 60;
    speedScore = 0;
    speedCorrect = 0;
    speedTotal = 0;
    speedStreak = 0;
    speedBestStreakRun = 0;
    speedCurrentQ = makeSpeedQuestion();
    renderSpeedActive();

    speedTimer = setInterval(() => {
      speedSeconds--;
      const tEl = document.getElementById("speed-timer-val");
      const barEl = document.getElementById("speed-timer-bar");
      if (tEl) tEl.textContent = `${speedSeconds}s`;
      if (barEl) barEl.style.width = `${Math.max(0, (speedSeconds / 60) * 100)}%`;
      if (speedSeconds <= 0) finishSpeedRun();
    }, 1000);
  }

  function answerSpeed(choice) {
    if (!speedActive || !speedCurrentQ) return;
    speedTotal++;
    const ok = choice === speedCurrentQ.correct;
    if (ok) {
      speedCorrect++;
      speedStreak++;
      if (speedStreak > speedBestStreakRun) speedBestStreakRun = speedStreak;
      const mult = speedStreak >= 6 ? 3 : speedStreak >= 3 ? 2 : 1;
      speedScore += 10 * mult;
    } else {
      speedStreak = 0;
    }
    speedCurrentQ = makeSpeedQuestion();
    renderSpeedActive(ok ? "✅ +pts" : `✕ Era ${choice === speedCurrentQ.correct ? "" : "otra"}`);
  }

  function renderSpeedActive(flash) {
    const area = document.getElementById("speed-subnet-area");
    if (!area || !speedCurrentQ) return;
    const mult = speedStreak >= 6 ? 3 : speedStreak >= 3 ? 2 : 1;
    area.innerHTML = `
      <div class="quiz-top-bar">
        <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
          <span class="pill pill-warn mono" style="font-size:0.95rem;">⏱️ <span id="speed-timer-val">${speedSeconds}s</span></span>
          <span class="pill pill-success mono">Puntos: ${speedScore}</span>
          <span class="pill">🔥 Racha: ${speedStreak} (×${mult})</span>
          <span class="muted">${speedCorrect}/${speedTotal} aciertos</span>
        </div>
        <button class="btn btn-xs btn-ghost" id="btn-stop-speed">Terminar</button>
      </div>
      <div class="progress-track"><div class="progress-fill" id="speed-timer-bar" style="width:${(speedSeconds / 60) * 100}%"></div></div>
      <div class="drill-problem mt-16" style="padding:18px;">
        <div style="font-size:1.25rem;font-weight:750;" class="mono">${speedCurrentQ.prompt}</div>
      </div>
      <div class="speed-opt-grid">
        ${speedCurrentQ.opts
          .map(
            (o, i) => `<button class="quiz-option speed-opt-btn" data-sp-opt="${o}">
              <span class="opt-letter">${i + 1}</span>
              <span class="mono" style="font-size:1rem;font-weight:700;">${o}</span>
            </button>`
          )
          .join("")}
      </div>
    `;
    area.querySelectorAll("[data-sp-opt]").forEach((btn) => {
      btn.addEventListener("click", () => answerSpeed(btn.dataset.spOpt));
    });
    document.getElementById("btn-stop-speed").onclick = finishSpeedRun;
  }

  function finishSpeedRun() {
    if (speedTimer) { clearInterval(speedTimer); speedTimer = null; }
    speedActive = false;
    const isRecord = window.CCNA_STATE.recordSpeedSubnet(speedScore, speedBestStreakRun);
    if (window.CCNA_APP && window.CCNA_APP.refreshDashboard) window.CCNA_APP.refreshDashboard();
    const acc = speedTotal ? Math.round((speedCorrect / speedTotal) * 100) : 0;
    const area = document.getElementById("speed-subnet-area");
    if (!area) return;
    area.innerHTML = `
      <div class="score-hero">
        <span class="pill ${isRecord ? "pill-success" : "pill-warn"}">${isRecord ? "🏆 ¡NUEVO RÉCORD PERSONAL!" : "⏱️ ¡Tiempo terminado!"}</span>
        <div class="score-big">${speedScore} <span style="font-size:1rem;color:var(--text-muted)">pts</span></div>
        <div class="muted">${speedCorrect} aciertos de ${speedTotal} (${acc}%) · Mejor racha: ${speedBestStreakRun}</div>
        <div style="display:flex;justify-content:center;gap:10px;margin-top:16px;">
          <button class="btn btn-primary" id="btn-retry-speed">⚡ Jugar otra vez</button>
          <button class="btn btn-ghost" id="btn-back-speed">Ver récords</button>
        </div>
      </div>
    `;
    document.getElementById("btn-retry-speed").onclick = startSpeedRun;
    document.getElementById("btn-back-speed").onclick = renderSpeedIdle;
  }

  function init() {
    const diffSel = document.getElementById("drill-difficulty");
    if (diffSel) diffSel.addEventListener("change", () => generateDrill(diffSel.value));

    const drillForm = document.getElementById("drill-form");
    if (drillForm) drillForm.addEventListener("submit", checkDrill);

    const btnMagic = document.getElementById("btn-show-magic");
    if (btnMagic) {
      btnMagic.addEventListener("click", () => {
        if (!currentDrill) return;
        const fb = document.getElementById("drill-feedback");
        fb.className = "mt-16";
        fb.innerHTML = renderMagicExplanation(currentDrill);
      });
    }

    const btnNext = document.getElementById("btn-next-drill");
    if (btnNext) btnNext.addEventListener("click", () => generateDrill(diffSel.value));

    const calcIp = document.getElementById("calc-ip");
    const calcPrefix = document.getElementById("calc-prefix");
    if (calcIp) calcIp.addEventListener("input", renderCalculator);
    if (calcPrefix) calcPrefix.addEventListener("input", renderCalculator);

    const btnRand = document.getElementById("btn-calc-random");
    if (btnRand) {
      btnRand.addEventListener("click", () => {
        calcIp.value = `${[10, 172, 192][randomInt(0, 2)]}.${randomInt(16, 200)}.${randomInt(0, 255)}.${randomInt(1, 254)}`;
        calcPrefix.value = randomInt(16, 30);
        renderCalculator();
      });
    }

    const btnNewIpv6 = document.getElementById("btn-new-ipv6");
    if (btnNewIpv6) btnNewIpv6.addEventListener("click", renderIpv6Drill);

    const btnEui = document.getElementById("btn-calc-eui");
    if (btnEui) btnEui.addEventListener("click", calcEui64);

    // Subtabs
    document.querySelectorAll("#subnet-tabs .tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#subnet-tabs .tab-btn").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".subtab-panel").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById("subtab-" + btn.dataset.subtab).classList.add("active");
      });
    });

    generateDrill("medium");
    renderCalculator();
    renderIpv6Drill();
    calcEui64();
    renderVlsmDesigner();
    renderSpeedIdle();

    document.addEventListener("keydown", (e) => {
      if (!speedActive || !speedCurrentQ) return;
      if (["1", "2", "3", "4"].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (speedCurrentQ.opts[idx] !== undefined) answerSpeed(speedCurrentQ.opts[idx]);
      }
    });
  }

  return { init, analyzeIPv4, refreshStats: () => { updateDrillStatsPill(); if (!speedActive) renderSpeedIdle(); } };
})();
