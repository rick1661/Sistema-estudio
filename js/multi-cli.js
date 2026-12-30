// Mini Packet Tracer: Multi-Device Cisco IOS CLI Simulator with Real End-to-End Ping & Traceroute
window.CCNA_MULTI_CLI = (function () {
  function normalizeIf(raw) {
    const s = String(raw || "").trim().toLowerCase();
    const m = s.match(/^(g|gi|gig|gigabitethernet)\s*(\d+\/\d+(?:\.\d+)?)$/);
    if (m) return "GigabitEthernet" + m[2];
    return raw;
  }

  function makeSwitch(name) {
    return {
      kind: "switch",
      hostname: name,
      mode: "user",
      currentIf: null,
      currentVlan: null,
      vlans: { 1: { name: "default" } },
      interfaces: {
        "GigabitEthernet0/1": { mode: "dynamic auto", accessVlan: 1, shutdown: false },
        "GigabitEthernet0/2": { mode: "dynamic auto", accessVlan: 1, shutdown: false },
        "GigabitEthernet0/24": { mode: "dynamic auto", accessVlan: 1, shutdown: false }
      },
      log: []
    };
  }

  function makeRouter(name, preset) {
    const r = {
      kind: "router",
      hostname: name,
      mode: "user",
      currentIf: null,
      interfaces: {
        "GigabitEthernet0/0": { ip: null, mask: null, shutdown: true },
        "GigabitEthernet0/1": { ip: null, mask: null, shutdown: true }
      },
      staticRoutes: [],
      acls: [],
      natOverload: false,
      natTranslations: [],
      ospf: { processId: null, networks: [], passiveInterfaces: [] },
      log: []
    };
    if (preset) preset(r);
    return r;
  }

  function makeHost(name, ip, mask, gw, vlan) {
    return {
      kind: "host",
      hostname: name,
      ip,
      mask,
      gw,
      vlan: vlan || null,
      log: []
    };
  }

  // ==================== 3 END-TO-END MULTI-DEVICE TOPOLOGIES ====================
  const TOPOLOGIES = [
    {
      id: "mlab-roas",
      title: "1. Enrutamiento Inter-VLAN Completo (PC1 — SW1 — R1 — PC2)",
      chapters: "Caps. 8 y 17",
      description: "Configura VLAN 10 y VLAN 20 + trunk en SW1, subinterfaces 802.1Q en R1, y verifica conectividad real ejecutando 'ping 192.168.20.20' o 'tracert 192.168.20.20' desde PC1.",
      nodes: [
        { id: "PC1", x: 75, y: 75, label: "PC1", sub: "192.168.10.10/24" },
        { id: "PC2", x: 75, y: 180, label: "PC2", sub: "192.168.20.20/24" },
        { id: "SW1", x: 265, y: 128, label: "SW1 (L2)", sub: "Gi0/1, Gi0/2, Gi0/24" },
        { id: "R1", x: 475, y: 128, label: "R1 (ROAS)", sub: "Gi0/0 (.10 / .20)" }
      ],
      edges: [
        { a: "PC1", b: "SW1", label: "Gi0/1 (V10)" },
        { a: "PC2", b: "SW1", label: "Gi0/2 (V20)" },
        { a: "SW1", b: "R1", label: "Gi0/24 ↔ Gi0/0 (Trunk)" }
      ],
      createDevices: () => ({
        PC1: makeHost("PC1", "192.168.10.10", "255.255.255.0", "192.168.10.1", 10),
        SW1: makeSwitch("SW1"),
        R1: makeRouter("R1"),
        PC2: makeHost("PC2", "192.168.20.20", "255.255.255.0", "192.168.20.1", 20)
      }),
      tasks: [
        { label: "SW1: Gi0/1 en access VLAN 10 y Gi0/2 en access VLAN 20", hint: "En SW1: int g0/1 → switchport mode access → switchport access vlan 10 (y g0/2 en vlan 20)", check: (d) => d.SW1.interfaces["GigabitEthernet0/1"].mode === "access" && d.SW1.interfaces["GigabitEthernet0/1"].accessVlan === 10 && d.SW1.interfaces["GigabitEthernet0/2"].mode === "access" && d.SW1.interfaces["GigabitEthernet0/2"].accessVlan === 20 },
        { label: "SW1: Gi0/24 configurado como trunk hacia R1", hint: "En SW1: int g0/24 → switchport mode trunk", check: (d) => d.SW1.interfaces["GigabitEthernet0/24"].mode === "trunk" },
        { label: "R1: Gi0/0 activa (no shut) + Gi0/0.10 (dot1Q 10, 192.168.10.1/24)", hint: "En R1: int g0/0 → no shut → int g0/0.10 → encapsulation dot1Q 10 → ip address 192.168.10.1 255.255.255.0", check: (d) => !d.R1.interfaces["GigabitEthernet0/0"].shutdown && d.R1.interfaces["GigabitEthernet0/0.10"]?.dot1q === 10 && d.R1.interfaces["GigabitEthernet0/0.10"]?.ip === "192.168.10.1" },
        { label: "R1: Gi0/0.20 (dot1Q 20, 192.168.20.1/24)", hint: "En R1: int g0/0.20 → encapsulation dot1Q 20 → ip address 192.168.20.1 255.255.255.0", check: (d) => d.R1.interfaces["GigabitEthernet0/0.20"]?.dot1q === 20 && d.R1.interfaces["GigabitEthernet0/0.20"]?.ip === "192.168.20.1" },
        { label: "PC1: Ping exitoso a PC2 (192.168.20.20)", hint: "Cambia a la pestaña PC1 y escribe: ping 192.168.20.20", check: (d, meta) => meta.pingSuccess === true }
      ],
      evaluatePath: (d, fromHost, targetIp) => {
        if (targetIp === d[fromHost].ip) return { ok: true, hops: [targetIp], ttl: 128 };
        const isFrom1 = fromHost === "PC1";
        const sw = d.SW1;
        const r1 = d.R1;
        const srcPort = isFrom1 ? "GigabitEthernet0/1" : "GigabitEthernet0/2";
        const srcVlan = isFrom1 ? 10 : 20;
        const srcSub = isFrom1 ? "GigabitEthernet0/0.10" : "GigabitEthernet0/0.20";
        const srcGw = isFrom1 ? "192.168.10.1" : "192.168.20.1";
        const dstPort = isFrom1 ? "GigabitEthernet0/2" : "GigabitEthernet0/1";
        const dstVlan = isFrom1 ? 20 : 10;
        const dstSub = isFrom1 ? "GigabitEthernet0/0.20" : "GigabitEthernet0/0.10";
        const dstGw = isFrom1 ? "192.168.20.1" : "192.168.10.1";
        const dstHostIp = isFrom1 ? "192.168.20.20" : "192.168.10.10";

        if (sw.interfaces[srcPort].mode !== "access" || sw.interfaces[srcPort].accessVlan !== srcVlan) {
          return { ok: false, hops: [], reason: `SW1:${srcPort} no está asignado en modo access a VLAN ${srcVlan}.` };
        }
        if (sw.interfaces["GigabitEthernet0/24"].mode !== "trunk") {
          return { ok: false, hops: [], reason: "SW1:Gi0/24 hacia R1 no está configurado en modo trunk 802.1Q." };
        }
        if (r1.interfaces["GigabitEthernet0/0"].shutdown) {
          return { ok: false, hops: [], reason: "La interfaz física R1:Gi0/0 está en 'administratively down' (falta no shutdown)." };
        }
        if (r1.interfaces[srcSub]?.dot1q !== srcVlan || r1.interfaces[srcSub]?.ip !== srcGw) {
          return { ok: false, hops: [], reason: `Falta subinterfaz R1:${srcSub} con dot1Q ${srcVlan} e IP ${srcGw}.` };
        }
        if (targetIp === srcGw) return { ok: true, hops: [srcGw], ttl: 255 };

        if (targetIp !== dstHostIp && targetIp !== dstGw) {
          return { ok: false, hops: [srcGw], reason: `Destino ${targetIp} inalcanzable desde R1.` };
        }
        if (r1.interfaces[dstSub]?.dot1q !== dstVlan || r1.interfaces[dstSub]?.ip !== dstGw) {
          return { ok: false, hops: [srcGw], reason: `R1 no tiene configurada la subinterfaz destino ${dstSub} (dot1Q ${dstVlan}, ${dstGw}).` };
        }
        if (targetIp === dstGw) return { ok: true, hops: [srcGw, dstGw], ttl: 255 };
        if (sw.interfaces[dstPort].mode !== "access" || sw.interfaces[dstPort].accessVlan !== dstVlan) {
          return { ok: false, hops: [srcGw], reason: `SW1:${dstPort} hacia el host destino no está en VLAN ${dstVlan}.` };
        }
        return { ok: true, hops: [srcGw, dstHostIp], ttl: 127 };
      }
    },
    {
      id: "mlab-static",
      title: "2. Enrutamiento Estático Dual-Router (PC1 — R1 — R2 — PC2)",
      chapters: "Caps. 15, 16 y 18",
      description: "Las interfaces ya tienen IP (R1↔R2 en 172.16.0.0/30). Configura rutas estáticas de ida en R1 Y de retorno en R2, y comprueba con 'ping 10.2.2.10' y 'tracert 10.2.2.10' desde PC1.",
      nodes: [
        { id: "PC1", x: 65, y: 128, label: "PC1", sub: "10.1.1.10/24" },
        { id: "R1", x: 215, y: 128, label: "Router R1", sub: ".1.1 | 172.16.0.1" },
        { id: "R2", x: 375, y: 128, label: "Router R2", sub: "172.16.0.2 | .2.1" },
        { id: "PC2", x: 525, y: 128, label: "PC2", sub: "10.2.2.10/24" }
      ],
      edges: [
        { a: "PC1", b: "R1", label: "10.1.1.0/24" },
        { a: "R1", b: "R2", label: "172.16.0.0/30" },
        { a: "R2", b: "PC2", label: "10.2.2.0/24" }
      ],
      createDevices: () => ({
        PC1: makeHost("PC1", "10.1.1.10", "255.255.255.0", "10.1.1.1"),
        R1: makeRouter("R1", (r) => {
          r.interfaces["GigabitEthernet0/0"] = { ip: "10.1.1.1", mask: "255.255.255.0", shutdown: false };
          r.interfaces["GigabitEthernet0/1"] = { ip: "172.16.0.1", mask: "255.255.255.252", shutdown: false };
        }),
        R2: makeRouter("R2", (r) => {
          r.interfaces["GigabitEthernet0/0"] = { ip: "172.16.0.2", mask: "255.255.255.252", shutdown: false };
          r.interfaces["GigabitEthernet0/1"] = { ip: "10.2.2.1", mask: "255.255.255.0", shutdown: false };
        }),
        PC2: makeHost("PC2", "10.2.2.10", "255.255.255.0", "10.2.2.1")
      }),
      tasks: [
        { label: "R1: Ruta estática hacia 10.2.2.0/24 (o 0.0.0.0/0) vía 172.16.0.2", hint: "En R1: ip route 10.2.2.0 255.255.255.0 172.16.0.2", check: (d) => d.R1.staticRoutes.some(r => (r.dest === "10.2.2.0" && r.mask === "255.255.255.0" && r.nextHop === "172.16.0.2") || (r.dest === "0.0.0.0" && r.nextHop === "172.16.0.2")) },
        { label: "R2: Ruta de retorno hacia 10.1.1.0/24 (o 0.0.0.0/0) vía 172.16.0.1", hint: "En R2: ip route 10.1.1.0 255.255.255.0 172.16.0.1", check: (d) => d.R2.staticRoutes.some(r => (r.dest === "10.1.1.0" && r.mask === "255.255.255.0" && r.nextHop === "172.16.0.1") || (r.dest === "0.0.0.0" && r.nextHop === "172.16.0.1")) },
        { label: "PC1: Ping exitoso de extremo a extremo hacia PC2 (10.2.2.10)", hint: "Cambia a PC1 y ejecuta: ping 10.2.2.10", check: (d, meta) => meta.pingSuccess === true }
      ],
      evaluatePath: (d, fromHost, targetIp) => {
        if (targetIp === d[fromHost].ip) return { ok: true, hops: [targetIp], ttl: 128 };
        const r1Has = d.R1.staticRoutes.some(r => (r.dest === "10.2.2.0" && r.mask === "255.255.255.0" && r.nextHop === "172.16.0.2") || (r.dest === "0.0.0.0" && r.nextHop === "172.16.0.2"));
        const r2Has = d.R2.staticRoutes.some(r => (r.dest === "10.1.1.0" && r.mask === "255.255.255.0" && r.nextHop === "172.16.0.1") || (r.dest === "0.0.0.0" && r.nextHop === "172.16.0.1"));

        if (fromHost === "PC1") {
          if (targetIp === "10.1.1.1") return { ok: true, hops: ["10.1.1.1"], ttl: 255 };
          if (!r1Has) return { ok: false, hops: ["10.1.1.1"], reason: "R1 no tiene ruta hacia 10.2.2.0/24 (ICMP Destination Unreachable desde 10.1.1.1)." };
          if (!r2Has) return { ok: false, hops: ["10.1.1.1", "172.16.0.2"], reason: "El paquete llegó a PC2, pero R2 NO tiene RUTA DE RETORNO hacia 10.1.1.0/24 (Timeout)." };
          if (targetIp === "10.2.2.10") return { ok: true, hops: ["10.1.1.1", "172.16.0.2", "10.2.2.10"], ttl: 126 };
        } else {
          if (targetIp === "10.2.2.1") return { ok: true, hops: ["10.2.2.1"], ttl: 255 };
          if (!r2Has) return { ok: false, hops: ["10.2.2.1"], reason: "R2 no tiene ruta hacia 10.1.1.0/24." };
          if (!r1Has) return { ok: false, hops: ["10.2.2.1", "172.16.0.1"], reason: "Falta ruta de retorno en R1 hacia 10.2.2.0/24." };
          if (targetIp === "10.1.1.10") return { ok: true, hops: ["10.2.2.1", "172.16.0.1", "10.1.1.10"], ttl: 126 };
        }
        return { ok: false, hops: [], reason: `Host ${targetIp} no encontrado en esta topología.` };
      }
    },
    {
      id: "mlab-ospf",
      title: "3. Red Corporativa OSPFv2 Área 0 (PC1 — R1 — R2 — PC2)",
      chapters: "Caps. 19–21",
      description: "Habilita OSPFv2 Área 0 en R1 y R2 anunciando sus redes conectadas, verifica la adyacencia con 'show ip ospf neighbor' y prueba conectividad con 'ping 10.20.0.10' desde PC1.",
      nodes: [
        { id: "PC1", x: 65, y: 128, label: "PC1", sub: "10.10.0.10/24" },
        { id: "R1", x: 215, y: 128, label: "R1 (OSPF)", sub: "10.10.0.1 | .12.0.1" },
        { id: "R2", x: 375, y: 128, label: "R2 (OSPF)", sub: ".12.0.2 | 10.20.0.1" },
        { id: "PC2", x: 525, y: 128, label: "PC2", sub: "10.20.0.10/24" }
      ],
      edges: [
        { a: "PC1", b: "R1", label: "10.10.0.0/24" },
        { a: "R1", b: "R2", label: "10.12.0.0/30 (Área 0)" },
        { a: "R2", b: "PC2", label: "10.20.0.0/24" }
      ],
      createDevices: () => ({
        PC1: makeHost("PC1", "10.10.0.10", "255.255.255.0", "10.10.0.1"),
        R1: makeRouter("R1", (r) => {
          r.interfaces["GigabitEthernet0/0"] = { ip: "10.10.0.1", mask: "255.255.255.0", shutdown: false };
          r.interfaces["GigabitEthernet0/1"] = { ip: "10.12.0.1", mask: "255.255.255.252", shutdown: false };
        }),
        R2: makeRouter("R2", (r) => {
          r.interfaces["GigabitEthernet0/0"] = { ip: "10.12.0.2", mask: "255.255.255.252", shutdown: false };
          r.interfaces["GigabitEthernet0/1"] = { ip: "10.20.0.1", mask: "255.255.255.0", shutdown: false };
        }),
        PC2: makeHost("PC2", "10.20.0.10", "255.255.255.0", "10.20.0.1")
      }),
      tasks: [
        { label: "R1: Configurar OSPF Área 0 para 10.10.0.0/24 y 10.12.0.0/30", hint: "En R1: router ospf 1 → network 10.10.0.0 0.0.0.255 area 0 → network 10.12.0.0 0.0.0.3 area 0", check: (d) => d.R1.ospf.processId && hasOspfNet(d.R1, "10.10.0.0") && hasOspfNet(d.R1, "10.12.0.0") },
        { label: "R2: Configurar OSPF Área 0 para 10.12.0.0/30 y 10.20.0.0/24", hint: "En R2: router ospf 1 → network 10.12.0.0 0.0.0.3 area 0 → network 10.20.0.0 0.0.0.255 area 0", check: (d) => d.R2.ospf.processId && hasOspfNet(d.R2, "10.12.0.0") && hasOspfNet(d.R2, "10.20.0.0") },
        { label: "PC1: Ping exitoso a PC2 (10.20.0.10) aprendiendo ruta por OSPF", hint: "Cambia a PC1 y ejecuta: ping 10.20.0.10", check: (d, meta) => meta.pingSuccess === true }
      ],
      evaluatePath: (d, fromHost, targetIp) => {
        if (targetIp === d[fromHost].ip) return { ok: true, hops: [targetIp], ttl: 128 };
        const adj = d.R1.ospf.processId && d.R2.ospf.processId && hasOspfNet(d.R1, "10.12.0.0") && hasOspfNet(d.R2, "10.12.0.0");
        const r1Adv = hasOspfNet(d.R1, "10.10.0.0");
        const r2Adv = hasOspfNet(d.R2, "10.20.0.0");

        if (fromHost === "PC1") {
          if (targetIp === "10.10.0.1") return { ok: true, hops: ["10.10.0.1"], ttl: 255 };
          if (!adj) return { ok: false, hops: ["10.10.0.1"], reason: "No hay adyacencia OSPF entre R1 y R2 en el enlace 10.12.0.0/30 (Área 0)." };
          if (!r2Adv) return { ok: false, hops: ["10.10.0.1"], reason: "R2 no está anunciando 10.20.0.0/24 en OSPF Área 0." };
          if (!r1Adv) return { ok: false, hops: ["10.10.0.1", "10.12.0.2"], reason: "R1 no está anunciando 10.10.0.0/24 en OSPF (R2 no tiene ruta de retorno)." };
          if (targetIp === "10.20.0.10") return { ok: true, hops: ["10.10.0.1", "10.12.0.2", "10.20.0.10"], ttl: 126 };
        } else {
          if (targetIp === "10.20.0.1") return { ok: true, hops: ["10.20.0.1"], ttl: 255 };
          if (!adj || !r1Adv || !r2Adv) return { ok: false, hops: ["10.20.0.1"], reason: "OSPF aún no converge completamente entre R1 y R2." };
          if (targetIp === "10.10.0.10") return { ok: true, hops: ["10.20.0.1", "10.12.0.1", "10.10.0.10"], ttl: 126 };
        }
        return { ok: false, hops: [], reason: `Host ${targetIp} inalcanzable.` };
      }
    },
    {
      id: "mlab-nat-acl",
      title: "4. Vol.2: ACL Extendida + PAT/NAT Overload (PC-LAN — R-EDGE — WEB-SRV)",
      chapters: "Vol.2 Caps. 3 y 10",
      description: "Configura PAT Overload en R-EDGE para que PC-LAN salga a Internet (198.51.100.10), bloquea Telnet (puerto 23) con ACL 100 permitiendo HTTPS/Web, prueba 'curl 198.51.100.10:443' y 'telnet 198.51.100.10' desde PC-LAN y revisa 'show ip nat translations'.",
      nodes: [
        { id: "PC-LAN", x: 75, y: 128, label: "PC-LAN", sub: "192.168.10.10/24" },
        { id: "R-EDGE", x: 295, y: 128, label: "R-EDGE (NAT/ACL)", sub: ".10.1 | 203.0.113.2" },
        { id: "WEB-SRV", x: 515, y: 128, label: "WEB-SRV (Inet)", sub: "198.51.100.10 (443/23)" }
      ],
      edges: [
        { a: "PC-LAN", b: "R-EDGE", label: "Gi0/0 (Inside)" },
        { a: "R-EDGE", b: "WEB-SRV", label: "Gi0/1 (Outside · Public)" }
      ],
      createDevices: () => ({
        "PC-LAN": makeHost("PC-LAN", "192.168.10.10", "255.255.255.0", "192.168.10.1"),
        "R-EDGE": makeRouter("R-EDGE", (r) => {
          r.interfaces["GigabitEthernet0/0"] = { ip: "192.168.10.1", mask: "255.255.255.0", shutdown: false };
          r.interfaces["GigabitEthernet0/1"] = { ip: "203.0.113.2", mask: "255.255.255.252", shutdown: false };
        }),
        "WEB-SRV": makeHost("WEB-SRV", "198.51.100.10", "255.255.255.0", "203.0.113.1")
      }),
      tasks: [
        { label: "R-EDGE: Marcar Gi0/0 como 'ip nat inside' y Gi0/1 como 'ip nat outside'", hint: "En R-EDGE: int g0/0 → ip nat inside → int g0/1 → ip nat outside", check: (d) => d["R-EDGE"].interfaces["GigabitEthernet0/0"].natRole === "inside" && d["R-EDGE"].interfaces["GigabitEthernet0/1"].natRole === "outside" },
        { label: "R-EDGE: Configurar ACL 1 + 'ip nat inside source list 1 interface Gi0/1 overload'", hint: "access-list 1 permit 192.168.10.0 0.0.0.255 → ip nat inside source list 1 interface Gi0/1 overload", check: (d) => d["R-EDGE"].natOverload === true && d["R-EDGE"].acls.some(a => a.includes("1") && a.includes("192.168.10.0")) },
        { label: "R-EDGE: ACL 100 bloqueando Telnet (eq 23) + permit ip any any aplicada en Gi0/0 in", hint: "access-list 100 deny tcp any any eq 23 → access-list 100 permit ip any any → int g0/0 → ip access-group 100 in", check: (d) => d["R-EDGE"].acls.some(a => /100.*deny\s+tcp.*eq\s+(23|telnet)/i.test(a)) && d["R-EDGE"].acls.some(a => /100.*permit\s+(ip|tcp)/i.test(a)) && d["R-EDGE"].interfaces["GigabitEthernet0/0"].aclIn === "100" },
        { label: "PC-LAN: Comprobar HTTPS permitido ('curl 198.51.100.10:443') y Telnet bloqueado ('telnet 198.51.100.10')", hint: "En PC-LAN ejecuta ambos: curl 198.51.100.10:443  y  telnet 198.51.100.10", check: (d, meta) => meta.httpsOk === true && meta.telnetBlocked === true }
      ],
      evaluatePath: (d, fromHost, targetIp, opts = {}) => {
        const r = d["R-EDGE"];
        const natReady = r.interfaces["GigabitEthernet0/0"].natRole === "inside" && r.interfaces["GigabitEthernet0/1"].natRole === "outside" && r.natOverload && r.acls.some(a => a.includes("1") && a.includes("192.168.10.0"));
        const aclApplied = r.interfaces["GigabitEthernet0/0"].aclIn === "100";
        const blocksTelnet = aclApplied && r.acls.some(a => /100.*deny\s+tcp.*eq\s+(23|telnet)/i.test(a));
        const permitsRest = !aclApplied || r.acls.some(a => /100.*permit\s+(ip|tcp)/i.test(a));

        if (targetIp === d[fromHost].ip) return { ok: true, hops: [targetIp], ttl: 128 };
        if (targetIp === "192.168.10.1") return { ok: true, hops: ["192.168.10.1"], ttl: 255 };
        if (targetIp !== "198.51.100.10") return { ok: false, hops: ["192.168.10.1"], reason: `Destino ${targetIp} inalcanzable.` };

        if (opts.port === 23 && blocksTelnet) {
          return { ok: false, blockedByAcl: true, hops: ["192.168.10.1"], reason: "Bloqueado por ACL 100 en R-EDGE:Gi0/0 (deny tcp any any eq 23)." };
        }
        if (!permitsRest) {
          return { ok: false, blockedByAcl: true, hops: ["192.168.10.1"], reason: "Bloqueado por 'deny any' implícito al final de ACL 100 (falta 'access-list 100 permit ip any any')." };
        }
        if (!natReady) {
          return { ok: false, hops: ["192.168.10.1"], reason: "NAT Overload (PAT) no está completo en R-EDGE: la IP privada 192.168.10.10 no puede enrutarse hacia Internet sin traducción." };
        }
        // Record live PAT translation
        const srcPort = 51000 + (r.natTranslations.length * 7 + 42);
        const dstPort = opts.port || 80;
        r.natTranslations.push({
          proto: opts.proto || "tcp",
          insideGlobal: `203.0.113.2:${srcPort}`,
          insideLocal: `192.168.10.10:${srcPort}`,
          outside: `198.51.100.10:${dstPort}`
        });
        return { ok: true, hops: ["192.168.10.1", "203.0.113.1", "198.51.100.10"], ttl: 126, natUsed: `203.0.113.2:${srcPort}` };
      }
    },
    {
      id: "mlab-hsrp",
      title: "5. Vol.2: Alta Disponibilidad HSRP + Failover (PC1 — R1/R2 — SRV)",
      chapters: "Vol.2 Cap. 12",
      description: "Configura HSRP grupo 1 (IP virtual 192.168.10.1) en R1 (prioridad 110 + preempt) y R2, verifica 'show standby brief', luego simula la caída de R1 ('int g0/0 → shutdown') y comprueba que PC1 mantiene conectividad por R2.",
      nodes: [
        { id: "PC1", x: 75, y: 128, label: "PC1", sub: "GW Virtual .10.1" },
        { id: "R1", x: 285, y: 68, label: "R1 (Active)", sub: "Gi0/0: .10.2 (P110)" },
        { id: "R2", x: 285, y: 188, label: "R2 (Standby)", sub: "Gi0/0: .10.3 (P100)" },
        { id: "SRV", x: 515, y: 128, label: "SRV Core", sub: "10.99.0.10" }
      ],
      edges: [
        { a: "PC1", b: "R1", label: "HSRP G1 (.10.1)" },
        { a: "PC1", b: "R2", label: "HSRP G1 (.10.1)" },
        { a: "R1", b: "SRV", label: "Uplink R1" },
        { a: "R2", b: "SRV", label: "Uplink R2" }
      ],
      createDevices: () => ({
        PC1: makeHost("PC1", "192.168.10.10", "255.255.255.0", "192.168.10.1"),
        R1: makeRouter("R1", (r) => {
          r.interfaces["GigabitEthernet0/0"] = { ip: "192.168.10.2", mask: "255.255.255.0", shutdown: false };
          r.interfaces["GigabitEthernet0/1"] = { ip: "10.99.0.1", mask: "255.255.255.0", shutdown: false };
        }),
        R2: makeRouter("R2", (r) => {
          r.interfaces["GigabitEthernet0/0"] = { ip: "192.168.10.3", mask: "255.255.255.0", shutdown: false };
          r.interfaces["GigabitEthernet0/1"] = { ip: "10.99.0.2", mask: "255.255.255.0", shutdown: false };
        }),
        SRV: makeHost("SRV", "10.99.0.10", "255.255.255.0", "10.99.0.1")
      }),
      tasks: [
        { label: "R1: En Gi0/0 configurar standby 1 ip 192.168.10.1, priority 110 y preempt", hint: "En R1: int g0/0 → standby 1 ip 192.168.10.1 → standby 1 priority 110 → standby 1 preempt", check: (d) => d.R1.interfaces["GigabitEthernet0/0"].hsrpIp === "192.168.10.1" && d.R1.interfaces["GigabitEthernet0/0"].hsrpPrio === 110 && d.R1.interfaces["GigabitEthernet0/0"].hsrpPreempt === true },
        { label: "R2: En Gi0/0 configurar standby 1 ip 192.168.10.1", hint: "En R2: int g0/0 → standby 1 ip 192.168.10.1", check: (d) => d.R2.interfaces["GigabitEthernet0/0"].hsrpIp === "192.168.10.1" },
        { label: "Simular caída de R1 ('int g0/0 → shutdown') y probar failover con 'ping 10.99.0.10' desde PC1", hint: "En R1: int g0/0 → shutdown. Luego en PC1: ping 10.99.0.10 (verás tráfico cruzar por R2)", check: (d, meta) => d.R1.interfaces["GigabitEthernet0/0"].shutdown === true && meta.failoverPingOk === true }
      ],
      evaluatePath: (d, fromHost, targetIp) => {
        const r1If = d.R1.interfaces["GigabitEthernet0/0"];
        const r2If = d.R2.interfaces["GigabitEthernet0/0"];
        const r1Up = !r1If.shutdown && r1If.hsrpIp === "192.168.10.1";
        const r2Up = !r2If.shutdown && r2If.hsrpIp === "192.168.10.1";
        if (targetIp === d[fromHost].ip) return { ok: true, hops: [targetIp], ttl: 128 };
        if (!r1Up && !r2Up) {
          return { ok: false, hops: [], reason: "Ningún router está respondiendo por la IP Virtual HSRP 192.168.10.1." };
        }
        const activeGw = r1Up && (!r2Up || (r1If.hsrpPrio || 100) >= (r2If.hsrpPrio || 100)) ? "R1 (192.168.10.2)" : "R2 (192.168.10.3)";
        if (targetIp === "192.168.10.1") return { ok: true, hops: [`192.168.10.1 vía ${activeGw}`], ttl: 255, viaR2: activeGw.startsWith("R2") };
        if (targetIp === "10.99.0.10") return { ok: true, hops: [`192.168.10.1 vía ${activeGw}`, "10.99.0.10"], ttl: 127, viaR2: activeGw.startsWith("R2") };
        return { ok: false, hops: [], reason: `Destino ${targetIp} no encontrado.` };
      }
    }
  ];

  function hasOspfNet(router, prefixStart) {
    return router.ospf.networks.some(
      (n) => n.area === 0 && (n.net === prefixStart || n.net === "10.0.0.0" || n.net === "0.0.0.0")
    );
  }

  let activeTopoIdx = 0;
  let devices = null;
  let activeDevId = "SW1";
  let metaState = { pingSuccess: false };

  function getPrompt(d) {
    if (d.kind === "host") return `C:\\${d.hostname}>`;
    switch (d.mode) {
      case "user": return `${d.hostname}>`;
      case "priv": return `${d.hostname}#`;
      case "config": return `${d.hostname}(config)#`;
      case "config-if": return `${d.hostname}(config-if)#`;
      case "config-vlan": return `${d.hostname}(config-vlan)#`;
      case "config-router": return `${d.hostname}(config-router)#`;
      default: return `${d.hostname}>`;
    }
  }

  function pushLog(devId, text, cls = "") {
    devices[devId].log.push({ text, cls });
  }

  function execHostCmd(d, raw) {
    const low = raw.toLowerCase();
    if (low === "help" || low === "?") {
      pushLog(d.hostname, "Comandos de PC:\n  ipconfig              Ver IP, máscara y gateway\n  ping <ip-destino>     Probar conectividad ICMP real en la topología\n  tracert <ip-destino>  Rastrear saltos reales hacia el destino\n  curl <ip>:443         Probar acceso Web/HTTPS (Topología 4 NAT/ACL)\n  telnet <ip>           Probar acceso Telnet puerto 23 (Topología 4)", "term-hint");
      return;
    }
    if (low === "ipconfig") {
      pushLog(d.hostname, `Adaptador Ethernet ${d.hostname}:\n   IPv4 Address . . . : ${d.ip}\n   Subnet Mask  . . . : ${d.mask}\n   Default Gateway  . : ${d.gw}${d.vlan ? `\n   VLAN asignada  . . : ${d.vlan}` : ""}`);
      return;
    }
    let m;
    if ((m = raw.match(/^curl\s+([\d.]+)(?::(\d+))?$/i))) {
      const target = m[1];
      const port = Number(m[2] || 80);
      const topo = TOPOLOGIES[activeTopoIdx];
      const res = topo.evaluatePath(devices, d.hostname, target, { port, proto: "tcp" });
      if (res.ok) {
        pushLog(d.hostname, `Connecting to ${target}:${port}${res.natUsed ? ` (NAT PAT: ${res.natUsed})` : ""}...\nHTTP/1.1 200 OK\nServer: Cisco-Lab-Web\nContent-Type: text/html — Conexión exitosa.`, "term-sys");
        if (port === 443 || port === 80) metaState.httpsOk = true;
      } else {
        pushLog(d.hostname, `curl: (7) Failed to connect to ${target}:${port}.\n[Diagnóstico]: ${res.reason}`, "term-err");
      }
      return;
    }
    if ((m = raw.match(/^telnet\s+([\d.]+)$/i))) {
      const target = m[1];
      const topo = TOPOLOGIES[activeTopoIdx];
      const res = topo.evaluatePath(devices, d.hostname, target, { port: 23, proto: "tcp" });
      if (res.ok) {
        pushLog(d.hostname, `Connected to ${target} (Puerto 23 Telnet ABIERTO — ¡recuerda bloquearlo con ACL 100!)`, "term-hint");
      } else {
        pushLog(d.hostname, `Connecting To ${target}... Could not open connection (port 23).\n[Diagnóstico]: ${res.reason}`, res.blockedByAcl ? "term-sys" : "term-err");
        if (res.blockedByAcl) metaState.telnetBlocked = true;
      }
      return;
    }
    if ((m = raw.match(/^ping\s+(\S+)$/i))) {
      const target = m[1];
      const topo = TOPOLOGIES[activeTopoIdx];
      const res = topo.evaluatePath(devices, d.hostname, target, { port: 0, proto: "icmp" });
      pushLog(d.hostname, `Pinging ${target} with 32 bytes of data:`);
      if (res.ok) {
        const extra = res.viaR2 ? "  [Failover activo vía R2!]" : res.natUsed ? `  [NAT: ${res.natUsed}]` : "";
        pushLog(d.hostname, `Reply from ${target}: bytes=32 time=2ms TTL=${res.ttl}${extra}\nReply from ${target}: bytes=32 time=1ms TTL=${res.ttl}\nReply from ${target}: bytes=32 time=2ms TTL=${res.ttl}\nReply from ${target}: bytes=32 time=1ms TTL=${res.ttl}\n\nPing statistics for ${target}: Sent = 4, Received = 4, Lost = 0 (0% loss)`, "term-sys");
        if (target !== d.ip && target !== d.gw) metaState.pingSuccess = true;
        if (res.viaR2 && target === "10.99.0.10") metaState.failoverPingOk = true;
      } else {
        pushLog(d.hostname, `Request timed out.\nRequest timed out.\n[Diagnóstico de Red]: ${res.reason}`, "term-err");
      }
      return;
    }
    if ((m = raw.match(/^(?:tracert|traceroute)\s+(\S+)$/i))) {
      const target = m[1];
      const topo = TOPOLOGIES[activeTopoIdx];
      const res = topo.evaluatePath(devices, d.hostname, target);
      let lines = [`Tracing route to ${target} over a maximum of 30 hops:`];
      res.hops.forEach((h, i) => lines.push(`  ${i + 1}    1 ms    1 ms    1 ms  ${h}`));
      if (!res.ok) lines.push(`  ${res.hops.length + 1}     *        *        *     Request timed out. (${res.reason})`);
      else lines.push("Trace complete.");
      pushLog(d.hostname, lines.join("\n"), res.ok ? "term-sys" : "term-err");
      return;
    }
    pushLog(d.hostname, `'${raw}' no es un comando válido de PC. Usa: ipconfig, ping <ip>, tracert <ip>.`, "term-err");
  }

  function execIosCmd(d, raw) {
    const low = raw.toLowerCase();
    if (low === "?" || low === "help") {
      pushLog(d.hostname, "Comandos IOS soportados:\n  enable | conf t | end | exit\n  int g0/1 | int g0/0.10 | vlan <id>\n  switchport mode access|trunk | switchport access vlan <id>\n  encapsulation dot1Q <id> | ip address <ip> <mask> | no shutdown\n  ip route <red> <mask> <next-hop>\n  router ospf <pid> | network <red> <wildcard> area <id>\n  show ip int br | show vlan br | show ip route | show ip ospf neighbor | show run", "term-hint");
      return;
    }

    if (d.mode.startsWith("config") && low.startsWith("do ")) {
      execShow(d, raw.slice(3).trim());
      return;
    }
    if (low === "end" && d.mode.startsWith("config")) { d.mode = "priv"; return; }
    if (low === "exit") {
      if (d.mode === "config") d.mode = "priv";
      else if (d.mode.startsWith("config-")) d.mode = "config";
      else if (d.mode === "priv") d.mode = "user";
      return;
    }

    if (d.mode === "user") {
      if (/^en(able)?$/.test(low)) d.mode = "priv";
      else if (/^sh(ow)?\b/.test(low)) execShow(d, raw);
      else pushLog(d.hostname, "% Escribe 'enable' para entrar a modo privilegiado.", "term-err");
      return;
    }

    if (d.mode === "priv") {
      if (/^conf(ig(ure)?)?\s+t(erm(inal)?)?$/.test(low)) d.mode = "config";
      else if (/^sh(ow)?\b/.test(low)) execShow(d, raw);
      else pushLog(d.hostname, "% Comando inválido. Usa 'conf t' o 'show ...'.", "term-err");
      return;
    }

    // Submode transitions from any config mode
    let m;
    if ((m = raw.match(/^int(?:erface)?\s+(.+)$/i))) {
      const ifn = normalizeIf(m[1]);
      if (!d.interfaces[ifn]) {
        d.interfaces[ifn] = d.kind === "router"
          ? { ip: null, mask: null, shutdown: !ifn.includes(".") }
          : { mode: "dynamic auto", accessVlan: 1, shutdown: false };
      }
      d.currentIf = ifn;
      d.mode = "config-if";
      return;
    }
    if ((m = raw.match(/^vlan\s+(\d+)$/i)) && d.kind === "switch") {
      const vid = Number(m[1]);
      if (!d.vlans[vid]) d.vlans[vid] = { name: `VLAN${String(vid).padStart(4, "0")}` };
      d.currentVlan = vid;
      d.mode = "config-vlan";
      return;
    }
    if ((m = raw.match(/^router\s+ospf\s+(\d+)$/i)) && d.kind === "router") {
      d.ospf.processId = Number(m[1]);
      d.mode = "config-router";
      return;
    }

    if (d.mode === "config") {
      if ((m = raw.match(/^ip\s+route\s+(\S+)\s+(\S+)\s+(\S+)$/i)) && d.kind === "router") {
        d.staticRoutes.push({ dest: m[1], mask: m[2], nextHop: m[3] });
      } else if (/^access-list\s+\d+\s+(permit|deny)\s+.+$/i.test(raw) && d.kind === "router") {
        d.acls.push(raw);
      } else if (/^ip\s+nat\s+inside\s+source\s+list\s+\S+\s+interface\s+\S+\s+overload$/i.test(raw) && d.kind === "router") {
        d.natOverload = true;
      } else if ((m = raw.match(/^hostname\s+(\S+)$/i))) {
        d.hostname = m[1];
      } else {
        pushLog(d.hostname, "% Comando inválido en config global. Escribe '?' para ayuda.", "term-err");
      }
      return;
    }

    if (d.mode === "config-if") {
      const it = d.interfaces[d.currentIf];
      if ((m = raw.match(/^sw(?:itchport)?\s+mode\s+(access|trunk)$/i))) {
        it.mode = m[1].toLowerCase();
      } else if ((m = raw.match(/^sw(?:itchport)?\s+access\s+vlan\s+(\d+)$/i))) {
        const vid = Number(m[1]);
        if (d.vlans && !d.vlans[vid]) d.vlans[vid] = { name: `VLAN${String(vid).padStart(4, "0")}` };
        it.accessVlan = vid;
      } else if ((m = raw.match(/^sw(?:itchport)?\s+trunk\s+encap/i))) {
        // accepted
      } else if ((m = raw.match(/^encap(?:sulation)?\s+dot1q\s+(\d+)$/i))) {
        it.dot1q = Number(m[1]);
      } else if ((m = raw.match(/^ip\s+add(?:ress)?\s+(\S+)\s+(\S+)$/i))) {
        if (d.currentIf.includes(".") && !it.dot1q) {
          pushLog(d.hostname, "% Configura primero 'encapsulation dot1Q <vlan>' antes de la IP.", "term-err");
        } else {
          it.ip = m[1];
          it.mask = m[2];
        }
      } else if ((m = raw.match(/^ip\s+nat\s+(inside|outside)$/i))) {
        it.natRole = m[1].toLowerCase();
      } else if ((m = raw.match(/^ip\s+access-group\s+(\S+)\s+(in|out)$/i))) {
        if (m[2].toLowerCase() === "in") it.aclIn = m[1];
        else it.aclOut = m[1];
      } else if ((m = raw.match(/^standby\s+\d+\s+ip\s+(\S+)$/i))) {
        it.hsrpIp = m[1];
      } else if ((m = raw.match(/^standby\s+\d+\s+priority\s+(\d+)$/i))) {
        it.hsrpPrio = Number(m[1]);
      } else if (/^standby\s+\d+\s+preempt$/i.test(raw)) {
        it.hsrpPreempt = true;
      } else if (/^no\s+shut(down)?$/i.test(raw)) {
        it.shutdown = false;
        pushLog(d.hostname, `%LINK-3-UPDOWN: Interface ${d.currentIf}, changed state to up`, "term-sys");
      } else if (/^shut(down)?$/i.test(raw)) {
        it.shutdown = true;
        pushLog(d.hostname, `%LINK-5-CHANGED: Interface ${d.currentIf}, changed state to administratively down`, "term-hint");
      } else {
        pushLog(d.hostname, "% Comando de interfaz no reconocido. Escribe '?' para ayuda.", "term-err");
      }
      return;
    }

    if (d.mode === "config-vlan") {
      if ((m = raw.match(/^name\s+(\S+)$/i))) d.vlans[d.currentVlan].name = m[1];
      else pushLog(d.hostname, "% Usa: name <nombre>", "term-err");
      return;
    }

    if (d.mode === "config-router") {
      if ((m = raw.match(/^network\s+(\S+)\s+(\S+)\s+area\s+(\d+)$/i))) {
        d.ospf.networks.push({ net: m[1], wildcard: m[2], area: Number(m[3]) });
      } else if ((m = raw.match(/^passive-interface\s+(\S+)$/i))) {
        d.ospf.passiveInterfaces.push(normalizeIf(m[1]));
      } else {
        pushLog(d.hostname, "% Usa: network <red> <wildcard> area <0> o passive-interface <if>", "term-err");
      }
    }
  }

  function execShow(d, raw) {
    const low = raw.toLowerCase();
    if (/^sh(ow)?\s+ip\s+int(erface)?\s+br(ief)?$/.test(low)) {
      let lines = ["Interface                  IP-Address      Status                Protocol"];
      Object.entries(d.interfaces).forEach(([n, it]) => {
        lines.push(`${n.padEnd(26)} ${(it.ip || "unassigned").padEnd(15)} ${(it.shutdown ? "administratively down" : "up").padEnd(21)} ${it.shutdown ? "down" : "up"}`);
      });
      pushLog(d.hostname, lines.join("\n"));
    } else if (/^sh(ow)?\s+vlan/.test(low) && d.kind === "switch") {
      let lines = ["VLAN Name                 Ports"];
      Object.entries(d.vlans).forEach(([id, v]) => {
        const ps = Object.entries(d.interfaces).filter(([, it]) => it.mode === "access" && String(it.accessVlan) === String(id)).map(([n]) => n.replace("GigabitEthernet", "Gi")).join(", ");
        lines.push(`${String(id).padEnd(4)} ${v.name.padEnd(20)} ${ps}`);
      });
      pushLog(d.hostname, lines.join("\n"));
    } else if (/^sh(ow)?\s+ip\s+ospf\s+neig/.test(low) && d.kind === "router") {
      const other = d.hostname === "R1" ? devices.R2 : devices.R1;
      const adj = other && d.ospf.processId && other.ospf.processId && hasOspfNet(d, "10.12.0.0") && hasOspfNet(other, "10.12.0.0");
      if (adj) {
        const nIp = d.hostname === "R1" ? "10.12.0.2" : "10.12.0.1";
        const nRid = d.hostname === "R1" ? "2.2.2.2" : "1.1.1.1";
        pushLog(d.hostname, `Neighbor ID     Pri   State           Dead Time   Address         Interface\n${nRid.padEnd(15)}   1   FULL/DR         00:00:36    ${nIp.padEnd(15)} ${d.hostname === "R1" ? "Gi0/1" : "Gi0/0"}`, "term-sys");
      } else {
        pushLog(d.hostname, "(Sin vecinos OSPF formados todavía)");
      }
    } else if (/^sh(ow)?\s+ip\s+nat\s+trans/.test(low) && d.kind === "router") {
      if (!d.natTranslations.length) {
        pushLog(d.hostname, "(Sin traducciones NAT activas todavía — genera tráfico desde PC-LAN con 'curl 198.51.100.10:443')");
      } else {
        let lines = ["Pro Inside global         Inside local          Outside local         Outside global"];
        d.natTranslations.forEach((t) => {
          lines.push(`${t.proto.padEnd(3)} ${t.insideGlobal.padEnd(21)} ${t.insideLocal.padEnd(21)} ${t.outside.padEnd(21)} ${t.outside}`);
        });
        pushLog(d.hostname, lines.join("\n"), "term-sys");
      }
    } else if (/^sh(ow)?\s+standby/.test(low) && d.kind === "router") {
      const it = d.interfaces["GigabitEthernet0/0"];
      if (!it || !it.hsrpIp) {
        pushLog(d.hostname, "(HSRP no configurado en Gi0/0)");
      } else {
        const peer = d.hostname === "R1" ? devices.R2 : devices.R1;
        const pIf = peer?.interfaces?.["GigabitEthernet0/0"];
        const selfUp = !it.shutdown;
        const peerUp = pIf && !pIf.shutdown && pIf.hsrpIp === it.hsrpIp;
        let stateStr = "Init";
        if (selfUp) {
          if (!peerUp || (it.hsrpPrio || 100) > (pIf.hsrpPrio || 100) || ((it.hsrpPrio || 100) === (pIf.hsrpPrio || 100) && d.hostname === "R1")) {
            stateStr = "Active";
          } else {
            stateStr = "Standby";
          }
        }
        pushLog(d.hostname, `Interface   Grp  Pri P State    Active          Standby         Virtual IP\nGi0/0       1    ${String(it.hsrpPrio || 100).padEnd(3)} ${it.hsrpPreempt ? "P" : " "} ${stateStr.padEnd(8)} ${stateStr === "Active" ? "local          " : (pIf?.ip || "unknown").padEnd(15)} ${stateStr === "Standby" ? "local          " : (peerUp ? pIf.ip : "unknown").padEnd(15)} ${it.hsrpIp}`, "term-sys");
      }
    } else if (/^sh(ow)?\s+access-lists?/.test(low) && d.kind === "router") {
      pushLog(d.hostname, d.acls.length ? d.acls.join("\n") : "(Sin ACLs configuradas)");
    } else if (/^sh(ow)?\s+ip\s+route/.test(low) && d.kind === "router") {
      let lines = ["Codes: C - connected, S - static, O - OSPF", ""];
      Object.entries(d.interfaces).forEach(([n, it]) => {
        if (it.ip && !it.shutdown) lines.push(`C    ${it.ip} (${it.mask}) is directly connected, ${n}`);
      });
      d.staticRoutes.forEach((r) => lines.push(`S    ${r.dest} (${r.mask}) [1/0] via ${r.nextHop}`));
      if (TOPOLOGIES[activeTopoIdx].id === "mlab-ospf") {
        const other = d.hostname === "R1" ? devices.R2 : devices.R1;
        const adj = other && d.ospf.processId && other.ospf.processId && hasOspfNet(d, "10.12.0.0") && hasOspfNet(other, "10.12.0.0");
        if (adj && d.hostname === "R1" && hasOspfNet(other, "10.20.0.0")) lines.push("O    10.20.0.0/24 [110/2] via 10.12.0.2, GigabitEthernet0/1");
        if (adj && d.hostname === "R2" && hasOspfNet(other, "10.10.0.0")) lines.push("O    10.10.0.0/24 [110/2] via 10.12.0.1, GigabitEthernet0/0");
      }
      pushLog(d.hostname, lines.join("\n"));
    } else {
      pushLog(d.hostname, `% Comando show simplificado: prueba 'show ip int br', 'show vlan br', 'show ip route' o 'show ip ospf neighbor'.`);
    }
  }

  function loadTopology(idx) {
    activeTopoIdx = idx;
    const topo = TOPOLOGIES[idx];
    devices = topo.createDevices();
    metaState = { pingSuccess: false };
    activeDevId = Object.keys(devices).find((k) => devices[k].kind !== "host") || "PC1";
    Object.values(devices).forEach((d) => {
      pushLog(d.hostname, d.kind === "host"
        ? `Consola de ${d.hostname} (${d.ip}) — Escribe 'ipconfig', 'ping <ip>' o 'tracert <ip>'.`
        : `Cisco IOS (${d.hostname}) — Escribe 'enable', 'conf t' o '?' para ayuda.`, "term-sys");
    });
    render();
  }

  function render() {
    const area = document.getElementById("cli-multi-area");
    if (!area || !devices) return;
    const topo = TOPOLOGIES[activeTopoIdx];
    const solved = window.CCNA_STATE.get().multiLabsSolved || [];
    const curDev = devices[activeDevId];

    // Check completion
    const allTasksDone = topo.tasks.every((t) => t.check(devices, metaState));
    if (allTasksDone) {
      const newly = window.CCNA_STATE.markMultiLabCompleted(topo.id);
      if (newly && window.CCNA_APP) {
        window.CCNA_APP.toast(`🏆 ¡Topología Multi-Dispositivo completada: ${topo.title}!`);
        window.CCNA_APP.refreshDashboard();
      }
    }

    const nodeMap = {};
    topo.nodes.forEach((n) => (nodeMap[n.id] = n));

    const svgHtml = `
      <svg viewBox="0 0 600 245" class="topology-svg" style="max-width:660px;">
        ${topo.edges
          .map((e) => {
            const a = nodeMap[e.a];
            const b = nodeMap[e.b];
            const mx = Math.round((a.x + b.x) / 2);
            const my = Math.round((a.y + b.y) / 2);
            return `
              <line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${metaState.pingSuccess ? "#34d399" : "#475569"}" stroke-width="3" />
              <rect x="${mx - 54}" y="${my - 10}" width="108" height="19" rx="5" fill="#0f172a" stroke="#334155" />
              <text x="${mx}" y="${my + 3}" text-anchor="middle" fill="#cbd5e1" font-size="9.5" font-family="Consolas, monospace">${e.label}</text>
            `;
          })
          .join("")}
        ${topo.nodes
          .map((n) => {
            const isSel = n.id === activeDevId;
            return `
              <g class="multi-svg-node" data-mdev="${n.id}" style="cursor:pointer;">
                <rect x="${n.x - 56}" y="${n.y - 26}" width="112" height="52" rx="9" fill="${isSel ? "#0c4a6e" : "#0f172a"}" stroke="${isSel ? "#38bdf8" : "#334155"}" stroke-width="${isSel ? 3 : 1.8}" />
                <text x="${n.x}" y="${n.y - 4}" text-anchor="middle" fill="#f8fafc" font-size="12" font-weight="700">${n.label}</text>
                <text x="${n.x}" y="${n.y + 13}" text-anchor="middle" fill="#94a3b8" font-size="9" font-family="Consolas, monospace">${n.sub}</text>
              </g>
            `;
          })
          .join("")}
      </svg>
    `;

    area.innerHTML = `
      <div class="card mb-12">
        <div class="drill-top" style="margin-bottom:10px;">
          <div>
            <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap;">
              <span class="pill">Mini Packet Tracer · Multi-Dispositivo</span>
              <span class="pill">${topo.chapters}</span>
              ${solved.includes(topo.id) ? `<span class="pill pill-success">✅ Completado</span>` : ""}
            </div>
            <h3 style="margin-top:6px;">${topo.title}</h3>
            <p class="muted" style="font-size:0.85rem;">${topo.description}</p>
          </div>
          <div class="chip-group">
            ${TOPOLOGIES.map((t, i) => `<button class="chip ${i === activeTopoIdx ? "active" : ""}" data-mtopo="${i}">Topología ${i + 1}${solved.includes(t.id) ? " ✓" : ""}</button>`).join("")}
          </div>
        </div>
        <div class="svg-stage" style="margin:6px 0 0;">${svgHtml}</div>
      </div>

      <div class="cli-layout">
        <div class="card">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
            <strong>Objetivos (${topo.tasks.filter((t) => t.check(devices, metaState)).length}/${topo.tasks.length})</strong>
            <button class="btn btn-xs btn-ghost" id="mcli-btn-hint">💡 Pista</button>
          </div>
          <ul class="task-list">
            ${topo.tasks
              .map((t) => {
                const ok = t.check(devices, metaState);
                return `<li class="task-item ${ok ? "done" : ""}"><span>${ok ? "✅" : "⬜"}</span><span>${t.label}</span></li>`;
              })
              .join("")}
          </ul>
          <button class="btn btn-xs btn-ghost mt-16" id="mcli-btn-reset">↺ Reiniciar Topología</button>
        </div>

        <div class="cli-terminal-card card">
          <div class="terminal-header" style="flex-wrap:wrap;gap:8px;">
            <div class="chip-group">
              ${Object.keys(devices)
                .map((id) => `<button class="chip ${id === activeDevId ? "active" : ""}" data-mdev-tab="${id}">${devices[id].kind === "host" ? "💻" : devices[id].kind === "switch" ? "🔀" : "🌐"} ${id}</button>`)
                .join("")}
            </div>
            <div class="terminal-title">${curDev.hostname} (${curDev.kind.toUpperCase()})</div>
          </div>

          <div class="terminal-output mono" id="mcli-output"></div>

          <div class="terminal-input-row mono">
            <span class="terminal-prompt">${getPrompt(curDev)}</span>
            <input type="text" id="mcli-input" autocomplete="off" spellcheck="false" placeholder="${curDev.kind === "host" ? "Escribe: ipconfig, ping <ip>, tracert <ip>..." : "Escribe comando Cisco IOS (ej. enable, conf t, ?)..."}" />
          </div>
        </div>
      </div>
    `;

    // Render logs of active device
    const out = document.getElementById("mcli-output");
    curDev.log.forEach((entry) => {
      const div = document.createElement("div");
      if (entry.cls) div.className = entry.cls;
      div.textContent = entry.text;
      out.appendChild(div);
    });
    out.scrollTop = out.scrollHeight;

    // Bind events
    area.querySelectorAll("[data-mtopo]").forEach((b) => {
      b.addEventListener("click", () => loadTopology(Number(b.dataset.mtopo)));
    });
    area.querySelectorAll("[data-mdev], [data-mdev-tab]").forEach((el) => {
      el.addEventListener("click", () => {
        activeDevId = el.dataset.mdev || el.dataset.mdevTab;
        render();
        document.getElementById("mcli-input")?.focus();
      });
    });

    document.getElementById("mcli-btn-reset").onclick = () => loadTopology(activeTopoIdx);
    document.getElementById("mcli-btn-hint").onclick = () => {
      const next = topo.tasks.find((t) => !t.check(devices, metaState));
      pushLog(activeDevId, next ? `💡 Pista: ${next.hint}` : "🏆 ¡Todos los objetivos completados!", "term-hint");
      render();
    };

    const inp = document.getElementById("mcli-input");
    inp.addEventListener("keydown", (e) => {
      if (e.key !== "Enter") return;
      const val = inp.value.trim();
      pushLog(activeDevId, `${getPrompt(curDev)} ${val}`, "term-cmd");
      if (val) {
        if (curDev.kind === "host") execHostCmd(curDev, val);
        else execIosCmd(curDev, val);
      }
      render();
      document.getElementById("mcli-input")?.focus();
    });
  }

  function init() {
    document.querySelectorAll("#cli-mode-tabs .tab-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        document.querySelectorAll("#cli-mode-tabs .tab-btn").forEach((b) => b.classList.remove("active"));
        document.querySelectorAll(".cli-mode-panel").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        document.getElementById("cli-panel-" + btn.dataset.clitab)?.classList.add("active");
      });
    });
    loadTopology(0);
  }

  return { init, refresh: () => loadTopology(activeTopoIdx) };
})();
