// CCNA 200-301 Official Cert Guide, Volume 1 (Wendell Odom)
// Exact mapping to CCNA.pdf (PDF Page = Book Page + 54)
window.CCNA_DATA = window.CCNA_DATA || {};

window.CCNA_DATA.PDF_OFFSET = 54;

// Exact Part Review start pages from Contents at a Glance (Vol. 1 & Vol. 2)
window.CCNA_DATA.PART_REVIEW_PAGES = {
  1: 80, 2: 172, 3: 260, 4: 344, 5: 436, 6: 518, 7: 606, 8: 688,
  9: 64, 10: 168, 11: 284, 12: 352, 13: 444
};

window.CCNA_DATA.getChapterPageRange = function (ch) {
  if (!ch) return null;
  const vol = ch.volume || 1;
  const offset = vol === 2 ? (window.CCNA_DATA.PDF_OFFSET_VOL2 || 46) : window.CCNA_DATA.PDF_OFFSET;
  const sameVol = (window.CCNA_DATA.CHAPTERS || []).filter((c) => (c.volume || 1) === vol);
  const idx = sameVol.findIndex((c) => c.id === ch.id);
  const nextCh = idx >= 0 && idx < sameVol.length - 1 ? sameVol[idx + 1] : null;

  let endBook;
  if (nextCh && nextCh.partId === ch.partId) {
    endBook = nextCh.bookPage - 1;
  } else if (window.CCNA_DATA.PART_REVIEW_PAGES[ch.partId]) {
    endBook = window.CCNA_DATA.PART_REVIEW_PAGES[ch.partId] - 1;
  } else if (nextCh) {
    endBook = nextCh.bookPage - 1;
  } else {
    endBook = ch.bookPage + 20;
  }

  const startBook = ch.bookPage;
  const startPdf = startBook + offset;
  const endPdf = endBook + offset;
  const pageCount = Math.max(1, endBook - startBook + 1);
  return { startBook, endBook, startPdf, endPdf, pageCount, vol };
};

window.CCNA_DATA.PARTS = [
  {
    id: 1,
    roman: "I",
    title: "Introduction to Networking",
    titleEs: "Introducción a las Redes",
    bookPage: 11,
    color: "#38bdf8",
    weight: "Fundamentos (20%)",
    description: "Modelos TCP/IP y OSI, encapsulación, LANs Ethernet, cableado UTP/fibra, WANs y fundamentos de enrutamiento IP."
  },
  {
    id: 2,
    roman: "II",
    title: "Implementing Ethernet LANs",
    titleEs: "Implementación de LANs Ethernet",
    bookPage: 83,
    color: "#818cf8",
    weight: "Acceso de Red (20%)",
    description: "Uso del CLI de Cisco IOS, lógica de conmutación (switching), configuración básica de switches, SSH, SVI e interfaces."
  },
  {
    id: 3,
    roman: "III",
    title: "Implementing VLANs and STP",
    titleEs: "Implementación de VLANs y STP",
    bookPage: 175,
    color: "#a78bfa",
    weight: "Acceso de Red",
    description: "VLANs, trunks 802.1Q, VLAN nativa, VLAN de voz, Spanning Tree (802.1D), RSTP (802.1w), PortFast, BPDU Guard y EtherChannel."
  },
  {
    id: 4,
    roman: "IV",
    title: "IPv4 Addressing",
    titleEs: "Direccionamiento IPv4 y Subnetting",
    bookPage: 263,
    color: "#34d399",
    weight: "Conectividad IP (25%)",
    description: "Subnetting IPv4 desde la perspectiva de diseño y análisis, redes classful, máscaras, VLSM y cálculo rápido sin calculadora."
  },
  {
    id: 5,
    roman: "V",
    title: "IPv4 Routing",
    titleEs: "Enrutamiento IPv4",
    bookPage: 347,
    color: "#fbbf24",
    weight: "Conectividad IP",
    description: "Operación de routers Cisco, rutas estáticas y flotantes, Router-on-a-Stick, Switches Capa 3 (SVI/routed ports) y troubleshooting."
  },
  {
    id: 6,
    roman: "VI",
    title: "OSPF",
    titleEs: "Protocolo de Enrutamiento OSPF",
    bookPage: 439,
    color: "#fb923c",
    weight: "Conectividad IP",
    description: "Conceptos Link-State, LSDB, algoritmo SPF, configuración OSPFv2 área única, tipos de red, elección DR/BDR y vecindades."
  },
  {
    id: 7,
    roman: "VII",
    title: "IP Version 6",
    titleEs: "Protocolo IPv6",
    bookPage: 521,
    color: "#f472b6",
    weight: "Conectividad IP",
    description: "Formato y abreviación IPv6, tipos de direcciones (Global Unicast, Link-Local, ULA, Multicast), EUI-64, SLAAC, NDP y enrutamiento IPv6."
  },
  {
    id: 8,
    roman: "VIII",
    title: "Wireless LANs",
    titleEs: "Redes Inalámbricas (WLAN)",
    bookPage: 609,
    color: "#2dd4bf",
    weight: "Acceso de Red",
    description: "Fundamentos RF, estándares 802.11, arquitecturas Cisco (Autónomo, Split-MAC/CAPWAP, WLC), seguridad WPA2/WPA3 y despliegue WLAN."
  }
];

