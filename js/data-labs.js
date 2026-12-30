// Guided Cisco IOS CLI Labs (8 Configuration + 6 Troubleshooting "Red Rota")
window.CCNA_DATA = window.CCNA_DATA || {};

window.CCNA_DATA.CLI_LABS = [
  // ===================== CONFIGURATION LABS (1-8) =====================
  {
    id: "lab1",
    category: "config",
    partId: 2,
    chapters: "Caps. 4 y 6",
    deviceType: "switch",
    defaultHostname: "Switch",
    title: "Configuración Básica y Administración de Switch",
    description: "Asegura el switch Catalyst SW1 configurando su nombre, contraseña privilegiada cifrada, SVI de administración en VLAN 1 y Default Gateway.",
    tasks: [
      { id: "t1", label: "Cambiar el hostname a SW1", hint: "enable → conf t → hostname SW1", check: (st) => st.hostname === "SW1" },
      { id: "t2", label: "Configurar enable secret (cualquier contraseña)", hint: "enable secret Cisco123", check: (st) => Boolean(st.enableSecret) },
      { id: "t3", label: "Configurar IP 192.168.1.2 255.255.255.0 en interface vlan 1 y levantarla", hint: "int vlan 1 → ip address 192.168.1.2 255.255.255.0 → no shutdown", check: (st) => st.interfaces["Vlan1"] && st.interfaces["Vlan1"].ip === "192.168.1.2" && st.interfaces["Vlan1"].mask === "255.255.255.0" && !st.interfaces["Vlan1"].shutdown },
      { id: "t4", label: "Configurar ip default-gateway 192.168.1.1", hint: "ip default-gateway 192.168.1.1", check: (st) => st.defaultGateway === "192.168.1.1" },
      { id: "t5", label: "Guardar la configuración en NVRAM", hint: "end → copy running-config startup-config (o wr)", check: (st) => st.saved === true }
    ]
  },
  {
    id: "lab2",
    category: "config",
    partId: 2,
    chapters: "Cap. 6",
    deviceType: "switch",
    defaultHostname: "Switch",
    title: "Habilitación de Acceso Seguro SSHv2",
    description: "Prepara el switch SW-CORE para administración remota exclusiva mediante SSHv2 con autenticación local.",
    tasks: [
      { id: "t1", label: "Establecer hostname distinto de 'Switch' (ej. SW-CORE)", hint: "hostname SW-CORE", check: (st) => st.hostname !== "Switch" },
      { id: "t2", label: "Configurar ip domain-name ccna.local", hint: "ip domain-name ccna.local", check: (st) => Boolean(st.domainName) },
      { id: "t3", label: "Crear usuario local con secret (ej. username admin secret ...)", hint: "username admin secret Cisco123", check: (st) => Object.keys(st.users).length > 0 },
      { id: "t4", label: "Generar claves RSA (crypto key generate rsa)", hint: "crypto key generate rsa modulus 2048", check: (st) => st.rsaGenerated === true },
      { id: "t5", label: "Configurar line vty 0 15 con 'login local' y 'transport input ssh'", hint: "line vty 0 15 → login local → transport input ssh", check: (st) => st.vty.loginLocal && st.vty.transportInput === "ssh" }
    ]
  },
  {
    id: "lab3",
    category: "config",
    partId: 3,
    chapters: "Cap. 8",
    deviceType: "switch",
    defaultHostname: "SW-ACC",
    title: "VLANs, Puertos Access y Trunk 802.1Q",
    description: "Crea las VLANs 10 (VENTAS) y 20 (TI), asigna Gi0/1 a VLAN 10 en modo access y configura Gi0/24 como trunk 802.1Q con VLAN nativa 99.",
    tasks: [
      { id: "t1", label: "Crear VLAN 10 con nombre VENTAS", hint: "vlan 10 → name VENTAS", check: (st) => st.vlans[10] && st.vlans[10].name.toUpperCase() === "VENTAS" },
      { id: "t2", label: "Crear VLAN 20 con nombre TI", hint: "vlan 20 → name TI", check: (st) => st.vlans[20] && st.vlans[20].name.toUpperCase() === "TI" },
      { id: "t3", label: "Configurar Gi0/1 en modo access en VLAN 10", hint: "int g0/1 → switchport mode access → switchport access vlan 10", check: (st) => st.interfaces["GigabitEthernet0/1"]?.mode === "access" && st.interfaces["GigabitEthernet0/1"]?.accessVlan === 10 },
      { id: "t4", label: "Configurar Gi0/24 como trunk con VLAN nativa 99", hint: "int g0/24 → switchport mode trunk → switchport trunk native vlan 99", check: (st) => st.interfaces["GigabitEthernet0/24"]?.mode === "trunk" && st.interfaces["GigabitEthernet0/24"]?.nativeVlan === 99 }
    ]
  },
  {
    id: "lab4",
    category: "config",
    partId: 3,
    chapters: "Caps. 9 y 10",
    deviceType: "switch",
    defaultHostname: "SW-DIST",
    title: "Rapid PVST+ y EtherChannel LACP",
    description: "Activa Rapid PVST+, convierte SW-DIST en Root Bridge primario para VLAN 10 y agrupa Gi0/1 y Gi0/2 en el Port-Channel 1 con LACP active.",
    tasks: [
      { id: "t1", label: "Habilitar spanning-tree mode rapid-pvst", hint: "spanning-tree mode rapid-pvst", check: (st) => st.stp.mode === "rapid-pvst" },
      { id: "t2", label: "Establecer Root Bridge primario para VLAN 10", hint: "spanning-tree vlan 10 root primary", check: (st) => st.stp.rootPrimaryVlans.includes(10) },
      { id: "t3", label: "Agregar Gi0/1 al channel-group 1 mode active", hint: "int g0/1 → channel-group 1 mode active", check: (st) => st.interfaces["GigabitEthernet0/1"]?.channelGroup === 1 && st.interfaces["GigabitEthernet0/1"]?.channelMode === "active" },
      { id: "t4", label: "Agregar Gi0/2 al channel-group 1 mode active", hint: "int g0/2 → channel-group 1 mode active", check: (st) => st.interfaces["GigabitEthernet0/2"]?.channelGroup === 1 && st.interfaces["GigabitEthernet0/2"]?.channelMode === "active" }
    ]
  },
  {
    id: "lab5",
    category: "config",
    partId: 5,
    chapters: "Caps. 15 y 16",
    deviceType: "router",
    defaultHostname: "R1",
    title: "Direccionamiento IPv4 y Rutas Estáticas",
    description: "Configura las interfaces Gi0/0 y Gi0/1 del router R1, crea una ruta estática hacia 192.168.20.0/24 y una ruta por defecto hacia Internet.",
    tasks: [
      { id: "t1", label: "Configurar Gi0/0 con 10.1.1.1 255.255.255.0 y no shutdown", hint: "int g0/0 → ip address 10.1.1.1 255.255.255.0 → no shut", check: (st) => st.interfaces["GigabitEthernet0/0"]?.ip === "10.1.1.1" && st.interfaces["GigabitEthernet0/0"]?.mask === "255.255.255.0" && !st.interfaces["GigabitEthernet0/0"]?.shutdown },
      { id: "t2", label: "Configurar Gi0/1 con 10.12.0.1 255.255.255.252 y no shutdown", hint: "int g0/1 → ip address 10.12.0.1 255.255.255.252 → no shut", check: (st) => st.interfaces["GigabitEthernet0/1"]?.ip === "10.12.0.1" && st.interfaces["GigabitEthernet0/1"]?.mask === "255.255.255.252" && !st.interfaces["GigabitEthernet0/1"]?.shutdown },
      { id: "t3", label: "Agregar ruta estática a 192.168.20.0/24 vía 10.12.0.2", hint: "ip route 192.168.20.0 255.255.255.0 10.12.0.2", check: (st) => st.staticRoutes.some(r => r.dest === "192.168.20.0" && r.mask === "255.255.255.0" && r.nextHop === "10.12.0.2") },
      { id: "t4", label: "Agregar ruta por defecto 0.0.0.0/0 vía 10.12.0.2", hint: "ip route 0.0.0.0 0.0.0.0 10.12.0.2", check: (st) => st.staticRoutes.some(r => r.dest === "0.0.0.0" && r.mask === "0.0.0.0" && r.nextHop === "10.12.0.2") }
    ]
  },
  {
    id: "lab6",
    category: "config",
    partId: 5,
    chapters: "Cap. 17",
    deviceType: "router",
    defaultHostname: "R-ROAS",
    title: "Enrutamiento Inter-VLAN (Router-on-a-Stick)",
    description: "Habilita Gi0/0 y configura subinterfaces 802.1Q para enrutar entre la VLAN 10 (192.168.10.1/24) y la VLAN 20 (192.168.20.1/24).",
    tasks: [
      { id: "t1", label: "Levantar la interfaz física Gi0/0 (no shutdown)", hint: "int g0/0 → no shutdown", check: (st) => st.interfaces["GigabitEthernet0/0"] && !st.interfaces["GigabitEthernet0/0"].shutdown },
      { id: "t2", label: "Configurar Gi0/0.10 con encapsulation dot1Q 10 e IP 192.168.10.1/24", hint: "int g0/0.10 → encapsulation dot1Q 10 → ip address 192.168.10.1 255.255.255.0", check: (st) => st.interfaces["GigabitEthernet0/0.10"]?.dot1q === 10 && st.interfaces["GigabitEthernet0/0.10"]?.ip === "192.168.10.1" },
      { id: "t3", label: "Configurar Gi0/0.20 con encapsulation dot1Q 20 e IP 192.168.20.1/24", hint: "int g0/0.20 → encapsulation dot1Q 20 → ip address 192.168.20.1 255.255.255.0", check: (st) => st.interfaces["GigabitEthernet0/0.20"]?.dot1q === 20 && st.interfaces["GigabitEthernet0/0.20"]?.ip === "192.168.20.1" }
    ]
  },
  {
    id: "lab7",
    category: "config",
    partId: 6,
    chapters: "Caps. 19-21",
    deviceType: "router",
    defaultHostname: "R-OSPF",
    title: "Implementación de OSPFv2 Área Única",
    description: "Configura OSPFv2 proceso 1 en Área 0 con Router-ID 1.1.1.1, anuncia la red 10.0.0.0/24, marca Gi0/1 como interfaz pasiva y ajusta el reference-bandwidth a 10000.",
    tasks: [
      { id: "t1", label: "Iniciar proceso 'router ospf 1' y fijar router-id 1.1.1.1", hint: "router ospf 1 → router-id 1.1.1.1", check: (st) => st.ospf.processId === 1 && st.ospf.routerId === "1.1.1.1" },
      { id: "t2", label: "Anunciar red 10.0.0.0 0.0.0.255 area 0", hint: "network 10.0.0.0 0.0.0.255 area 0", check: (st) => st.ospf.networks.some(n => n.net === "10.0.0.0" && n.wildcard === "0.0.0.255" && n.area === 0) },
      { id: "t3", label: "Configurar passive-interface GigabitEthernet0/1", hint: "passive-interface g0/1", check: (st) => st.ospf.passiveInterfaces.includes("GigabitEthernet0/1") },
      { id: "t4", label: "Ajustar auto-cost reference-bandwidth 10000", hint: "auto-cost reference-bandwidth 10000", check: (st) => st.ospf.refBw === 10000 }
    ]
  },
  {
    id: "lab8",
    category: "config",
    partId: 7,
    chapters: "Caps. 24 y 25",
    deviceType: "router",
    defaultHostname: "R-IPv6",
    title: "Direccionamiento y Ruta Estática IPv6",
    description: "Habilita el enrutamiento IPv6, asigna dirección Global Unicast y Link-Local manual en Gi0/0, y crea una ruta estática por defecto IPv6.",
    tasks: [
      { id: "t1", label: "Habilitar 'ipv6 unicast-routing' globalmente", hint: "ipv6 unicast-routing", check: (st) => st.ipv6Routing === true },
      { id: "t2", label: "Asignar 2001:db8:1::1/64 en Gi0/0 y levantarla", hint: "int g0/0 → ipv6 address 2001:db8:1::1/64 → no shutdown", check: (st) => st.interfaces["GigabitEthernet0/0"]?.ipv6?.some(a => a.toLowerCase() === "2001:db8:1::1/64") && !st.interfaces["GigabitEthernet0/0"]?.shutdown },
      { id: "t3", label: "Asignar Link-Local fe80::1 en Gi0/0", hint: "ipv6 address fe80::1 link-local", check: (st) => st.interfaces["GigabitEthernet0/0"]?.ipv6LinkLocal?.toLowerCase() === "fe80::1" },
      { id: "t4", label: "Configurar ruta por defecto ipv6 route ::/0 Gi0/0 fe80::2", hint: "ipv6 route ::/0 GigabitEthernet0/0 fe80::2", check: (st) => st.ipv6Routes.some(r => r.dest === "::/0" && r.nextHop.toLowerCase() === "fe80::2" && r.outInt === "GigabitEthernet0/0") }
    ]
  },

  // ===================== TROUBLESHOOTING "RED ROTA" LABS (9-14) =====================
  {
    id: "tlab1",
    category: "troubleshoot",
    partId: 2,
    chapters: "Cap. 6 · Red Rota",
    deviceType: "switch",
    defaultHostname: "SW-MGT",
    title: "Reparar Administración Remota SSH de Switch",
    symptom: "Desde la subred de administradores (10.20.0.0/24) nadie puede conectarse por SSH al switch SW-MGT (192.168.1.2/24). El gateway real de la red 192.168.1.0/24 es 192.168.1.1.",
    description: "Usa 'show running-config' y 'show ip interface brief' para encontrar los 3 errores de configuración y corregirlos.",
    initialSetup: (dev) => {
      dev.domainName = "empresa.local";
      dev.rsaGenerated = true;
      dev.users["admin"] = "Cisco123";
      dev.interfaces["Vlan1"].ip = "192.168.1.2";
      dev.interfaces["Vlan1"].mask = "255.255.255.0";
      dev.interfaces["Vlan1"].shutdown = true; // BUG 1: administratively down
      dev.defaultGateway = "192.168.1.254";    // BUG 2: wrong gateway
      dev.vty.loginLocal = true;
      dev.vty.transportInput = "telnet";       // BUG 3: telnet only, blocks SSH
    },
    tasks: [
      { id: "t1", label: "Detectar y levantar la SVI interface vlan 1", hint: "Verifica con 'show ip int br' → int vlan 1 → no shutdown", check: (st) => !st.interfaces["Vlan1"]?.shutdown },
      { id: "t2", label: "Corregir el Default Gateway a 192.168.1.1", hint: "En 'show run' apunta a .254 → ip default-gateway 192.168.1.1", check: (st) => st.defaultGateway === "192.168.1.1" },
      { id: "t3", label: "Permitir acceso SSH exclusivo en line vty 0 15", hint: "En 'show run' solo acepta telnet → line vty 0 15 → transport input ssh", check: (st) => st.vty.transportInput === "ssh" }
    ]
  },
  {
    id: "tlab2",
    category: "troubleshoot",
    partId: 3,
    chapters: "Cap. 8 · Red Rota",
    deviceType: "switch",
    defaultHostname: "SW-PISO2",
    title: "Reparar VLAN de Usuario y Native VLAN Mismatch",
    symptom: "PC1 (conectado en Gi0/1) debería estar en VLAN 10 (VENTAS), pero recibe IP de otra VLAN. Además, el enlace Gi0/24 hacia el switch core reporta Native VLAN Mismatch (el core espera trunk con VLAN nativa 99).",
    description: "Inspecciona con 'show vlan brief' y 'show interfaces trunk', identifica los errores y repáralos.",
    initialSetup: (dev) => {
      dev.vlans[10] = { name: "VENTAS" };
      dev.vlans[20] = { name: "TI" };
      dev.vlans[99] = { name: "NATIVA" };
      dev.interfaces["GigabitEthernet0/1"].mode = "access";
      dev.interfaces["GigabitEthernet0/1"].accessVlan = 20; // BUG 1: wrong VLAN
      dev.interfaces["GigabitEthernet0/24"].mode = "access"; // BUG 2: should be trunk
      dev.interfaces["GigabitEthernet0/24"].nativeVlan = 1;  // BUG 3: should be 99
    },
    tasks: [
      { id: "t1", label: "Mover el puerto Gi0/1 a la VLAN 10", hint: "show vlan brief muestra Gi0/1 en VLAN 20 → int g0/1 → switchport access vlan 10", check: (st) => st.interfaces["GigabitEthernet0/1"]?.mode === "access" && st.interfaces["GigabitEthernet0/1"]?.accessVlan === 10 },
      { id: "t2", label: "Convertir Gi0/24 en enlace trunk 802.1Q", hint: "show interfaces trunk sale vacío → int g0/24 → switchport mode trunk", check: (st) => st.interfaces["GigabitEthernet0/24"]?.mode === "trunk" },
      { id: "t3", label: "Alinear la VLAN nativa de Gi0/24 a la VLAN 99", hint: "int g0/24 → switchport trunk native vlan 99", check: (st) => st.interfaces["GigabitEthernet0/24"]?.nativeVlan === 99 }
    ]
  },
  {
    id: "tlab3",
    category: "troubleshoot",
    partId: 3,
    chapters: "Caps. 9-10 · Red Rota",
    deviceType: "switch",
    defaultHostname: "SW-CORE",
    title: "Reparar EtherChannel LACP Caído y Convergencia STP",
    symptom: "El switch vecino tiene Gi0/1 y Gi0/2 en LACP 'passive', por lo que el Port-Channel 1 no negocia. Además, la red usa PVST lento y SW-CORE no es Root Bridge de VLAN 10.",
    description: "Usa 'show spanning-tree' y 'show running-config' para diagnosticar y reparar el canal LACP y RSTP.",
    initialSetup: (dev) => {
      dev.vlans[10] = { name: "DATOS" };
      dev.stp.mode = "pvst"; // BUG 1
      dev.interfaces["GigabitEthernet0/1"].channelGroup = 1;
      dev.interfaces["GigabitEthernet0/1"].channelMode = "passive"; // BUG 2
      dev.interfaces["GigabitEthernet0/2"].channelGroup = 1;
      dev.interfaces["GigabitEthernet0/2"].channelMode = "passive"; // BUG 3
    },
    tasks: [
      { id: "t1", label: "Cambiar Spanning Tree a modo rapid-pvst", hint: "spanning-tree mode rapid-pvst", check: (st) => st.stp.mode === "rapid-pvst" },
      { id: "t2", label: "Forzar SW-CORE como Root Primary para VLAN 10", hint: "spanning-tree vlan 10 root primary", check: (st) => st.stp.rootPrimaryVlans.includes(10) },
      { id: "t3", label: "Cambiar Gi0/1 y Gi0/2 a LACP mode active (para negociar con passive)", hint: "Passive+Passive no negocia → int g0/1 y g0/2 → channel-group 1 mode active", check: (st) => st.interfaces["GigabitEthernet0/1"]?.channelMode === "active" && st.interfaces["GigabitEthernet0/2"]?.channelMode === "active" }
    ]
  },
  {
    id: "tlab4",
    category: "troubleshoot",
    partId: 5,
    chapters: "Cap. 17 · Red Rota",
    deviceType: "router",
    defaultHostname: "R-INTERVLAN",
    title: "Diagnosticar Fallo en Router-on-a-Stick",
    symptom: "Los hosts de VLAN 10 (192.168.10.0/24) y VLAN 20 (192.168.20.0/24) no pueden hacer ping a su gateway ni comunicarse entre VLANs.",
    description: "Ejecuta 'show ip interface brief' y 'show running-config' para localizar los fallos en Gi0/0 y sus subinterfaces.",
    initialSetup: (dev) => {
      dev.interfaces["GigabitEthernet0/0"].shutdown = true; // BUG 1: parent down
      dev.interfaces["GigabitEthernet0/0.10"] = { ip: "192.168.10.1", mask: "255.255.255.0", dot1q: 100, shutdown: false, ipv6: [] }; // BUG 2: dot1Q 100 instead of 10
      dev.interfaces["GigabitEthernet0/0.20"] = { ip: "192.168.20.1", mask: "255.255.255.0", dot1q: 20, shutdown: false, ipv6: [] };
    },
    tasks: [
      { id: "t1", label: "Levantar la interfaz física padre Gi0/0", hint: "show ip int br muestra Gi0/0 administratively down → int g0/0 → no shutdown", check: (st) => !st.interfaces["GigabitEthernet0/0"]?.shutdown },
      { id: "t2", label: "Corregir el VLAN ID de Gi0/0.10 a dot1Q 10", hint: "show run muestra encapsulation dot1Q 100 → int g0/0.10 → encapsulation dot1Q 10", check: (st) => st.interfaces["GigabitEthernet0/0.10"]?.dot1q === 10 }
    ]
  },
  {
    id: "tlab5",
    category: "troubleshoot",
    partId: 6,
    chapters: "Caps. 20-21 · Red Rota",
    deviceType: "router",
    defaultHostname: "R-SUCURSAL",
    title: "Reparar Área OSPF Incorrecta e Interfaz Pasiva",
    symptom: "R-SUCURSAL no forma vecindad en el Área 0 para la red 10.50.0.0/24, está enviando paquetes Hello innecesarios hacia la LAN de usuarios (Gi0/1) y sus costos Gigabit salen igual que FastEthernet.",
    description: "Revisa 'show running-config', corrige el comando network a Área 0, silencia Gi0/1 con passive-interface y ajusta el reference-bandwidth a 10000.",
    initialSetup: (dev) => {
      dev.interfaces["GigabitEthernet0/0"].ip = "10.50.0.1";
      dev.interfaces["GigabitEthernet0/0"].mask = "255.255.255.0";
      dev.interfaces["GigabitEthernet0/0"].shutdown = false;
      dev.interfaces["GigabitEthernet0/1"].ip = "192.168.50.1";
      dev.interfaces["GigabitEthernet0/1"].mask = "255.255.255.0";
      dev.interfaces["GigabitEthernet0/1"].shutdown = false;
      dev.ospf.processId = 1;
      dev.ospf.routerId = "5.5.5.5";
      dev.ospf.networks.push({ net: "10.50.0.0", wildcard: "0.0.0.255", area: 1 }); // BUG 1: wrong area 1
      dev.ospf.refBw = 100; // BUG 3
    },
    tasks: [
      { id: "t1", label: "Corregir red 10.50.0.0 0.0.0.255 al área 0 (eliminar área 1)", hint: "router ospf 1 → no network 10.50.0.0 0.0.0.255 area 1 → network 10.50.0.0 0.0.0.255 area 0", check: (st) => st.ospf.networks.some(n => n.net === "10.50.0.0" && n.wildcard === "0.0.0.255" && n.area === 0) && !st.ospf.networks.some(n => n.net === "10.50.0.0" && n.area === 1) },
      { id: "t2", label: "Configurar passive-interface GigabitEthernet0/1", hint: "router ospf 1 → passive-interface g0/1", check: (st) => st.ospf.passiveInterfaces.includes("GigabitEthernet0/1") },
      { id: "t3", label: "Ajustar auto-cost reference-bandwidth 10000", hint: "router ospf 1 → auto-cost reference-bandwidth 10000", check: (st) => st.ospf.refBw === 10000 }
    ]
  },
  {
    id: "tlab6",
    category: "troubleshoot",
    partId: 7,
    chapters: "Caps. 24-25 · Red Rota",
    deviceType: "router",
    defaultHostname: "R-V6EDGE",
    title: "Reparar Enrutamiento IPv6 y Ruta por Defecto",
    symptom: "Aunque Gi0/0 ya tiene la dirección 2001:db8:10::1/64, el router no reenvía paquetes IPv6, la interfaz aparece apagada y no existe salida por defecto hacia el ISP (fe80::2 en Gi0/0).",
    description: "Inspecciona con 'show ipv6 interface brief', 'show ipv6 route' y 'show running-config' y repara los 3 fallos.",
    initialSetup: (dev) => {
      dev.ipv6Routing = false; // BUG 1
      dev.interfaces["GigabitEthernet0/0"].ipv6 = ["2001:db8:10::1/64"];
      dev.interfaces["GigabitEthernet0/0"].ipv6LinkLocal = "fe80::1";
      dev.interfaces["GigabitEthernet0/0"].shutdown = true; // BUG 2
    },
    tasks: [
      { id: "t1", label: "Habilitar 'ipv6 unicast-routing' globalmente", hint: "conf t → ipv6 unicast-routing", check: (st) => st.ipv6Routing === true },
      { id: "t2", label: "Levantar la interfaz Gi0/0 (no shutdown)", hint: "int g0/0 → no shutdown", check: (st) => !st.interfaces["GigabitEthernet0/0"]?.shutdown },
      { id: "t3", label: "Configurar ruta por defecto ipv6 route ::/0 Gi0/0 fe80::2", hint: "conf t → ipv6 route ::/0 GigabitEthernet0/0 fe80::2", check: (st) => st.ipv6Routes.some(r => r.dest === "::/0" && r.outInt === "GigabitEthernet0/0" && r.nextHop.toLowerCase() === "fe80::2") }
    ]
  }
];
