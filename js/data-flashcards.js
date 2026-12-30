// CCNA 200-301 Volume 1 Flashcards (72 cards) & Quick Reference Cheat Sheets
window.CCNA_DATA = window.CCNA_DATA || {};

window.CCNA_DATA.FLASHCARDS = [
  // PART I
  { id: "fc1", partId: 1, front: "¿Cuáles son las 7 capas del modelo OSI de abajo hacia arriba?", back: "1. Física\n2. Enlace de Datos\n3. Red\n4. Transporte\n5. Sesión\n6. Presentación\n7. Aplicación" },
  { id: "fc2", partId: 1, front: "PDU de Capa 4, Capa 3, Capa 2 y Capa 1", back: "L4: Segmento (TCP) / Datagrama (UDP)\nL3: Paquete\nL2: Trama (Frame)\nL1: Bits" },
  { id: "fc3", partId: 1, front: "Estándar IEEE y velocidad de: 100BASE-TX, 1000BASE-T, 10GBASE-T", back: "100BASE-TX: 802.3u (100 Mbps, 2 pares)\n1000BASE-T: 802.3ab (1 Gbps, 4 pares)\n10GBASE-T: 802.3an (10 Gbps, 4 pares)" },
  { id: "fc4", partId: 1, front: "¿Cuándo usar cable UTP directo vs cruzado (sin Auto-MDIX)?", back: "Directo (Straight-through): PC-Switch, Router-Switch.\nCruzado (Crossover): Switch-Switch, Router-Router, PC-Router, PC-PC." },
  { id: "fc5", partId: 1, front: "Diferencia entre Fibra Multimodo (MMF) y Monomodo (SMF)", back: "MMF: núcleo más ancho (50/62.5 μm), fuente LED/VCSEL, más barata, cientos de metros (1000BASE-SX).\nSMF: núcleo fino (9 μm), fuente Láser, kilómetros de distancia (1000BASE-LX / 10GBASE-LR)." },
  { id: "fc6", partId: 1, front: "Estructura de la trama Ethernet y tamaño del campo FCS", back: "Preámbulo (7B) + SFD (1B) + MAC Dest (6B) + MAC Orig (6B) + Tipo (2B) + Datos (46-1500B) + FCS (4B)." },
  { id: "fc7", partId: 1, front: "¿Qué hace el protocolo ARP?", back: "Resuelve una dirección IPv4 conocida a su dirección MAC en la LAN local. Solicitud = Broadcast (FFFF.FFFF.FFFF); Respuesta = Unicast." },
  { id: "fc8", partId: 1, front: "¿Qué cambia y qué se mantiene cuando un router reenvía un paquete IP?", back: "IP Origen y Destino: NO cambian (sin NAT).\nMAC Origen y Destino: SÍ cambian en cada salto (el router desencapsula y vuelve a encapsular en L2)." },
  { id: "fc9", partId: 1, front: "¿En qué se diferencian los puertos TCP y UDP más comunes?", back: "TCP (orientado a conexión, confiable): HTTP 80, HTTPS 443, SSH 22, Telnet 23, FTP 20/21, SMTP 25.\nUDP (sin conexión, rápido): DNS 53, DHCP 67/68, TFTP 69, NTP 123, SNMP 161/162, Syslog 514." },

  // PART II
  { id: "fc10", partId: 2, front: "¿Qué guarda cada memoria de un equipo Cisco (RAM, NVRAM, Flash, ROM)?", back: "RAM: running-config, tabla MAC, tabla de rutas.\nNVRAM: startup-config.\nFlash: imagen IOS y vlan.dat.\nROM: bootstrap/POST y ROMMON." },
  { id: "fc11", partId: 2, front: "¿Cuál es el Aging Time por defecto de la tabla MAC en switches Cisco?", back: "300 segundos (5 minutos). Se reinicia cada vez que el switch recibe una trama con esa MAC origen." },
  { id: "fc12", partId: 2, front: "Regla de oro de Switching L2: Aprendizaje vs Reenvío", back: "Aprende por MAC ORIGEN.\nReenvía / Filtra / Inunda por MAC DESTINO." },
  { id: "fc13", partId: 2, front: "Pasos obligatorios para habilitar SSH en Cisco IOS", back: "1. hostname <nombre>\n2. ip domain-name <dominio>\n3. crypto key generate rsa modulus 1024+\n4. username <u_> secret <p_>\n5. line vty 0 15 → login local + transport input ssh" },
  { id: "fc14", partId: 2, front: "Diferencia entre 'enable password' y 'enable secret'", back: "enable password se guarda en texto plano (o cifrado débil tipo 7).\nenable secret usa hash seguro (MD5/SHA256) y SIEMPRE tiene precedencia sobre enable password." },
  { id: "fc15", partId: 2, front: "¿Para qué sirve 'ip default-gateway' en un switch Capa 2?", back: "Permite que el propio switch envíe tráfico de administración (SSH, SNMP, Syslog, ping) a redes remotas a través del router." },
  { id: "fc16", partId: 2, front: "¿Qué ocurre si un puerto está en 100/Full manual y el otro en Auto?", back: "El lado Auto detecta 100 Mbps por parallel detection, pero cae a HALF-DUPLEX → Duplex Mismatch (late collisions y errores CRC)." },
  { id: "fc17", partId: 2, front: "¿Cómo recuperar un puerto en estado 'err-disabled' manualmente?", back: "Entrar a la interfaz y ejecutar:\nshutdown\nno shutdown" },
  { id: "fc18", partId: 2, front: "¿Qué hace 'logging synchronous' en consola/VTY?", back: "Evita que los mensajes de log de IOS interrumpan la línea de comando que estás escribiendo, redibujando el prompt automáticamente." },

  // PART III
  { id: "fc19", partId: 3, front: "Tamaño de etiqueta IEEE 802.1Q y bits de VLAN ID", back: "Etiqueta de 4 bytes (32 bits).\nVLAN ID = 12 bits (4096 valores; 1–4094 utilizables: normal 1–1005, extendido 1006–4094)." },
  { id: "fc20", partId: 3, front: "¿Qué es la VLAN Nativa en 802.1Q?", back: "La única VLAN cuyas tramas cruzan el enlace trunk SIN etiqueta (untagged). Por defecto es VLAN 1 y debe coincidir en ambos extremos del trunk." },
  { id: "fc21", partId: 3, front: "Tabla de negociación DTP (Dynamic Trunking Protocol)", back: "Auto + Auto = Access\nDesirable + Auto = Trunk\nTrunk + Auto = Trunk\nTrunk + Desirable = Trunk\nDesactivar DTP: switchport nonegotiate" },
  { id: "fc22", partId: 3, front: "¿Cómo se compone el Bridge ID (BID) en PVST+ / Rapid PVST+?", back: "Bridge Priority (4 bits, múltiplo de 4096, defecto 32768) + Extended System ID (12 bits = VLAN ID) + MAC del switch (48 bits)." },
  { id: "fc23", partId: 3, front: "Costos STP IEEE 802.1D clásicos (10M, 100M, 1G, 10G)", back: "10 Mbps = 100\n100 Mbps = 19\n1 Gbps = 4\n10 Gbps = 2" },
  { id: "fc24", partId: 3, front: "Criterios de desempate para elegir Root Port (RP)", back: "1. Menor Root Path Cost\n2. Menor Bridge ID del switch vecino\n3. Menor Port Priority del switch vecino\n4. Menor número de puerto del switch vecino" },
  { id: "fc25", partId: 3, front: "Estados STP (802.1D) vs RSTP (802.1w)", back: "802.1D: Blocking → Listening (15s) → Learning (15s) → Forwarding.\nRSTP: Discarding → Learning → Forwarding." },
  { id: "fc26", partId: 3, front: "¿Qué hacen PortFast y BPDU Guard?", back: "PortFast: pasa puertos hacia hosts directamente a Forwarding sin espera.\nBPDU Guard: pone el puerto en err-disabled si recibe una BPDU." },
  { id: "fc27", partId: 3, front: "Modos de EtherChannel: LACP vs PAgP vs Estático", back: "LACP (802.3ad): active / passive (active+active o active+passive).\nPAgP (Cisco): desirable / auto (desirable+desirable o desirable+auto).\nEstático: on + on." },

  // PART IV
  { id: "fc28", partId: 4, front: "Rangos de Direcciones Privadas RFC 1918", back: "Clase A: 10.0.0.0/8 (10.0.0.0 – 10.255.255.255)\nClase B: 172.16.0.0/12 (172.16.0.0 – 172.31.255.255)\nClase C: 192.168.0.0/16 (192.168.0.0 – 192.168.255.255)" },
  { id: "fc29", partId: 4, front: "Rangos del primer octeto para Clases A, B, C, D y E", back: "A: 1–126 (127 = Loopback)\nB: 128–191\nC: 192–223\nD: 224–239 (Multicast)\nE: 240–255 (Experimental)" },
  { id: "fc30", partId: 4, front: "Fórmula del Número Mágico (Magic Number) de Wendell Odom", back: "Magic Number = 256 - (octeto interesante de la máscara).\nLos múltiplos del Magic Number son los inicios de cada subred en ese octeto." },
  { id: "fc31", partId: 4, front: "Los 9 valores posibles en un octeto de máscara de subred", back: "0 (0 bits), 128 (1), 192 (2), 224 (3), 240 (4), 248 (5), 252 (6), 254 (7), 255 (8 bits)." },
  { id: "fc32", partId: 4, front: "Hosts utilizables en /24, /25, /26, /27, /28, /29, /30", back: "/24 = 254 | /25 = 126 | /26 = 62\n/27 = 30 | /28 = 14 | /29 = 6 | /30 = 2" },
  { id: "fc33", partId: 4, front: "¿Qué es el rango 169.254.0.0/16?", back: "APIPA (Automatic Private IP Addressing) / Link-Local IPv4: asignado automáticamente por un host cuando no logra contactar a un servidor DHCP." },
  { id: "fc34", partId: 4, front: "¿Cómo calcular rápidamente una Wildcard Mask?", back: "Restar la máscara de subred de 255.255.255.255.\nEjemplo: 255.255.255.240 (/28) → Wildcard = 0.0.0.15." },
  { id: "fc35", partId: 4, front: "Potencias de 2 esenciales (2^1 a 2^10)", back: "2^1=2, 2^2=4, 2^3=8, 2^4=16, 2^5=32\n2^6=64, 2^7=128, 2^8=256, 2^9=512, 2^10=1024" },
  { id: "fc36", partId: 4, front: "¿Qué significa VLSM?", back: "Variable Length Subnet Mask: usar máscaras de diferente longitud dentro de una misma red para asignar subredes ajustadas a cada necesidad y no desperdiciar IPs." },

  // PART V
  { id: "fc37", partId: 5, front: "Distancias Administrativas (AD) por defecto en Cisco IOS", back: "Connected: 0 | Static: 1 | eBGP: 20\nEIGRP interno: 90 | OSPF: 110\nIS-IS: 115 | RIP: 120 | EIGRP externo: 170" },
  { id: "fc38", partId: 5, front: "¿Qué regla prevalece siempre en la selección de rutas de un router?", back: "Longest Prefix Match (coincidencia de prefijo más largo / más específico) SIEMPRE se evalúa antes que la Distancia Administrativa o la métrica." },
  { id: "fc39", partId: 5, front: "¿Qué son las entradas 'C' y 'L' en 'show ip route'?", back: "C (Connected): la subred conectada directamente.\nL (Local): la IP exacta (/32 en IPv4, /128 en IPv6) de la interfaz local del router." },
  { id: "fc40", partId: 5, front: "¿Qué es una Ruta Estática Flotante?", back: "Una ruta estática de respaldo configurada con una Distancia Administrativa MAYOR que la ruta principal (ej. AD 120 para respaldar OSPF AD 110)." },
  { id: "fc41", partId: 5, front: "Sintaxis de ruta estática por defecto IPv4", back: "ip route 0.0.0.0 0.0.0.0 <ip-siguiente-salto | interfaz-salida>" },
  { id: "fc42", partId: 5, front: "Requisitos de Router-on-a-Stick (ROAS)", back: "1. Switch en modo trunk hacia router.\n2. Interfaz física del router con 'no shutdown' (sin IP).\n3. Subinterfaces (Gi0/0.X) con 'encapsulation dot1Q <vlan>' e 'ip address'." },
  { id: "fc43", partId: 5, front: "Requisitos para que una SVI (interface vlan X) en un Switch L3 esté up/up", back: "1. La VLAN existe en la base de datos VLAN.\n2. La SVI tiene 'no shutdown'.\n3. Al menos un puerto access o trunk que permita esa VLAN está en estado Forwarding." },
  { id: "fc44", partId: 5, front: "Diferencia entre comando 'no switchport' e 'ip routing' en Switch L3", back: "'ip routing' (global): habilita enrutamiento IPv4 en todo el switch.\n'no switchport' (interfaz): convierte un puerto físico L2 en puerto enrutado L3." },
  { id: "fc45", partId: 5, front: "¿Cómo opera 'traceroute' en redes IP?", back: "Envía paquetes con TTL=1, luego TTL=2, TTL=3... Cada router descarta el paquete cuando TTL llega a 0 y responde con ICMP Time Exceeded." },

  // PART VI
  { id: "fc46", partId: 6, front: "Direcciones Multicast y Protocolo IP de OSPFv2", back: "Protocolo IP: 89\n224.0.0.5: AllSPFRouters\n224.0.0.6: AllDRouters (DR y BDR)" },
  { id: "fc47", partId: 6, front: "Los 7 estados de vecindad OSPF en orden", back: "1. Down → 2. Init → 3. 2-Way (elección DR/BDR) → 4. ExStart → 5. Exchange → 6. Loading → 7. Full." },
  { id: "fc48", partId: 6, front: "Orden de selección del OSPF Router ID (RID)", back: "1. Comando manual 'router-id X.X.X.X'\n2. IP más alta de interfaz Loopback activa\n3. IP más alta de interfaz física activa (up/up)" },
  { id: "fc49", partId: 6, front: "Fórmula de métrica (Costo) en OSPF", back: "Cost = Reference Bandwidth / Interface Bandwidth\nDefecto Reference BW = 100 Mbps (cambiar con 'auto-cost reference-bandwidth <Mbps>')." },
  { id: "fc50", partId: 6, front: "Temporizadores Hello y Dead por defecto en OSPF Broadcast / P2P", back: "Hello = 10 segundos\nDead = 40 segundos (4 × Hello)" },
  { id: "fc51", partId: 6, front: "Checklist de requisitos para vecindad OSPF", back: "Misma subred/máscara, mismo Area ID, mismos Hello/Dead, misma autenticación, RIDs únicos, no passive-interface, mismo MTU." },
  { id: "fc52", partId: 6, front: "¿Qué hace 'default-information originate' en OSPF?", back: "Anuncia una ruta por defecto (0.0.0.0/0) hacia el resto del dominio OSPF (si el router ya tiene una ruta por defecto; añade 'always' para anunciarla sin tenerla)." },
  { id: "fc53", partId: 6, front: "Elección de DR/BDR en OSPF: reglas clave", back: "1. Mayor OSPF Interface Priority (defecto 1; 0 = nunca DR/BDR)\n2. Mayor Router ID.\nNO es preemptivo (no reemplaza al DR activo si entra un router con mayor prioridad)." },
  { id: "fc54", partId: 6, front: "¿Qué significa 'FULL/ -' en 'show ip ospf neighbor'?", back: "Adyacencia completa en una red de tipo Point-to-Point (sin elección de DR/BDR)." },

  // PART VII
  { id: "fc55", partId: 7, front: "Reglas de abreviación de direcciones IPv6", back: "1. Omitir ceros a la izquierda de cada hexteto (00ab → ab; 0000 → 0).\n2. Reemplazar UNA sola secuencia consecutiva de hextetos de ceros por '::'." },
  { id: "fc56", partId: 7, front: "Prefijos IPv6 clave (GUA, ULA, Link-Local, Multicast)", back: "Global Unicast: 2000::/3\nUnique Local (ULA): FC00::/7 (FD00::/8)\nLink-Local: FE80::/10\nMulticast: FF00::/8" },
  { id: "fc57", partId: 7, front: "Direcciones IPv6 especiales: Loopback, Unspecified, Default Route", back: "Loopback: ::1/128\nSin especificar: ::/128\nRuta por defecto: ::/0" },
  { id: "fc58", partId: 7, front: "Direcciones Multicast IPv6 más preguntadas", back: "FF02::1 (Todos los nodos)\nFF02::2 (Todos los routers)\nFF02::5 (OSPFv3 routers)\nFF02::1:FFxx:xxxx (Solicited-Node)" },
  { id: "fc59", partId: 7, front: "Algoritmo EUI-64 (de MAC 48 bits a Interface ID 64 bits)", back: "1. Partir la MAC en 2 mitades e insertar FFFE en medio.\n2. Invertir el 7º bit (U/L) del primer byte (XOR 2 en el segundo dígito hex)." },
  { id: "fc60", partId: 7, front: "¿Qué es SLAAC y qué mensajes ICMPv6 utiliza?", back: "Stateless Address Autoconfiguration: el host envía RS (Router Solicitation a FF02::2), recibe RA (Router Advertisement) con prefijo /64 y gateway Link-Local, genera su IP y valida con DAD." },
  { id: "fc61", partId: 7, front: "Diferencia entre DHCPv6 Stateless (O=1) y Stateful (M=1)", back: "Stateless: SLAAC asigna IP/prefijo y gateway; DHCPv6 entrega DNS.\nStateful: DHCPv6 asigna dirección IP, DNS y parámetros (gateway sigue viniendo del RA)." },
  { id: "fc62", partId: 7, front: "Regla especial para rutas estáticas IPv6 con next-hop Link-Local", back: "SIEMPRE debes incluir la interfaz de salida local:\nipv6 route <prefijo>/<len> <interfaz> fe80::X" },
  { id: "fc63", partId: 7, front: "Comando global obligatorio para enrutar IPv6 en Cisco IOS", back: "ipv6 unicast-routing" },

  // PART VIII
  { id: "fc64", partId: 8, front: "Canales no solapados en 2.4 GHz (20 MHz)", back: "Canales 1, 6 y 11." },
  { id: "fc65", partId: 8, front: "Bandas de frecuencia de 802.11n (Wi-Fi 4), 802.11ac (Wi-Fi 5) y 802.11ax (Wi-Fi 6)", back: "802.11n: 2.4 y 5 GHz\n802.11ac: SOLO 5 GHz\n802.11ax: 2.4 y 5 GHz (y 6 GHz en 6E)" },
  { id: "fc66", partId: 8, front: "Diferencia entre BSS, BSSID, SSID y ESS", back: "BSS: 1 AP + clientes.\nBSSID: MAC de la radio del AP.\nSSID: nombre de la red Wi-Fi.\nESS: varios APs compartiendo el mismo SSID para roaming." },
  { id: "fc67", partId: 8, front: "Puertos UDP de CAPWAP (Control y Datos)", back: "UDP 5246: Túnel de Control (cifrado con DTLS).\nUDP 5247: Túnel de Datos (tráfico de clientes)." },
  { id: "fc68", partId: 8, front: "Modos principales de un Cisco Lightweight AP", back: "Local (normal), FlexConnect (conmutación local en sucursales), Monitor (IDS/rogues sin clientes), Rogue Detector, Sniffer, Bridge." },
  { id: "fc69", partId: 8, front: "Protocolos de cifrado: WEP, WPA, WPA2 y WPA3", back: "WEP: RC4 (roto)\nWPA: TKIP (obsoleto)\nWPA2: AES / CCMP\nWPA3: AES / CCMP o GCMP-256 + SAE + PMF obligatorio" },
  { id: "fc70", partId: 8, front: "Los 3 actores de autenticación 802.1X", back: "1. Supplicant (dispositivo cliente)\n2. Authenticator (AP / WLC / Switch)\n3. Authentication Server (servidor RADIUS, ej. Cisco ISE)" },
  { id: "fc71", partId: 8, front: "Tipo de puerto de switch hacia WLC vs hacia Lightweight AP (modo Local)", back: "Hacia WLC: puerto TRUNK 802.1Q (todas las VLANs de WLANs + gestión).\nHacia Lightweight AP (Local): puerto ACCESS en VLAN de gestión de APs." },
  { id: "fc72", partId: 8, front: "¿Para qué sirven las Dynamic Interfaces en un Cisco WLC?", back: "Mapean cada WLAN (SSID) a una VLAN específica de la red cableada que sale por el puerto trunk del WLC." }
];

