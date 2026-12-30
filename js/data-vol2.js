// CCNA 200-301 Official Cert Guide, Volume 2 (Wendell Odom)
// Exact mapping to Vol. 2 Contents at a Glance (PDF Page = Book Page + 46)
(function () {
  window.CCNA_DATA = window.CCNA_DATA || {};
  window.CCNA_DATA.PDF_OFFSET_VOL2 = 46;

  const VOL2_PARTS = [
    {
      id: 9,
      volume: 2,
      roman: "V2-I",
      title: "IP Access Control Lists",
      titleEs: "Listas de Control de Acceso (ACLs IPv4)",
      bookPage: 3,
      color: "#ef4444",
      weight: "Seguridad (15%)",
      description: "Puertos TCP/UDP, ACLs estándar (1–99), ACLs extendidas (100–199), ACLs nombradas, wildcards y ubicación óptima."
    },
    {
      id: 10,
      volume: 2,
      roman: "V2-II",
      title: "Security Services",
      titleEs: "Servicios de Seguridad y Capa 2",
      bookPage: 67,
      color: "#f97316",
      weight: "Seguridad (15%)",
      description: "Arquitecturas de seguridad, amenazas, AAA, Port-Security, DHCP, DHCP Snooping y Dynamic ARP Inspection (DAI)."
    },
    {
      id: 11,
      volume: 2,
      roman: "V2-III",
      title: "IP Services",
      titleEs: "Servicios IP (NAT, NTP, Syslog, SNMP, QoS, HSRP)",
      bookPage: 171,
      color: "#eab308",
      weight: "Servicios IP (10%)",
      description: "Gestión de dispositivos (NTP, Syslog, SNMP, CDP/LLDP), NAT/PAT, fundamentos de QoS y redundancia FHRP/HSRP."
    },
    {
      id: 12,
      volume: 2,
      roman: "V2-IV",
      title: "Network Architecture",
      titleEs: "Arquitectura de Redes (LAN, WAN y Cloud)",
      bookPage: 287,
      color: "#06b6d4",
      weight: "Fundamentos / Arq.",
      description: "Diseños LAN 2-Tier, 3-Tier y Spine-Leaf, PoE, arquitecturas WAN/VPN y modelos Cloud (IaaS, PaaS, SaaS)."
    },
    {
      id: 13,
      volume: 2,
      roman: "V2-V",
      title: "Network Automation",
      titleEs: "Automatización y Programabilidad (SDN, REST, Ansible)",
      bookPage: 355,
      color: "#c084fc",
      weight: "Automatización (10%)",
      description: "Redes basadas en controladores (SDN), Cisco DNA Center / SDA, APIs REST, formato JSON, Ansible, Puppet y Chef."
    }
  ];

  const VOL2_CHAPTERS = [
    // V2-I: IP ACLs
    {
      id: 30, volume: 2, volChapter: 1, partId: 9, bookPage: 4, estMinutes: 40,
      title: "Introduction to TCP/IP Transport and Applications",
      titleEs: "Vol.2 Cap.1: Transporte TCP/IP y Aplicaciones",
      summary: "Profundiza en TCP (3-way handshake, control de flujo/ventana, recuperación de errores) vs UDP, sockets y multiplexación mediante números de puerto bien conocidos y efímeros.",
      keyPoints: [
        "TCP usa 3-way handshake (SYN → SYN-ACK → ACK) y cierre de 4 pasos (FIN/ACK).",
        "Un Socket se compone de: Dirección IP + Protocolo de Transporte (TCP/UDP) + Número de Puerto.",
        "Puertos bien conocidos (0–1023), registrados (1024–49151) y efímeros/dinámicos (49152–65535)."
      ],
      examTips: ["Recuerda qué protocolos usan TCP (SSH 22, HTTP 80, HTTPS 443, BGP 179) y cuáles UDP (DNS 53, DHCP 67/68, TFTP 69, NTP 123, SNMP 161/162, Syslog 514)."],
      commands: []
    },
    {
      id: 31, volume: 2, volChapter: 2, partId: 9, bookPage: 24, estMinutes: 55,
      title: "Basic IPv4 Access Control Lists",
      titleEs: "Vol.2 Cap.2: ACLs IPv4 Estándar (Básicas)",
      summary: "Enseña el filtrado de paquetes mediante ACLs estándar (numeradas 1–99 y 1300–1999), lógica first-match, deny any implícito al final, wildcards y regla de ubicación cerca del destino.",
      keyPoints: [
        "Las ACLs estándar filtran ÚNICAMENTE por dirección IP ORIGEN.",
        "Procesamiento secuencial de arriba hacia abajo (first-match); al final de toda ACL existe un 'deny any' implícito.",
        "Ubicación recomendada: ACL Estándar lo más CERCA DEL DESTINO posible para no bloquear tráfico legítimo hacia otras redes.",
        "Palabras clave clave: 'host X.X.X.X' (= wildcard 0.0.0.0) y 'any' (= 0.0.0.0 255.255.255.255)."
      ],
      examTips: ["Una ACL creada pero NO aplicada con 'ip access-group <id> in|out' en una interfaz (o 'access-class' en VTY) NO filtra nada."],
      commands: [
        "access-list 10 permit 192.168.10.0 0.0.0.255",
        "access-list 10 deny any",
        "interface GigabitEthernet0/1",
        " ip access-group 10 out",
        "show access-lists"
      ]
    },
    {
      id: 32, volume: 2, volChapter: 3, partId: 9, bookPage: 44, estMinutes: 60,
      title: "Advanced IPv4 Access Control Lists",
      titleEs: "Vol.2 Cap.3: ACLs IPv4 Extendidas y Nombradas",
      summary: "Cubre ACLs extendidas (100–199 y 2000–2699) y nombradas con edición por números de secuencia, filtrando por protocolo, IP origen, IP destino y puertos TCP/UDP.",
      keyPoints: [
        "ACLs extendidas filtran por: protocolo (ip, tcp, udp, icmp), IP origen, IP destino y puertos (eq, gt, lt, range).",
        "Ubicación recomendada: ACL Extendida lo más CERCA DEL ORIGEN posible para descartar tráfico no deseado antes de que consuma ancho de banda.",
        "Las ACLs nombradas ('ip access-list extended NOMBRE') permiten borrar o insertar líneas por número de secuencia (10, 20, 30...)."
      ],
      examTips: ["Sintaxis obligatoria: permit|deny <proto> <origen> <wc-orig> [puerto] <destino> <wc-dest> [eq <puerto>]."],
      commands: [
        "ip access-list extended WEB-ONLY",
        " permit tcp 10.1.1.0 0.0.0.255 any eq 80",
        " permit tcp 10.1.1.0 0.0.0.255 any eq 443",
        " deny ip any any",
        "interface GigabitEthernet0/0",
        " ip access-group WEB-ONLY in"
      ]
    },

    // V2-II: Security Services
    {
      id: 33, volume: 2, volChapter: 4, partId: 10, bookPage: 68, estMinutes: 45,
      title: "Security Architectures",
      titleEs: "Vol.2 Cap.4: Arquitecturas y Fundamentos de Seguridad",
      summary: "Presenta terminología de ciberseguridad (amenaza, vulnerabilidad, exploit, mitigación), tipos de ataques (DoS/DDoS, MitM, Spoofing, Phishing, Malware), defensa en profundidad y firewall/IPS.",
      keyPoints: [
        "Triada CIA: Confidencialidad (cifrado), Integridad (hashing SHA-256) y Disponibilidad (redundancia/anti-DDoS).",
        "Ingeniería social (Phishing, Spear Phishing, Tailgating) explota al factor humano.",
        "AAA: Authentication (¿quién eres?), Authorization (¿qué puedes hacer?) y Accounting (registro de auditoría). Protocolos: TACACS+ (TCP 49, cifra todo el paquete, Cisco) y RADIUS (UDP 1812/1813, cifra solo contraseña)."
      ],
      examTips: ["Diferencia clásica de examen: TACACS+ usa TCP 49, separa AAA y cifra todo el payload; RADIUS usa UDP 1812/1813, combina Auth+Authz y cifra solo la contraseña."],
      commands: []
    },
    {
      id: 34, volume: 2, volChapter: 5, partId: 10, bookPage: 86, estMinutes: 45,
      title: "Securing Network Devices",
      titleEs: "Vol.2 Cap.5: Hardening y Protección de Dispositivos",
      summary: "Buenas prácticas de endurecimiento de routers y switches Cisco: contraseñas fuertes, SSHv2, access-class en VTY, desactivar servicios innecesarios y protección de puertos no usados.",
      keyPoints: [
        "Puertos no utilizados de switch: 'shutdown', modo 'access' y asignarlos a una VLAN 'parking' sin uso (nunca dejarlos en VLAN 1).",
        "Restringir acceso SSH por IP origen en VTY usando una ACL estándar con 'access-class <acl> in'.",
        "Usar 'enable algorithm-type scrypt secret' o 'enable secret' y 'security passwords min-length'."
      ],
      examTips: ["En líneas VTY el comando es 'access-class <acl> in', NO 'ip access-group'."],
      commands: [
        "line vty 0 15",
        " access-class 10 in",
        " transport input ssh"
      ]
    },
    {
      id: 35, volume: 2, volChapter: 6, partId: 10, bookPage: 106, estMinutes: 55,
      title: "Implementing Switch Port Security",
      titleEs: "Vol.2 Cap.6: Implementación de Switch Port Security",
      summary: "Protege puertos de acceso contra ataques de inundación de tabla MAC y dispositivos no autorizados limitando direcciones MAC permitidas (estáticas, dinámicas o sticky) y modos de violación.",
      keyPoints: [
        "Requisitos: el puerto DEBE estar configurado estáticamente en 'switchport mode access' (no funciona en dynamic auto/desirable).",
        "Valores por defecto al activar 'switchport port-security': máximo = 1 MAC, violación = Shutdown.",
        "Modos de violación: Protect (descarta en silencio, sin contador ni syslog), Restrict (descarta + incrementa contador + syslog/SNMP), Shutdown (pasa puerto a err-disabled + syslog).",
        "'switchport port-security mac-address sticky' aprende MACs dinámicamente y las guarda en la running-config."
      ],
      examTips: ["Memoriza la tabla Protect vs Restrict vs Shutdown: ¡es una de las preguntas más repetidas del CCNA!"],
      commands: [
        "interface GigabitEthernet0/1",
        " switchport mode access",
        " switchport port-security",
        " switchport port-security maximum 2",
        " switchport port-security violation restrict",
        " switchport port-security mac-address sticky",
        "show port-security interface GigabitEthernet0/1"
      ]
    },
    {
      id: 36, volume: 2, volChapter: 7, partId: 10, bookPage: 122, estMinutes: 50,
      title: "Implementing DHCP",
      titleEs: "Vol.2 Cap.7: Implementación de DHCP y DHCP Relay",
      summary: "Explica el proceso DORA (Discover, Offer, Request, Acknowledge), configuración de un router Cisco como servidor DHCP y uso de 'ip helper-address' (DHCP Relay) para cruzar subredes.",
      keyPoints: [
        "Proceso DORA: Discover (Broadcast UDP 68→67) → Offer → Request → Acknowledge.",
        "En un router Cisco como servidor DHCP: excluir direcciones estáticas primero con 'ip dhcp excluded-address' antes de definir 'ip dhcp pool'.",
        "DHCP Relay: como los routers bloquean broadcasts, en la interfaz LAN del router que conecta a los clientes se configura 'ip helper-address <ip-servidor-dhcp>' para reenviar la petición en Unicast."
      ],
      examTips: ["'ip helper-address' se configura en la interfaz del router que RECIBE el Discover broadcast de los clientes (la interfaz LAN de los usuarios), NO en la interfaz hacia el servidor."],
      commands: [
        "ip dhcp excluded-address 192.168.10.1 192.168.10.10",
        "ip dhcp pool LAN-VENTAS",
        " network 192.168.10.0 255.255.255.0",
        " default-router 192.168.10.1",
        " dns-server 8.8.8.8",
        "interface GigabitEthernet0/0",
        " ip helper-address 10.50.0.100",
        "show ip dhcp binding"
      ]
    },
    {
      id: 37, volume: 2, volChapter: 8, partId: 10, bookPage: 144, estMinutes: 55,
      title: "DHCP Snooping and ARP Inspection",
      titleEs: "Vol.2 Cap.8: DHCP Snooping y Dynamic ARP Inspection (DAI)",
      summary: "Defiende la LAN contra servidores DHCP falsos (Rogue DHCP) y ataques ARP Spoofing / Man-in-the-Middle mediante puertos Trusted/Untrusted, la tabla de enlace DHCP Snooping y DAI.",
      keyPoints: [
        "DHCP Snooping: por defecto TODOS los puertos son UNTRUSTED (bloquean mensajes DHCP Offer/ACK de servidores). Solo los puertos hacia el servidor DHCP legítimo o uplinks hacia él se marcan 'ip dhcp snooping trust'.",
        "Activar DHCP Snooping requiere: 'ip dhcp snooping' global + 'ip dhcp snooping vlan <id>' + 'no ip dhcp snooping information option' (si el switch no es relay).",
        "DHCP Snooping construye la 'DHCP Snooping Binding Table' (MAC ↔ IP ↔ VLAN ↔ Puerto).",
        "DAI (Dynamic ARP Inspection): usa la DHCP Snooping Binding Table para validar paquetes ARP en puertos untrusted y bloquear ARP Spoofing."
      ],
      examTips: ["Regla de oro: en DHCP Snooping y DAI, los puertos hacia usuarios finales SIEMPRE permanecen Untrusted; solo los uplinks hacia servidores/routers legítimos llevan 'trust'."],
      commands: [
        "ip dhcp snooping",
        "ip dhcp snooping vlan 10,20",
        "no ip dhcp snooping information option",
        "interface GigabitEthernet0/24",
        " ip dhcp snooping trust",
        " ip arp inspection trust",
        "ip arp inspection vlan 10,20",
        "show ip dhcp snooping binding"
      ]
    },

    // V2-III: IP Services
    {
      id: 38, volume: 2, volChapter: 9, partId: 11, bookPage: 172, estMinutes: 55,
      title: "Device Management Protocols",
      titleEs: "Vol.2 Cap.9: Protocolos de Gestión (NTP, Syslog, SNMP, CDP/LLDP)",
      summary: "Cubre sincronización horaria con NTP (stratum), niveles de severidad Syslog (0–7), monitoreo SNMP (v2c/v3) y descubrimiento de vecinos Capa 2 con CDP y LLDP.",
      keyPoints: [
        "NTP (UDP 123): sincroniza relojes por niveles Stratum (0 = reloj atómico/GPS, 1 = conectado directo a Stratum 0, hasta 15 válido; 16 = no sincronizado).",
        "Niveles Syslog (UDP 514) de 0 a 7 (mnemotecnia: Every Awesome Cisco Engineer Will Need Icecream Daily): 0 Emergencies, 1 Alerts, 2 Critical, 3 Errors, 4 Warnings, 5 Notifications, 6 Informational, 7 Debugging.",
        "SNMP (UDP 161 consultas / 162 traps): SNMPv3 añade autenticación y cifrado (AuthPriv) frente a community strings en texto plano de v1/v2c.",
        "CDP (propietario Cisco) vs LLDP (estándar IEEE 802.1AB): descubren dispositivos vecinos directamente conectados en Capa 2."
      ],
      examTips: ["Memoriza los 8 niveles Syslog 0–7 en orden: configurar 'logging trap warnings' (nivel 4) envía niveles 0, 1, 2, 3 y 4."],
      commands: [
        "ntp server 10.1.1.100",
        "show ntp status",
        "logging host 10.1.1.200",
        "logging trap warnings",
        "lldp run",
        "show cdp neighbors detail",
        "show lldp neighbors"
      ]
    },
    {
      id: 39, volume: 2, volChapter: 10, partId: 11, bookPage: 202, estMinutes: 60,
      title: "Network Address Translation",
      titleEs: "Vol.2 Cap.10: Traducción de Direcciones (NAT Estático, Dinámico y PAT)",
      summary: "Explica cómo traducir direcciones privadas RFC 1918 a públicas mediante NAT Estático (1:1), NAT Dinámico (pool) y PAT/Overload (muchos a 1 usando puertos) junto a la terminología Inside/Outside Local/Global.",
      keyPoints: [
        "Terminología NAT: Inside Local (IP privada del host interno), Inside Global (IP pública que representa al host interno), Outside Global (IP pública del servidor en Internet).",
        "NAT Estático (1:1): ideal para publicar servidores internos ('ip nat inside source static <priv> <pub>').",
        "PAT / NAT Overload: traduce miles de hosts internos usando UNA sola IP pública diferenciándolos por número de puerto TCP/UDP (palabra clave 'overload').",
        "Paso crítico que muchos olvidan: marcar cada interfaz con 'ip nat inside' (LAN) o 'ip nat outside' (WAN/Internet)."
      ],
      examTips: ["Verifica traducciones activas con 'show ip nat translations' y contadores/interfaces con 'show ip nat statistics'."],
      commands: [
        "interface GigabitEthernet0/0",
        " ip nat inside",
        "interface GigabitEthernet0/1",
        " ip nat outside",
        "access-list 1 permit 192.168.1.0 0.0.0.255",
        "ip nat inside source list 1 interface GigabitEthernet0/1 overload",
        "show ip nat translations",
        "show ip nat statistics"
      ]
    },
    {
      id: 40, volume: 2, volChapter: 11, partId: 11, bookPage: 226, estMinutes: 50,
      title: "Quality of Service (QoS)",
      titleEs: "Vol.2 Cap.11: Calidad de Servicio (QoS)",
      summary: "Introduce los conceptos de QoS para priorizar tráfico sensible como Voz y Video: clasificación, marcado (CoS L2 y DSCP L3), encolamiento (CBWFQ/LLQ), Policing vs Shaping y prevención de congestión.",
      keyPoints: [
        "Requisitos típicos de Voz (VoIP): retardo (delay) ≤ 150 ms, jitter ≤ 30 ms, pérdida de paquetes ≤ 1%.",
        "Marcado Capa 2 (802.1Q): CoS (3 bits, valores 0–7; voz = 5). Marcado Capa 3 (IP): DSCP (6 bits, 64 valores; EF [46] para voz, AF41 para video).",
        "LLQ (Low Latency Queuing) proporciona una cola de prioridad estricta para voz/video evitando retrasos.",
        "Policing (descarta tráfico que excede el límite → causa retransmisiones) vs Shaping (almacena el exceso en buffer y suaviza el envío → añade ligero retardo pero evita descartes)."
      ],
      examTips: ["Diferencia obligatoria de examen: Policing descarta el exceso inmediatamente (ideal en entrada); Shaping usa buffers para suavizar el tráfico (ideal en salida WAN)."],
      commands: []
    },
    {
      id: 41, volume: 2, volChapter: 12, partId: 11, bookPage: 254, estMinutes: 50,
      title: "Miscellaneous IP Services",
      titleEs: "Vol.2 Cap.12: Servicios IP Adicionales (HSRP / FHRP, DNS, FTP/TFTP)",
      summary: "Explica los protocolos de redundancia del primer salto (FHRP: HSRP, VRRP, GLBP) para dar alta disponibilidad al Default Gateway sin que los hosts noten la caída de un router.",
      keyPoints: [
        "FHRP proporciona una IP Virtual y una MAC Virtual compartidas entre dos o más routers como Default Gateway de la LAN.",
        "HSRP (Cisco): un router Active y uno Standby. Prioridad por defecto = 100 (mayor gana; en empate mayor IP). Preempt deshabilitado por defecto ('standby <g> preempt').",
        "MAC virtual HSRPv1: 0000.0c07.acXX (XX = grupo en hex); HSRPv2: 0000.0c9f.fXXX.",
        "VRRP (estándar IEEE): roles Master y Backup (preempt activado por defecto). GLBP (Cisco): permite balanceo de carga activo-activo entre routers."
      ],
      examTips: ["¡Trampa clásica! En HSRP el router con mayor prioridad NO recupera el rol Active al volver tras una caída a menos que tenga configurado 'standby <grupo> preempt'."],
      commands: [
        "interface GigabitEthernet0/0",
        " standby version 2",
        " standby 1 ip 192.168.10.1",
        " standby 1 priority 110",
        " standby 1 preempt",
        "show standby brief"
      ]
    },

    // V2-IV: Network Architecture
    {
      id: 42, volume: 2, volChapter: 13, partId: 12, bookPage: 288, estMinutes: 45,
      title: "LAN Architecture",
      titleEs: "Vol.2 Cap.13: Arquitectura LAN (2-Tier, 3-Tier, Spine-Leaf, PoE)",
      summary: "Compara diseños jerárquicos de campus (3 capas: Access/Distribution/Core y 2 capas: Collapsed Core), arquitecturas de Data Center Spine-Leaf y estándares Power over Ethernet (PoE).",
      keyPoints: [
        "Diseño 3-Tier: Access (conexión de usuarios/APs), Distribution (políticas, enrutamiento Inter-VLAN, límite L2/L3), Core (conmutación ultra rápida sin filtros pesados).",
        "Diseño 2-Tier (Collapsed Core): fusiona Distribution y Core en una sola capa para empresas medianas.",
        "Spine-Leaf (Data Center): cada switch Leaf se conecta a TODOS los Spine (full-mesh), garantizando latencia predecible de exactamente 2 saltos para tráfico Este-Oeste (servidor a servidor).",
        "PoE: 802.3af (PoE, 15.4W), 802.3at (PoE+, 30W), 802.3bt (PoE++/UPOE, 60W–100W)."
      ],
      examTips: ["En Spine-Leaf, los switches Spine NUNCA se conectan entre sí, ni los Leaf se conectan entre sí."],
      commands: []
    },
    {
      id: 43, volume: 2, volChapter: 14, partId: 12, bookPage: 302, estMinutes: 40,
      title: "WAN Architecture",
      titleEs: "Vol.2 Cap.14: Arquitectura WAN y VPNs (MPLS, Internet, IPsec)",
      summary: "Analiza conectividad WAN empresarial moderna: Metro Ethernet, MPLS VPN de proveedores, acceso a Internet de banda ancha y túneles seguros VPN Site-to-Site y Remote-Access con IPsec/TLS.",
      keyPoints: [
        "MPLS ofrece SLA garantizado y QoS extremo a extremo privado entre sucursales.",
        "VPN Site-to-Site (IPsec) cifra tráfico entre routers/firewalls sobre Internet público; Remote-Access VPN (TLS/AnyConnect) conecta usuarios móviles.",
        "Dual-Homed vs Single-Homed: conectar a 2 ISPs distintos evita un punto único de fallo (SPoF)."
      ],
      examTips: ["Recuerda la diferencia entre conectividad dedicada/MPLS (mayor costo, SLA) vs VPN sobre Internet (menor costo, requiere IPsec para confidencialidad)."],
      commands: []
    },
    {
      id: 44, volume: 2, volChapter: 15, partId: 12, bookPage: 328, estMinutes: 40,
      title: "Cloud Architecture",
      titleEs: "Vol.2 Cap.15: Arquitectura Cloud y Virtualización",
      summary: "Explica virtualización de servidores (hipervisores Tipo 1 y Tipo 2, vSwitches), modelos de despliegue Cloud (Pública, Privada, Híbrida) y modelos de servicio (IaaS, PaaS, SaaS).",
      keyPoints: [
        "Hipervisor Tipo 1 (Bare-Metal, ej. ESXi, Hyper-V) corre directo sobre hardware; Tipo 2 corre sobre un SO anfitrión.",
        "IaaS (Infraestructura: AWS EC2, Azure VMs — administras SO y apps), PaaS (Plataforma: solo subes código/datos), SaaS (Software listo: Gmail, Office 365, Webex)."
      ],
      examTips: ["Asocia rápido: IaaS = máquinas virtuales/redes; PaaS = plataforma para desarrolladores; SaaS = aplicación final lista para el usuario."],
      commands: []
    },

    // V2-V: Network Automation
    {
      id: 45, volume: 2, volChapter: 16, partId: 13, bookPage: 356, estMinutes: 50,
      title: "Introduction to Controller-Based Networking",
      titleEs: "Vol.2 Cap.16: Redes Basadas en Controladores (SDN)",
      summary: "Contrasta el modelo tradicional distribuido con SDN (Software-Defined Networking), explicando los 3 planos de un dispositivo (Data, Control, Management) y las APIs Northbound (NBI) vs Southbound (SBI).",
      keyPoints: [
        "3 Planos: Data Plane (reenvío hardware ASIC/CEF), Control Plane (cerebro: STP, OSPF, tabla de rutas), Management Plane (SSH, SNMP, Syslog).",
        "En SDN, el controlador centraliza el plano de control/gestión para automatizar toda la red desde un único punto.",
        "SBI (Southbound Interface): comunicación entre el Controlador y los dispositivos de red (OpenFlow, NETCONF, RESTCONF, SSH).",
        "NBI (Northbound Interface): comunicación entre el Controlador y aplicaciones externas/scripts (APIs REST)."
      ],
      examTips: ["Recuerda la brújula SDN: Norte (NBI) = hacia las aplicaciones (REST API); Sur (SBI) = hacia los switches y routers (NETCONF/OpenFlow/SSH)."],
      commands: []
    },
    {
      id: 46, volume: 2, volChapter: 17, partId: 13, bookPage: 382, estMinutes: 45,
      title: "Cisco Software-Defined Access (SDA)",
      titleEs: "Vol.2 Cap.17: Cisco SDA y DNA Center (Catalyst Center)",
      summary: "Presenta la arquitectura Cisco SD-Access gestionada por Cisco DNA Center (hoy Catalyst Center): separación de Underlay (físico) y Overlay (túneles VXLAN + plano de control LISP + políticas SGT).",
      keyPoints: [
        "Underlay: infraestructura física IP (enrutamiento con IS-IS/OSPF) que conecta los switches de la fábrica.",
        "Overlay (Fabric): red lógica virtualizada construida sobre el underlay usando VXLAN (plano de datos), LISP (plano de control) y Cisco TrustSec / SGT (políticas de seguridad independientes de IP).",
        "Cisco DNA Center automatiza aprovisionamiento (PnP), políticas, aseguramiento (Assurance/telemetría) y expone REST APIs."
      ],
      examTips: ["Trío de oro de Cisco SDA Fabric: Datos = VXLAN, Control = LISP, Políticas = CTS / SGT."],
      commands: []
    },
    {
      id: 47, volume: 2, volChapter: 18, partId: 13, bookPage: 406, estMinutes: 50,
      title: "Understanding REST and JSON",
      titleEs: "Vol.2 Cap.18: APIs REST y Formato de Datos JSON",
      summary: "Enseña los principios de APIs RESTful sobre HTTP/HTTPS, correspondencia entre verbos HTTP y operaciones CRUD, códigos de estado HTTP y lectura/sintaxis de objetos y arreglos JSON.",
      keyPoints: [
        "CRUD ↔ HTTP: Create = POST, Read = GET, Update = PUT / PATCH, Delete = DELETE.",
        "Códigos HTTP clave: 200 OK, 201 Created, 400 Bad Request, 401 Unauthorized, 403 Forbidden, 404 Not Found, 500 Internal Server Error.",
        "Sintaxis JSON: objetos entre llaves { \"clave\": \"valor\" } (claves SIEMPRE entre comillas dobles), arreglos entre corchetes [1, 2, 3], tipos: string, number, boolean, null, object, array."
      ],
      examTips: ["En examen siempre ponen JSON con errores sutiles: comillas simples en lugar de dobles o una coma sobrante tras el último elemento."],
      commands: []
    },
    {
      id: 48, volume: 2, volChapter: 19, partId: 13, bookPage: 428, estMinutes: 45,
      title: "Understanding Ansible, Puppet, and Chef",
      titleEs: "Vol.2 Cap.19: Herramientas de Automatización (Ansible, Puppet y Chef)",
      summary: "Compara las tres herramientas de gestión de configuración evaluadas en el CCNA 200-301: arquitectura Agentless vs Agent-based, modelo Push vs Pull, lenguajes y archivos clave.",
      keyPoints: [
        "Ansible: Agentless (sin agente en switches/routers, usa SSH/NETCONF), modelo PUSH, escrito en Python, usa archivos YAML llamados Playbooks + archivo Inventory.",
        "Puppet: requiere Agente (Agent-based), modelo PULL (TCP 8140), escrito en Ruby, usa Manifests.",
        "Chef: requiere Agente (Agent-based), modelo PULL (TCP 10002), escrito en Ruby, usa Recipes y Cookbooks."
      ],
      examTips: ["Tabla infalible de examen: Ansible = Agentless + Push + YAML/Playbooks + Python; Puppet = Agent + Pull + Manifests + Ruby; Chef = Agent + Pull + Cookbooks/Recipes + Ruby."],
      commands: []
    }
  ];

  const VOL2_QUIZZES = [
    // Ch 30 (V2 Ch 1)
    {
      id: "q101", partId: 9, chapterId: 30, difficulty: "Básico",
      question: "¿Cuál es la secuencia exacta de mensajes en el establecimiento de conexión (3-way handshake) de TCP?",
      options: ["ACK → SYN → FIN", "SYN → SYN-ACK → ACK", "DISCOVER → OFFER → ACK", "HELLO → INIT → FULL"],
      answer: 1,
      explanation: "TCP inicia toda conexión con un intercambio de 3 pasos: el cliente envía SYN, el servidor responde SYN-ACK y el cliente confirma con ACK.",
      distractors: ["FIN se usa para cerrar conexiones.", "Discover/Offer pertenece a DHCP.", "Hello/Init/Full son estados de vecindad OSPF."]
    },
    {
      id: "q102", partId: 9, chapterId: 30, difficulty: "Intermedio",
      question: "¿Qué tres elementos definen de forma única a un Socket TCP/IP?",
      options: ["MAC, VLAN e IP", "Dirección IP, Protocolo de Transporte (TCP/UDP) y Número de Puerto", "IP origen, Máscara y Gateway", "Router ID, Área y Costo"],
      answer: 1,
      explanation: "Un socket combina dirección IP + protocolo de Capa 4 (TCP o UDP) + número de puerto (ej. 192.168.1.10:TCP:443).",
      distractors: ["MAC y VLAN son de Capa 2.", "Máscara y Gateway definen enrutamiento local.", "RID/Área/Costo son parámetros OSPF."]
    },
    {
      id: "q103", partId: 9, chapterId: 30, difficulty: "Básico",
      question: "¿Qué rango corresponde a los puertos bien conocidos (Well-Known Ports) asignados por IANA?",
      options: ["0 a 1023", "1024 a 49151", "49152 a 65535", "1 a 255"],
      answer: 0,
      explanation: "Los puertos 0–1023 son los Well-Known Ports (HTTP 80, SSH 22, HTTPS 443, DNS 53, etc.).",
      distractors: ["1024–49151 son puertos registrados.", "49152–65535 son puertos efímeros/dinámicos.", "1–255 no es un rango de puertos IANA."]
    },
    // Ch 31 (V2 Ch 2)
    {
      id: "q104", partId: 9, chapterId: 31, difficulty: "Básico",
      question: "¿Dónde se recomienda aplicar una ACL IPv4 Estándar según las mejores prácticas de Cisco?",
      options: ["Lo más cerca posible del origen", "Lo más cerca posible del destino", "Siempre en las interfaces de loopback", "Únicamente en switches Capa 2"],
      answer: 1,
      explanation: "Como una ACL estándar solo evalúa la IP origen, colocarla cerca del origen bloquearía tráfico del host hacia otros destinos legítimos; por eso se coloca cerca del destino.",
      distractors: ["Cerca del origen es la regla para ACLs EXTENDIDAS.", "Las loopback no transportan tráfico de tránsito de usuarios.", "Los switches L2 estándar no aplican ACLs IPv4 enrutadas."]
    },
    {
      id: "q105", partId: 9, chapterId: 31, difficulty: "Intermedio", tag: "show-output",
      question: "Analiza esta ACL estándar aplicada en 'Gi0/1 out'. ¿Qué sucede con un paquete proveniente de 192.168.10.25?",
      codeOutput: `R1# show access-lists
Standard IP access list 10
    10 deny 192.168.10.25
    20 permit 192.168.10.0 0.0.0.255`,
      options: ["Se permite porque coincide con la línea 20", "Se descarta porque coincide primero con la línea 10 (first-match)", "Se permite porque no hay 'deny any' escrito", "Da error por faltar la wildcard en la línea 10"],
      answer: 1,
      explanation: "Las ACLs se evalúan de arriba hacia abajo y se detienen en la primera coincidencia (first-match). 192.168.10.25 coincide en la secuencia 10 y se descarta.",
      distractors: ["Nunca llega a evaluar la línea 20.", "Toda ACL tiene un 'deny any' implícito al final aunque no aparezca.", "IOS asume wildcard 0.0.0.0 (host) automáticamente si se omite."]
    },
    {
      id: "q106", partId: 9, chapterId: 31, difficulty: "Básico",
      question: "¿Qué rango numérico identifica una ACL IPv4 estándar numerada en Cisco IOS?",
      options: ["1–99 y 1300–1999", "100–199 y 2000–2699", "200–299", "1–4094"],
      answer: 0,
      explanation: "1–99 y 1300–1999 corresponden a ACLs IPv4 estándar; 100–199 y 2000–2699 son extendidas.",
      distractors: ["100–199 y 2000–2699 son extendidas.", "200–299 eran ACLs de protocolos heredados.", "1–4094 es el rango de VLANs 802.1Q."]
    },
    // Ch 32 (V2 Ch 3)
    {
      id: "q107", partId: 9, chapterId: 32, difficulty: "Intermedio",
      question: "¿Qué comando dentro de una ACL IPv4 extendida permite tráfico HTTPS desde la subred 10.1.1.0/24 hacia el servidor web 172.16.5.10?",
      options: [
        "permit tcp 10.1.1.0 0.0.0.255 host 172.16.5.10 eq 443",
        "permit udp 10.1.1.0 255.255.255.0 host 172.16.5.10 eq 443",
        "permit ip 10.1.1.0 0.0.0.255 172.16.5.10 eq 80",
        "permit tcp host 172.16.5.10 10.1.1.0 0.0.0.255 eq 443"
      ],
      answer: 0,
      explanation: "HTTPS usa TCP puerto 443, la wildcard de /24 es 0.0.0.255 y el orden correcto es origen → destino → puerto destino.",
      distractors: ["HTTPS usa TCP (no UDP) y wildcard (no máscara decimal).", "El protocolo 'ip' no acepta puertos 'eq' y HTTP es 80, no HTTPS.", "Invierte origen y destino."]
    },
    {
      id: "q108", partId: 9, chapterId: 32, difficulty: "Básico",
      question: "¿Dónde debe ubicarse idealmente una ACL IPv4 Extendida?",
      options: ["Lo más cerca posible del origen del tráfico", "Lo más cerca posible del destino", "Solo en enlaces inalámbricos", "En la VLAN nativa"],
      answer: 0,
      explanation: "Al poder filtrar con precisión por origen, destino y puerto, una ACL extendida se coloca cerca del origen para evitar transportar tráfico que igual será descartado.",
      distractors: ["Cerca del destino es para ACLs estándar.", "Las ACLs extendidas aplican a cualquier interfaz enrutada.", "La VLAN nativa es un concepto de trunking L2."]
    },
    // Ch 33 (V2 Ch 4)
    {
      id: "q109", partId: 10, chapterId: 33, difficulty: "Intermedio",
      question: "¿Cuál es la diferencia clave entre TACACS+ y RADIUS en servidores AAA?",
      options: [
        "TACACS+ usa TCP 49 y cifra todo el paquete; RADIUS usa UDP 1812/1813 y solo cifra la contraseña",
        "RADIUS cifra todo el paquete con TCP 49 y TACACS+ usa UDP",
        "Ambos son estándares abiertos IEEE que solo usan UDP",
        "TACACS+ no soporta autorización granular de comandos IOS"
      ],
      answer: 0,
      explanation: "TACACS+ (propietario Cisco, TCP 49) separa los 3 pilares AAA y cifra todo el cuerpo del paquete; RADIUS (estándar abierto, UDP 1812/1813) combina Auth+Authz y cifra únicamente la contraseña.",
      distractors: ["Invierte los protocolos y puertos.", "TACACS+ es de Cisco y usa TCP.", "Precisamente la gran ventaja de TACACS+ es la autorización comando por comando."]
    },
    {
      id: "q110", partId: 10, chapterId: 33, difficulty: "Básico",
      question: "¿Qué ataque de ciberseguridad consiste en enviar correos fraudulentos altamente personalizados a ejecutivos o empleados específicos?",
      options: ["DDoS", "Spear Phishing", "ARP Spoofing", "MAC Flooding"],
      answer: 1,
      explanation: "Spear Phishing es un ataque dirigido de ingeniería social personalizado contra individuos u organizaciones concretas.",
      distractors: ["DDoS satura disponibilidad con tráfico masivo.", "ARP Spoofing envenena tablas ARP en la LAN.", "MAC Flooding llena la tabla CAM del switch."]
    },
    // Ch 34 (V2 Ch 5)
    {
      id: "q111", partId: 10, chapterId: 34, difficulty: "Intermedio",
      question: "¿Qué comando dentro de 'line vty 0 15' aplica la ACL 10 para restringir qué direcciones IP pueden conectarse por SSH al router?",
      options: ["ip access-group 10 in", "access-class 10 in", "ip ssh acl 10", "vty filter 10 in"],
      answer: 1,
      explanation: "En líneas VTY siempre se utiliza 'access-class <acl> in' (a diferencia de 'ip access-group' que se usa en interfaces).",
      distractors: ["'ip access-group' es solo para interfaces físicas/SVIs.", "'ip ssh acl' y 'vty filter' no son comandos válidos de Cisco IOS."]
    },
    {
      id: "q112", partId: 10, chapterId: 34, difficulty: "Básico",
      question: "¿Cuál es la mejor práctica de seguridad recomendada para los puertos físicos sin utilizar de un switch Catalyst?",
      options: [
        "Dejarlos activos en VLAN 1 con dynamic auto",
        "Ejecutar 'shutdown', fijarlos en 'switchport mode access' y moverlos a una VLAN sin uso (parking)",
        "Configurarlos en modo trunk con PortFast",
        "Asignarles una dirección IP pública"
      ],
      answer: 1,
      explanation: "Apagar los puertos sin uso, deshabilitar trunking (modo access) y moverlos a una VLAN aislada impide ataques físicos o VLAN hopping.",
      distractors: ["VLAN 1 + dynamic auto permite negociación DTP no deseada.", "Trunk + PortFast empeora el riesgo de VLAN hopping y bucles.", "Los puertos L2 no llevan IP."]
    },
    // Ch 35 (V2 Ch 6)
    {
      id: "q113", partId: 10, chapterId: 35, difficulty: "Intermedio",
      question: "En Switch Port Security, ¿qué modo de violación descarta tramas de MACs no autorizadas, incrementa el contador de violaciones y envía mensajes Syslog SIN apagar el puerto?",
      options: ["Protect", "Restrict", "Shutdown", "Err-disable"],
      answer: 1,
      explanation: "Restrict descarta el tráfico no autorizado, incrementa el contador de violaciones y genera alertas Syslog/SNMP, manteniendo el puerto operativo.",
      distractors: ["Protect descarta en silencio (NO incrementa contador ni envía Syslog).", "Shutdown apaga el puerto (err-disabled).", "Err-disable es el estado resultante de Shutdown, no un modo configurable."]
    },
    {
      id: "q114", partId: 10, chapterId: 35, difficulty: "Intermedio", tag: "show-output",
      question: "Observa esta salida de 'show port-security interface Gi0/1'. ¿Por qué el puerto está en estado Secure-shutdown?",
      codeOutput: `SW1# show port-security interface Gi0/1
Port Security              : Enabled
Port Status                : Secure-shutdown
Violation Mode             : Shutdown
Maximum MAC Addresses      : 1
Total MAC Addresses        : 1
Security Violation Count   : 1`,
      options: [
        "Porque nadie ha conectado un cable a Gi0/1",
        "Porque se recibió una trama de una segunda dirección MAC no autorizada excediendo el máximo de 1",
        "Porque el modo sticky deshabilita el puerto automáticamente",
        "Porque el puerto está configurado como trunk"
      ],
      answer: 1,
      explanation: "El máximo es 1 MAC y el contador de violaciones es 1; con el modo Shutdown por defecto, al detectarse otra MAC el puerto pasó a Secure-shutdown (err-disabled).",
      distractors: ["Un cable desconectado muestra 'notconnect', no Secure-shutdown.", "Sticky solo guarda las MAC aprendidas en running-config.", "Port-security requiere modo access, no falla por ser trunk aquí."]
    },
    // Ch 36 (V2 Ch 7)
    {
      id: "q115", partId: 10, chapterId: 36, difficulty: "Intermedio",
      question: "Los hosts en la LAN conectada a Gi0/0 de R1 necesitan obtener IP de un servidor DHCP ubicado en otra subred (10.50.0.100). ¿Dónde y qué comando debes configurar en R1?",
      options: [
        "En Gi0/0 (interfaz hacia los clientes): ip helper-address 10.50.0.100",
        "En Gi0/1 (interfaz hacia el servidor DHCP): ip helper-address 10.50.0.100",
        "En modo global: ip dhcp relay 10.50.0.100",
        "En Gi0/0: ip dhcp server 10.50.0.100"
      ],
      answer: 0,
      explanation: "'ip helper-address <ip-servidor>' siempre se configura en la interfaz del router que recibe los broadcasts DHCP Discover de los clientes.",
      distractors: ["En la interfaz hacia el servidor nunca llegan los Discover broadcast de los clientes.", "'ip dhcp relay' e 'ip dhcp server' no son la sintaxis de IOS."]
    },
    {
      id: "q116", partId: 10, chapterId: 36, difficulty: "Básico",
      question: "¿Cuál es el orden correcto de los 4 mensajes del proceso DHCP (DORA)?",
      options: ["Discover → Offer → Request → Acknowledge", "Offer → Discover → Acknowledge → Request", "Request → Discover → Offer → Acknowledge", "Discover → Request → Offer → Acknowledge"],
      answer: 0,
      explanation: "DORA: el cliente envía Discover (broadcast), el servidor responde Offer, el cliente solicita la IP con Request y el servidor confirma con Acknowledge.",
      distractors: ["El servidor no puede enviar Offer antes de recibir Discover.", "Request ocurre después de recibir una Offer."]
    },
    // Ch 37 (V2 Ch 8)
    {
      id: "q117", partId: 10, chapterId: 37, difficulty: "Intermedio",
      question: "Al habilitar DHCP Snooping en un switch, ¿cuál es el estado por defecto de todos los puertos y cuáles deben configurarse como 'trust'?",
      options: [
        "Todos inician Trusted; solo los puertos de PCs se ponen Untrusted",
        "Todos inician Untrusted; solo los puertos conectados hacia servidores DHCP legítimos o uplinks hacia ellos se configuran como Trusted",
        "Solo los puertos Trunk inician Untrusted",
        "DHCP Snooping solo funciona en routers, no en switches"
      ],
      answer: 1,
      explanation: "Por seguridad, DHCP Snooping marca TODOS los puertos como Untrusted por defecto (bloqueando DHCP Offer/ACK de servidores falsos) y el administrador marca 'ip dhcp snooping trust' únicamente en los puertos hacia servidores DHCP válidos.",
      distractors: ["Si todos iniciaran Trusted, un atacante en cualquier puerto podría levantar un servidor Rogue DHCP.", "Aplica por igual a access y trunks.", "DHCP Snooping es una función de seguridad L2 de switches."]
    },
    {
      id: "q118", partId: 10, chapterId: 37, difficulty: "Intermedio",
      question: "¿En qué base de datos se apoya Dynamic ARP Inspection (DAI) por defecto para validar que un paquete ARP en un puerto Untrusted es legítimo?",
      options: ["En la tabla de rutas OSPF", "En la DHCP Snooping Binding Table", "En el archivo vlan.dat", "En la configuración de HSRP"],
      answer: 1,
      explanation: "DAI consulta la DHCP Snooping Binding Table (MAC ↔ IP ↔ VLAN ↔ Puerto) para verificar que la IP y MAC anunciadas en el paquete ARP coinciden con una concesión DHCP válida.",
      distractors: ["OSPF opera en Capa 3 y no almacena mapeos MAC-IP de hosts.", "vlan.dat solo almacena nombres/IDs de VLANs.", "HSRP provee redundancia de gateway."]
    },
    // Ch 38 (V2 Ch 9)
    {
      id: "q119", partId: 11, chapterId: 38, difficulty: "Intermedio",
      question: "Si configuras 'logging trap warnings' (nivel 4) en un router Cisco, ¿qué niveles de severidad Syslog se enviarán al servidor Syslog?",
      options: ["Únicamente el nivel 4", "Los niveles 0, 1, 2, 3 y 4", "Los niveles 4, 5, 6 y 7", "Solo el nivel 7 (Debugging)"],
      answer: 1,
      explanation: "En Syslog, especificar un nivel envía ese nivel Y todos los niveles numéricamente inferiores (más críticos): 0 (Emergencies) hasta 4 (Warnings).",
      distractors: ["Nunca envía solo un nivel aislado.", "5, 6 y 7 son menos críticos (Notifications, Informational, Debugging) y quedan excluidos."]
    },
    {
      id: "q120", partId: 11, chapterId: 38, difficulty: "Básico",
      question: "¿Qué versión de SNMP introduce tanto autenticación de usuario como cifrado del tráfico (AuthPriv)?",
      options: ["SNMPv1", "SNMPv2c", "SNMPv3", "CDP v2"],
      answer: 2,
      explanation: "SNMPv3 reemplaza las community strings en texto plano de v1 y v2c por modelos de seguridad con autenticación (SHA/MD5) y cifrado (AES).",
      distractors: ["SNMPv1 y v2c envían community strings en texto claro.", "CDP es un protocolo de descubrimiento de vecinos, no de monitoreo SNMP."]
    },
    // Ch 39 (V2 Ch 10)
    {
      id: "q121", partId: 11, chapterId: 39, difficulty: "Intermedio",
      question: "En la terminología de Cisco NAT, ¿cómo se denomina la dirección IP PÚBLICA que representa a un host interno cuando sale hacia Internet?",
      options: ["Inside Local", "Inside Global", "Outside Local", "Outside Global"],
      answer: 1,
      explanation: "Inside Local = IP privada real del host interno; Inside Global = IP pública traducida que representa a ese host interno ante Internet.",
      distractors: ["Inside Local es la IP privada RFC 1918.", "Outside Global es la IP pública del servidor remoto en Internet.", "Outside Local es cómo se vería un host externo desde dentro."]
    },
    {
      id: "q122", partId: 11, chapterId: 39, difficulty: "Intermedio", tag: "show-output",
      question: "Analiza la configuración NAT en R1. ¿Qué tipo de NAT está configurado?",
      codeOutput: `access-list 1 permit 192.168.10.0 0.0.0.255
ip nat inside source list 1 interface GigabitEthernet0/1 overload`,
      options: ["NAT Estático 1:1", "PAT (NAT Overload) usando la IP de la interfaz Gi0/1", "NAT Dinámico con pool sin reutilización de puertos", "Port Forwarding estático"],
      answer: 1,
      explanation: "La palabra clave 'overload' combinada con 'interface GigabitEthernet0/1' configura PAT (Port Address Translation), permitiendo a toda la subred 192.168.10.0/24 compartir la única IP pública de Gi0/1.",
      distractors: ["NAT Estático usa la palabra 'static' con una IP específica.", "Sin 'overload' sería NAT dinámico por pool."]
    },
    // Ch 40 (V2 Ch 11)
    {
      id: "q123", partId: 11, chapterId: 40, difficulty: "Intermedio",
      question: "¿Cuál es la diferencia fundamental entre Traffic Policing y Traffic Shaping en QoS?",
      options: [
        "Policing descarta inmediatamente el tráfico que excede la tasa límite; Shaping almacena el exceso en buffers y suaviza su envío",
        "Shaping descarta paquetes y Policing los encola en buffer",
        "Policing solo funciona en Capa 2 y Shaping solo en Wi-Fi",
        "No existe diferencia, son sinónimos"
      ],
      answer: 0,
      explanation: "Policing aplica un corte estricto descartando (o remarcando) paquetes excedentes al instante; Shaping retiene los picos en colas/buffers para evitar descartes a costa de un ligero retardo.",
      distractors: ["Invierte las definiciones.", "Ambos operan sobre tráfico IP/Ethernet en routers y switches."]
    },
    {
      id: "q124", partId: 11, chapterId: 40, difficulty: "Básico",
      question: "¿Qué valor DSCP (PHB) se recomienda estándar para marcar tráfico de Voz (VoIP) de máxima prioridad en Capa 3?",
      options: ["CS0 (Best Effort)", "EF (Expedited Forwarding · DSCP 46)", "AF11", "CoS 0"],
      answer: 1,
      explanation: "EF (Expedited Forwarding, valor decimal 46) es el marcado DSCP estándar para tráfico de voz en tiempo real en colas LLQ.",
      distractors: ["CS0 es tráfico sin prioridad.", "AF11 es baja prioridad asegurada.", "CoS 0 es Capa 2 Best Effort."]
    },
    // Ch 41 (V2 Ch 12)
    {
      id: "q125", partId: 11, chapterId: 41, difficulty: "Intermedio",
      question: "Dos routers ejecutan HSRP en la misma LAN. R1 tiene prioridad 120 y R2 prioridad 100. R1 se reinicia y R2 asume el rol Active. Cuando R1 vuelve a encender, sigue como Standby. ¿Qué comando falta en R1?",
      options: ["standby 1 active", "standby 1 preempt", "standby 1 master", "standby 1 force"],
      answer: 1,
      explanation: "En HSRP la apropiación (preemption) viene deshabilitada por defecto; es obligatorio configurar 'standby <grupo> preempt' para que el router de mayor prioridad recupere el rol Active.",
      distractors: ["'active', 'master' y 'force' no son comandos válidos de HSRP en IOS."]
    },
    {
      id: "q126", partId: 11, chapterId: 41, difficulty: "Básico",
      question: "¿Cuál de los siguientes protocolos FHRP es un estándar abierto (no propietario de Cisco)?",
      options: ["HSRP", "VRRP", "GLBP", "PAgP"],
      answer: 1,
      explanation: "VRRP (Virtual Router Redundancy Protocol) es el estándar abierto IETF; HSRP y GLBP son propietarios de Cisco.",
      distractors: ["HSRP y GLBP son propietarios de Cisco.", "PAgP es un protocolo de EtherChannel, no FHRP."]
    },
    // Ch 42 (V2 Ch 13)
    {
      id: "q127", partId: 12, chapterId: 42, difficulty: "Intermedio",
      question: "En una arquitectura de Data Center Spine-Leaf, ¿cómo se conectan físicamente los switches?",
      options: [
        "Cada switch Leaf se conecta a TODOS los switches Spine, y los Spine nunca se conectan entre sí",
        "Todos los Spine se conectan en anillo y solo uno conecta a los Leaf",
        "Los switches Leaf se conectan entre sí en cadena",
        "Es idéntica a un diseño de 3 capas tradicional con STP bloqueando enlaces"
      ],
      answer: 0,
      explanation: "En Spine-Leaf, cada Leaf tiene enlace directo a cada Spine (full-mesh bipartito), garantizando exactamente 2 saltos y latencia uniforme para tráfico Este-Oeste.",
      distractors: ["Ni los Spine se conectan entre sí ni los Leaf entre sí.", "Spine-Leaf usa enrutamiento L3 ECMP en vez de depender de STP bloqueando enlaces."]
    },
    {
      id: "q128", partId: 12, chapterId: 42, difficulty: "Básico",
      question: "¿Qué estándar IEEE corresponde a PoE+ capaz de suministrar hasta 30 W por puerto?",
      options: ["802.3af", "802.3at", "802.1Q", "802.1w"],
      answer: 1,
      explanation: "802.3af = PoE (15.4W), 802.3at = PoE+ (30W), 802.3bt = PoE++/4PPoE (60W–100W).",
      distractors: ["802.3af es PoE original (15.4W).", "802.1Q es VLAN trunking.", "802.1w es RSTP."]
    },
    // Ch 43 (V2 Ch 14)
    {
      id: "q129", partId: 12, chapterId: 43, difficulty: "Básico",
      question: "¿Qué suite de protocolos se utiliza comúnmente para cifrar túneles VPN Site-to-Site sobre Internet público entre dos routers corporativos?",
      options: ["IPsec", "Telnet", "TFTP", "CDP"],
      answer: 0,
      explanation: "IPsec proporciona confidencialidad (cifrado AES), integridad (SHA) y autenticación entre pares VPN sobre redes públicas.",
      distractors: ["Telnet y TFTP viajan en texto plano.", "CDP solo opera en enlaces locales Capa 2."]
    },
    // Ch 44 (V2 Ch 15)
    {
      id: "q130", partId: 12, chapterId: 44, difficulty: "Básico",
      question: "Un servicio como Microsoft 365 o Google Workspace, donde los usuarios acceden directamente a la aplicación vía navegador sin administrar servidores ni sistemas operativos, es un ejemplo de:",
      options: ["IaaS", "PaaS", "SaaS", "On-Premises Bare-Metal"],
      answer: 2,
      explanation: "SaaS (Software as a Service) entrega aplicaciones completas listas para el usuario final; el proveedor gestiona infraestructura, SO y software.",
      distractors: ["IaaS entrega máquinas virtuales donde tú gestionas el SO.", "PaaS ofrece entornos para desplegar código propio."]
    },
    // Ch 45 (V2 Ch 16)
    {
      id: "q131", partId: 13, chapterId: 45, difficulty: "Intermedio",
      question: "En una arquitectura SDN basada en controlador, ¿qué tipo de interfaz comunica al Controlador SDN con los switches y routers de la red?",
      options: ["Northbound API (NBI)", "Southbound Interface (SBI)", "East-West API", "Console Port únicamente"],
      answer: 1,
      explanation: "Las interfaces Southbound (SBI, como OpenFlow, NETCONF, RESTCONF, SSH) conectan al controlador hacia abajo con los dispositivos de red; Northbound (NBI, REST) conecta hacia arriba con aplicaciones.",
      distractors: ["Northbound conecta aplicaciones externas con el controlador.", "No depende solo de consola física."]
    },
    {
      id: "q132", partId: 13, chapterId: 45, difficulty: "Básico",
      question: "¿Cuál de los 3 planos de un router realiza el reenvío físico de paquetes entrantes hacia la interfaz de salida usando hardware ASIC/CEF?",
      options: ["Control Plane", "Data Plane (Forwarding Plane)", "Management Plane", "Security Plane"],
      answer: 1,
      explanation: "El Data Plane (plano de datos) reenvía los paquetes de usuario a alta velocidad; el Control Plane calcula tablas (OSPF/STP) y el Management Plane gestiona SSH/SNMP/Syslog.",
      distractors: ["Control Plane construye las tablas, no reenvía cada paquete de datos.", "Management Plane maneja administración del equipo."]
    },
    // Ch 46 (V2 Ch 17)
    {
      id: "q133", partId: 13, chapterId: 46, difficulty: "Intermedio",
      question: "En una fábrica Cisco Software-Defined Access (SDA) gestionada por DNA Center, ¿qué tecnología encapsula el plano de datos del Overlay y cuál maneja el plano de control?",
      options: [
        "Datos = VXLAN; Control = LISP",
        "Datos = OSPF; Control = STP",
        "Datos = Telnet; Control = ARP",
        "Datos = CAPWAP; Control = RIP"
      ],
      answer: 0,
      explanation: "En Cisco SDA Overlay: VXLAN encapsula el tráfico de datos, LISP funciona como plano de control para localizar endpoints y TrustSec (SGT) aplica políticas.",
      distractors: ["OSPF/IS-IS se usan en el Underlay, no como overlay VXLAN.", "CAPWAP es para túneles AP–WLC."]
    },
    // Ch 47 (V2 Ch 18)
    {
      id: "q134", partId: 13, chapterId: 47, difficulty: "Básico",
      question: "En una API RESTful, ¿qué verbo HTTP corresponde a la operación CRUD de 'Leer / Consultar' (Read) y cuál a 'Crear' (Create)?",
      options: ["GET (Read) y POST (Create)", "POST (Read) y GET (Create)", "DELETE (Read) y PUT (Create)", "PATCH (Read) y HEAD (Create)"],
      answer: 0,
      explanation: "Correspondencia CRUD estándar: Create = POST, Read = GET, Update = PUT/PATCH, Delete = DELETE.",
      distractors: ["Las demás opciones invierten o mezclan los verbos HTTP."]
    },
    {
      id: "q135", partId: 13, chapterId: 47, difficulty: "Intermedio", tag: "show-output",
      question: "¿Cuál de los siguientes fragmentos tiene sintaxis JSON 100% VÁLIDA?",
      codeOutput: `Opción A: { "hostname": "R1", "vlans": [10, 20], "active": true }
Opción B: { 'hostname': 'R1', 'vlans': [10, 20] }
Opción C: { "hostname": "R1", "vlans": [10, 20], }
Opción D: { hostname: "R1", vlans: (10, 20) }`,
      options: ["Opción A", "Opción B", "Opción C", "Opción D"],
      answer: 0,
      explanation: "JSON exige comillas DOBLES para claves y strings, arreglos entre corchetes [] y prohíbe comas finales (trailing commas).",
      distractors: ["Opción B usa comillas simples (inválido en JSON).", "Opción C tiene una coma sobrante al final.", "Opción D omite comillas en claves y usa paréntesis."]
    },
    // Ch 48 (V2 Ch 19)
    {
      id: "q136", partId: 13, chapterId: 48, difficulty: "Intermedio",
      question: "¿Cuál de estas herramientas de automatización es Agentless (sin agente en los equipos de red), usa modelo Push sobre SSH y archivos YAML llamados Playbooks?",
      options: ["Puppet", "Chef", "Ansible", "SNMPv2c"],
      answer: 2,
      explanation: "Ansible es Agentless (no requiere instalar agente en routers/switches), opera por Push vía SSH/NETCONF, está escrito en Python y usa Playbooks en YAML.",
      distractors: ["Puppet y Chef son Agent-based, modelo Pull y escritos en Ruby.", "SNMPv2c es un protocolo de monitoreo, no una herramienta de automatización IaC."]
    },
    {
      id: "q137", partId: 13, chapterId: 48, difficulty: "Intermedio", multi: true,
      question: "¿Qué DOS afirmaciones son verdaderas sobre Puppet y Chef en comparación con Ansible? (Elige 2)",
      options: [
        "Tanto Puppet como Chef utilizan una arquitectura basada en Agentes (Agent-based)",
        "Tanto Puppet como Chef utilizan un modelo Pull (el agente consulta periódicamente al servidor)",
        "Puppet usa Playbooks escritos en YAML sin agente",
        "Chef está escrito en Python y usa SSH sin agente",
        "Ansible requiere instalar un agente Ruby en cada switch Catalyst"
      ],
      answer: [0, 1],
      explanation: "Puppet (Manifests) y Chef (Cookbooks/Recipes) están escritos en Ruby, requieren agente y usan modelo Pull; Ansible es Agentless/Push en Python/YAML.",
      distractors: ["Playbooks/YAML y Python/SSH pertenecen a Ansible."]
    },
    {
      id: "q138", partId: 10, chapterId: 35, difficulty: "Intermedio", multi: true,
      question: "¿Qué DOS comandos son obligatorios o válidos para habilitar Port Security con aprendizaje dinámico guardado en running-config en un puerto de switch? (Elige 2)",
      options: [
        "switchport mode access",
        "switchport port-security mac-address sticky",
        "switchport mode dynamic auto",
        "ip port-security enable",
        "no switchport"
      ],
      answer: [0, 1],
      explanation: "Port Security exige fijar el puerto en modo 'access' y 'switchport port-security mac-address sticky' guarda las MACs aprendidas en la running-config.",
      distractors: ["dynamic auto es incompatible con port-security.", "'no switchport' lo convierte en puerto enrutado L3."]
    }
  ];

  const VOL2_FLASHCARDS = [
    { id: "fc73", partId: 9, front: "Ubicación recomendada: ACL Estándar vs ACL Extendida", back: "ACL Estándar (1–99): lo más CERCA DEL DESTINO.\nACL Extendida (100–199): lo más CERCA DEL ORIGEN." },
    { id: "fc74", partId: 9, front: "Reglas de procesamiento de una ACL en Cisco IOS", back: "1. Secuencial de arriba hacia abajo (First-Match).\n2. Existe un 'deny any' implícito al final de toda ACL.\n3. No filtra hasta aplicarse con 'ip access-group' o 'access-class'." },
    { id: "fc75", partId: 9, front: "Palabras clave de ACL: 'host' y 'any'", back: "host 10.1.1.5 = 10.1.1.5 0.0.0.0\nany = 0.0.0.0 255.255.255.255" },
    { id: "fc76", partId: 9, front: "¿Cómo se aplica una ACL para restringir acceso SSH en líneas VTY?", back: "line vty 0 15\n access-class <numero-o-nombre> in" },
    { id: "fc77", partId: 10, front: "Diferencias clave entre TACACS+ y RADIUS", back: "TACACS+ (Cisco): TCP 49, cifra TODO el paquete, separa AAA.\nRADIUS (Estándar): UDP 1812/1813, cifra SOLO la contraseña, combina Auth+Authz." },
    { id: "fc78", partId: 10, front: "Modos de violación de Port Security (Protect vs Restrict vs Shutdown)", back: "Protect: descarta en silencio (sin log ni contador).\nRestrict: descarta + syslog + incrementa contador.\nShutdown (defecto): pone el puerto en err-disabled + syslog." },
    { id: "fc79", partId: 10, front: "Valores por defecto al habilitar 'switchport port-security'", back: "Máximo: 1 dirección MAC.\nViolación: Shutdown.\nRequisito previo: 'switchport mode access'." },
    { id: "fc80", partId: 10, front: "¿Qué hace 'switchport port-security mac-address sticky'?", back: "Aprende dinámicamente las direcciones MAC conectadas y las convierte en entradas seguras guardadas dentro de la running-config." },
    { id: "fc81", partId: 10, front: "Los 4 mensajes del proceso DHCP (DORA)", back: "1. Discover (Cliente → Broadcast)\n2. Offer (Servidor)\n3. Request (Cliente)\n4. Acknowledge (Servidor)" },
    { id: "fc82", partId: 10, front: "¿Dónde se configura 'ip helper-address <ip-dhcp>'?", back: "En la interfaz LAN del router que RECIBE los broadcasts Discover de los clientes." },
    { id: "fc83", partId: 10, front: "DHCP Snooping: Trusted vs Untrusted por defecto", back: "Por defecto TODOS los puertos son Untrusted.\nSolo los puertos hacia servidores DHCP legítimos o uplinks hacia ellos llevan 'ip dhcp snooping trust'." },
    { id: "fc84", partId: 10, front: "¿Qué ataque mitiga DAI (Dynamic ARP Inspection) y qué tabla usa?", back: "Mitiga ARP Spoofing / Man-in-the-Middle validando paquetes ARP contra la DHCP Snooping Binding Table." },
    { id: "fc85", partId: 11, front: "Los 8 niveles de severidad Syslog (0 al 7)", back: "0: Emergencies | 1: Alerts | 2: Critical | 3: Errors\n4: Warnings | 5: Notifications | 6: Informational | 7: Debugging" },
    { id: "fc86", partId: 11, front: "Niveles Stratum en NTP (UDP 123)", back: "Stratum 0: reloj atómico/GPS.\nStratum 1: conectado directo a Stratum 0.\nStratum 1–15 válidos (menor = más preciso). Stratum 16 = no sincronizado." },
    { id: "fc87", partId: 11, front: "SNMPv2c vs SNMPv3 (puertos UDP 161/162)", back: "SNMPv2c: community strings en texto plano.\nSNMPv3: usuarios con autenticación y cifrado (AuthPriv)." },
    { id: "fc88", partId: 11, front: "Terminología NAT: Inside Local vs Inside Global vs Outside Global", back: "Inside Local: IP privada del host interno.\nInside Global: IP pública traducida del host interno.\nOutside Global: IP pública del servidor en Internet." },
    { id: "fc89", partId: 11, front: "¿Qué comando habilita PAT (NAT Overload) usando la IP de la interfaz WAN?", back: "ip nat inside source list <acl> interface <wan-if> overload\n(Más 'ip nat inside' en LAN e 'ip nat outside' en WAN)." },
    { id: "fc90", partId: 11, front: "QoS: Policing vs Shaping", back: "Policing: descarta tráfico excedente de inmediato.\nShaping: encola el exceso en buffer y suaviza la salida (menos pérdida, algo más de retardo)." },
    { id: "fc91", partId: 11, front: "Marcado QoS recomendado para Voz (VoIP) en Capa 2 y Capa 3", back: "Capa 2 (802.1Q): CoS 5.\nCapa 3 (IP): DSCP EF (Expedited Forwarding = 46)." },
    { id: "fc92", partId: 11, front: "HSRP: Prioridad por defecto, Preempt y MAC Virtual", back: "Prioridad por defecto: 100 (mayor gana).\nPreempt: DESHABILITADO por defecto ('standby X preempt').\nMAC v1: 0000.0c07.acXX | v2: 0000.0c9f.fXXX." },
    { id: "fc93", partId: 11, front: "Diferencia entre HSRP, VRRP y GLBP", back: "HSRP: Cisco, Active/Standby.\nVRRP: Estándar abierto, Master/Backup.\nGLBP: Cisco, balanceo de carga activo-activo." },
    { id: "fc94", partId: 12, front: "Arquitectura Spine-Leaf (Data Center)", back: "Cada switch Leaf se conecta a TODOS los Spine.\nNunca hay enlaces Spine-Spine ni Leaf-Leaf.\nLatencia predecible de 2 saltos (tráfico Este-Oeste)." },
    { id: "fc95", partId: 12, front: "Estándares PoE: 802.3af vs 802.3at vs 802.3bt", back: "802.3af (PoE): hasta 15.4 W\n802.3at (PoE+): hasta 30 W\n802.3bt (PoE++/UPOE): 60 W – 100 W" },
    { id: "fc96", partId: 12, front: "Modelos Cloud: IaaS vs PaaS vs SaaS", back: "IaaS: Infraestructura/VMs (AWS EC2).\nPaaS: Plataforma para tu código.\nSaaS: Aplicación lista para el usuario (Gmail, Office 365)." },
    { id: "fc97", partId: 13, front: "Los 3 planos de un router/switch (Data, Control, Management)", back: "Data Plane: reenvío de paquetes en hardware.\nControl Plane: protocolos y tablas (OSPF, STP).\nManagement Plane: gestión del equipo (SSH, SNMP, Syslog)." },
    { id: "fc98", partId: 13, front: "SDN: Northbound Interface (NBI) vs Southbound Interface (SBI)", back: "NBI (Norte): Controlador ↔ Aplicaciones (REST API).\nSBI (Sur): Controlador ↔ Switches/Routers (OpenFlow, NETCONF, RESTCONF, SSH)." },
    { id: "fc99", partId: 13, front: "Cisco SD-Access (SDA) Fabric: Underlay vs Overlay", back: "Underlay: red física IP (OSPF/IS-IS).\nOverlay: Datos = VXLAN, Control = LISP, Políticas = TrustSec (SGT)." },
    { id: "fc100", partId: 13, front: "Correspondencia CRUD ↔ Verbos HTTP en APIs REST", back: "Create = POST\nRead = GET\nUpdate = PUT / PATCH\nDelete = DELETE" },
    { id: "fc101", partId: 13, front: "Códigos de estado HTTP esenciales en REST APIs", back: "200 OK | 201 Created\n400 Bad Request | 401 Unauthorized | 403 Forbidden | 404 Not Found\n500 Internal Server Error" },
    { id: "fc102", partId: 13, front: "Reglas clave de sintaxis JSON", back: "Objetos: { \"clave\": \"valor\" } (siempre comillas DOBLES).\nArreglos: [1, 2, 3].\nSin comas sobrantes al final." },
    { id: "fc103", partId: 13, front: "Comparativa: Ansible vs Puppet vs Chef", back: "Ansible: Agentless, Push (SSH), Python, YAML Playbooks.\nPuppet: Agent, Pull (TCP 8140), Ruby, Manifests.\nChef: Agent, Pull (TCP 10002), Ruby, Recipes/Cookbooks." },
    { id: "fc104", partId: 10, front: "Puertos bien conocidos de DNS, DHCP, TFTP, NTP y Syslog", back: "DNS: 53 | DHCP: 67/68 | TFTP: 69 | NTP: 123 | Syslog: 514 (todos usan UDP)." },
    { id: "fc105", partId: 11, front: "CDP vs LLDP", back: "CDP: propietario Cisco, activo por defecto.\nLLDP: estándar IEEE 802.1AB (multivendor), se activa con 'lldp run'." },
    { id: "fc106", partId: 12, front: "Diseño LAN 2-Tier (Collapsed Core) vs 3-Tier", back: "3-Tier: Access + Distribution + Core (grandes campus).\n2-Tier: Access + Distribution/Core combinados (empresas medianas)." },
    { id: "fc107", partId: 9, front: "Sintaxis de una ACL extendida nombrada", back: "ip access-list extended <NOMBRE>\n permit tcp <orig> <wc> <dest> <wc> eq <puerto>" },
    { id: "fc108", partId: 10, front: "Triada CIA de Seguridad de la Información", back: "Confidencialidad (cifrado/control de acceso)\nIntegridad (hashes/firmas)\nDisponibilidad (redundancia/FHRP/anti-DoS)" }
  ];

  const VOL2_CLI_LABS = [
    {
      id: "v2lab1",
      category: "config",
      partId: 9,
      chapters: "Vol.2 Caps. 2–3",
      deviceType: "router",
      defaultHostname: "R-ACL",
      title: "Vol.2: ACL IPv4 Estándar y Aplicada en Interfaz",
      description: "Crea la ACL estándar 10 permitiendo la subred 192.168.10.0/24 y aplícala en sentido saliente (out) en GigabitEthernet0/1.",
      tasks: [
        { id: "t1", label: "Crear regla: access-list 10 permit 192.168.10.0 0.0.0.255", hint: "conf t → access-list 10 permit 192.168.10.0 0.0.0.255", check: (st) => (st.acls || []).some(a => a.includes("10") && a.includes("permit") && a.includes("192.168.10.0") && a.includes("0.0.0.255")) },
        { id: "t2", label: "Aplicar ACL 10 saliente en Gi0/1 (ip access-group 10 out)", hint: "int g0/1 → ip access-group 10 out", check: (st) => st.interfaces["GigabitEthernet0/1"]?.aclOut === "10" }
      ]
    },
    {
      id: "v2lab2",
      category: "config",
      partId: 10,
      chapters: "Vol.2 Caps. 6 y 8",
      deviceType: "switch",
      defaultHostname: "SW-SEC",
      title: "Vol.2: Switch Port Security y DHCP Snooping",
      description: "Asegura el puerto de usuario Gi0/1 con Port Security (máx 2 MAC, restrict, sticky) y activa DHCP Snooping con Gi0/24 como puerto Trusted.",
      tasks: [
        { id: "t1", label: "Configurar Gi0/1 en modo access + habilitar port-security", hint: "int g0/1 → switchport mode access → switchport port-security", check: (st) => st.interfaces["GigabitEthernet0/1"]?.mode === "access" && st.interfaces["GigabitEthernet0/1"]?.portSec === true },
        { id: "t2", label: "Fijar máximo 2 MAC, violación restrict y sticky en Gi0/1", hint: "switchport port-security maximum 2 → switchport port-security violation restrict → switchport port-security mac-address sticky", check: (st) => st.interfaces["GigabitEthernet0/1"]?.portSecMax === 2 && st.interfaces["GigabitEthernet0/1"]?.portSecViol === "restrict" && st.interfaces["GigabitEthernet0/1"]?.portSecSticky === true },
        { id: "t3", label: "Activar ip dhcp snooping globalmente y trust en Gi0/24", hint: "conf t → ip dhcp snooping → int g0/24 → ip dhcp snooping trust", check: (st) => st.dhcpSnooping === true && st.interfaces["GigabitEthernet0/24"]?.dhcpTrust === true }
      ]
    },
    {
      id: "v2lab3",
      category: "config",
      partId: 11,
      chapters: "Vol.2 Cap. 10",
      deviceType: "router",
      defaultHostname: "R-NAT",
      title: "Vol.2: Configuración de PAT (NAT Overload)",
      description: "Marca Gi0/0 como inside, Gi0/1 como outside, crea la ACL 1 para 192.168.1.0/24 y configura NAT Overload sobre Gi0/1.",
      tasks: [
        { id: "t1", label: "Configurar 'ip nat inside' en Gi0/0 e 'ip nat outside' en Gi0/1", hint: "int g0/0 → ip nat inside → int g0/1 → ip nat outside", check: (st) => st.interfaces["GigabitEthernet0/0"]?.natRole === "inside" && st.interfaces["GigabitEthernet0/1"]?.natRole === "outside" },
        { id: "t2", label: "Crear ACL 1: access-list 1 permit 192.168.1.0 0.0.0.255", hint: "conf t → access-list 1 permit 192.168.1.0 0.0.0.255", check: (st) => (st.acls || []).some(a => a.includes("1") && a.includes("192.168.1.0")) },
        { id: "t3", label: "Configurar ip nat inside source list 1 interface Gi0/1 overload", hint: "ip nat inside source list 1 interface GigabitEthernet0/1 overload", check: (st) => Boolean(st.natOverload) }
      ]
    },
    {
      id: "v2lab4",
      category: "config",
      partId: 11,
      chapters: "Vol.2 Caps. 9 y 12",
      deviceType: "router",
      defaultHostname: "R-HSRP",
      title: "Vol.2: Servicios IP (NTP, Syslog y HSRP Active)",
      description: "Configura el servidor NTP 10.1.1.100, Syslog en 10.1.1.200 y HSRP grupo 1 en Gi0/0 con IP virtual 192.168.10.1, prioridad 110 y preempt.",
      tasks: [
        { id: "t1", label: "Configurar ntp server 10.1.1.100 y logging host 10.1.1.200", hint: "conf t → ntp server 10.1.1.100 → logging host 10.1.1.200", check: (st) => st.ntpServer === "10.1.1.100" && st.syslogHost === "10.1.1.200" },
        { id: "t2", label: "En Gi0/0 configurar standby 1 ip 192.168.10.1", hint: "int g0/0 → standby 1 ip 192.168.10.1", check: (st) => st.interfaces["GigabitEthernet0/0"]?.hsrpIp === "192.168.10.1" },
        { id: "t3", label: "En Gi0/0 configurar standby 1 priority 110 y standby 1 preempt", hint: "standby 1 priority 110 → standby 1 preempt", check: (st) => st.interfaces["GigabitEthernet0/0"]?.hsrpPrio === 110 && st.interfaces["GigabitEthernet0/0"]?.hsrpPreempt === true }
      ]
    }
  ];

  // Append Volume 2 data seamlessly into CCNA_DATA
  window.CCNA_DATA.PARTS.push(...VOL2_PARTS);
  window.CCNA_DATA.CHAPTERS.push(...VOL2_CHAPTERS);
  window.CCNA_DATA.QUIZZES.push(...VOL2_QUIZZES);
  window.CCNA_DATA.FLASHCARDS.push(...VOL2_FLASHCARDS);
  window.CCNA_DATA.CLI_LABS.push(...VOL2_CLI_LABS);
})();
