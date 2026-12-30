// Interactive Cisco IOS CLI Simulator with Lab Objective Validation
window.CCNA_CLI = (function () {
  let activeLab = null;
  let labCategoryFilter = "all"; // all | config | troubleshoot
  let dev = null;
  let cmdHistory = [];
  let historyIdx = -1;

  function createDeviceState(lab) {
    const isRouter = lab.deviceType === "router";
    const interfaces = isRouter
      ? {
          "GigabitEthernet0/0": { ip: null, mask: null, shutdown: true, ipv6: [], ipv6LinkLocal: null },
          "GigabitEthernet0/1": { ip: null, mask: null, shutdown: true, ipv6: [], ipv6LinkLocal: null }
        }
      : {
          "GigabitEthernet0/1": { mode: "dynamic auto", accessVlan: 1, nativeVlan: 1, shutdown: false, channelGroup: null, channelMode: null },
          "GigabitEthernet0/2": { mode: "dynamic auto", accessVlan: 1, nativeVlan: 1, shutdown: false, channelGroup: null, channelMode: null },
          "GigabitEthernet0/24": { mode: "dynamic auto", accessVlan: 1, nativeVlan: 1, shutdown: false, channelGroup: null, channelMode: null },
          "Vlan1": { ip: null, mask: null, shutdown: true }
        };

    return {
      type: lab.deviceType,
      hostname: lab.defaultHostname,
      mode: "user", // user | priv | config | config-if | config-vlan | config-line | config-router
      currentIf: null,
      currentVlan: null,
      enableSecret: null,
      domainName: null,
      rsaGenerated: false,
      defaultGateway: null,
      ipv6Routing: false,
      saved: false,
      users: {},
      vty: { loginLocal: false, transportInput: "all" },
      vlans: { 1: { name: "default" } },
      stp: { mode: "pvst", rootPrimaryVlans: [] },
      interfaces,
      staticRoutes: [],
      ipv6Routes: [],
      acls: [],
      dhcpSnooping: false,
      natOverload: false,
      ntpServer: null,
      syslogHost: null,
      ospf: { processId: null, routerId: null, networks: [], passiveInterfaces: [], refBw: 100 }
    };
  }

  function normalizeIfName(raw) {
    const s = raw.trim().toLowerCase();
    if (/^vlan\s*\d+$/.test(s)) return "Vlan" + s.replace(/\D/g, "");
    const m = s.match(/^(g|gi|gig|gigabitethernet)\s*(\d+\/\d+(?:\.\d+)?)$/);
    if (m) return "GigabitEthernet" + m[2];
    const f = s.match(/^(f|fa|fastethernet)\s*(\d+\/\d+)$/);
    if (f) return "FastEthernet" + f[2];
    return raw;
  }

  function getPrompt() {
    if (!dev) return "Switch>";
    switch (dev.mode) {
      case "user": return `${dev.hostname}>`;
      case "priv": return `${dev.hostname}#`;
      case "config": return `${dev.hostname}(config)#`;
      case "config-if": return `${dev.hostname}(config-if)#`;
      case "config-vlan": return `${dev.hostname}(config-vlan)#`;
      case "config-line": return `${dev.hostname}(config-line)#`;
      case "config-router": return `${dev.hostname}(config-router)#`;
      default: return `${dev.hostname}>`;
    }
  }

  function appendLine(text, cls = "") {
    const out = document.getElementById("cli-output");
    if (!out) return;
    const div = document.createElement("div");
    if (cls) div.className = cls;
    div.textContent = text;
    out.appendChild(div);
    out.scrollTop = out.scrollHeight;
  }

  function updatePromptUI() {
    const p = document.getElementById("cli-prompt");
    const t = document.getElementById("cli-device-title");
    if (p) p.textContent = getPrompt();
    if (t && dev) t.textContent = `Cisco IOS (${dev.type === "router" ? "Router" : "Switch"}) — ${dev.hostname}`;
  }

  function runShowCommand(cmd) {
    const c = cmd.toLowerCase();
    if (/^sh(ow)?\s+ip\s+int(erface)?\s+br(ief)?$/.test(c)) {
      let lines = ["Interface                  IP-Address      OK? Method Status                Protocol"];
      Object.entries(dev.interfaces).forEach(([name, it]) => {
        const ip = (it.ip || "unassigned").padEnd(15);
        const status = it.shutdown ? "administratively down" : "up                   ";
        const proto = it.shutdown ? "down" : "up";
        lines.push(`${name.padEnd(26)} ${ip} YES manual ${status} ${proto}`);
      });
      return lines.join("\n");
    }
    if (/^sh(ow)?\s+ipv6\s+int(erface)?\s+br(ief)?$/.test(c)) {
      let lines = [];
      Object.entries(dev.interfaces).forEach(([name, it]) => {
        lines.push(`${name.padEnd(24)} [${it.shutdown ? "administratively down/down" : "up/up"}]`);
        if (it.ipv6LinkLocal) lines.push(`    ${it.ipv6LinkLocal.toUpperCase()}`);
        (it.ipv6 || []).forEach((a) => lines.push(`    ${a.toUpperCase()}`));
        if (!it.ipv6LinkLocal && (!it.ipv6 || !it.ipv6.length)) lines.push("    unassigned");
      });
      return lines.join("\n");
    }
    if (/^sh(ow)?\s+vlan(\s+br(ief)?)?$/.test(c)) {
      let lines = ["VLAN Name                             Status    Ports", "---- -------------------------------- --------- -------------------------------"];
      Object.entries(dev.vlans).forEach(([id, v]) => {
        const ports = Object.entries(dev.interfaces)
          .filter(([, it]) => it.mode === "access" && String(it.accessVlan) === String(id))
          .map(([n]) => n.replace("GigabitEthernet", "Gi"))
          .join(", ");
        lines.push(`${String(id).padEnd(4)} ${v.name.padEnd(32)} active    ${ports}`);
      });
      return lines.join("\n");
    }
    if (/^sh(ow)?\s+int(erfaces?)?\s+tr(unk)?$/.test(c)) {
      const trunks = Object.entries(dev.interfaces).filter(([, it]) => it.mode === "trunk");
      if (!trunks.length) return "(No hay enlaces trunk activos)";
      let lines = ["Port        Mode         Encapsulation  Status        Native vlan"];
      trunks.forEach(([n, it]) => {
        lines.push(`${n.replace("GigabitEthernet", "Gi").padEnd(11)} on           802.1q         trunking      ${it.nativeVlan}`);
      });
      return lines.join("\n");
    }
    if (/^sh(ow)?\s+ip\s+route/.test(c)) {
      let lines = ["Codes: L - local, C - connected, S - static, O - OSPF", ""];
      Object.entries(dev.interfaces).forEach(([n, it]) => {
        if (it.ip && !it.shutdown) {
          lines.push(`C    ${it.ip} (${it.mask}) is directly connected, ${n}`);
          lines.push(`L    ${it.ip}/32 is directly connected, ${n}`);
        }
      });
      dev.staticRoutes.forEach((r) => {
        const code = r.dest === "0.0.0.0" ? "S*" : "S ";
        lines.push(`${code}   ${r.dest} (${r.mask}) [1/0] via ${r.nextHop}`);
      });
      return lines.join("\n");
    }
    if (/^sh(ow)?\s+ipv6\s+route/.test(c)) {
      let lines = ["IPv6 Routing Table - default", "Codes: C - Connected, L - Local, S - Static", ""];
      Object.entries(dev.interfaces).forEach(([n, it]) => {
        (it.ipv6 || []).forEach((a) => lines.push(`C   ${a} [0/0] via ${n}, directly connected`));
      });
      dev.ipv6Routes.forEach((r) => {
        lines.push(`S   ${r.dest} [1/0] via ${r.nextHop}, ${r.outInt || ""}`);
      });
      return lines.join("\n");
    }
    if (/^sh(ow)?\s+span(ning-tree)?/.test(c)) {
      return `Spanning tree mode: ${dev.stp.mode.toUpperCase()}\nRoot primary VLANs configuradas: ${dev.stp.rootPrimaryVlans.join(", ") || "Ninguna"}`;
    }
    if (/^sh(ow)?\s+etherchannel/.test(c)) {
      const grouped = Object.entries(dev.interfaces).filter(([, it]) => it.channelGroup);
      if (!grouped.length) return "No hay EtherChannels configurados.";
      const members = grouped.map(([n]) => n.replace("GigabitEthernet", "Gi") + "(P)").join(" ");
      return `Group  Port-channel  Protocol    Ports\n------+-------------+-----------+-----------------------------\n1      Po1(SU)         LACP      ${members}`;
    }
    if (/^sh(ow)?\s+run(ning-config)?$/.test(c)) {
      let out = [`!`, `hostname ${dev.hostname}`];
      if (dev.enableSecret) out.push(`enable secret 5 $1$mERr$HashSimulado`);
      if (dev.domainName) out.push(`ip domain-name ${dev.domainName}`);
      if (dev.ipv6Routing) out.push(`ipv6 unicast-routing`);
      if (dev.type === "switch") out.push(`spanning-tree mode ${dev.stp.mode}`);
      dev.stp.rootPrimaryVlans.forEach((v) => out.push(`spanning-tree vlan ${v} priority 24576`));
      Object.keys(dev.users).forEach((u) => out.push(`username ${u} secret 5 $1$HashSimulado`));
      Object.entries(dev.interfaces).forEach(([n, it]) => {
        out.push(`interface ${n}`);
        if (it.dot1q) out.push(` encapsulation dot1Q ${it.dot1q}`);
        if (it.mode && it.mode !== "dynamic auto") out.push(` switchport mode ${it.mode}`);
        if (it.accessVlan && it.accessVlan !== 1) out.push(` switchport access vlan ${it.accessVlan}`);
        if (it.nativeVlan && it.nativeVlan !== 1) out.push(` switchport trunk native vlan ${it.nativeVlan}`);
        if (it.channelGroup) out.push(` channel-group ${it.channelGroup} mode ${it.channelMode}`);
        if (it.ip) out.push(` ip address ${it.ip} ${it.mask}`);
        if (it.ipv6LinkLocal) out.push(` ipv6 address ${it.ipv6LinkLocal} link-local`);
        (it.ipv6 || []).forEach((a) => out.push(` ipv6 address ${a}`));
        if (it.shutdown) out.push(` shutdown`);
      });
      if (dev.ospf.processId) {
        out.push(`router ospf ${dev.ospf.processId}`);
        if (dev.ospf.routerId) out.push(` router-id ${dev.ospf.routerId}`);
        if (dev.ospf.refBw !== 100) out.push(` auto-cost reference-bandwidth ${dev.ospf.refBw}`);
        dev.ospf.passiveInterfaces.forEach((p) => out.push(` passive-interface ${p}`));
        dev.ospf.networks.forEach((n) => out.push(` network ${n.net} ${n.wildcard} area ${n.area}`));
      }
      if (dev.defaultGateway) out.push(`ip default-gateway ${dev.defaultGateway}`);
      dev.staticRoutes.forEach((r) => out.push(`ip route ${r.dest} ${r.mask} ${r.nextHop}`));
      dev.ipv6Routes.forEach((r) => out.push(`ipv6 route ${r.dest} ${r.outInt ? r.outInt + " " : ""}${r.nextHop}`));
      out.push(`line vty 0 15`);
      if (dev.vty.loginLocal) out.push(` login local`);
      out.push(` transport input ${dev.vty.transportInput}`);
      out.push(`end`);
      return out.join("\n");
    }
    return `% Invalid show command or unsupported option in simulator. Try: show running-config, show ip int brief, show vlan brief, show interfaces trunk, show ip route, show ipv6 int brief.`;
  }

  function showHelp() {
    const helps = {
      user: "Comandos disponibles:\n  enable              Entrar a modo privilegiado (#)\n  show ...            Ver estado del dispositivo",
      priv: "Comandos disponibles:\n  configure terminal  Entrar a configuración global\n  show running-config | show ip interface brief | show vlan brief | show interfaces trunk | show ip route | show ipv6 interface brief | show spanning-tree | show etherchannel summary\n  copy running-config startup-config (o wr)\n  disable             Volver a modo usuario",
      config: "Comandos disponibles:\n  hostname <nombre>\n  enable secret <password>\n  ip domain-name <dominio>\n  username <user> secret <pass>\n  crypto key generate rsa [modulus 2048]\n  ip default-gateway <ip>\n  vlan <id>\n  interface <nombre> (ej. g0/1, g0/0.10, vlan 1)\n  line vty 0 15\n  spanning-tree mode rapid-pvst | spanning-tree vlan <id> root primary\n  ip route <red> <máscara> <next-hop>\n  ipv6 unicast-routing | ipv6 route <prefijo> [interfaz] <next-hop>\n  router ospf <id>\n  do <comando-show> | end | exit",
      "config-if": "Comandos de interfaz:\n  ip address <ip> <mask>\n  ipv6 address <addr/prefix> | ipv6 address <fe80::x> link-local\n  encapsulation dot1Q <vlan>\n  switchport mode access | trunk\n  switchport access vlan <id>\n  switchport trunk native vlan <id>\n  channel-group <id> mode active|passive|on\n  no shutdown | shutdown\n  exit | end",
      "config-vlan": "Comandos de VLAN:\n  name <nombre-vlan>\n  exit | end",
      "config-line": "Comandos de Línea VTY:\n  login local\n  transport input ssh | telnet | all\n  exit | end",
      "config-router": "Comandos OSPF:\n  router-id <a.b.c.d>\n  network <red> <wildcard> area <id>\n  passive-interface <interfaz>\n  auto-cost reference-bandwidth <Mbps>\n  exit | end"
    };
    appendLine(helps[dev.mode] || "", "term-hint");
  }

  function executeCommand(rawInput) {
    const trimmed = rawInput.trim();
    appendLine(`${getPrompt()} ${trimmed}`, "term-cmd");
    if (!trimmed) return;

    cmdHistory.push(trimmed);
    historyIdx = cmdHistory.length;

    if (trimmed === "?" || trimmed.toLowerCase() === "help") {
      showHelp();
      return;
    }

    const parts = trimmed.split(/\s+/);
    const low = trimmed.toLowerCase();

    // Handle 'do ...' in any config mode
    if (dev.mode.startsWith("config") && parts[0].toLowerCase() === "do") {
      const sub = parts.slice(1).join(" ");
      if (/^sh(ow)?\b/i.test(sub)) {
        appendLine(runShowCommand(sub));
      } else if (/^(wr|write|copy\s+run)/i.test(sub)) {
        dev.saved = true;
        appendLine("Building configuration...\n[OK]", "term-sys");
      } else {
        appendLine("% Comando 'do' no soportado en el simulador.", "term-err");
      }
      validateLabTasks();
      return;
    }

    // Global navigation: end / exit
    if (low === "end" && dev.mode.startsWith("config")) {
      dev.mode = "priv";
      appendLine("%SYS-5-CONFIG_I: Configured from console by console", "term-sys");
      updatePromptUI();
      return;
    }
    if (low === "exit") {
      if (dev.mode === "config") dev.mode = "priv";
      else if (dev.mode.startsWith("config-")) dev.mode = "config";
      else if (dev.mode === "priv") dev.mode = "user";
      updatePromptUI();
      return;
    }

    // USER EXEC
    if (dev.mode === "user") {
      if (/^en(able)?$/.test(low)) {
        dev.mode = "priv";
        updatePromptUI();
      } else if (/^sh(ow)?\b/.test(low)) {
        appendLine(runShowCommand(trimmed));
      } else {
        appendLine("% Invalid input detected. Escribe 'enable' para entrar a modo privilegiado o '?' para ayuda.", "term-err");
      }
      return;
    }

    // PRIVILEGED EXEC
    if (dev.mode === "priv") {
      if (/^conf(ig(ure)?)?\s+t(erm(inal)?)?$/.test(low)) {
        dev.mode = "config";
        appendLine("Enter configuration commands, one per line. End with CNTL/Z.");
        updatePromptUI();
      } else if (/^sh(ow)?\b/.test(low)) {
        appendLine(runShowCommand(trimmed));
      } else if (/^(copy\s+run(ning-config)?\s+start(up-config)?|wr(ite)?(\s+mem(ory)?)?)$/.test(low)) {
        dev.saved = true;
        appendLine("Destination filename [startup-config]? \nBuilding configuration...\n[OK]", "term-sys");
      } else if (low === "disable") {
        dev.mode = "user";
        updatePromptUI();
      } else {
        appendLine("% Invalid input detected. Escribe '?' para ver comandos disponibles.", "term-err");
      }
      validateLabTasks();
      return;
    }

    // GLOBAL CONFIG (and allow direct jumping to interface/vlan/router/line from submodes like real IOS)
    if (dev.mode.startsWith("config")) {
      // Allow switching directly to interface / vlan / line / router from any config mode
      const intMatch = trimmed.match(/^int(?:erface)?\s+(.+)$/i);
      if (intMatch) {
        const ifName = normalizeIfName(intMatch[1]);
        if (!dev.interfaces[ifName]) {
          dev.interfaces[ifName] = {
            ip: null, mask: null, shutdown: dev.type === "router" && !ifName.includes("."),
            mode: "dynamic auto", accessVlan: 1, nativeVlan: 1, ipv6: [], ipv6LinkLocal: null
          };
        }
        dev.currentIf = ifName;
        dev.mode = "config-if";
        updatePromptUI();
        return;
      }

      const vlanMatch = trimmed.match(/^vlan\s+(\d+)$/i);
      if (vlanMatch && (dev.mode === "config" || dev.mode === "config-vlan")) {
        const vid = Number(vlanMatch[1]);
        if (!dev.vlans[vid]) dev.vlans[vid] = { name: `VLAN${String(vid).padStart(4, "0")}` };
        dev.currentVlan = vid;
        dev.mode = "config-vlan";
        updatePromptUI();
        validateLabTasks();
        return;
      }

      if (/^line\s+vty\s+\d+(\s+\d+)?$/i.test(trimmed)) {
        dev.mode = "config-line";
        updatePromptUI();
        return;
      }

      const ospfMatch = trimmed.match(/^router\s+ospf\s+(\d+)$/i);
      if (ospfMatch) {
        dev.ospf.processId = Number(ospfMatch[1]);
        dev.mode = "config-router";
        updatePromptUI();
        validateLabTasks();
        return;
      }
    }

    // GLOBAL CONFIG SPECIFIC
    if (dev.mode === "config") {
      let m;
      if ((m = trimmed.match(/^hostname\s+(\S+)$/i))) {
        dev.hostname = m[1];
        updatePromptUI();
      } else if ((m = trimmed.match(/^enable\s+secret\s+(.+)$/i))) {
        dev.enableSecret = m[1];
      } else if ((m = trimmed.match(/^ip\s+domain[- ]name\s+(\S+)$/i))) {
        dev.domainName = m[1];
      } else if ((m = trimmed.match(/^username\s+(\S+)\s+(secret|password)\s+(\S+)$/i))) {
        dev.users[m[1]] = m[3];
      } else if (/^crypto\s+key\s+generate\s+rsa/i.test(trimmed)) {
        if (dev.hostname === "Switch" || !dev.domainName) {
          appendLine("% Please define a hostname other than Switch and an ip domain-name first.", "term-err");
        } else {
          dev.rsaGenerated = true;
          appendLine("Generating 2048 bit RSA keys, keys will be non-exportable...\n[OK] (SSH 1.99/2.0 enabled)", "term-sys");
        }
      } else if (/^ip\s+ssh\s+version\s+2$/i.test(trimmed)) {
        appendLine("SSH version 2 configured.", "term-sys");
      } else if ((m = trimmed.match(/^ip\s+default-gateway\s+(\S+)$/i))) {
        dev.defaultGateway = m[1];
      } else if ((m = trimmed.match(/^spanning-tree\s+mode\s+(rapid-pvst|pvst)$/i))) {
        dev.stp.mode = m[1].toLowerCase();
      } else if ((m = trimmed.match(/^spanning-tree\s+vlan\s+(\d+)\s+root\s+primary$/i))) {
        const v = Number(m[1]);
        if (!dev.stp.rootPrimaryVlans.includes(v)) dev.stp.rootPrimaryVlans.push(v);
      } else if ((m = trimmed.match(/^ip\s+route\s+(\S+)\s+(\S+)\s+(\S+)$/i))) {
        dev.staticRoutes.push({ dest: m[1], mask: m[2], nextHop: m[3] });
      } else if (/^ipv6\s+unicast-routing$/i.test(trimmed)) {
        dev.ipv6Routing = true;
      } else if ((m = trimmed.match(/^ipv6\s+route\s+(\S+)\s+(\S+)(?:\s+(\S+))?$/i))) {
        if (m[3]) {
          dev.ipv6Routes.push({ dest: m[1], outInt: normalizeIfName(m[2]), nextHop: m[3] });
        } else {
          if (m[2].toLowerCase().startsWith("fe80")) {
            appendLine("% Interface must be specified when using a Link-Local next-hop (ej. ipv6 route ::/0 Gi0/0 fe80::2)", "term-err");
          } else {
            dev.ipv6Routes.push({ dest: m[1], outInt: null, nextHop: m[2] });
          }
        }
      } else if (/^access-list\s+\d+\s+(permit|deny)\s+.+$/i.test(trimmed)) {
        dev.acls.push(trimmed);
      } else if (/^ip\s+dhcp\s+snooping(\s+vlan\s+.+)?$/i.test(trimmed)) {
        dev.dhcpSnooping = true;
      } else if (/^ip\s+nat\s+inside\s+source\s+list\s+\S+\s+interface\s+\S+\s+overload$/i.test(trimmed)) {
        dev.natOverload = true;
      } else if ((m = trimmed.match(/^ntp\s+server\s+(\S+)$/i))) {
        dev.ntpServer = m[1];
      } else if ((m = trimmed.match(/^logging\s+(?:host\s+)?(\d+\.\d+\.\d+\.\d+)$/i))) {
        dev.syslogHost = m[1];
      } else {
        appendLine("% Invalid input detected at '^' marker. Escribe '?' para ayuda.", "term-err");
      }
      validateLabTasks();
      return;
    }

    // INTERFACE SUBMODE
    if (dev.mode === "config-if") {
      const it = dev.interfaces[dev.currentIf];
      let m;
      if ((m = trimmed.match(/^ip\s+add(?:ress)?\s+(\S+)\s+(\S+)$/i))) {
        if (dev.currentIf.includes(".") && !it.dot1q) {
          appendLine("% Configuring IP routing on a LAN subinterface is only allowed if that subinterface is already configured as part of an IEEE 802.10, IEEE 802.1Q, or ISL vLAN.", "term-err");
        } else {
          it.ip = m[1];
          it.mask = m[2];
        }
      } else if ((m = trimmed.match(/^encap(?:sulation)?\s+dot1q\s+(\d+)$/i))) {
        it.dot1q = Number(m[1]);
      } else if (/^no\s+shut(down)?$/i.test(trimmed)) {
        it.shutdown = false;
        appendLine(`%LINK-3-UPDOWN: Interface ${dev.currentIf}, changed state to up`, "term-sys");
      } else if (/^shut(down)?$/i.test(trimmed)) {
        it.shutdown = true;
        appendLine(`%LINK-5-CHANGED: Interface ${dev.currentIf}, changed state to administratively down`, "term-hint");
      } else if ((m = trimmed.match(/^sw(?:itchport)?\s+mode\s+(access|trunk)$/i))) {
        it.mode = m[1].toLowerCase();
      } else if ((m = trimmed.match(/^sw(?:itchport)?\s+access\s+vlan\s+(\d+)$/i))) {
        const vid = Number(m[1]);
        if (!dev.vlans[vid]) dev.vlans[vid] = { name: `VLAN${String(vid).padStart(4, "0")}` };
        it.accessVlan = vid;
      } else if ((m = trimmed.match(/^sw(?:itchport)?\s+trunk\s+native\s+vlan\s+(\d+)$/i))) {
        it.nativeVlan = Number(m[1]);
      } else if ((m = trimmed.match(/^sw(?:itchport)?\s+trunk\s+encap/i))) {
        // accepted
      } else if ((m = trimmed.match(/^channel-group\s+(\d+)\s+mode\s+(active|passive|on|desirable|auto)$/i))) {
        it.channelGroup = Number(m[1]);
        it.channelMode = m[2].toLowerCase();
        appendLine(`Creating a port-channel interface Port-channel ${m[1]}`, "term-sys");
      } else if ((m = trimmed.match(/^ipv6\s+add(?:ress)?\s+(\S+)\s+link-local$/i))) {
        it.ipv6LinkLocal = m[1];
      } else if ((m = trimmed.match(/^ipv6\s+add(?:ress)?\s+(\S+)$/i))) {
        if (!it.ipv6) it.ipv6 = [];
        if (!it.ipv6.includes(m[1])) it.ipv6.push(m[1]);
      } else if ((m = trimmed.match(/^ip\s+access-group\s+(\S+)\s+(in|out)$/i))) {
        if (m[2].toLowerCase() === "out") it.aclOut = m[1];
        else it.aclIn = m[1];
      } else if (/^sw(?:itchport)?\s+port-security$/i.test(trimmed)) {
        it.portSec = true;
      } else if ((m = trimmed.match(/^sw(?:itchport)?\s+port-security\s+maximum\s+(\d+)$/i))) {
        it.portSecMax = Number(m[1]);
      } else if ((m = trimmed.match(/^sw(?:itchport)?\s+port-security\s+violation\s+(protect|restrict|shutdown)$/i))) {
        it.portSecViol = m[1].toLowerCase();
      } else if (/^sw(?:itchport)?\s+port-security\s+mac-address\s+sticky$/i.test(trimmed)) {
        it.portSecSticky = true;
      } else if (/^ip\s+dhcp\s+snooping\s+trust$/i.test(trimmed)) {
        it.dhcpTrust = true;
      } else if ((m = trimmed.match(/^ip\s+nat\s+(inside|outside)$/i))) {
        it.natRole = m[1].toLowerCase();
      } else if ((m = trimmed.match(/^standby\s+\d+\s+ip\s+(\S+)$/i))) {
        it.hsrpIp = m[1];
      } else if ((m = trimmed.match(/^standby\s+\d+\s+priority\s+(\d+)$/i))) {
        it.hsrpPrio = Number(m[1]);
      } else if (/^standby\s+\d+\s+preempt$/i.test(trimmed)) {
        it.hsrpPreempt = true;
      } else if (/^desc(ription)?\s+/i.test(trimmed)) {
        // accepted
      } else {
        appendLine("% Invalid interface command. Escribe '?' para ayuda.", "term-err");
      }
      validateLabTasks();
      return;
    }

    // VLAN SUBMODE
    if (dev.mode === "config-vlan") {
      const m = trimmed.match(/^name\s+(\S+)$/i);
      if (m) {
        dev.vlans[dev.currentVlan].name = m[1];
      } else {
        appendLine("% Comando inválido en config-vlan. Usa: name <nombre>", "term-err");
      }
      validateLabTasks();
      return;
    }

    // LINE SUBMODE
    if (dev.mode === "config-line") {
      let m;
      if (/^login\s+local$/i.test(trimmed)) {
        dev.vty.loginLocal = true;
      } else if ((m = trimmed.match(/^transport\s+input\s+(ssh|telnet|all|none)$/i))) {
        dev.vty.transportInput = m[1].toLowerCase();
      } else {
        appendLine("% Comando inválido en config-line. Usa 'login local' o 'transport input ssh'.", "term-err");
      }
      validateLabTasks();
      return;
    }

    // ROUTER OSPF SUBMODE
    if (dev.mode === "config-router") {
      let m;
      if ((m = trimmed.match(/^router-id\s+(\S+)$/i))) {
        dev.ospf.routerId = m[1];
      } else if ((m = trimmed.match(/^no\s+network\s+(\S+)\s+(\S+)\s+area\s+(\d+)$/i))) {
        dev.ospf.networks = dev.ospf.networks.filter(
          (n) => !(n.net === m[1] && n.wildcard === m[2] && n.area === Number(m[3]))
        );
      } else if ((m = trimmed.match(/^network\s+(\S+)\s+(\S+)\s+area\s+(\d+)$/i))) {
        const exists = dev.ospf.networks.some(
          (n) => n.net === m[1] && n.wildcard === m[2] && n.area === Number(m[3])
        );
        if (!exists) dev.ospf.networks.push({ net: m[1], wildcard: m[2], area: Number(m[3]) });
      } else if ((m = trimmed.match(/^passive-interface\s+(\S+)$/i))) {
        const ifn = normalizeIfName(m[1]);
        if (!dev.ospf.passiveInterfaces.includes(ifn)) dev.ospf.passiveInterfaces.push(ifn);
      } else if ((m = trimmed.match(/^auto-cost\s+reference-bandwidth\s+(\d+)$/i))) {
        dev.ospf.refBw = Number(m[1]);
        appendLine("% OSPF: Reference bandwidth is changed. Please ensure reference bandwidth is consistent across all routers.", "term-hint");
      } else {
        appendLine("% Comando inválido en config-router. Escribe '?' para ayuda.", "term-err");
      }
      validateLabTasks();
    }
  }

  function validateLabTasks() {
    if (!activeLab || !dev) return;
    renderLabObjectives();
    const allDone = activeLab.tasks.every((t) => t.check(dev));
    if (allDone) {
      const newlyCompleted = window.CCNA_STATE.markLabCompleted(activeLab.id);
      if (newlyCompleted) {
        appendLine(`\n🏆 ¡LABORATORIO COMPLETADO! Has cumplido todos los objetivos de "${activeLab.title}".`, "term-sys");
        if (window.CCNA_APP) {
          window.CCNA_APP.toast(`🏆 Lab completado: ${activeLab.title}`);
          window.CCNA_APP.refreshDashboard();
        }
        renderLabList();
      }
    }
  }

  function renderLabObjectives() {
    const box = document.getElementById("cli-lab-objectives");
    if (!box || !activeLab) return;
    const completedCount = activeLab.tasks.filter((t) => t.check(dev)).length;
    const isTshoot = activeLab.category === "troubleshoot";
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:6px;gap:6px;flex-wrap:wrap;">
        <strong>Objetivos (${completedCount}/${activeLab.tasks.length})</strong>
        <span class="pill ${isTshoot ? "pill-danger" : ""}">${activeLab.chapters}</span>
      </div>
      ${
        activeLab.symptom
          ? `<div class="symptom-box"><strong>🚨 Reporte de Falla:</strong> ${activeLab.symptom}</div>`
          : ""
      }
      <p class="muted" style="font-size:0.82rem;margin-bottom:8px;">${activeLab.description}</p>
      <ul class="task-list">
        ${activeLab.tasks
          .map((t) => {
            const done = t.check(dev);
            return `<li class="task-item ${done ? "done" : ""}">
              <span>${done ? "✅" : "⬜"}</span>
              <span>${t.label}</span>
            </li>`;
          })
          .join("")}
      </ul>
    `;
  }

  function renderLabList() {
    const list = document.getElementById("cli-lab-list");
    const filterBox = document.getElementById("cli-lab-filters");
    if (!list) return;

    const allLabs = window.CCNA_DATA.CLI_LABS;
    if (filterBox) {
      const cfgCount = allLabs.filter((l) => l.category === "config").length;
      const tsCount = allLabs.filter((l) => l.category === "troubleshoot").length;
      filterBox.innerHTML = `
        <button class="chip ${labCategoryFilter === "all" ? "active" : ""}" data-cf="all">Todos (${allLabs.length})</button>
        <button class="chip ${labCategoryFilter === "config" ? "active" : ""}" data-cf="config">Config (${cfgCount})</button>
        <button class="chip ${labCategoryFilter === "troubleshoot" ? "active" : ""}" data-cf="troubleshoot">🔧 Red Rota (${tsCount})</button>
      `;
      filterBox.querySelectorAll(".chip").forEach((b) => {
        b.addEventListener("click", () => {
          labCategoryFilter = b.dataset.cf;
          renderLabList();
        });
      });
    }

    const filtered = allLabs.filter((l) => labCategoryFilter === "all" || l.category === labCategoryFilter);
    const completed = window.CCNA_STATE.get().completedLabs;
    list.innerHTML = filtered
      .map((lab, idx) => {
        const isDone = completed.includes(lab.id);
        const isActive = activeLab && activeLab.id === lab.id;
        const icon = isDone ? "✅" : lab.category === "troubleshoot" ? "🔧" : lab.deviceType === "router" ? "🌐" : "🔀";
        return `
          <div class="lab-item ${isActive ? "active" : ""}" data-lab-id="${lab.id}">
            <span>${idx + 1}. ${lab.title}</span>
            <span>${icon}</span>
          </div>
        `;
      })
      .join("");

    list.querySelectorAll(".lab-item").forEach((el) => {
      el.addEventListener("click", () => loadLab(el.dataset.labId));
    });
  }

  function loadLab(labId) {
    const lab = window.CCNA_DATA.CLI_LABS.find((l) => l.id === labId) || window.CCNA_DATA.CLI_LABS[0];
    activeLab = lab;
    dev = createDeviceState(lab);
    if (typeof lab.initialSetup === "function") {
      lab.initialSetup(dev);
    }
    const out = document.getElementById("cli-output");
    if (out) out.innerHTML = "";
    appendLine(`Cisco IOS Software — Simulador CCNA 200-301 Study Hub`, "term-sys");
    appendLine(`Laboratorio: ${lab.title} (${lab.chapters})`);
    if (lab.category === "troubleshoot") {
      appendLine(`MODO TROUBLESHOOTING ("RED ROTA"): Usa 'enable' y comandos 'show running-config' / 'show ip int br' / 'show vlan br' para diagnosticar los fallos.\n`, "term-hint");
    } else {
      appendLine(`Escribe 'enable' y luego 'configure terminal' (o '?' para ayuda contextual).\n`);
    }
    updatePromptUI();
    renderLabList();
    renderLabObjectives();
    const inp = document.getElementById("cli-input");
    if (inp) inp.focus();
  }

  function showNextHint() {
    if (!activeLab || !dev) return;
    const next = activeLab.tasks.find((t) => !t.check(dev));
    if (!next) {
      appendLine("💡 ¡Ya completaste todos los objetivos de este laboratorio!", "term-sys");
    } else {
      appendLine(`💡 Pista para "${next.label}": ${next.hint}`, "term-hint");
    }
  }

  function init() {
    const input = document.getElementById("cli-input");
    if (input) {
      input.addEventListener("keydown", (e) => {
        if (e.key === "Enter") {
          const val = input.value;
          input.value = "";
          executeCommand(val);
        } else if (e.key === "ArrowUp") {
          e.preventDefault();
          if (historyIdx > 0) {
            historyIdx--;
            input.value = cmdHistory[historyIdx];
          }
        } else if (e.key === "ArrowDown") {
          e.preventDefault();
          if (historyIdx < cmdHistory.length - 1) {
            historyIdx++;
            input.value = cmdHistory[historyIdx];
          } else {
            historyIdx = cmdHistory.length;
            input.value = "";
          }
        } else if (e.key === "Tab") {
          e.preventDefault();
          const map = {
            en: "enable",
            conf: "configure terminal",
            "conf t": "configure terminal",
            sh: "show ",
            int: "interface ",
            sw: "switchport ",
            "no sh": "no shutdown",
            wr: "write memory"
          };
          const k = input.value.trim().toLowerCase();
          if (map[k]) input.value = map[k];
        }
      });
    }

    const btnHint = document.getElementById("cli-btn-hint");
    if (btnHint) btnHint.addEventListener("click", showNextHint);

    const btnReset = document.getElementById("cli-btn-reset");
    if (btnReset) btnReset.addEventListener("click", () => activeLab && loadLab(activeLab.id));

    loadLab(window.CCNA_DATA.CLI_LABS[0].id);
  }

  function refreshUserState() {
    if (activeLab) loadLab(activeLab.id);
    else renderLabList();
  }

  return { init, loadLab, refreshUserState };
})();