window.CCNA_DATA.CHEATSHEETS = {
  cidr: [
    { prefix: "/8", mask: "255.0.0.0", wildcard: "0.255.255.255", hosts: "16,777,214", block: "1 (Oct 1)" },
    { prefix: "/16", mask: "255.255.0.0", wildcard: "0.0.255.255", hosts: "65,534", block: "1 (Oct 2)" },
    { prefix: "/17", mask: "255.255.128.0", wildcard: "0.0.127.255", hosts: "32,766", block: "128 (Oct 3)" },
    { prefix: "/18", mask: "255.255.192.0", wildcard: "0.0.63.255", hosts: "16,382", block: "64 (Oct 3)" },
    { prefix: "/19", mask: "255.255.224.0", wildcard: "0.0.31.255", hosts: "8,190", block: "32 (Oct 3)" },
    { prefix: "/20", mask: "255.255.240.0", wildcard: "0.0.15.255", hosts: "4,094", block: "16 (Oct 3)" },
    { prefix: "/21", mask: "255.255.248.0", wildcard: "0.0.7.255", hosts: "2,046", block: "8 (Oct 3)" },
    { prefix: "/22", mask: "255.255.252.0", wildcard: "0.0.3.255", hosts: "1,022", block: "4 (Oct 3)" },
    { prefix: "/23", mask: "255.255.254.0", wildcard: "0.0.1.255", hosts: "510", block: "2 (Oct 3)" },
    { prefix: "/24", mask: "255.255.255.0", wildcard: "0.0.0.255", hosts: "254", block: "1 (Oct 3)" },
    { prefix: "/25", mask: "255.255.255.128", wildcard: "0.0.0.127", hosts: "126", block: "128 (Oct 4)" },
    { prefix: "/26", mask: "255.255.255.192", wildcard: "0.0.0.63", hosts: "62", block: "64 (Oct 4)" },
    { prefix: "/27", mask: "255.255.255.224", wildcard: "0.0.0.31", hosts: "30", block: "32 (Oct 4)" },
    { prefix: "/28", mask: "255.255.255.240", wildcard: "0.0.0.15", hosts: "14", block: "16 (Oct 4)" },
    { prefix: "/29", mask: "255.255.255.248", wildcard: "0.0.0.7", hosts: "6", block: "8 (Oct 4)" },
    { prefix: "/30", mask: "255.255.255.252", wildcard: "0.0.0.3", hosts: "2", block: "4 (Oct 4)" },
    { prefix: "/31", mask: "255.255.255.254", wildcard: "0.0.0.1", hosts: "2 (P2P RFC3021)", block: "2 (Oct 4)" },
    { prefix: "/32", mask: "255.255.255.255", wildcard: "0.0.0.0", hosts: "1 (Host)", block: "1 (Oct 4)" }
  ],
  adminDistance: [
    { source: "Directly Connected (C)", ad: 0 },
    { source: "Static Route (S)", ad: 1 },
    { source: "External BGP (eBGP)", ad: 20 },
    { source: "Internal EIGRP (D)", ad: 90 },
    { source: "OSPF (O)", ad: 110 },
    { source: "IS-IS (i)", ad: 115 },
    { source: "RIP (R)", ad: 120 },
    { source: "External EIGRP (D EX)", ad: 170 },
    { source: "Internal BGP (iBGP)", ad: 200 },
    { source: "Desconocida / No confiable", ad: 255 }
  ],
  ports: [
    { port: "20 / 21", proto: "TCP", service: "FTP", desc: "Transferencia de archivos (datos / control)" },
    { port: "22", proto: "TCP", service: "SSH / SFTP", desc: "Acceso remoto cifrado seguro" },
    { port: "23", proto: "TCP", service: "Telnet", desc: "Acceso remoto en texto plano (inseguro)" },
    { port: "25", proto: "TCP", service: "SMTP", desc: "Envío de correo electrónico" },
    { port: "53", proto: "UDP/TCP", service: "DNS", desc: "Resolución de nombres (UDP consultas, TCP zonas)" },
    { port: "67 / 68", proto: "UDP", service: "DHCP", desc: "Asignación dinámica IPv4 (67 servidor, 68 cliente)" },
    { port: "69", proto: "UDP", service: "TFTP", desc: "Transferencia trivial de archivos (IOS/configs)" },
    { port: "80", proto: "TCP", service: "HTTP", desc: "Tráfico web sin cifrar" },
    { port: "110", proto: "TCP", service: "POP3", desc: "Recepción de correo" },
    { port: "123", proto: "UDP", service: "NTP", desc: "Sincronización de relojes de red" },
    { port: "161 / 162", proto: "UDP", service: "SNMP", desc: "Monitoreo de red (161 consultas, 162 traps)" },
    { port: "443", proto: "TCP", service: "HTTPS", desc: "Tráfico web cifrado TLS" },
    { port: "514", proto: "UDP", service: "Syslog", desc: "Registro centralizado de eventos" },
    { port: "1812 / 1813", proto: "UDP", service: "RADIUS", desc: "Autenticación y accounting AAA / 802.1X" },
    { port: "5246 / 5247", proto: "UDP", service: "CAPWAP", desc: "Túneles Control (5246) y Datos (5247) WLC-AP" }
  ],
  ipv6Prefixes: [
    { type: "Global Unicast (GUA)", prefix: "2000::/3", scope: "Global (Internet)", notes: "Empieza con 2 o 3 (ej. 2001:db8::/32 documentación)" },
    { type: "Unique Local (ULA)", prefix: "FC00::/7 (FD00::/8)", scope: "Privada / Organización", notes: "Equivalente a RFC 1918 en IPv4" },
    { type: "Link-Local (LLA)", prefix: "FE80::/10", scope: "Enlace local únicamente", notes: "Obligatoria en toda interfaz IPv6, no enrutable" },
    { type: "Multicast", prefix: "FF00::/8", scope: "Grupo Multicast", notes: "FF02::1 nodos, FF02::2 routers, FF02::5/6 OSPF" },
    { type: "Solicited-Node Multicast", prefix: "FF02::1:FF00:0/104", scope: "Enlace local", notes: "Usado por NDP para resolver MAC y DAD" },
    { type: "Loopback", prefix: "::1/128", scope: "Host local", notes: "Equivalente a 127.0.0.1" },
    { type: "Default Route", prefix: "::/0", scope: "Enrutamiento", notes: "Equivalente a 0.0.0.0/0" }
  ],
  wifiStandards: [
    { std: "802.11a", gen: "Wi-Fi 2", band: "5 GHz", maxRate: "54 Mbps", note: "OFDM, sin solapamiento" },
    { std: "802.11b", gen: "Wi-Fi 1", band: "2.4 GHz", maxRate: "11 Mbps", note: "DSSS, obsoleto" },
    { std: "802.11g", gen: "Wi-Fi 3", band: "2.4 GHz", maxRate: "54 Mbps", note: "Compatible con 802.11b" },
    { std: "802.11n", gen: "Wi-Fi 4", band: "2.4 & 5 GHz", maxRate: "600 Mbps", note: "Introduce MIMO y channel bonding 40 MHz" },
    { std: "802.11ac", gen: "Wi-Fi 5", band: "Solo 5 GHz", maxRate: "6.9 Gbps", note: "MU-MIMO downlink, canales 80/160 MHz" },
    { std: "802.11ax", gen: "Wi-Fi 6", band: "2.4 & 5 GHz", maxRate: "9.6 Gbps", note: "OFDMA, alta densidad, BSS Coloring" }
  ]
};