window.CCNA_DATA.CHAPTERS = [
  // PART I
  {
    id: 1,
    partId: 1,
    title: "Introduction to TCP/IP Networking",
    titleEs: "Introducción a las Redes TCP/IP",
    bookPage: 12,
    estMinutes: 45,
    summary: "Establece los fundamentos de las redes modernas comparando el modelo TCP/IP (4/5 capas) con el modelo OSI (7 capas). Explica cómo los protocolos cooperan mediante interacción en la misma capa y capas adyacentes, y detalla el proceso de encapsulación y desencapsulación de datos (Segmento → Paquete → Trama → Bits).",
    keyPoints: [
      "Modelo TCP/IP de 5 capas usado en el libro: Aplicación (5-7), Transporte (4), Red (3), Enlace de Datos (2) y Física (1).",
      "PDU por capa OSI: L4 = Segmento (TCP) / Datagrama (UDP), L3 = Paquete, L2 = Trama (Frame), L1 = Bits.",
      "Encapsulación: en Capa 2 se agrega cabecera (Header) Y cola (Trailer/FCS); las demás capas solo agregan cabeceras.",
      "HTTP (L7), TCP/UDP (L4), IP (L3) y Ethernet (L1-L2) trabajan juntos para entregar páginas web de extremo a extremo.",
      "La recuperación de errores en TCP utiliza números de secuencia y acuses de recibo (ACK) en la capa de transporte."
    ],
    examTips: [
      "Memoriza las 7 capas del modelo OSI en orden (Física, Enlace, Red, Transporte, Sesión, Presentación, Aplicación) y sus PDUs.",
      "El término 'trama' (frame) siempre corresponde a Capa 2; 'paquete' a Capa 3; 'segmento' a Capa 4."
    ],
    commands: []
  },
  {
    id: 2,
    partId: 1,
    title: "Fundamentals of Ethernet LANs",
    titleEs: "Fundamentos de LANs Ethernet",
    bookPage: 32,
    estMinutes: 50,
    summary: "Cubre la familia de estándares IEEE 802.3 Ethernet, los medios físicos (par trenzado UTP y fibra óptica monomodo/multimodo), el pinout de cables directos (straight-through) y cruzados (crossover), el formato de trama Ethernet y las direcciones MAC de 48 bits.",
    keyPoints: [
      "Estándares UTP clave: 10BASE-T (802.3), 100BASE-TX (802.3u), 1000BASE-T (802.3ab, usa los 4 pares), 10GBASE-T (802.3an). Distancia máxima UTP: 100 metros.",
      "Cable directo (Straight-through): pines 1-2 y 3-6 iguales; conecta dispositivos distintos (PC-Switch, Router-Switch). Cable cruzado (Crossover): conecta dispositivos similares (Switch-Switch, Router-Router, PC-Router). Auto-MDIX lo resuelve automáticamente.",
      "Fibra multimodo (MMF): LED/VCSEL, distancias de cientos de metros (ej. 1000BASE-SX). Fibra monomodo (SMF): láser, distancias de kilómetros (ej. 1000BASE-LX, 10GBASE-LR).",
      "Trama Ethernet: Preámbulo (7B) + SFD (1B) + MAC Destino (6B) + MAC Origen (6B) + Tipo/Longitud (2B) + Datos (46-1500B) + FCS (4B).",
      "MAC de 48 bits (6 bytes en hex): OUI (primeros 3 bytes) + Vendor Assigned (últimos 3 bytes). Broadcast: FFFF.FFFF.FFFF.",
      "Full-duplex desactiva CSMA/CD; Half-duplex (hubs) requiere CSMA/CD y genera colisiones."
    ],
    examTips: [
      "1000BASE-T utiliza los 4 pares (8 hilos) transmitiendo y recibiendo simultáneamente en cada par.",
      "Recuerda qué dispositivos transmiten por pines 1-2 (NIC de PC, Router, AP) y cuáles por 3-6 (Switch, Hub)."
    ],
    commands: []
  },
  {
    id: 3,
    partId: 1,
    title: "Fundamentals of WANs and IP Routing",
    titleEs: "Fundamentos de WANs y Enrutamiento IP",
    bookPage: 58,
    estMinutes: 45,
    summary: "Explica las tecnologías WAN tradicionales (líneas arrendadas con HDLC/PPP) y modernas (Ethernet WAN / EoMPLS, acceso a Internet), además de cómo opera el enrutamiento IP salto por salto y el papel de ARP, DNS y ICMP.",
    keyPoints: [
      "Un router al reenviar un paquete IP: 1) Verifica FCS y desencapsula la trama L2, 2) Consulta la tabla de rutas para la IP destino, 3) Encapsula el paquete en una nueva trama L2 con nuevas direcciones MAC.",
      "Las direcciones IP origen y destino NO cambian de extremo a extremo (sin NAT); las direcciones MAC origen y destino SÍ cambian en cada salto (hop).",
      "ARP (Address Resolution Protocol) resuelve una IPv4 conocida a su dirección MAC mediante una solicitud Broadcast (FFFF.FFFF.FFFF) y respuesta Unicast.",
      "Si el host destino está en otra subred, el host origen envía la trama hacia la dirección MAC de su Default Gateway (router).",
      "ICMP (ping) permite probar conectividad Capa 3 mediante mensajes Echo Request y Echo Reply."
    ],
    examTips: [
      "Trampa clásica de examen: los routers NUNCA reenvían broadcasts L2 entre subredes y SIEMPRE reescriben las cabeceras de Capa 2.",
      "Distingue entre HDLC (propietario de Cisco por defecto en enlaces seriales, con campo Type) y PPP."
    ],
    commands: [
      "arp -a  # Ver tabla ARP en PC/host",
      "ping <ip-destino>  # Probar conectividad ICMP"
    ]
  },

  // PART II
  {
    id: 4,
    partId: 2,
    title: "Using the Command-Line Interface",
    titleEs: "Uso de la Interfaz de Línea de Comandos (CLI)",
    bookPage: 84,
    estMinutes: 50,
    summary: "Introduce la arquitectura del sistema operativo Cisco IOS, modos de acceso (Consola, Telnet, SSH), niveles de privilegio (User EXEC, Enable/Privileged EXEC, Global Config y submodos), manejo de archivos de configuración y memoria del dispositivo.",
    keyPoints: [
      "Modos CLI: User EXEC (Switch>), Privileged EXEC (Switch#), Global Config (Switch(config)#), submodos de interfaz/línea/VLAN.",
      "Memoria del switch: RAM (running-config), NVRAM (startup-config), Flash (imagen IOS), ROM (bootstrap/POST).",
      "Ayuda contextual con '?' y autocompletado con Tab. Historial con flechas arriba/abajo o Ctrl+P / Ctrl+N.",
      "Guardar cambios: copy running-config startup-config (o write memory). Borrar configuración: erase startup-config + reload.",
      "Comandos 'debug' muestran eventos en tiempo real; desactívalos con 'undebug all' (o 'u all')."
    ],
    examTips: [
      "Recuerda: 'reload' sin guardar pierde todo lo que está en running-config (RAM).",
      "Para ejecutar comandos show desde modo de configuración usa el prefijo 'do' (ej. do show running-config)."
    ],
    commands: [
      "enable",
      "configure terminal",
      "copy running-config startup-config",
      "show running-config",
      "show startup-config",
      "reload"
    ]
  },
  {
    id: 5,
    partId: 2,
    title: "Analyzing Ethernet LAN Switching",
    titleEs: "Análisis de Conmutación LAN Ethernet",
    bookPage: 106,
    estMinutes: 45,
    summary: "Detalla las tres acciones fundamentales de un switch Ethernet de Capa 2: aprendizaje de direcciones MAC origen, reenvío/filtrado basado en la tabla MAC (CAM) y prevención de bucles mediante STP.",
    keyPoints: [
      "Aprendizaje: el switch SIEMPRE examina la MAC ORIGEN de cada trama entrante para poblar/refrescar la tabla MAC (aging time por defecto: 300 segundos).",
      "Reenvío: el switch examina la MAC DESTINO. Si está en la tabla → reenvía (Forward) solo por ese puerto. Si no está (Unknown Unicast) o es Broadcast/Multicast → inunda (Flood) por todos los puertos de la misma VLAN excepto el puerto de entrada.",
      "Si la MAC destino está en el mismo puerto por donde llegó la trama, el switch la filtra (descarta).",
      "Dominios de colisión: cada puerto de un switch es un dominio de colisión independiente. Dominios de broadcast: todos los puertos de una misma VLAN pertenecen al mismo dominio de broadcast.",
      "Métodos de conmutación interna: Store-and-Forward (verifica FCS completa), Cut-Through (lee solo MAC destino) y Fragment-Free (lee los primeros 64 bytes)."
    ],
    examTips: [
      "Regla de oro del CCNA: el switch APRENDE por MAC ORIGEN y REENVÍA por MAC DESTINO.",
      "Recuerda el comando 'show mac address-table dynamic' y 'clear mac address-table dynamic'."
    ],
    commands: [
      "show mac address-table",
      "show mac address-table dynamic",
      "show mac address-table aging-time",
      "clear mac address-table dynamic"
    ]
  },
  {
    id: 6,
    partId: 2,
    title: "Configuring Basic Switch Management",
    titleEs: "Configuración Básica de Administración de Switch",
    bookPage: 126,
    estMinutes: 55,
    summary: "Enseña a asegurar y administrar un switch Catalyst: contraseñas (console, vty, enable secret), cifrado service password-encryption, SSHv2 con claves RSA, configuración de IP de administración en SVI (interface vlan 1) con ip default-gateway y mensajes de consola/syslog.",
    keyPoints: [
      "Requisitos para SSH en IOS: 1) hostname distinto del defecto, 2) ip domain-name, 3) crypto key generate rsa modulus 1024+, 4) username/secret local, 5) line vty 0 15 → login local + transport input ssh.",
      "enable secret usa hash fuerte (MD5/SHA-256) y siempre prevalece sobre 'enable password'.",
      "service password-encryption ofusca contraseñas en texto plano (tipo 7, débil pero evita lectura directa en show run).",
      "Para administrar el switch remotamente desde otra subred: configurar IP en 'interface vlan X' (no shutdown) Y 'ip default-gateway <ip-router>' en modo global.",
      "logging synchronous evita que los mensajes de consola interrumpan lo que estás escribiendo; exec-timeout controla el cierre por inactividad."
    ],
    examTips: [
      "Un switch de Capa 2 usa 'ip default-gateway' (en modo global) solo para su propio tráfico de administración, no para enrutar tráfico de usuarios.",
      "Con 'login local' en líneas VTY se requieren usuarios creados con 'username <user> secret <pass>'."
    ],
    commands: [
      "hostname SW1",
      "enable secret Cisco123!",
      "ip domain-name ccna.local",
      "crypto key generate rsa modulus 2048",
      "ip ssh version 2",
      "username admin secret Admin123!",
      "line vty 0 15",
      " login local",
      " transport input ssh",
      "interface vlan 1",
      " ip address 192.168.1.2 255.255.255.0",
      " no shutdown",
      "ip default-gateway 192.168.1.1"
    ]
  },
  {
    id: 7,
    partId: 2,
    title: "Configuring and Verifying Switch Interfaces",
    titleEs: "Configuración y Verificación de Interfaces de Switch",
    bookPage: 150,
    estMinutes: 50,
    summary: "Cubre la configuración masiva con interface range, descripciones, velocidad y dúplex, autonegociación IEEE, estados de interfaz (up/up, err-disabled, etc.) y análisis de contadores de errores en Capa 1/2.",
    keyPoints: [
      "Estados de interfaz (Línea / Protocolo): administratively down/down (comando shutdown), down/down (sin señal/cable desconectado), up/down (problema L2 o mismatch), up/up (operativa), err-disabled (apagada por violación como port-security).",
      "Autonegociación: si un extremo tiene speed/duplex fijo (ej. 100/Full) y el otro en auto, el lado 'auto' detecta la velocidad (100) pero cae a HALF-DUPLEX → ¡Duplex Mismatch!",
      "Síntomas de Duplex Mismatch: late collisions y FCS/CRC errors en el lado full-duplex, rendimiento degradado.",
      "Errores clave en 'show interfaces': Runts (<64B), Giants (>1518B), CRC/FCS (cableado/interferencia/colisiones), Late Collisions (duplex mismatch o cable >100m).",
      "Recuperar un puerto err-disabled manualmente: 'shutdown' seguido de 'no shutdown'."
    ],
    examTips: [
      "En el CCNA siempre preguntan qué pasa si un extremo está en 'speed 100 / duplex full' manual y el otro en 'auto': resulta en 100/Half en el lado auto.",
      "'show interfaces status' da una tabla compacta con puerto, nombre, estado, VLAN, dúplex, velocidad y tipo."
    ],
    commands: [
      "interface range GigabitEthernet0/1 - 4",
      " description Puertos de Usuarios",
      " speed 1000",
      " duplex full",
      "show interfaces status",
      "show interfaces GigabitEthernet0/1",
      "show interfaces description"
    ]
  },

  // PART III
  {
    id: 8,
    partId: 3,
    title: "Implementing Ethernet Virtual LANs",
    titleEs: "Implementación de VLANs Ethernet",
    bookPage: 176,
    estMinutes: 60,
    summary: "Explica cómo segmentar dominios de broadcast con VLANs, etiquetado IEEE 802.1Q, VLAN nativa, puertos Access vs Trunk, negociación DTP (Dynamic Trunking Protocol), VLAN de voz y creación/verificación de VLANs.",
    keyPoints: [
      "VLANs separan dominios de broadcast; dispositivos en distintas VLANs requieren un router o switch L3 para comunicarse.",
      "IEEE 802.1Q inserta una etiqueta de 4 bytes en la trama (12 bits para VLAN ID = hasta 4094 VLANs: rango normal 1–1005, extendido 1006–4094).",
      "VLAN Nativa (por defecto VLAN 1): las tramas de esta VLAN viajan SIN etiqueta (untagged) en un enlace trunk 802.1Q. Debe coincidir en ambos extremos del trunk.",
      "DTP: dynamic auto + dynamic auto = Access (NO forma trunk). dynamic desirable + auto = Trunk. Buena práctica: 'switchport mode trunk' + 'switchport nonegotiate'.",
      "Puerto con teléfono IP + PC: 'switchport mode access', 'switchport access vlan <datos>', 'switchport voice vlan <voz>'.",
      "VLANs 1, 1002–1005 existen por defecto y no pueden eliminarse. Las VLANs de rango normal se guardan en flash:vlan.dat."
    ],
    examTips: [
      "¡Clásico del examen! Si un trunk no permite la VLAN X ('switchport trunk allowed vlan ...') o la VLAN X no existe en la base de datos local, ese tráfico se descarta.",
      "Verifica trunks con 'show interfaces trunk' y puertos access con 'show vlan brief'."
    ],
    commands: [
      "vlan 10",
      " name VENTAS",
      "interface Gi0/1",
      " switchport mode access",
      " switchport access vlan 10",
      " switchport voice vlan 20",
      "interface Gi0/24",
      " switchport trunk encapsulation dot1q",
      " switchport mode trunk",
      " switchport trunk native vlan 99",
      " switchport trunk allowed vlan 10,20,99",
      "show vlan brief",
      "show interfaces trunk"
    ]
  },
  {
    id: 9,
    partId: 3,
    title: "Spanning Tree Protocol Concepts",
    titleEs: "Conceptos de Spanning Tree Protocol (STP)",
    bookPage: 210,
    estMinutes: 65,
    summary: "Analiza por qué ocurren tormentas de broadcast y corrupción de tablas MAC en topologías con enlaces redundantes, y explica en detalle el algoritmo STP (802.1D) y RSTP (802.1w): elección de Root Bridge, Root Ports, Designated Ports y estados de puerto.",
    keyPoints: [
      "Sin STP, los enlaces redundantes causan: 1) Tormentas de broadcast, 2) Inestabilidad de tabla MAC, 3) Tramas duplicadas.",
      "Elección de Root Bridge: el menor Bridge ID (BID = Prioridad [defecto 32768 + VLAN ID] + MAC del switch).",
      "Root Port (RP): uno por cada switch NO-root; es el puerto con el menor Root Path Cost hacia el Root Bridge. Desempates: 1) menor BID vecino, 2) menor Port Priority vecino, 3) menor número de puerto vecino.",
      "Designated Port (DP): uno por cada segmento de red (el switch con menor costo al Root en ese segmento). Todos los puertos del Root Bridge son DP.",
      "Costos STP clásicos: 10 Mbps = 100, 100 Mbps = 19, 1 Gbps = 4, 10 Gbps = 2.",
      "Estados 802.1D: Blocking → Listening (15s) → Learning (15s) → Forwarding (total 30-50s). Estados RSTP (802.1w): Discarding → Learning → Forwarding (convergencia en ~1-2s).",
      "Roles de puerto RSTP: Root, Designated, Alternate (respaldo del RP) y Backup (respaldo de un DP en segmento compartido)."
    ],
    examTips: [
      "Recuerda el desempate de Root Port: SIEMPRE mira el Port ID del SWITCH VECINO (upstream), no el número de puerto local.",
      "PortFast salta directo a Forwarding en puertos hacia hosts finales; BPDU Guard deshabilita (err-disabled) un puerto PortFast si recibe una BPDU."
    ],
    commands: [
      "show spanning-tree",
      "show spanning-tree vlan 10",
      "show spanning-tree root"
    ]
  },
  {
    id: 10,
    partId: 3,
    title: "RSTP and EtherChannel Configuration",
    titleEs: "Configuración de RSTP y EtherChannel",
    bookPage: 238,
    estMinutes: 55,
    summary: "Enseña a configurar Rapid PVST+, controlar el Root Bridge (root primary/secondary y priority), habilitar PortFast y BPDU Guard, y agrupar múltiples enlaces físicos en un único enlace lógico con EtherChannel (LACP, PAgP y estático).",
    keyPoints: [
      "Habilitar Rapid PVST+: 'spanning-tree mode rapid-pvst'. La prioridad debe ser múltiplo de 4096 (0, 4096, 8192... 61440).",
      "'spanning-tree vlan X root primary' ajusta automáticamente la prioridad a 24576 (o 4096 menos que el Root actual); 'root secondary' la fija en 28672.",
      "EtherChannel agrupa hasta 8 enlaces físicos en un Port-Channel lógico para sumar ancho de banda, dar redundancia y evitar que STP bloquee enlaces.",
      "Protocolos de EtherChannel: LACP (IEEE 802.3ad: active/passive), PAgP (Cisco: desirable/auto), Estático (on/on). ¡Active+Active o Active+Passive forman LACP; Passive+Passive NO!",
      "Requisitos para formar EtherChannel: mismos speed, duplex, modo (access/trunk), VLAN de acceso o VLAN nativa/permitidas en ambos extremos.",
      "Balanceo de carga EtherChannel: configurable con 'port-channel load-balance' (src-mac, dst-ip, src-dst-ip, etc.)."
    ],
    examTips: [
      "En EtherChannel L3 (routed), los puertos físicos llevan 'no switchport' y la dirección IP se configura únicamente en 'interface port-channel X'.",
      "Verifica el estado con 'show etherchannel summary': (SU) = Layer 2 Up, (RU) = Layer 3 Up, (P) = Bundled in port-channel."
    ],
    commands: [
      "spanning-tree mode rapid-pvst",
      "spanning-tree vlan 10 root primary",
      "spanning-tree portfast default",
      "spanning-tree portfast bpduguard default",
      "interface range Gi0/1 - 2",
      " channel-group 1 mode active",
      "show etherchannel summary",
      "show spanning-tree summary"
    ]
  },

  // PART IV
  {
    id: 11,
    partId: 4,
    title: "Perspectives on IPv4 Subnetting",
    titleEs: "Perspectivas del Subnetting IPv4",
    bookPage: 264,
    estMinutes: 50,
    summary: "Introduce la lógica del subnetting IPv4 separando la fase de diseño (cuántas subredes y hosts se necesitan) de la fase de operación/análisis. Muestra cómo elegir la máscara adecuada usando potencias de 2.",
    keyPoints: [
      "Una dirección IPv4 tiene 32 bits divididos en 3 partes cuando hay subnetting: Red (N) + Subred (S) + Host (H).",
      "Fórmula de subredes: 2^S ≥ subredes requeridas. Fórmula de hosts utilizables por subred: 2^H - 2 ≥ hosts requeridos.",
      "En cada subred se reservan 2 direcciones: la primera (ID de Subred) y la última (Dirección de Broadcast de subred).",
      "Direcciones privadas RFC 1918: Clase A (10.0.0.0/8), Clase B (172.16.0.0/12 → 172.16–172.31), Clase C (192.168.0.0/16).",
      "VLSM (Variable Length Subnet Mask) permite usar diferentes longitudes de máscara dentro de la misma red classful para evitar desperdiciar IPs (ej. /30 en enlaces punto a punto)."
    ],
    examTips: [
      "Para enlaces punto a punto entre routers: /30 da 2 hosts utilizables (2^2 - 2 = 2); /31 también se usa en RFC 3021, pero en CCNA /30 es el estándar clásico.",
      "Memoriza las potencias de 2 hasta 2^12 (4096) para resolver preguntas en menos de 20 segundos."
    ],
    commands: []
  },
  {
    id: 12,
    partId: 4,
    title: "Analyzing Classful IPv4 Networks",
    titleEs: "Análisis de Redes IPv4 con Clase (Classful)",
    bookPage: 288,
    estMinutes: 40,
    summary: "Detalla las reglas de las Clases A, B y C, cómo identificar la clase a partir del primer octeto, las máscaras por defecto (/8, /16, /24), direcciones reservadas (0.x, 127.x loopback) y cálculo de redes y hosts.",
    keyPoints: [
      "Clase A: primer octeto 1–126 (127 reservado para loopback), máscara /8 (255.0.0.0), 16,777,214 hosts por red.",
      "Clase B: primer octeto 128–191, máscara /16 (255.255.0.0), 65,534 hosts por red.",
      "Clase C: primer octeto 192–223, máscara /24 (255.255.255.0), 254 hosts por red.",
      "Clase D: 224–239 (Multicast, ej. OSPF 224.0.0.5/6). Clase E: 240–255 (Experimental).",
      "APIPA / Link-Local IPv4: 169.254.0.0/16 (asignada automáticamente cuando falla DHCP)."
    ],
    examTips: [
      "Ojo con 127.0.0.0/8: NO es Clase A utilizable (es loopback). 0.0.0.0/8 tampoco es asignable a hosts.",
      "Cuando una pregunta menciona una red classful sin subnetear, el número de bits de red N siempre es 8, 16 o 24."
    ],
    commands: []
  },
  {
    id: 13,
    partId: 4,
    title: "Analyzing Subnet Masks",
    titleEs: "Análisis de Máscaras de Subred",
    bookPage: 302,
    estMinutes: 45,
    summary: "Enseña a convertir fluidamente entre notación prefijo (CIDR /P), máscara decimal punteada (DDN) y formato binario, así como determinar cuántos bits son de red, subred y host.",
    keyPoints: [
      "Solo existen 9 valores válidos en un octeto de máscara de subred: 0, 128, 192, 224, 240, 248, 252, 254, 255.",
      "Equivalencia de bits en el octeto interesante: 1 bit=128, 2=192, 3=224, 4=240, 5=248, 6=252, 7=254, 8=255.",
      "Ejemplo: /26 = 24 + 2 bits → 255.255.255.192 (6 bits de host → 62 hosts útiles). /20 = 16 + 4 bits → 255.255.240.0.",
      "Relación clave: P (prefijo) = N (red) + S (subred), y H (hosts) = 32 - P.",
      "Máscara Wildcard = 255.255.255.255 - Máscara de Subred (ej. para /26 [255.255.255.192] la wildcard es 0.0.0.63)."
    ],
    examTips: [
      "Usa nuestro Laboratorio de Subnetting integrado para practicar la conversión /CIDR ↔ DDN hasta hacerla mentalmente en 5 segundos."
    ],
    commands: []
  },
  {
    id: 14,
    partId: 4,
    title: "Analyzing Existing Subnets",
    titleEs: "Análisis de Subredes Existentes",
    bookPage: 320,
    estMinutes: 60,
    summary: "Presenta el método más importante para el examen CCNA: dada una IP y una máscara, hallar en segundos el ID de Subred, el primer host, el último host y la dirección de Broadcast mediante el 'Número Mágico' (Magic Number = 256 - octeto interesante).",
    keyPoints: [
      "Paso 1: Identifica el 'octeto interesante' (el único octeto de la máscara que NO es ni 0 ni 255).",
      "Paso 2: Calcula el Número Mágico = 256 - (valor del octeto interesante de la máscara).",
      "Paso 3: Los múltiplos del Número Mágico (0, M, 2M, 3M...) marcan el inicio de cada subred en ese octeto.",
      "Paso 4: El ID de subred usa el múltiplo ≤ al valor del octeto de la IP (los octetos a la derecha van a 0).",
      "Paso 5: El Broadcast es (siguiente múltiplo - 1) en el octeto interesante, y 255 en los octetos a la derecha.",
      "Primer host = ID de subred + 1; Último host = Broadcast - 1."
    ],
    examTips: [
      "Ejemplo rápido: 172.16.75.40 /20 (255.255.240.0). Octeto interesante: 3er octeto (240). Magic = 256 - 240 = 16. Múltiplos: 0,16,32,48,64,80. 75 cae en [64..79] → Subred: 172.16.64.0, Broadcast: 172.16.79.255.",
      "Verifica siempre que dos dispositivos en la misma LAN estén en el mismo rango [Subred .. Broadcast] y nunca usen la dirección de subred ni de broadcast como IP de host."
    ],
    commands: []
  },

  // PART V
  {
    id: 15,
    partId: 5,
    title: "Operating Cisco Routers",
    titleEs: "Operación de Routers Cisco",
    bookPage: 348,
    estMinutes: 45,
    summary: "Explica el hardware de routers Cisco ISR, interfaces Ethernet y seriales, diferencias clave con switches (las interfaces de router inician en 'administratively down'), configuración de direcciones IPv4 y comandos esenciales de verificación.",
    keyPoints: [
      "A diferencia de los switches (puertos 'no shutdown' por defecto), las interfaces de un router Cisco están 'shutdown' (administratively down) por defecto.",
      "Al configurar una IP y habilitar ('no shutdown') una interfaz de router, IOS crea automáticamente 2 entradas en la tabla de rutas: C (Connected - la subred) y L (Local - la IP /32 exacta de la interfaz).",
      "Un router no puede tener dos interfaces activas con IPs pertenecientes a la misma subred (IOS muestra error 'overlaps').",
      "Comandos clave de diagnóstico: 'show ip interface brief', 'show interfaces', 'show ip route', 'show protocols'.",
      "La tabla de rutas usa coincidencia de prefijo más largo (Longest Prefix Match) siempre antes que cualquier otra métrica."
    ],
    examTips: [
      "Regla inviolable de enrutamiento: Longest Prefix Match SIEMPRE gana (ej. una ruta /26 siempre le gana a una /24 sin importar la Distancia Administrativa).",
      "Las rutas 'L' (/32) aparecieron en IOS 15+ y representan la dirección IP local de la propia interfaz del router."
    ],
    commands: [
      "interface GigabitEthernet0/0",
      " ip address 10.1.1.1 255.255.255.0",
      " no shutdown",
      "show ip interface brief",
      "show ip route",
      "show ip route connected"
    ]
  },
  {
    id: 16,
    partId: 5,
    title: "Configuring IPv4 Addresses and Static Routes",
    titleEs: "Configuración de IPv4 y Rutas Estáticas",
    bookPage: 366,
    estMinutes: 55,
    summary: "Profundiza en el enrutamiento estático IPv4: rutas de red, rutas de host (/32), ruta por defecto (0.0.0.0 0.0.0.0), rutas estáticas flotantes (respaldo con mayor Distancia Administrativa) y verificación del proceso de reenvío.",
    keyPoints: [
      "Sintaxis: 'ip route <red-destino> <máscara> {<ip-siguiente-salto> | <interfaz-salida>} [distancia-admin]'.",
      "Distancia Administrativa (AD) por defecto: Connected = 0, Static = 1, eBGP = 20, EIGRP = 90, OSPF = 110, RIP = 120.",
      "Ruta Estática Flotante: se configura con una AD mayor que la ruta principal (ej. AD 130 > OSPF 110) para entrar en la tabla solo si la ruta principal falla.",
      "Ruta estática por defecto (Gateway of Last Resort): 'ip route 0.0.0.0 0.0.0.0 <next-hop>'.",
      "Una ruta estática con 'next-hop' solo aparece en 'show ip route' si el router sabe cómo alcanzar ese next-hop (una interfaz saliente up/up)."
    ],
    examTips: [
      "En interfaces multiacceso (Ethernet), prefiere especificar la IP del next-hop (o ambos: interfaz + next-hop) para evitar problemas de Proxy ARP.",
      "Para eliminar una ruta estática, usa 'no ip route ...' exactamente con los mismos parámetros."
    ],
    commands: [
      "ip route 192.168.20.0 255.255.255.0 10.0.0.2",
      "ip route 0.0.0.0 0.0.0.0 203.0.113.1",
      "ip route 192.168.20.0 255.255.255.0 10.0.1.2 130",
      "show ip route static"
    ]
  },
  {
    id: 17,
    partId: 5,
    title: "IP Routing in the LAN",
    titleEs: "Enrutamiento IP en la LAN (Inter-VLAN)",
    bookPage: 392,
    estMinutes: 55,
    summary: "Cubre las tres formas de realizar enrutamiento entre VLANs (Inter-VLAN Routing): interfaces físicas separadas, Router-on-a-Stick (ROAS con subinterfaces 802.1Q) y Switches Multicapa (Capa 3) mediante SVIs y puertos enrutados (no switchport).",
    keyPoints: [
      "Router-on-a-Stick (ROAS): un enlace trunk entre switch y router; en el router se crean subinterfaces (ej. Gi0/0.10) con 'encapsulation dot1Q 10' e 'ip address ...'. La interfaz física padre debe llevar 'no shutdown' (sin IP).",
      "Para la VLAN nativa en ROAS: 'encapsulation dot1Q <vlan> native' (o configurar la IP en la interfaz física padre).",
      "Switch Capa 3 (Multicapa): requiere 'ip routing' en modo global para habilitar el enrutamiento IPv4.",
      "SVI (Switch Virtual Interface): 'interface vlan 10' + 'ip address ...' + 'no shutdown'. Para estar up/up: la VLAN debe existir en la base de datos, no estar shutdown y tener al menos un puerto access o trunk en estado Forwarding.",
      "Puerto enrutado en Switch L3: 'no switchport' convierte el puerto en interfaz de router (se le asigna IP directamente)."
    ],
    examTips: [
      "Error típico en ROAS: olvidar 'no shutdown' en la interfaz física Gi0/0 o equivocar el número de VLAN en 'encapsulation dot1Q X' (el número de subinterfaz .X NO necesita coincidir, aunque es buena práctica).",
      "Error típico en Switch L3: configurar SVIs pero olvidar el comando global 'ip routing'."
    ],
    commands: [
      "interface Gi0/0",
      " no shutdown",
      "interface Gi0/0.10",
      " encapsulation dot1Q 10",
      " ip address 192.168.10.1 255.255.255.0",
      "ip routing",
      "interface vlan 10",
      " ip address 192.168.10.1 255.255.255.0",
      " no shutdown",
      "interface Gi0/24",
      " no switchport",
      " ip address 10.1.1.2 255.255.255.252"
    ]
  },
  {
    id: 18,
    partId: 5,
    title: "Troubleshooting IPv4 Routing",
    titleEs: "Resolución de Problemas de Enrutamiento IPv4",
    bookPage: 418,
    estMinutes: 45,
    summary: "Enseña metodologías estructuradas de diagnóstico con ping, ping extendido y traceroute, identificando fallas de configuración en hosts (IP, máscara, gateway), routers (tablas de rutas, rutas de retorno faltantes) y enlaces.",
    keyPoints: [
      "Enfoque sistemático: 1) Verificar configuración del host (IP, máscara, default gateway), 2) Ping al gateway local, 3) Ping al destino o traceroute para aislar el salto exacto que falla.",
      "Traceroute funciona enviando paquetes con TTL=1, TTL=2, TTL=3... Cada router decrementa TTL a 0 y responde con ICMP Time Exceeded.",
      "Ping extendido (ejecutar 'ping' sin argumentos en modo privilegiado) permite elegir la IP de origen para probar rutas de retorno.",
      "Causa muy frecuente en examen: el paquete llega al destino pero falla la RUTA DE RETORNO (asymmetric/missing return route).",
      "Códigos de ping IOS: '!' éxito, '.' timeout, 'U' destino inalcanzable."
    ],
    examTips: [
      "Si PC1 puede hacer ping a su gateway R1, pero no a PC2 detrás de R2, revisa primero las rutas en R1 hacia la red de PC2 Y luego las rutas en R2 de regreso hacia la red de PC1."
    ],
    commands: [
      "ping 10.2.2.1 source 10.1.1.1",
      "traceroute 10.2.2.1",
      "show ip arp",
      "show ip route 10.2.2.1"
    ]
  },

  // PART VI
  {
    id: 19,
    partId: 6,
    title: "Understanding OSPF Concepts",
    titleEs: "Conceptos de OSPF",
    bookPage: 440,
    estMinutes: 55,
    summary: "Explica el funcionamiento interno de OSPFv2 como protocolo de estado de enlace (Link-State): vecinos, intercambio de LSAs, base de datos LSDB, ejecución del algoritmo SPF de Dijkstra, áreas (Area 0 backbone), DR/BDR y cálculo de costo.",
    keyPoints: [
      "OSPFv2 (IPv4) usa protocolo IP número 89, Distancia Administrativa 110 y direcciones multicast 224.0.0.5 (AllSPFRouters) y 224.0.0.6 (AllDRouters).",
      "Fases de vecindad OSPF: Down → Init → 2-Way (aquí se eligen DR/BDR) → ExStart → Exchange → Loading → Full.",
      "En redes multiacceso (Ethernet), los DROTHER solo llegan a estado FULL con el DR y el BDR; entre DROTHER permanecen en estado 2-WAY (¡esto es normal!).",
      "Elección de DR/BDR: 1) Mayor OSPF Interface Priority (defecto 1; prioridad 0 = nunca participa), 2) Mayor Router ID (RID). NO es preemptivo (un router nuevo con mayor prioridad no quita al DR actual hasta que el DR falle o se reinicie el proceso).",
      "Métrica OSPF (Cost) = Reference Bandwidth / Interface Bandwidth. Por defecto Reference BW = 100 Mbps (¡así que FastEthernet, Gigabit y 10G tienen costo 1 si no se cambia auto-cost reference-bandwidth!)."
    ],
    examTips: [
      "Todos los routers de una misma área OSPF tienen EXACTAMENTE la misma LSDB (mapa topológico), pero cada uno calcula su propia tabla de rutas desde su perspectiva.",
      "Un Router ABR (Area Border Router) conecta el Área 0 (backbone) con otras áreas."
    ],
    commands: [
      "show ip ospf neighbor",
      "show ip ospf database",
      "show ip ospf interface brief"
    ]
  },
  {
    id: 20,
    partId: 6,
    title: "Implementing OSPF",
    titleEs: "Implementación de OSPFv2",
    bookPage: 468,
    estMinutes: 60,
    summary: "Cubre los dos métodos de configuración de OSPFv2 (comando 'network' con wildcard mask y habilitación directa por interfaz 'ip ospf <pid> area <id>'), selección del Router ID, interfaces pasivas, propagación de ruta por defecto y ajuste de costos.",
    keyPoints: [
      "Orden de selección del OSPF Router ID (RID): 1) Manual ('router-id X.X.X.X'), 2) IP más alta de interfaz Loopback activa, 3) IP más alta de interfaz física activa (up/up).",
      "El Process ID ('router ospf 1') es SOLO localmente significativo (no tiene que coincidir entre routers vecinos).",
      "El Area ID SÍ debe coincidir entre vecinos (en CCNA 200-301 se evalúa principalmente Single-Area OSPF en Area 0).",
      "Interfaces pasivas ('passive-interface Gi0/1'): siguen anunciando su subred en OSPF, pero dejan de enviar/procesar Hellos por ese puerto (seguridad en LANs de usuarios).",
      "Inyectar ruta por defecto en OSPF: 'default-information originate' (requiere tener ya una ruta 0.0.0.0/0, o usar 'always' para anunciarla sin tenerla).",
      "Ajustar ancho de banda de referencia (ej. a 10 Gbps en todos los routers): 'auto-cost reference-bandwidth 10000' (en Mbps)."
    ],
    examTips: [
      "Si cambias el Router ID después de que OSPF ya arrancó, debes ejecutar 'clear ip ospf process' (o reiniciar) para que tome efecto.",
      "También puedes fijar el costo manualmente por interfaz con 'ip ospf cost <valor>'."
    ],
    commands: [
      "router ospf 1",
      " router-id 1.1.1.1",
      " network 10.1.1.0 0.0.0.255 area 0",
      " passive-interface GigabitEthernet0/1",
      " auto-cost reference-bandwidth 10000",
      " default-information originate",
      "interface GigabitEthernet0/0",
      " ip ospf 1 area 0",
      " ip ospf cost 10",
      "show ip protocols"
    ]
  },
  {
    id: 21,
    partId: 6,
    title: "OSPF Network Types and Neighbors",
    titleEs: "Tipos de Red OSPF y Solución de Vecindades",
    bookPage: 498,
    estMinutes: 50,
    summary: "Analiza los tipos de red OSPF (Broadcast y Point-to-Point), temporizadores Hello/Dead, el efecto de 'ip ospf network point-to-point' en enlaces Ethernet entre dos routers y la lista completa de requisitos para formar vecindad.",
    keyPoints: [
      "Tipo Broadcast (por defecto en Ethernet): Hello = 10s, Dead = 40s, SÍ elige DR/BDR.",
      "Tipo Point-to-Point (por defecto en seriales; configurable en Ethernet con 'ip ospf network point-to-point'): Hello = 10s, Dead = 40s, NO elige DR/BDR (convergencia más rápida).",
      "Requisitos OBLIGATORIOS para formar vecindad OSPF: 1) Misma subred/máscara, 2) Mismo Area ID, 3) Mismos temporizadores Hello y Dead, 4) Misma autenticación (si se usa), 5) Router IDs ÚNICOS, 6) Ninguna interfaz en passive-interface, 7) Mismo MTU (para llegar a Full, si no se queda en ExStart/Exchange).",
      "Si un extremo es Broadcast y el otro Point-to-Point: pueden llegar a estado FULL, ¡pero NO instalarán rutas correctamente en la tabla!"
    ],
    examTips: [
      "Checklist mental para troubleshooting OSPF: Máscara, Área, Hello/Dead, Auth, RID duplicado, Passive-interface, MTU y tipo de red.",
      "En 'show ip ospf neighbor', ver 'FULL/ -' indica enlace Point-to-Point (sin DR/BDR)."
    ],
    commands: [
      "interface GigabitEthernet0/0",
      " ip ospf network point-to-point",
      " ip ospf priority 255",
      " ip ospf hello-interval 10",
      " ip ospf dead-interval 40",
      "show ip ospf interface GigabitEthernet0/0"
    ]
  },

  // PART VII
  {
    id: 22,
    partId: 7,
    title: "Fundamentals of IP Version 6",
    titleEs: "Fundamentos de IPv6",
    bookPage: 522,
    estMinutes: 45,
    summary: "Explica la necesidad de IPv6 ante el agotamiento de IPv4, la estructura de 128 bits en notación hexadecimal, las reglas de abreviación y expansión de direcciones, y el encabezado simplificado de 40 bytes.",
    keyPoints: [
      "IPv6 tiene 128 bits: 8 hextetos de 16 bits (4 dígitos hexadecimales cada uno) separados por dos puntos (:).",
      "Regla 1 de abreviación: omitir ceros a la izquierda dentro de cada hexteto (0042 → 42; 0000 → 0).",
      "Regla 2 de abreviación: reemplazar UNA sola secuencia contigua de hextetos de ceros por '::' (NUNCA usar '::' dos veces en la misma dirección).",
      "IPv6 elimina las direcciones de Broadcast; en su lugar usa direcciones Multicast y Anycast.",
      "Cabecera IPv6 fija de 40 bytes (sin checksum en L3, sin fragmentación por routers intermedios; Hop Limit reemplaza a TTL)."
    ],
    examTips: [
      "Practica la abreviación y expansión en nuestro Laboratorio IPv6: una trampa clásica es una dirección con dos '::', la cual siempre es INVÁLIDA."
    ],
    commands: []
  },
  {
    id: 23,
    partId: 7,
    title: "IPv6 Addressing and Subnetting",
    titleEs: "Direccionamiento y Subnetting IPv6",
    bookPage: 540,
    estMinutes: 50,
    summary: "Detalla la estructura jerárquica del direccionamiento IPv6 (Global Routing Prefix /48 + Subnet ID 16 bits = /64 + Interface ID 64 bits), los tipos de direcciones (Global Unicast, Unique Local, Link-Local, Multicast, Anycast) y subnetting hexadecimal.",
    keyPoints: [
      "Global Unicast (GUA): prefijo 2000::/3 (empiezan por 2 o 3). Enrutables globalmente en Internet.",
      "Unique Local (ULA): prefijo FC00::/7 (en la práctica FD00::/8). Equivalente a las IPs privadas de IPv4.",
      "Link-Local (LLA): prefijo FE80::/10 (generalmente FE80::/64). Obligatoria en toda interfaz IPv6, válida solo en el enlace local (no enrutable), usada como next-hop y para protocolos de enrutamiento.",
      "Multicast: FF00::/8. Claves: FF02::1 (todos los nodos), FF02::2 (todos los routers), FF02::5/6 (OSPFv3), FF02::1:FFxx:xxxx (Solicited-Node).",
      "Loopback IPv6: ::1/128. Dirección sin especificar: ::/128. Ruta por defecto: ::/0.",
      "Subnetting estándar: prefijo /48 de empresa → 16 bits de Subnet ID → 65,536 subredes /64."
    ],
    examTips: [
      "En IPv6, casi todas las LANs usan prefijo /64 para permitir SLAAC y EUI-64.",
      "Anycast usa el mismo formato que una dirección Unicast, asignada a múltiples servidores para responder desde el más cercano."
    ],
    commands: []
  },
  {
    id: 24,
    partId: 7,
    title: "Implementing IPv6 Addressing on Routers",
    titleEs: "Implementación de Direccionamiento IPv6 en Routers",
    bookPage: 554,
    estMinutes: 55,
    summary: "Enseña a habilitar el enrutamiento IPv6 en routers Cisco ('ipv6 unicast-routing'), configurar direcciones estáticas, EUI-64, Link-Local manuales, y explica cómo funcionan NDP (Neighbor Discovery Protocol), RS/RA, SLAAC, DAD y DHCPv6.",
    keyPoints: [
      "Comando obligatorio en routers para reenviar paquetes IPv6 y enviar Router Advertisements (RA): 'ipv6 unicast-routing'.",
      "Algoritmo EUI-64 (convertir MAC de 48 bits en Interface ID de 64 bits): 1) Dividir la MAC a la mitad e insertar 'FFFE' en el centro, 2) Invertir el 7º bit (bit U/L) del primer byte.",
      "NDP (sobre ICMPv6) reemplaza a ARP usando Neighbor Solicitation (NS) al multicast Solicited-Node y Neighbor Advertisement (NA).",
      "SLAAC: el host envía Router Solicitation (RS a FF02::2), recibe Router Advertisement (RA) con prefijo /64 y gateway Link-Local, y genera su propia IP + verifica unicidad con DAD (Duplicate Address Detection).",
      "DHCPv6 Stateless (bandera O=1): SLAAC da IP y gateway, DHCPv6 entrega DNS. DHCPv6 Stateful (bandera M=1): DHCPv6 asigna IP y DNS."
    ],
    examTips: [
      "Truco rápido para el 7º bit en EUI-64: cambia el segundo dígito hexadecimal usando pares XOR 2 → 0↔2, 1↔3, 4↔6, 5↔7, 8↔A, 9↔B, C↔E, D↔F.",
      "Usa 'show ipv6 interface brief' para ver tanto la Link-Local (FE80::) como la Global Unicast en cada interfaz."
    ],
    commands: [
      "ipv6 unicast-routing",
      "interface GigabitEthernet0/0",
      " ipv6 address 2001:db8:1:1::1/64",
      " ipv6 address 2001:db8:1:2::/64 eui-64",
      " ipv6 address fe80::1 link-local",
      " no shutdown",
      "show ipv6 interface brief",
      "show ipv6 neighbors"
    ]
  },
  {
    id: 25,
    partId: 7,
    title: "Implementing IPv6 Routing",
    titleEs: "Implementación de Enrutamiento IPv6",
    bookPage: 580,
    estMinutes: 50,
    summary: "Cubre rutas conectadas, locales (/128) y rutas estáticas IPv6 (de red, de host /128, ruta por defecto ::/0 y flotantes), incluyendo el requisito especial cuando se usa una dirección Link-Local como siguiente salto.",
    keyPoints: [
      "Sintaxis ruta estática IPv6: 'ipv6 route <prefijo>/<len> {<next-hop> | <interfaz> <next-hop-link-local>} [AD]'.",
      "Regla CRÍTICA: si usas una dirección Link-Local (FE80::...) como next-hop, DEBES especificar también la interfaz de salida local (porque FE80:: puede repetirse en distintos enlaces).",
      "Ruta por defecto IPv6: 'ipv6 route ::/0 <next-hop>'.",
      "En 'show ipv6 route', las rutas locales de interfaz tienen prefijo /128 (equivalente al /32 en IPv4) y siempre aparece FF00::/8.",
      "Troubleshooting IPv6: verificar 'ipv6 unicast-routing', prefijo correcto, estado up/up y pruebas con 'ping ipv6'."
    ],
    examTips: [
      "Pregunta muy frecuente: 'ipv6 route 2001:db8:2::/64 fe80::2' sin especificar la interfaz saliente (ej. Gi0/0) dará error de sintaxis en Cisco IOS."
    ],
    commands: [
      "ipv6 route 2001:db8:2::/64 2001:db8:12::2",
      "ipv6 route 2001:db8:3::/64 GigabitEthernet0/0 fe80::2",
      "ipv6 route ::/0 GigabitEthernet0/1 fe80::1",
      "show ipv6 route",
      "show ipv6 route static"
    ]
  },

  // PART VIII
  {
    id: 26,
    partId: 8,
    title: "Fundamentals of Wireless Networks",
    titleEs: "Fundamentos de Redes Inalámbricas",
    bookPage: 610,
    estMinutes: 55,
    summary: "Introduce las redes Wi-Fi IEEE 802.11: acceso al medio half-duplex CSMA/CA, topologías (IBSS/Ad-Hoc, BSS, ESS, BSSID, SSID), frecuencias 2.4 GHz y 5 GHz, canales no solapados y evolución de estándares hasta 802.11ax (Wi-Fi 6).",
    keyPoints: [
      "Wi-Fi es Half-Duplex y usa CSMA/CA (Collision Avoidance), no CSMA/CD.",
      "Terminología: BSS (un AP + clientes), BSSID (MAC de la radio del AP), SSID (nombre de la red), ESS (múltiples APs con mismo SSID para roaming).",
      "Banda 2.4 GHz: solo 3 canales no solapados de 20 MHz → canales 1, 6 y 11. Más alcance/penetración, pero más interferencia.",
      "Banda 5 GHz: más de 20 canales no solapados, mayor ancho de banda (channel bonding 40/80/160 MHz), menor alcance.",
      "Estándares clave: 802.11a (5GHz, 54M), 802.11b (2.4GHz, 11M), 802.11g (2.4GHz, 54M), 802.11n/Wi-Fi 4 (2.4/5GHz, MIMO), 802.11ac/Wi-Fi 5 (solo 5GHz, MU-MIMO), 802.11ax/Wi-Fi 6 (2.4 y 5GHz, OFDMA)."
    ],
    examTips: [
      "802.11ac (Wi-Fi 5) trabaja ÚNICAMENTE en 5 GHz; 802.11n (Wi-Fi 4) y 802.11ax (Wi-Fi 6) trabajan en AMBAS bandas (2.4 y 5 GHz).",
      "Canales no solapados en 2.4 GHz: 1, 6 y 11 (memorízalo sí o sí)."
    ],
    commands: []
  },
  {
    id: 27,
    partId: 8,
    title: "Analyzing Cisco Wireless Architectures",
    titleEs: "Análisis de Arquitecturas Inalámbricas Cisco",
    bookPage: 632,
    estMinutes: 50,
    summary: "Compara APs autónomos frente a la arquitectura centralizada Split-MAC con WLC (Wireless LAN Controller) y túneles CAPWAP, modos de operación de APs Lightweight (Local, FlexConnect, Monitor, Sniffer, Rogue Detector) y modelos de despliegue WLC.",
    keyPoints: [
      "AP Autónomo: autogestionado individualmente, mapea cada SSID a una VLAN en un enlace trunk del switch.",
      "Arquitectura Split-MAC (Lightweight AP + WLC): el AP maneja funciones en tiempo real (beacons, ACK, cifrado) y el WLC maneja gestión, roaming, autenticación y políticas.",
      "CAPWAP: crea dos túneles UDP entre el Lightweight AP y el WLC → Control (UDP 5246, cifrado con DTLS) y Datos (UDP 5247, sin cifrar por defecto).",
      "Modos de AP Lightweight: Local (normal, ofrece servicio a clientes), FlexConnect (conmutación local en sucursales si cae la WAN), Monitor (escucha IDS/rogues sin dar servicio), Rogue Detector, Sniffer, SE-Connect.",
      "Un Lightweight AP en modo Local solo necesita un puerto ACCESS en el switch (no trunk), porque el tráfico de todos los SSIDs viaja encapsulado en CAPWAP hacia el WLC."
    ],
    examTips: [
      "Puertos CAPWAP de examen: UDP 5246 (Control) y UDP 5247 (Datos).",
      "En el switch conectado al WLC, el puerto SÍ es un TRUNK 802.1Q para transportar las distintas VLANs asociadas a los SSIDs."
    ],
    commands: []
  },
  {
    id: 28,
    partId: 8,
    title: "Securing Wireless Networks",
    titleEs: "Seguridad en Redes Inalámbricas",
    bookPage: 650,
    estMinutes: 45,
    summary: "Repasa la evolución de la seguridad Wi-Fi desde WEP (roto) y WPA (TKIP) hasta WPA2 (AES/CCMP) y WPA3 (GCMP/SAE), diferenciando autenticación Personal (PSK/SAE) frente a Enterprise (802.1X/EAP + servidor RADIUS).",
    keyPoints: [
      "WEP (RC4) y WPA (TKIP) son obsoletos e inseguros. Estándares actuales: WPA2 y WPA3.",
      "WPA2: usa cifrado AES con protocolo CCMP (integridad CBC-MAC). Puede operar en modo Personal (PSK) o Enterprise (802.1X/RADIUS).",
      "WPA3: sustituye PSK por SAE (Simultaneous Authentication of Equals / Dragonfly) que aporta Forward Secrecy contra ataques de diccionario offline, exige PMF (Protected Management Frames) y usa GCMP-256 en modo Enterprise 192-bit.",
      "Arquitectura 802.1X/EAP: Supplicant (cliente), Authenticator (AP/WLC) y Authentication Server (servidor RADIUS como Cisco ISE).",
      "Métodos EAP comunes: EAP-TLS (el más seguro, certificados en cliente y servidor), PEAP y EAP-FAST (túnel TLS con usuario/contraseña)."
    ],
    examTips: [
      "Asocia al instante: WPA = TKIP, WPA2 = AES/CCMP, WPA3 = SAE + PMF + GCMP.",
      "En 802.1X, el AP/WLC actúa como Authenticator (no valida credenciales por sí mismo, las reenvía a RADIUS)."
    ],
    commands: []
  },
  {
    id: 29,
    partId: 8,
    title: "Building a Wireless LAN",
    titleEs: "Construcción y Configuración de una WLAN",
    bookPage: 666,
    estMinutes: 50,
    summary: "Guía práctica para desplegar un WLC Cisco: configuración de puertos físicos, interfaces dinámicas (mapeo a VLANs), creación de una WLAN/SSID, asignación de seguridad WPA2/WPA3, QoS y verificación de clientes conectados.",
    keyPoints: [
      "En el switch hacia el WLC: configurar puerto Trunk (o EtherChannel Trunk) permitiendo la VLAN de administración y las VLANs de usuarios inalámbricos.",
      "En el switch hacia el Lightweight AP (modo Local): configurar puerto Access en la VLAN de administración de APs (con DHCP y opción 43 si el WLC está en otra subred).",
      "Interfaces lógicas del WLC: Management (gestión y túneles CAPWAP), Virtual (autenticación web/DHCP relay), Dynamic (creadas por el administrador para mapear cada WLAN a una VLAN específica).",
      "Pasos en la GUI del WLC: 1) Configurar servidor RADIUS (si aplica), 2) Crear Dynamic Interface con VLAN ID e IP, 3) Crear WLAN (Profile Name + SSID), 4) Asociar la WLAN a la Dynamic Interface, 5) Configurar Security (WPA2+AES / 802.1X o PSK) y habilitar (Status = Enabled).",
      "Monitoreo en el WLC: pestaña Monitor muestra APs asociados, clientes conectados, uso de canales y alertas de interferencia/rogues."
    ],
    examTips: [
      "Un error clásico en la GUI del WLC al crear una nueva WLAN es olvidar marcar la casilla 'Status: Enabled' (por defecto se crea deshabilitada).",
      "Recuerda que cada WLAN (SSID) se enlaza a una Dynamic Interface del WLC, la cual lleva el VLAN ID hacia el puerto trunk del switch."
    ],
    commands: [
      "# Puerto de switch hacia WLC (Trunk):",
      "interface GigabitEthernet0/1",
      " switchport trunk encapsulation dot1q",
      " switchport mode trunk",
      " switchport trunk allowed vlan 10,20,99",
      "# Puerto de switch hacia Lightweight AP (Access):",
      "interface GigabitEthernet0/10",
      " switchport mode access",
      " switchport access vlan 99",
      " spanning-tree portfast"
    ]
  }
];
