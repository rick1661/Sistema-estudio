// CCNA 200-301 Volume 1 Quiz Bank (64 questions across all 8 Parts)
window.CCNA_DATA = window.CCNA_DATA || {};

window.CCNA_DATA.QUIZZES = [
  // ================= PART I (1-8) =================
  {
    id: "q1",
    partId: 1,
    chapterId: 1,
    difficulty: "Básico",
    question: "¿Qué capa del modelo OSI agrega tanto una cabecera (header) como una cola (trailer/FCS) durante el proceso de encapsulación?",
    options: [
      "Capa 1 (Física)",
      "Capa 2 (Enlace de Datos)",
      "Capa 3 (Red)",
      "Capa 4 (Transporte)"
    ],
    answer: 1,
    explanation: "La Capa 2 (Enlace de Datos, como Ethernet) es la única capa que agrega tanto una cabecera (direcciones MAC y Tipo) como un tráiler (FCS para detección de errores)."
  },
  {
    id: "q2",
    partId: 1,
    chapterId: 1,
    difficulty: "Básico",
    question: "¿Cuál es la Unidad de Datos de Protocolo (PDU) correspondiente a las capas 4, 3 y 2 respectivamente en TCP/IP?",
    options: [
      "Paquete, Trama, Segmento",
      "Segmento, Paquete, Trama",
      "Trama, Paquete, Segmento",
      "Segmento, Trama, Bits"
    ],
    answer: 1,
    explanation: "En Capa 4 (Transporte) la PDU es el Segmento (TCP) o Datagrama (UDP); en Capa 3 (Red) es el Paquete; y en Capa 2 (Enlace de Datos) es la Trama (Frame)."
  },
  {
    id: "q3",
    partId: 1,
    chapterId: 2,
    difficulty: "Básico",
    question: "¿Cuál es la longitud máxima estándar permitida para un segmento de cable UTP en 1000BASE-T (Ethernet Gigabit)?",
    options: [
      "50 metros",
      "100 metros",
      "500 metros",
      "2 kilómetros"
    ],
    answer: 1,
    explanation: "Todos los estándares Ethernet sobre cobre UTP (10BASE-T, 100BASE-TX, 1000BASE-T y 10GBASE-T en Cat6a) tienen una distancia máxima estándar de 100 metros."
  },
  {
    id: "q4",
    partId: 1,
    chapterId: 2,
    difficulty: "Intermedio",
    question: "Si deseas conectar directamente dos switches Cisco antiguos sin soporte Auto-MDIX usando interfaces FastEthernet (100BASE-TX), ¿qué tipo de cable UTP necesitas?",
    options: [
      "Cable directo (Straight-through)",
      "Cable cruzado (Crossover)",
      "Cable rollover (Consola)",
      "Cable coaxial"
    ],
    answer: 1,
    explanation: "Dos switches transmiten por los mismos pines (3 y 6) y reciben por los mismos pines (1 y 2), por lo que requieren un cable cruzado (crossover) si no existe Auto-MDIX."
  },
  {
    id: "q5",
    partId: 1,
    chapterId: 2,
    difficulty: "Intermedio",
    question: "¿Cuántos bits tiene una dirección MAC Ethernet y cuál es la dirección MAC de broadcast?",
    options: [
      "32 bits; 255.255.255.255",
      "48 bits; FFFF.FFFF.FFFF",
      "64 bits; FE80::FFFF",
      "48 bits; 0000.0000.0000"
    ],
    answer: 1,
    explanation: "Una dirección MAC tiene 48 bits (6 bytes, 12 dígitos hexadecimales). Los primeros 24 bits son el OUI del fabricante y la dirección de broadcast es FFFF.FFFF.FFFF."
  },
  {
    id: "q6",
    partId: 1,
    chapterId: 2,
    difficulty: "Intermedio",
    question: "¿Qué estándar Ethernet utiliza los 4 pares de hilos del cable UTP simultáneamente para transmitir y recibir?",
    options: [
      "10BASE-T",
      "100BASE-TX",
      "1000BASE-T",
      "1000BASE-LX"
    ],
    answer: 2,
    explanation: "1000BASE-T (IEEE 802.3ab) utiliza los 4 pares trenzados simultáneamente en ambas direcciones para alcanzar 1 Gbps sobre cobre."
  },
  {
    id: "q7",
    partId: 1,
    chapterId: 3,
    difficulty: "Intermedio",
    question: "Cuando un router reenvía un paquete IP de una LAN Ethernet a otra LAN Ethernet (sin NAT), ¿qué direcciones cambian?",
    options: [
      "Cambian las direcciones IP origen y destino; las MAC se mantienen iguales",
      "Cambian las direcciones MAC origen y destino; las IP se mantienen iguales",
      "Solo cambia la dirección IP destino y la MAC destino",
      "Cambian tanto las direcciones IP como las MAC"
    ],
    answer: 1,
    explanation: "En el enrutamiento IP estándar (sin NAT), las direcciones IP origen y destino permanecen inalteradas de extremo a extremo, mientras el router descarta la cabecera L2 entrante y crea una nueva con nuevas direcciones MAC."
  },
  {
    id: "q8",
    partId: 1,
    chapterId: 3,
    difficulty: "Básico",
    question: "PC1 (192.168.1.10/24) necesita enviar datos a un servidor en 10.5.5.20/24. Su tabla ARP está vacía. ¿Por qué dirección IP preguntará PC1 en su solicitud ARP?",
    options: [
      "Por la IP del servidor 10.5.5.20",
      "Por la IP de su Default Gateway (router local)",
      "Por la dirección 255.255.255.255",
      "No envía ARP, usa DNS directamente"
    ],
    answer: 1,
    explanation: "Como 10.5.5.20 está en una subred remota, PC1 debe enviar la trama a su Default Gateway y por tanto hace ARP para descubrir la MAC del Default Gateway."
  },

  // ================= PART II (9-16) =================
  {
    id: "q9",
    partId: 2,
    chapterId: 4,
    difficulty: "Básico",
    question: "¿En qué memoria de un switch Cisco se almacena el archivo 'startup-config' para que persista tras un reinicio?",
    options: [
      "RAM",
      "ROM",
      "NVRAM",
      "CPU Cache"
    ],
    answer: 2,
    explanation: "La RAM guarda la 'running-config' (volátil), Flash guarda la imagen IOS y NVRAM guarda la 'startup-config' (no volátil)."
  },
  {
    id: "q10",
    partId: 2,
    chapterId: 4,
    difficulty: "Básico",
    question: "Te encuentras en el prompt 'SW1(config-if)#' y deseas ejecutar 'show ip interface brief' sin salir de ese modo. ¿Qué comando debes usar?",
    options: [
      "exec show ip interface brief",
      "do show ip interface brief",
      "run show ip interface brief",
      "enable show ip interface brief"
    ],
    answer: 1,
    explanation: "El comando 'do' permite ejecutar comandos de Privileged EXEC desde cualquier modo o submodo de configuración."
  },
  {
    id: "q11",
    partId: 2,
    chapterId: 5,
    difficulty: "Básico",
    question: "¿Cómo construye dinámicamente un switch Ethernet su tabla de direcciones MAC (CAM)?",
    options: [
      "Leyendo la dirección MAC destino de cada trama entrante",
      "Leyendo la dirección MAC origen de cada trama entrante y asociándola al puerto de entrada",
      "Enviando solicitudes ARP periódicas a todos los hosts",
      "Intercambiando tablas MAC mediante paquetes OSPF"
    ],
    answer: 1,
    explanation: "Un switch siempre aprende direcciones inspeccionando la MAC ORIGEN de las tramas entrantes y toma decisiones de reenvío consultando la MAC DESTINO."
  },
  {
    id: "q12",
    partId: 2,
    chapterId: 5,
    difficulty: "Intermedio",
    question: "Un switch recibe una trama unicast cuya dirección MAC destino NO está en su tabla MAC. ¿Qué acción realiza?",
    options: [
      "Descarta la trama y envía un mensaje ICMP Unreachable",
      "Envía una solicitud ARP por todos los puertos",
      "Inunda (flood) la trama por todos los puertos de la misma VLAN excepto por el que entró",
      "La envía únicamente al Default Gateway"
    ],
    answer: 2,
    explanation: "Una trama Unknown Unicast se inunda (flooding) por todos los puertos activos de la misma VLAN, excluyendo el puerto de entrada."
  },
  {
    id: "q13",
    partId: 2,
    chapterId: 6,
    difficulty: "Intermedio",
    question: "¿Cuál de los siguientes comandos NO es estrictamente necesario para habilitar el acceso SSH en un switch Cisco IOS?",
    options: [
      "ip domain-name ejemplo.local",
      "crypto key generate rsa",
      "transport input ssh (en line vty)",
      "service password-encryption"
    ],
    answer: 3,
    explanation: "Para SSH se requiere hostname no predeterminado, ip domain-name, generar claves RSA, usuario local/login y transport input ssh. 'service password-encryption' es buena práctica pero no requisito de SSH."
  },
  {
    id: "q14",
    partId: 2,
    chapterId: 6,
    difficulty: "Intermedio",
    question: "Un administrador desde la red 10.20.0.0/24 no puede conectarse por SSH a un switch cuya SVI VLAN 1 tiene 10.10.0.2/24, aunque hosts en 10.10.0.0/24 sí pueden. ¿Cuál es la causa más probable?",
    options: [
      "Falta configurar 'ip routing' en el switch Capa 2",
      "Falta configurar 'ip default-gateway' en el switch",
      "La VLAN 1 está bloqueada por Spanning Tree",
      "El comando 'enable secret' no está configurado"
    ],
    answer: 1,
    explanation: "Un switch Capa 2 necesita 'ip default-gateway <ip-router>' en modo global para responder tráfico administrativo proveniente de otras subredes."
  },
  {
    id: "q15",
    partId: 2,
    chapterId: 7,
    difficulty: "Avanzado",
    question: "El puerto Fa0/1 de SW1 está configurado manualmente con 'speed 100' y 'duplex full'. El puerto Fa0/1 de SW2 conectado a él está en configuración por defecto (autonegociación). ¿En qué estado operará el enlace?",
    options: [
      "Ambos en 100 Mbps Full-Duplex",
      "SW1 en 100/Full y SW2 en 100/Half (Duplex Mismatch)",
      "El enlace no levantará (down/down)",
      "Ambos caerán a 10 Mbps Half-Duplex"
    ],
    answer: 1,
    explanation: "Al deshabilitarse autonegociación en SW1, SW2 detecta la velocidad 100 Mbps por señal eléctrica (parallel detection), pero según IEEE usa Half-Duplex por defecto para 10/100 Mbps, creando un Duplex Mismatch."
  },
  {
    id: "q16",
    partId: 2,
    chapterId: 7,
    difficulty: "Intermedio",
    question: "¿Qué indica un aumento rápido en el contador 'late collisions' en una interfaz de switch Ethernet?",
    options: [
      "La interfaz está en estado err-disabled",
      "Un posible Duplex Mismatch o cableado superior a la longitud máxima",
      "El router remoto tiene una ruta estática mal configurada",
      "Demasiadas direcciones MAC aprendidas"
    ],
    answer: 1,
    explanation: "Las colisiones tardías (después de los primeros 64 bytes) son el síntoma clásico de un Duplex Mismatch (un lado en Full y el otro en Half) o un cable excesivamente largo."
  },

  // ================= PART III (17-24) =================
  {
    id: "q17",
    partId: 3,
    chapterId: 8,
    difficulty: "Básico",
    question: "En un enlace trunk IEEE 802.1Q, ¿qué característica tiene la VLAN Nativa?",
    options: [
      "Se etiqueta con prioridad máxima de QoS",
      "Sus tramas viajan sin etiqueta (untagged) a través del trunk",
      "Solo transporta tráfico de teléfonos IP",
      "No puede cambiarse de la VLAN 1"
    ],
    answer: 1,
    explanation: "IEEE 802.1Q no inserta cabecera de etiqueta en las tramas pertenecientes a la VLAN nativa (por defecto VLAN 1), y debe coincidir en ambos extremos del trunk."
  },
  {
    id: "q18",
    partId: 3,
    chapterId: 8,
    difficulty: "Intermedio",
    question: "Dos switches conectados entre sí tienen configurados sus puertos en 'switchport mode dynamic auto'. ¿Cuál será el estado operacional del enlace?",
    options: [
      "Trunk 802.1Q",
      "Access (NO formará trunk)",
      "Err-disabled",
      "Trunk ISL"
    ],
    answer: 1,
    explanation: "En DTP, 'dynamic auto' solo espera pasivamente a que el otro extremo inicie la negociación. Auto + Auto nunca forma un trunk; resulta en puerto Access."
  },
  {
    id: "q19",
    partId: 3,
    chapterId: 8,
    difficulty: "Intermedio",
    question: "¿Qué comando se usa en una interfaz de switch para asignar un teléfono IP Cisco a la VLAN 50 mientras el PC detrás del teléfono permanece en la VLAN 10?",
    options: [
      "switchport mode trunk + allowed vlan 10,50",
      "switchport access vlan 10 y switchport voice vlan 50",
      "switchport native vlan 10 y switchport access vlan 50",
      "switchport voice only 50"
    ],
    answer: 1,
    explanation: "La configuración recomendada es puerto en modo access con 'switchport access vlan 10' (datos) y 'switchport voice vlan 50' (voz etiquetada con 802.1Q)."
  },
  {
    id: "q20",
    partId: 3,
    chapterId: 9,
    difficulty: "Básico",
    question: "¿Qué criterio utiliza Spanning Tree Protocol (STP) para elegir el Root Bridge?",
    options: [
      "El switch con la mayor dirección IP de administración",
      "El switch con el menor Bridge ID (Prioridad + MAC)",
      "El switch con mayor cantidad de puertos activos",
      "El switch con el mayor Bridge ID"
    ],
    answer: 1,
    explanation: "El Root Bridge siempre es el switch con el Bridge ID (BID) numéricamente más bajo, comparando primero la Prioridad y en empate la dirección MAC base."
  },
  {
    id: "q21",
    partId: 3,
    chapterId: 9,
    difficulty: "Intermedio",
    question: "¿Cuáles son los tres estados de puerto en Rapid Spanning Tree Protocol (RSTP / 802.1w)?",
    options: [
      "Blocking, Listening, Forwarding",
      "Discarding, Learning, Forwarding",
      "Disabled, Blocking, Learning",
      "Standby, Active, Forwarding"
    ],
    answer: 1,
    explanation: "RSTP simplifica los cinco estados de 802.1D (Disabled, Blocking, Listening, Learning, Forwarding) en solo tres: Discarding, Learning y Forwarding."
  },
  {
    id: "q22",
    partId: 3,
    chapterId: 9,
    difficulty: "Avanzado",
    question: "Un switch no-root tiene dos rutas de igual costo hacia el Root Bridge que llegan desde el MISMO switch vecino (mismo BID vecino). ¿Qué criterio de desempate decide cuál será el Root Port?",
    options: [
      "El menor número de puerto local",
      "El menor Port ID (prioridad.número) anunciado por el switch vecino (upstream)",
      "La mayor dirección MAC del puerto local",
      "Se balancea carga entre ambos puertos automáticamente"
    ],
    answer: 1,
    explanation: "En caso de empate en costo y en BID vecino, STP desempata eligiendo el puerto que recibe el menor Port ID del switch vecino (upstream)."
  },
  {
    id: "q23",
    partId: 3,
    chapterId: 10,
    difficulty: "Intermedio",
    question: "¿Qué sucede si un puerto configurado con PortFast y BPDU Guard recibe una trama BPDU de otro switch?",
    options: [
      "El puerto se convierte automáticamente en Root Port",
      "El puerto pasa inmediatamente al estado err-disabled",
      "Las BPDUs se descartan pero el puerto sigue enviando datos",
      "El switch se reinicia para recalcular STP"
    ],
    answer: 1,
    explanation: "BPDU Guard protege puertos de acceso PortFast poniendo el puerto en estado err-disabled en cuanto recibe una BPDU inesperada."
  },
  {
    id: "q24",
    partId: 3,
    chapterId: 10,
    difficulty: "Intermedio",
    question: "¿Qué combinación de modos en 'channel-group' formará correctamente un EtherChannel negociado con LACP (802.3ad)?",
    options: [
      "passive en un extremo y passive en el otro",
      "active en un extremo y passive en el otro",
      "active en un extremo y desirable en el otro",
      "on en un extremo y active en el otro"
    ],
    answer: 1,
    explanation: "LACP usa los modos 'active' y 'passive'. Forma EtherChannel con active+active o active+passive. 'desirable' pertenece a PAgP y 'on' no envía paquetes LACP."
  },

  // ================= PART IV (25-32) =================
  {
    id: "q25",
    partId: 4,
    chapterId: 11,
    difficulty: "Básico",
    question: "¿Cuántas direcciones IP de host utilizables proporciona una subred con prefijo /26?",
    options: [
      "30",
      "62",
      "64",
      "126"
    ],
    answer: 1,
    explanation: "Un prefijo /26 deja 32 - 26 = 6 bits de host. 2^6 - 2 = 64 - 2 = 62 direcciones de host utilizables."
  },
  {
    id: "q26",
    partId: 4,
    chapterId: 11,
    difficulty: "Intermedio",
    question: "Necesitas diseñar una subred para un departamento con 115 hosts utilizando la menor cantidad posible de direcciones IP. ¿Qué máscara CIDR debes elegir?",
    options: [
      "/24 (255.255.255.0)",
      "/25 (255.255.255.128)",
      "/26 (255.255.255.192)",
      "/27 (255.255.255.224)"
    ],
    answer: 1,
    explanation: "/26 solo admite 62 hosts (insuficiente). /25 deja 7 bits de host: 2^7 - 2 = 126 hosts utilizables, suficiente y óptimo para 115 hosts."
  },
  {
    id: "q27",
    partId: 4,
    chapterId: 12,
    difficulty: "Básico",
    question: "¿Cuál de las siguientes direcciones pertenece al rango de direcciones privadas RFC 1918 de Clase B?",
    options: [
      "172.15.10.1",
      "172.28.45.10",
      "172.32.1.1",
      "169.254.10.5"
    ],
    answer: 1,
    explanation: "El rango privado de Clase B (RFC 1918) es 172.16.0.0/12, que abarca desde 172.16.0.0 hasta 172.31.255.255."
  },
  {
    id: "q28",
    partId: 4,
    chapterId: 13,
    difficulty: "Básico",
    question: "¿Cuál es la representación en máscara decimal punteada del prefijo /20?",
    options: [
      "255.255.224.0",
      "255.255.240.0",
      "255.255.248.0",
      "255.255.192.0"
    ],
    answer: 1,
    explanation: "/20 = 16 bits (255.255) + 4 bits en el tercer octeto (128+64+32+16 = 240) → 255.255.240.0."
  },
  {
    id: "q29",
    partId: 4,
    chapterId: 14,
    difficulty: "Intermedio",
    question: "Dada la dirección de host 192.168.10.105/27, ¿cuál es su dirección de subred (Network ID)?",
    options: [
      "192.168.10.64",
      "192.168.10.96",
      "192.168.10.104",
      "192.168.10.0"
    ],
    answer: 1,
    explanation: "/27 = 255.255.255.224. Magic Number = 256 - 224 = 32. Múltiplos: 0, 32, 64, 96, 128. Como 105 está entre 96 y 127, el ID de subred es 192.168.10.96."
  },
  {
    id: "q30",
    partId: 4,
    chapterId: 14,
    difficulty: "Intermedio",
    question: "¿Cuál es la dirección de Broadcast de la subred a la que pertenece el host 172.16.75.40/20?",
    options: [
      "172.16.75.255",
      "172.16.79.255",
      "172.16.80.255",
      "172.16.255.255"
    ],
    answer: 1,
    explanation: "/20 = 255.255.240.0 → Magic Number = 16 en el 3er octeto. Múltiplos: 0, 16, 32, 48, 64, 80. La subred es 172.16.64.0 y la siguiente empieza en 80, así que el Broadcast es 172.16.79.255."
  },
  {
    id: "q31",
    partId: 4,
    chapterId: 14,
    difficulty: "Avanzado",
    question: "¿Cuál de las siguientes direcciones IP es una dirección de HOST VÁLIDA dentro de la subred 10.1.4.128/28?",
    options: [
      "10.1.4.128",
      "10.1.4.142",
      "10.1.4.143",
      "10.1.4.144"
    ],
    answer: 1,
    explanation: "/28 tiene Magic Number 16. La subred 10.1.4.128 abarca 128 (ID) hasta 143 (Broadcast). Los hosts válidos van de .129 a .142."
  },
  {
    id: "q32",
    partId: 4,
    chapterId: 13,
    difficulty: "Intermedio",
    question: "¿Qué máscara Wildcard corresponde exactamente a la subred 10.20.32.0/22?",
    options: [
      "0.0.1.255",
      "0.0.3.255",
      "0.0.7.255",
      "0.0.252.0"
    ],
    answer: 1,
    explanation: "/22 = 255.255.252.0. Restando de 255.255.255.255 obtenemos 0.0.3.255."
  },

  // ================= PART V (33-40) =================
  {
    id: "q33",
    partId: 5,
    chapterId: 15,
    difficulty: "Básico",
    question: "En la salida de 'show ip route', ¿qué significa una entrada marcada con el código 'L' y máscara /32?",
    options: [
      "Una ruta de loopback remota aprendida dinámicamente",
      "La dirección IP local configurada directamente en una interfaz activa del router",
      "Una ruta estática de respaldo",
      "Una ruta hacia un enlace serial local"
    ],
    answer: 1,
    explanation: "Cisco IOS agrega automáticamente una ruta 'L' (/32) para la IP exacta configurada en cada interfaz activa, junto a la ruta 'C' para la subred conectada."
  },
  {
    id: "q34",
    partId: 5,
    chapterId: 15,
    difficulty: "Avanzado",
    question: "Un router tiene en su tabla de rutas: 10.1.0.0/16 (OSPF, AD 110), 10.1.2.0/24 (RIP, AD 120) y 10.1.2.0/26 (EIGRP, AD 90). ¿Qué ruta elegirá para enviar un paquete hacia 10.1.2.70?",
    options: [
      "10.1.0.0/16 (OSPF)",
      "10.1.2.0/24 (RIP)",
      "10.1.2.0/26 (EIGRP)",
      "Descartará el paquete por empate"
    ],
    answer: 1,
    explanation: "Ojo al rango: 10.1.2.0/26 solo cubre de .0 a .63, ¡así que NO coincide con .70! Entre /16 y /24 (que sí coinciden con .70), gana /24 (RIP) por Longest Prefix Match, sin importar su mayor AD."
  },
  {
    id: "q35",
    partId: 5,
    chapterId: 16,
    difficulty: "Intermedio",
    question: "¿Qué comando configura una ruta estática flotante hacia 192.168.50.0/24 vía 10.0.0.2 para que actúe SOLO como respaldo de una ruta aprendida por OSPF?",
    options: [
      "ip route 192.168.50.0 255.255.255.0 10.0.0.2 90",
      "ip route 192.168.50.0 255.255.255.0 10.0.0.2 120",
      "ip route 192.168.50.0 255.255.255.0 10.0.0.2 1",
      "ip route 192.168.50.0 255.255.255.0 10.0.0.2 100"
    ],
    answer: 1,
    explanation: "OSPF tiene Distancia Administrativa 110. Para que la ruta estática sea flotante (respaldo), necesita una AD mayor a 110 (por ejemplo, 120)."
  },
  {
    id: "q36",
    partId: 5,
    chapterId: 16,
    difficulty: "Básico",
    question: "¿Cuál es el orden correcto de Distancia Administrativa de MENOR (más confiable) a MAYOR por defecto en Cisco IOS?",
    options: [
      "Connected (0) → Static (1) → OSPF (110) → EIGRP (90)",
      "Connected (0) → Static (1) → EIGRP (90) → OSPF (110) → RIP (120)",
      "Static (0) → Connected (1) → eBGP (20) → OSPF (110)",
      "Connected (0) → eBGP (20) → Static (50) → OSPF (110)"
    ],
    answer: 1,
    explanation: "Valores oficiales Cisco: Connected = 0, Static = 1, eBGP = 20, Internal EIGRP = 90, OSPF = 110, IS-IS = 115, RIP = 120."
  },
  {
    id: "q37",
    partId: 5,
    chapterId: 17,
    difficulty: "Intermedio",
    question: "Al configurar Router-on-a-Stick en un router Cisco, ¿qué comando es obligatorio dentro de la subinterfaz Gi0/0.20 antes de poder asignar una dirección IP?",
    options: [
      "switchport mode trunk",
      "encapsulation dot1Q 20",
      "vlan 20",
      "ip routing"
    ],
    answer: 1,
    explanation: "IOS requiere especificar el encapsulamiento y la VLAN ('encapsulation dot1Q 20') en la subinterfaz antes de aceptar el comando 'ip address'."
  },
  {
    id: "q38",
    partId: 5,
    chapterId: 17,
    difficulty: "Intermedio",
    question: "En un switch Capa 3, configuraste 'interface vlan 10' e 'interface vlan 20' con sus IPs y ambas están up/up, pero los hosts de VLAN 10 aún no pueden alcanzar VLAN 20. ¿Qué comando global probablemente olvidaste?",
    options: [
      "ip default-gateway",
      "ip routing",
      "switchport routing",
      "mls qos"
    ],
    answer: 1,
    explanation: "En los switches multicapa Catalyst, el enrutamiento IPv4 suele venir deshabilitado de fábrica; debes activar 'ip routing' en configuración global."
  },
  {
    id: "q39",
    partId: 5,
    chapterId: 17,
    difficulty: "Básico",
    question: "¿Qué comando convierte un puerto de switch Capa 3 en un puerto enrutado (routed port) capaz de recibir una dirección IP directamente?",
    options: [
      "switchport mode routed",
      "no switchport",
      "ip routing interface",
      "layer3 enable"
    ],
    answer: 1,
    explanation: "El comando 'no switchport' en modo de configuración de interfaz convierte un puerto de switch L3 en una interfaz enrutada de Capa 3."
  },
  {
    id: "q40",
    partId: 5,
    chapterId: 18,
    difficulty: "Intermedio",
    question: "¿Qué mecanismo de red utiliza 'traceroute' para descubrir cada router en la ruta hacia un destino?",
    options: [
      "Solicitudes ARP secuenciales",
      "Incremento progresivo del campo TTL (1, 2, 3...) provocando respuestas ICMP Time Exceeded",
      "Consultas SNMP a cada router intermedio",
      "Mensajes OSPF Hello con prioridad 0"
    ],
    answer: 1,
    explanation: "Traceroute envía paquetes empezando con TTL=1, luego TTL=2, etc. Cada router que decrementa el TTL a 0 descarta el paquete y devuelve ICMP Time Exceeded con su IP."
  },

  // ================= PART VI (41-48) =================
  {
    id: "q41",
    partId: 6,
    chapterId: 19,
    difficulty: "Básico",
    question: "¿Qué direcciones multicast IPv4 utiliza OSPFv2 para comunicarse con todos los routers OSPF y con los DR/BDR respectivamente?",
    options: [
      "224.0.0.9 y 224.0.0.10",
      "224.0.0.5 y 224.0.0.6",
      "224.0.0.1 y 224.0.0.2",
      "224.0.0.5 y 224.0.0.10"
    ],
    answer: 1,
    explanation: "224.0.0.5 = AllSPFRouters; 224.0.0.6 = AllDRouters (DR y BDR). (224.0.0.9 es RIPv2 y 224.0.0.10 es EIGRP)."
  },
  {
    id: "q42",
    partId: 6,
    chapterId: 19,
    difficulty: "Intermedio",
    question: "En una LAN Ethernet con cuatro routers OSPFv2, dos routers DROTHER aparecen entre sí en estado '2WAY/DROTHER' al ejecutar 'show ip ospf neighbor'. ¿Esto indica un fallo?",
    options: [
      "Sí, hay un problema de MTU entre ellos",
      "Sí, sus áreas OSPF no coinciden",
      "No, es el comportamiento completamente normal entre routers DROTHER",
      "Sí, falta configurar el mismo Process ID"
    ],
    answer: 2,
    explanation: "En segmentos multiacceso Broadcast, los DROTHER forman adyacencia FULL únicamente con el DR y el BDR, permaneciendo en estado 2-WAY entre sí para ahorrar LSAs."
  },
  {
    id: "q43",
    partId: 6,
    chapterId: 19,
    difficulty: "Intermedio",
    question: "¿Con qué valor de OSPF Interface Priority te aseguras de que un router NUNCA sea elegido ni DR ni BDR en un segmento Ethernet?",
    options: [
      "1",
      "0",
      "255",
      "65535"
    ],
    answer: 1,
    explanation: "Una prioridad OSPF de 0 ('ip ospf priority 0') descalifica a la interfaz de la elección de DR y BDR."
  },
  {
    id: "q44",
    partId: 6,
    chapterId: 20,
    difficulty: "Intermedio",
    question: "Un router sin comando 'router-id' tiene activas Loopback0 (10.0.0.1/32), Gi0/0 (192.168.1.1/24) y Gi0/1 (203.0.113.1/30). ¿Qué OSPF Router ID elegirá al iniciar?",
    options: [
      "203.0.113.1",
      "192.168.1.1",
      "10.0.0.1",
      "0.0.0.0"
    ],
    answer: 2,
    explanation: "En ausencia de 'router-id' manual, OSPF SIEMPRE prefiere la IP más alta de una interfaz Loopback activa (10.0.0.1) antes que cualquier interfaz física, sin importar que las físicas tengan IPs mayores."
  },
  {
    id: "q45",
    partId: 6,
    chapterId: 20,
    difficulty: "Intermedio",
    question: "¿Qué efecto produce el comando 'passive-interface GigabitEthernet0/1' dentro de 'router ospf 1'?",
    options: [
      "Apaga la interfaz Gi0/1 y deja de anunciar su subred",
      "Deja de enviar y procesar paquetes Hello en Gi0/1, pero SIGUE anunciando su subred en OSPF",
      "Cambia el costo OSPF de la interfaz a infinito",
      "Convierte la interfaz en tipo Point-to-Point"
    ],
    answer: 1,
    explanation: "Una interfaz pasiva evita que se formen adyacencias OSPF no autorizadas en LANs de usuarios, mientras continúa anunciando el prefijo de esa LAN al resto de los routers OSPF."
  },
  {
    id: "q46",
    partId: 6,
    chapterId: 20,
    difficulty: "Avanzado",
    question: "Con la configuración OSPF por defecto (sin cambiar reference-bandwidth), ¿qué costo OSPF asigna Cisco IOS a un enlace FastEthernet (100M) y a un enlace GigabitEthernet (1G)?",
    options: [
      "10 para FastEthernet y 1 para GigabitEthernet",
      "1 para FastEthernet y 1 para GigabitEthernet",
      "19 para FastEthernet y 4 para GigabitEthernet",
      "100 para FastEthernet y 10 para GigabitEthernet"
    ],
    answer: 1,
    explanation: "El Reference Bandwidth por defecto es 100 Mbps (100/100 = 1; 100/1000 = 0.1 → redondeado a 1). Por eso se recomienda ajustar 'auto-cost reference-bandwidth' en redes Gigabit/10G."
  },
  {
    id: "q47",
    partId: 6,
    chapterId: 21,
    difficulty: "Intermedio",
    question: "¿Cuál de los siguientes parámetros NO necesita coincidir entre dos routers para formar una adyacencia OSPFv2?",
    options: [
      "Area ID",
      "Temporizadores Hello y Dead",
      "Process ID de OSPF",
      "Máscara de subred en enlaces multiacceso"
    ],
    answer: 2,
    explanation: "El Process ID ('router ospf 10' vs 'router ospf 20') es puramente local y NO necesita coincidir entre routers vecinos."
  },
  {
    id: "q48",
    partId: 6,
    chapterId: 21,
    difficulty: "Intermedio",
    question: "¿Qué ventaja tiene configurar 'ip ospf network point-to-point' en un enlace Ethernet dedicado que conecta solo dos routers?",
    options: [
      "Aumenta el ancho de banda del enlace",
      "Elimina la elección de DR/BDR y acelera la convergencia OSPF",
      "Permite usar diferentes máscaras de subred en cada extremo",
      "Desactiva la necesidad de paquetes Hello"
    ],
    answer: 1,
    explanation: "Al cambiar el tipo de red a point-to-point en un enlace Ethernet entre dos routers, se omite el tiempo de espera/elección de DR/BDR y simplifica las LSAs."
  },

  // ================= PART VII (49-56) =================
  {
    id: "q49",
    partId: 7,
    chapterId: 22,
    difficulty: "Básico",
    question: "¿Cuál es la forma abreviada válida y más corta de la dirección IPv6 2001:0db8:0000:0000:0050:0000:0000:0001?",
    options: [
      "2001:db8::50::1",
      "2001:db8::50:0:0:1",
      "2001:db8:0:0:5:0:0:1",
      "2001:db8::0050:0:0:1"
    ],
    answer: 1,
    explanation: "Solo se puede usar '::' UNA vez por dirección (por lo que '2001:db8::50::1' es inválida). Se eliminan ceros a la izquierda (0050 → 50, nunca el cero a la derecha)."
  },
  {
    id: "q50",
    partId: 7,
    chapterId: 23,
    difficulty: "Básico",
    question: "¿Qué tipo de dirección IPv6 corresponde al prefijo FE80::/10?",
    options: [
      "Global Unicast (GUA)",
      "Unique Local (ULA)",
      "Link-Local (LLA)",
      "Multicast"
    ],
    answer: 2,
    explanation: "FE80::/10 identifica direcciones Link-Local, válidas únicamente dentro del enlace local (no enrutables) y obligatorias en toda interfaz IPv6."
  },
  {
    id: "q51",
    partId: 7,
    chapterId: 23,
    difficulty: "Básico",
    question: "¿Qué dirección multicast IPv6 representa a 'Todos los Routers' en el enlace local?",
    options: [
      "FF02::1",
      "FF02::2",
      "FF02::5",
      "FE80::1"
    ],
    answer: 1,
    explanation: "FF02::1 = todos los nodos en el enlace local; FF02::2 = todos los routers en el enlace local (usada por hosts al enviar Router Solicitations)."
  },
  {
    id: "q52",
    partId: 7,
    chapterId: 23,
    difficulty: "Intermedio",
    question: "¿Qué prefijo IPv6 equivale conceptualmente a las direcciones privadas RFC 1918 de IPv4?",
    options: [
      "2000::/3",
      "FC00::/7 (FD00::/8)",
      "FF00::/8",
      "::1/128"
    ],
    answer: 1,
    explanation: "Las direcciones Unique Local (ULA) utilizan el prefijo FC00::/7 (en la práctica FD00::/8 para asignación local) y no son enrutables en la Internet pública."
  },
  {
    id: "q53",
    partId: 7,
    chapterId: 24,
    difficulty: "Avanzado",
    question: "Si una interfaz tiene dirección MAC 0011.2233.4455, ¿cuál será su Interface ID de 64 bits generado mediante EUI-64?",
    options: [
      "0011:22FF:FE33:4455",
      "0211:22FF:FE33:4455",
      "0111:22FF:FE33:4455",
      "0011:FFFE:2233:4455"
    ],
    answer: 1,
    explanation: "1) Insertamos FFFE en medio → 0011:22FF:FE33:4455. 2) Invertimos el 7º bit del primer byte: 00 (00000000) pasa a 02 (00000010) → 0211:22FF:FE33:4455."
  },
  {
    id: "q54",
    partId: 7,
    chapterId: 24,
    difficulty: "Intermedio",
    question: "¿Qué protocolo reemplaza la funcionalidad de ARP en IPv6 para resolver direcciones IPv6 en direcciones MAC?",
    options: [
      "ARP6",
      "NDP (Neighbor Discovery Protocol sobre ICMPv6)",
      "SLAAC-ARP",
      "DHCPv6"
    ],
    answer: 1,
    explanation: "IPv6 no utiliza ARP; usa NDP (ICMPv6) mediante mensajes Neighbor Solicitation (NS) al multicast Solicited-Node y Neighbor Advertisement (NA)."
  },
  {
    id: "q55",
    partId: 7,
    chapterId: 24,
    difficulty: "Básico",
    question: "¿Qué comando global en un router Cisco habilita el reenvío de paquetes IPv6 y el envío de mensajes Router Advertisement (RA)?",
    options: [
      "ipv6 routing",
      "ipv6 unicast-routing",
      "ip routing ipv6",
      "ipv6 enable"
    ],
    answer: 1,
    explanation: "'ipv6 unicast-routing' es obligatorio en modo global para que un router Cisco enrute paquetes IPv6 y envíe mensajes RA para SLAAC."
  },
  {
    id: "q56",
    partId: 7,
    chapterId: 25,
    difficulty: "Intermedio",
    question: "¿Cuál de los siguientes comandos configura correctamente una ruta estática IPv6 usando una dirección Link-Local como siguiente salto?",
    options: [
      "ipv6 route 2001:db8:2::/64 fe80::2",
      "ipv6 route 2001:db8:2::/64 GigabitEthernet0/0 fe80::2",
      "ip route 2001:db8:2::/64 Gi0/0 fe80::2",
      "ipv6 route 2001:db8:2::/64 next-hop fe80::2"
    ],
    answer: 1,
    explanation: "Cuando el next-hop es una dirección Link-Local (FE80::), Cisco IOS obliga a indicar también la interfaz de salida local."
  },

  // ================= PART VIII (57-64) =================
  {
    id: "q57",
    partId: 8,
    chapterId: 26,
    difficulty: "Básico",
    question: "¿Cuáles son los tres canales no solapados de 20 MHz en la banda inalámbrica de 2.4 GHz (Norteamérica/Latam)?",
    options: [
      "1, 5 y 9",
      "1, 6 y 11",
      "2, 7 y 12",
      "36, 40 y 44"
    ],
    answer: 1,
    explanation: "En la banda de 2.4 GHz, los canales 1, 6 y 11 son los únicos tres canales de 20 MHz que no se solapan entre sí."
  },
  {
    id: "q58",
    partId: 8,
    chapterId: 26,
    difficulty: "Intermedio",
    question: "¿Cuál de los siguientes estándares IEEE 802.11 opera EXCLUSIVAMENTE en la banda de 5 GHz?",
    options: [
      "802.11n (Wi-Fi 4)",
      "802.11ac (Wi-Fi 5)",
      "802.11ax (Wi-Fi 6)",
      "802.11g"
    ],
    answer: 1,
    explanation: "802.11ac (Wi-Fi 5) opera únicamente en 5 GHz (al igual que el antiguo 802.11a). 802.11n y 802.11ax operan en 2.4 y 5 GHz."
  },
  {
    id: "q59",
    partId: 8,
    chapterId: 26,
    difficulty: "Básico",
    question: "¿Qué mecanismo de acceso al medio utilizan las redes inalámbricas 802.11?",
    options: [
      "CSMA/CD en Full-Duplex",
      "CSMA/CA en Half-Duplex",
      "Token Passing",
      "SDMA en Full-Duplex"
    ],
    answer: 1,
    explanation: "Wi-Fi comparte el espectro RF en Half-Duplex y no puede detectar colisiones mientras transmite, por lo que emplea CSMA/CA (Collision Avoidance)."
  },
  {
    id: "q60",
    partId: 8,
    chapterId: 27,
    difficulty: "Intermedio",
    question: "¿Qué puertos UDP utiliza el protocolo CAPWAP entre un Lightweight AP y un Cisco WLC?",
    options: [
      "UDP 161 (Control) y UDP 162 (Datos)",
      "UDP 5246 (Control) y UDP 5247 (Datos)",
      "TCP 443 (Control) y TCP 80 (Datos)",
      "UDP 1812 (Control) y UDP 1813 (Datos)"
    ],
    answer: 1,
    explanation: "CAPWAP utiliza UDP 5246 para el túnel de Control (cifrado con DTLS) y UDP 5247 para el túnel de Datos."
  },
  {
    id: "q61",
    partId: 8,
    chapterId: 27,
    difficulty: "Intermedio",
    question: "¿Qué modo de operación de un Cisco Lightweight AP permite conmutar tráfico localmente en una sucursal si se pierde la conexión WAN hacia el WLC central?",
    options: [
      "Local",
      "Monitor",
      "FlexConnect",
      "Rogue Detector"
    ],
    answer: 2,
    explanation: "FlexConnect (antes H-REAP) permite que los APs en sucursales remotas conmuten el tráfico de usuarios localmente y continúen operando incluso si cae el enlace al WLC."
  },
  {
    id: "q62",
    partId: 8,
    chapterId: 28,
    difficulty: "Intermedio",
    question: "¿Qué protocolo de autenticación introduce WPA3-Personal para reemplazar a PSK y proteger contra ataques de diccionario offline?",
    options: [
      "TKIP",
      "SAE (Simultaneous Authentication of Equals)",
      "WEP-128",
      "LEAP"
    ],
    answer: 1,
    explanation: "WPA3-Personal sustituye el 4-way handshake de PSK por SAE (Dragonfly), proporcionando Forward Secrecy y resistencia a ataques de diccionario offline."
  },
  {
    id: "q63",
    partId: 8,
    chapterId: 28,
    difficulty: "Básico",
    question: "En una red Wi-Fi empresarial con WPA2-Enterprise (802.1X), ¿qué rol cumple el AP/WLC?",
    options: [
      "Supplicant",
      "Authenticator",
      "Authentication Server",
      "Certificate Authority"
    ],
    answer: 1,
    explanation: "En 802.1X: el cliente es el Supplicant, el AP/WLC es el Authenticator (intermediario) y el servidor RADIUS (ej. ISE) es el Authentication Server."
  },
  {
    id: "q64",
    partId: 8,
    chapterId: 29,
    difficulty: "Intermedio",
    question: "Al conectar un Lightweight AP en modo Local a un switch Catalyst, ¿cómo debe configurarse normalmente el puerto del switch hacia el AP (suponiendo tráfico tunelizado al WLC)?",
    options: [
      "Como puerto Trunk permitiendo todas las VLANs de los SSIDs",
      "Como puerto Access en la VLAN de administración de APs",
      "Como puerto enrutado (no switchport)",
      "Como puerto EtherChannel obligatorio"
    ],
    answer: 1,
    explanation: "Un Lightweight AP en modo Local encapsula todo el tráfico de clientes en túneles CAPWAP hacia el WLC, por lo que solo requiere un puerto Access en su VLAN de gestión. El puerto Trunk va hacia el WLC."
  },

  // ================= SHOW OUTPUT INTERPRETATION LAB QUESTIONS (65-74) =================
  {
    id: "q65",
    partId: 5,
    chapterId: 15,
    difficulty: "Avanzado",
    tag: "show-output",
    question: "Analiza la siguiente salida de 'show ip route' en R1. ¿Por qué interfaz reenviará R1 un paquete destinado a la dirección IP 10.10.20.130?",
    codeOutput: `R1# show ip route
S*   0.0.0.0/0 [1/0] via 203.0.113.1, GigabitEthernet0/0
O    10.10.0.0/16 [110/20] via 172.16.1.2, GigabitEthernet0/1
S    10.10.20.0/25 [1/0] via 172.16.2.2, GigabitEthernet0/2
O    10.10.20.128/26 [110/30] via 172.16.3.2, GigabitEthernet0/3`,
    options: [
      "GigabitEthernet0/0 (ruta por defecto con AD 1)",
      "GigabitEthernet0/1 (OSPF /16 con mejor métrica)",
      "GigabitEthernet0/2 (ruta estática /25 con AD 1)",
      "GigabitEthernet0/3 (OSPF /26 por Longest Prefix Match)"
    ],
    answer: 3,
    explanation: "10.10.20.0/25 solo abarca .0 a .127 (NO incluye .130). Entre /0, /16 y /26 (.128 a .191), 10.10.20.128/26 coincide con .130 y es el prefijo más largo (Longest Prefix Match), por lo que sale por Gi0/3."
  },
  {
    id: "q66",
    partId: 3,
    chapterId: 9,
    difficulty: "Avanzado",
    tag: "show-output",
    question: "Observa esta salida de 'show spanning-tree vlan 10' en SW2. ¿Cuál es el estado actual de SW2 respecto al Root Bridge y qué rol tiene Gi0/1?",
    codeOutput: `SW2# show spanning-tree vlan 10
VLAN0010
  Spanning tree enabled protocol rstp
  Root ID    Priority    24586
             Address     0011.2233.4455
             Cost        4
             Port        1 (GigabitEthernet0/1)
  Bridge ID  Priority    32778 (priority 32768 sys-id-ext 10)
             Address     00aa.bbcc.ddee

Interface        Role Sts Cost      Prio.Nbr Type
---------------- ---- --- --------- -------- ----
Gi0/1            Root FWD 4         128.1    P2p
Gi0/2            Altn BLK 4         128.2    P2p`,
    options: [
      "SW2 ES el Root Bridge y Gi0/2 está enviando tráfico",
      "SW2 NO es el Root Bridge; Gi0/1 es el Root Port (Forwarding) y Gi0/2 está bloqueado como Alternate",
      "SW2 usa STP clásico (802.1D) y hay un bucle activo",
      "SW2 tiene prioridad menor que el Root Bridge"
    ],
    answer: 1,
    explanation: "El Root ID (24586, MAC 0011.2233.4455) es distinto al Bridge ID local (32778), por lo que SW2 NO es el Root. Gi0/1 es el Root Port (FWD) con costo 4 hacia el Root, y Gi0/2 es Alternate (BLK/Discarding)."
  },
  {
    id: "q67",
    partId: 3,
    chapterId: 8,
    difficulty: "Intermedio",
    tag: "show-output",
    question: "Revisa la salida de 'show interfaces trunk' en SW1. Los usuarios de la VLAN 30 conectados en SW1 no llegan a los servidores de VLAN 30 detrás de SW2. ¿Cuál es la causa exacta?",
    codeOutput: `SW1# show interfaces trunk
Port        Mode         Encapsulation  Status        Native vlan
Gi0/24      on           802.1q         trunking      99

Port        Vlans allowed on trunk
Gi0/24      10,20,99

Port        Vlans allowed and active in management domain
Gi0/24      10,20,99`,
    options: [
      "El puerto Gi0/24 no está operando en modo trunk",
      "La VLAN 30 no está incluida en la lista de VLANs permitidas en el trunk Gi0/24",
      "La VLAN nativa 99 bloquea todo el tráfico etiquetado",
      "El encapsulamiento debería ser ISL en lugar de 802.1q"
    ],
    answer: 1,
    explanation: "Bajo 'Vlans allowed on trunk', Gi0/24 solo permite 10, 20 y 99. Falta ejecutar 'switchport trunk allowed vlan add 30' (y asegurar que VLAN 30 exista en la base de datos)."
  },
  {
    id: "q68",
    partId: 2,
    chapterId: 5,
    difficulty: "Intermedio",
    tag: "show-output",
    question: "Un switch tiene la siguiente tabla MAC. Si recibe por Gi0/1 una trama de VLAN 10 con MAC origen aaaa.1111.1111 y MAC destino cccc.3333.3333, ¿qué hará el switch?",
    codeOutput: `SW1# show mac address-table dynamic
Vlan    Mac Address       Type        Ports
----    -----------       --------    -----
  10    aaaa.1111.1111    DYNAMIC     Gi0/1
  10    bbbb.2222.2222    DYNAMIC     Gi0/2
  20    cccc.3333.3333    DYNAMIC     Gi0/3`,
    options: [
      "La reenviará directamente por Gi0/3",
      "La inundará (flood) únicamente por los puertos activos de VLAN 10 excepto Gi0/1",
      "La descartará porque Gi0/1 ya está en la tabla",
      "La inundará por Gi0/2 y Gi0/3"
    ],
    answer: 1,
    explanation: "¡Trampa clásica! cccc.3333.3333 está aprendida en VLAN 20, NO en VLAN 10. Como la trama llegó por VLAN 10 y esa MAC es desconocida en VLAN 10, el switch la inunda solo por el resto de puertos de la VLAN 10."
  },
  {
    id: "q69",
    partId: 6,
    chapterId: 19,
    difficulty: "Intermedio",
    tag: "show-output",
    question: "Analiza la salida de 'show ip ospf neighbor' en R4. ¿Qué afirmación describe correctamente el estado de la red OSPF?",
    codeOutput: `R4# show ip ospf neighbor
Neighbor ID     Pri   State           Dead Time   Address         Interface
1.1.1.1           1   FULL/DR         00:00:34    10.0.0.1        GigabitEthernet0/0
2.2.2.2           1   FULL/BDR        00:00:37    10.0.0.2        GigabitEthernet0/0
3.3.3.3           0   2WAY/DROTHER    00:00:32    10.0.0.3        GigabitEthernet0/0`,
    options: [
      "Hay un fallo de MTU entre R4 y 3.3.3.3 porque está en estado 2WAY",
      "R4 es un DROTHER, 1.1.1.1 es el DR, 2.2.2.2 es el BDR y el estado 2WAY con 3.3.3.3 es normal",
      "3.3.3.3 está configurado con passive-interface",
      "El enlace Gi0/0 está configurado como red Point-to-Point"
    ],
    answer: 1,
    explanation: "En una red Broadcast multiacceso, es completamente normal que dos DROTHER permanezcan en estado 2WAY entre sí, mientras ambos alcanzan FULL con el DR (1.1.1.1) y el BDR (2.2.2.2)."
  },
  {
    id: "q70",
    partId: 2,
    chapterId: 7,
    difficulty: "Avanzado",
    tag: "show-output",
    question: "Un usuario reporta lentitud extrema en su estación de trabajo conectada a Fa0/5. Al inspeccionar 'show interfaces Fa0/5', ves lo siguiente. ¿Qué problema existe?",
    codeOutput: `SW1# show interfaces FastEthernet0/5
FastEthernet0/5 is up, line protocol is up (connected)
  Half-duplex, 100Mb/s, media type is 10/100BaseTX
     0 runts, 0 giants, 0 throttles
     1842 input errors, 1420 CRC, 0 frame, 0 overrun
     956 collisions, 412 late collisions`,
    options: [
      "La interfaz está en estado err-disabled",
      "Existe un Duplex Mismatch (este lado está en Half-duplex y el otro probablemente en Full-duplex fijo)",
      "Falta configurar la VLAN de voz en Fa0/5",
      "El cable es de fibra monomodo incompatible"
    ],
    answer: 1,
    explanation: "La combinación de Half-duplex con cientos de 'late collisions' y errores CRC es la firma clásica de un Duplex Mismatch."
  },
  {
    id: "q71",
    partId: 3,
    chapterId: 10,
    difficulty: "Intermedio",
    tag: "show-output",
    question: "Revisa la salida de 'show etherchannel summary' en SW1. ¿Cuál es el estado del Port-Channel 1?",
    codeOutput: `SW1# show etherchannel summary
Flags:  D - down        P - bundled in port-channel
        I - stand-alone s - suspended
        R - Layer3      S - Layer2
        U - in use

Group  Port-channel  Protocol    Ports
------+-------------+-----------+-----------------------------------------------
1      Po1(SU)         LACP      Gi0/1(P)   Gi0/2(P)   Gi0/3(I)`,
    options: [
      "Po1 es un EtherChannel Capa 3 caído",
      "Po1 es un EtherChannel Capa 2 operativo con Gi0/1 y Gi0/2 agrupados, pero Gi0/3 está operando independiente (stand-alone)",
      "Todos los puertos están suspendidos por STP",
      "El protocolo negociado es PAgP propietario de Cisco"
    ],
    answer: 1,
    explanation: "(SU) significa Layer 2 (S) y En Uso/Up (U). Gi0/1(P) y Gi0/2(P) están agrupados en el canal LACP, mientras Gi0/3(I) está stand-alone (probable error de configuración o modo LACP en el extremo remoto)."
  },
  {
    id: "q72",
    partId: 7,
    chapterId: 24,
    difficulty: "Intermedio",
    tag: "show-output",
    question: "Analiza la salida de 'show ipv6 interface brief' en R1. ¿Qué dirección IPv6 fue generada automáticamente en Gi0/0 para uso exclusivo en el enlace local?",
    codeOutput: `R1# show ipv6 interface brief
GigabitEthernet0/0         [up/up]
    FE80::20C:29FF:FE4A:1122
    2001:DB8:ACAD:1::1
GigabitEthernet0/1         [administratively down/down]
    unassigned`,
    options: [
      "2001:DB8:ACAD:1::1",
      "FE80::20C:29FF:FE4A:1122",
      "GigabitEthernet0/1",
      "Ninguna, falta configurar una dirección Link-Local"
    ],
    answer: 1,
    explanation: "FE80::20C:29FF:FE4A:1122 es la dirección Link-Local (prefijo FE80::/10, generada con EUI-64 por el patrón FF:FE en el centro), mientras 2001:DB8:ACAD:1::1 es la Global Unicast."
  },
  {
    id: "q73",
    partId: 6,
    chapterId: 20,
    difficulty: "Avanzado",
    tag: "show-output",
    question: "Según la salida de 'show ip protocols' en R2, ¿por qué R2 NO está formando adyacencia OSPF con un router conectado a su interfaz GigabitEthernet0/1?",
    codeOutput: `R2# show ip protocols
Routing Protocol is "ospf 1"
  Router ID 2.2.2.2
  Maximum path: 4
  Routing for Networks:
    10.0.0.0 0.0.0.255 area 0
    192.168.2.0 0.0.0.255 area 0
  Passive Interface(s):
    GigabitEthernet0/1
  Distance: (default is 110)`,
    options: [
      "Porque el Process ID es 1 y debería ser 0",
      "Porque GigabitEthernet0/1 está configurada como Passive Interface y no envía ni procesa Hellos OSPF",
      "Porque la distancia administrativa 110 impide vecindades",
      "Porque el Router ID 2.2.2.2 es inválido"
    ],
    answer: 1,
    explanation: "Bajo 'Passive Interface(s)' aparece GigabitEthernet0/1. Una interfaz pasiva anuncia su subred pero bloquea el envío y recepción de paquetes Hello, impidiendo cualquier adyacencia OSPF por ese puerto."
  },
  {
    id: "q74",
    partId: 2,
    chapterId: 7,
    difficulty: "Básico",
    tag: "show-output",
    question: "Observa esta salida de 'show interfaces status'. ¿Qué indica el estado de la interfaz Gi0/3?",
    codeOutput: `SW1# show interfaces status
Port      Name               Status       Vlan       Duplex  Speed Type
Gi0/1     PC-Ventas          connected    10         a-full  a-1000 10/100/1000BaseTX
Gi0/2     Impresora          notconnect   10         auto    auto   10/100/1000BaseTX
Gi0/3     Sala-Juntas        err-disabled 10         auto    auto   10/100/1000BaseTX`,
    options: [
      "El cable está desconectado de Gi0/3",
      "Un administrador ejecutó 'shutdown' manualmente",
      "El switch deshabilitó automáticamente Gi0/3 por una violación de seguridad/protección (ej. BPDU Guard o Port-Security)",
      "Gi0/3 está negociando velocidad 10 Gbps"
    ],
    answer: 2,
    explanation: "El estado 'err-disabled' ocurre cuando el switch apaga un puerto ante una violación (como recibir una BPDU en un puerto con BPDU Guard o exceder el límite de MACs en Port-Security). Se recupera con 'shutdown' y 'no shutdown'."
  },

  // ================= MULTI-SELECT ("ELIGE 2") CCNA EXAM QUESTIONS (75-80) =================
  {
    id: "q75",
    partId: 1,
    chapterId: 1,
    difficulty: "Básico",
    multi: true,
    question: "¿Qué DOS protocolos operan en la Capa 4 (Transporte) del modelo OSI/TCP-IP? (Elige 2)",
    options: [
      "TCP",
      "IP",
      "UDP",
      "ARP",
      "Ethernet"
    ],
    answer: [0, 2],
    explanation: "TCP (orientado a conexión y confiable) y UDP (sin conexión y ligero) son los dos protocolos principales de la Capa 4 (Transporte). IP es Capa 3 y ARP/Ethernet operan en Capa 2."
  },
  {
    id: "q76",
    partId: 3,
    chapterId: 10,
    difficulty: "Intermedio",
    multi: true,
    question: "¿Qué DOS combinaciones de configuración de EtherChannel formarán exitosamente un canal negociado? (Elige 2)",
    options: [
      "LACP active en un extremo y LACP passive en el otro",
      "LACP passive en ambos extremos",
      "PAgP desirable en un extremo y PAgP auto en el otro",
      "LACP active en un extremo y PAgP desirable en el otro",
      "Estático 'on' en un extremo y LACP active en el otro"
    ],
    answer: [0, 2],
    explanation: "LACP forma canal con active+active o active+passive. PAgP forma canal con desirable+desirable o desirable+auto. Nunca se pueden mezclar LACP con PAgP ni 'on' con protocolos dinámicos."
  },
  {
    id: "q77",
    partId: 6,
    chapterId: 21,
    difficulty: "Intermedio",
    multi: true,
    question: "¿Qué DOS parámetros DEBEN coincidir obligatoriamente entre dos routers para formar una adyacencia OSPFv2? (Elige 2)",
    options: [
      "OSPF Process ID",
      "Area ID",
      "OSPF Router ID",
      "Temporizadores Hello y Dead",
      "Hostname del router"
    ],
    answer: [1, 3],
    explanation: "El Area ID y los temporizadores Hello/Dead DEBEN coincidir exactamente. El Process ID es local (no importa si difiere) y el Router ID debe ser ÚNICO (nunca igual)."
  },
  {
    id: "q78",
    partId: 7,
    chapterId: 23,
    difficulty: "Intermedio",
    multi: true,
    question: "¿Cuáles de las siguientes DOS direcciones IPv6 son direcciones válidas y correctamente abreviadas? (Elige 2)",
    options: [
      "2001:db8::1::5",
      "fe80::1",
      "2001:db8:0:1::abcd",
      "2001:0db8:gggg::1",
      "2001:db8:1:2:3:4:5:6:7"
    ],
    answer: [1, 2],
    explanation: "'fe80::1' y '2001:db8:0:1::abcd' son válidas. Las demás son inválidas: doble '::', letra hexadecimal 'g' inexistente y 9 hextetos en vez de 8."
  },
  {
    id: "q79",
    partId: 8,
    chapterId: 28,
    difficulty: "Intermedio",
    multi: true,
    question: "¿Qué DOS características de seguridad pertenecen específicamente a WPA3 respecto a WPA2? (Elige 2)",
    options: [
      "Uso de cifrado RC4 de 128 bits",
      "Autenticación SAE (Simultaneous Authentication of Equals) en modo Personal",
      "Uso obligatorio de Protected Management Frames (PMF)",
      "Reemplazo de AES por TKIP",
      "Eliminación de servidores RADIUS en modo Enterprise"
    ],
    answer: [1, 2],
    explanation: "WPA3 introduce SAE (Dragonfly) contra ataques de diccionario offline en modo Personal y hace obligatorio el uso de PMF (802.11w) para proteger tramas de administración."
  },
  {
    id: "q80",
    partId: 5,
    chapterId: 17,
    difficulty: "Intermedio",
    multi: true,
    question: "¿Qué DOS requisitos son necesarios para que una SVI (interface vlan 20) en un Switch Capa 3 pase a estado up/up? (Elige 2)",
    options: [
      "La VLAN 20 debe existir en la base de datos de VLANs del switch",
      "Al menos un puerto access o trunk que permita la VLAN 20 debe estar activo (Forwarding)",
      "Debe configurarse 'encapsulation dot1Q 20' dentro de interface vlan 20",
      "Debe ejecutarse 'no switchport' dentro de interface vlan 20",
      "Debe configurarse un servidor DHCP en el mismo switch"
    ],
    answer: [0, 1],
    explanation: "Para que una SVI esté up/up: la VLAN debe existir, la SVI debe estar 'no shutdown' y al menos un puerto físico (access o trunk) que transporte esa VLAN debe estar up/Forwarding."
  },

  // ================= PHASE 4: FULL 29-CHAPTER DIKTA COVERAGE + DISTRACTOR ANALYSIS (81-100) =================
  {
    id: "q81",
    partId: 1,
    chapterId: 3,
    difficulty: "Intermedio",
    question: "¿Por qué Cisco HDLC añade un campo propietario de 2 bytes llamado 'Type' al encabezado HDLC estándar en enlaces seriales WAN?",
    options: [
      "Para cifrar el tráfico WAN con AES",
      "Para identificar el protocolo de Capa 3 encapsulado (ej. IPv4 vs IPv6)",
      "Para reemplazar las direcciones IP en la WAN",
      "Para habilitar Spanning Tree sobre enlaces seriales"
    ],
    answer: 1,
    explanation: "El HDLC estándar de ISO no incluía campo de protocolo; Cisco agregó el campo Type para permitir transportar múltiples protocolos de Capa 3 sobre el mismo enlace serial.",
    distractors: [
      "HDLC no ofrece cifrado (eso corresponde a IPsec/TLS).",
      "Las direcciones IP siguen siendo necesarias en Capa 3.",
      "STP solo opera en redes LAN Ethernet con posibles bucles, no en enlaces seriales punto a punto."
    ]
  },
  {
    id: "q82",
    partId: 2,
    chapterId: 4,
    difficulty: "Básico",
    question: "Tras editar la configuración de un switch en 'running-config', ejecutas 'reload' sin guardar. ¿Qué ocurrirá al reiniciar el switch?",
    options: [
      "Los cambios se guardan automáticamente antes del reinicio",
      "Se perderán todos los cambios no guardados y el switch cargará 'startup-config' desde NVRAM",
      "Se borrará la imagen IOS de la memoria Flash",
      "El switch arrancará sin direcciones MAC"
    ],
    answer: 1,
    explanation: "La 'running-config' reside en RAM (volátil). Si no ejecutas 'copy running-config startup-config' (o 'wr'), al reiniciar se carga lo que estaba guardado en NVRAM.",
    distractors: [
      "Cisco IOS pregunta si deseas guardar, pero si respondes 'no' o reinicias sin guardar, no guarda automáticamente.",
      "Flash es memoria no volátil y 'reload' nunca borra la imagen IOS.",
      "Las direcciones MAC están grabadas en hardware (BIA) y no se pierden al reiniciar."
    ]
  },
  {
    id: "q83",
    partId: 2,
    chapterId: 6,
    difficulty: "Básico",
    question: "¿Qué comando se usa en modo de configuración global para evitar que las contraseñas en texto plano (como console o vty) aparezcan legibles en 'show running-config'?",
    options: [
      "enable secret",
      "service password-encryption",
      "ip ssh version 2",
      "transport input ssh"
    ],
    answer: 1,
    explanation: "'service password-encryption' aplica cifrado tipo 7 a todas las contraseñas en texto plano actuales y futuras dentro del archivo de configuración.",
    distractors: [
      "'enable secret' solo cifra la contraseña de acceso a modo privilegiado (#).",
      "'ip ssh version 2' configura el protocolo SSH, no ofusca contraseñas en running-config.",
      "'transport input ssh' restringe el protocolo de entrada en líneas VTY."
    ]
  },
  {
    id: "q84",
    partId: 4,
    chapterId: 11,
    difficulty: "Intermedio",
    question: "Al diseñar subredes con VLSM a partir de un bloque 192.168.10.0/24, ¿en qué orden debes asignar siempre las subredes para evitar fragmentación y solapamientos?",
    options: [
      "De la subred más pequeña (/30) a la más grande",
      "De la subred con mayor requerimiento de hosts a la de menor requerimiento",
      "En orden alfabético del nombre del departamento",
      "Asignando siempre /26 a todos los departamentos"
    ],
    answer: 1,
    explanation: "En VLSM siempre se asigna de mayor a menor cantidad de hosts para alinear naturalmente los límites de bloque (potencias de 2) y evitar desperdicio o solapamientos.",
    distractors: [
      "Empezar por /30 desalinea los bloques grandes (/26, /25) y provoca huecos desperdiciados.",
      "El orden alfabético no respeta los múltiplos de potencias de 2.",
      "Usar la misma máscara fija /26 es FLSM, no VLSM."
    ]
  },
  {
    id: "q85",
    partId: 4,
    chapterId: 12,
    difficulty: "Básico",
    question: "¿A qué clase IPv4 pertenece la dirección 191.255.10.5 y cuál es su máscara classful por defecto?",
    options: [
      "Clase A (/8)",
      "Clase B (/16)",
      "Clase C (/24)",
      "Clase D (Multicast)"
    ],
    answer: 1,
    explanation: "La Clase B abarca el primer octeto desde 128 hasta 191, con máscara por defecto /16 (255.255.0.0).",
    distractors: [
      "Clase A solo llega hasta 126 (127 es loopback).",
      "Clase C comienza en 192 (192–223).",
      "Clase D comienza en 224 (224–239)."
    ]
  },
  {
    id: "q86",
    partId: 4,
    chapterId: 12,
    difficulty: "Intermedio",
    question: "Un PC conectado a un switch recibe la dirección 169.254.42.18/16. ¿Qué indica esta dirección?",
    options: [
      "Pertenece al rango privado RFC 1918 de Clase B",
      "Es una dirección APIPA / Link-Local asignada porque el PC no logró contactar a un servidor DHCP",
      "Es una dirección de loopback local",
      "Es una dirección pública asignada por el ISP"
    ],
    answer: 1,
    explanation: "El rango 169.254.0.0/16 (RFC 3927) es APIPA / Link-Local IPv4; el sistema operativo la autoasigna cuando falla DHCP.",
    distractors: [
      "El rango privado Clase B es 172.16.0.0/12 (172.16–172.31), no 169.254.",
      "Loopback IPv4 es 127.0.0.0/8.",
      "169.254.0.0/16 nunca es enrutable en Internet."
    ]
  },
  {
    id: "q87",
    partId: 4,
    chapterId: 13,
    difficulty: "Intermedio",
    question: "¿Cuál de los siguientes valores NO es un octeto válido dentro de una máscara de subred IPv4 contigua?",
    options: [
      "224",
      "240",
      "232",
      "248"
    ],
    answer: 2,
    explanation: "Los únicos 9 valores válidos en un octeto de máscara son: 0, 128, 192, 224, 240, 248, 252, 254 y 255. 232 (11101000) tiene bits 1 no contiguos y es inválido.",
    distractors: [
      "224 = 11100000 (3 bits, válido).",
      "240 = 11110000 (4 bits, válido).",
      "248 = 11111000 (5 bits, válido)."
    ]
  },
  {
    id: "q88",
    partId: 5,
    chapterId: 16,
    difficulty: "Intermedio",
    question: "Configuras 'ip route 10.5.0.0 255.255.0.0 172.16.1.2' en R1, pero la ruta NO aparece al ejecutar 'show ip route'. ¿Cuál es la causa más probable?",
    options: [
      "La Distancia Administrativa 1 es demasiado alta",
      "R1 no tiene ninguna interfaz activa (up/up) ni ruta válida para alcanzar el next-hop 172.16.1.2",
      "Falta habilitar 'router static' en modo global",
      "Las rutas estáticas no se muestran en 'show ip route'"
    ],
    answer: 1,
    explanation: "Cisco IOS solo instala una ruta estática en la tabla de rutas si el next-hop (172.16.1.2) es alcanzable a través de una interfaz up/up.",
    distractors: [
      "AD 1 es la más baja después de Connected (0).",
      "No existe ningún comando 'router static' en IOS.",
      "Las rutas estáticas aparecen marcadas con el código 'S' en 'show ip route'."
    ]
  },
  {
    id: "q89",
    partId: 5,
    chapterId: 18,
    difficulty: "Intermedio",
    question: "PC1 (10.1.1.10/24) puede hacer ping a su gateway R1 (10.1.1.1), pero falla al hacer ping a PC2 (10.2.2.20/24) detrás de R2. R1 sí tiene ruta a 10.2.2.0/24. ¿Qué deberías verificar inmediatamente en R2?",
    options: [
      "Si R2 tiene una ruta de retorno hacia la subred 10.1.1.0/24",
      "Si R2 tiene habilitado Spanning Tree",
      "Si PC1 tiene configurada una dirección MAC estática",
      "Si R1 tiene configurado 'enable secret'"
    ],
    answer: 0,
    explanation: "El fallo de ruta de retorno (return path) es uno de los problemas más comunes en enrutamiento: los paquetes Echo Request llegan a PC2, pero R2 no sabe cómo devolver los Echo Reply hacia 10.1.1.0/24.",
    distractors: [
      "Los routers no ejecutan Spanning Tree en interfaces enrutadas.",
      "Las MAC se aprenden automáticamente vía ARP, no se configuran estáticas.",
      "'enable secret' solo afecta acceso administrativo, no el reenvío de paquetes."
    ]
  },
  {
    id: "q90",
    partId: 5,
    chapterId: 18,
    difficulty: "Básico",
    question: "Al ejecutar 'ping 10.2.2.20' en un router Cisco IOS, aparece la salida 'UUUUU'. ¿Qué significa el carácter 'U'?",
    options: [
      "Éxito completo (Echo Reply recibido)",
      "Tiempo de espera agotado sin respuesta (Timeout)",
      "Destino inalcanzable (ICMP Destination Unreachable enviado por un router en el camino)",
      "Interfaz local en estado Up"
    ],
    answer: 2,
    explanation: "En ping de Cisco IOS: '!' = éxito, '.' = timeout, y 'U' = un router intermedio (o el propio router) devolvió ICMP Destination Unreachable porque no tiene ruta al destino.",
    distractors: [
      "El éxito se representa con signo de exclamación '!'.",
      "El timeout se representa con un punto '.'.",
      "'U' nunca significa interfaz Up en la salida del comando ping."
    ]
  },
  {
    id: "q91",
    partId: 7,
    chapterId: 22,
    difficulty: "Básico",
    question: "¿Qué tamaño fijo tiene el encabezado (header) principal de un paquete IPv6 y qué campo reemplaza al TTL de IPv4?",
    options: [
      "20 bytes; campo Time-to-Live",
      "40 bytes; campo Hop Limit",
      "64 bytes; campo Flow Label",
      "128 bytes; campo Next Header"
    ],
    answer: 1,
    explanation: "La cabecera básica de IPv6 tiene una longitud fija de 40 bytes (más eficiente para hardware) y el campo Hop Limit cumple la función del TTL de IPv4.",
    distractors: [
      "20 bytes es el tamaño mínimo del encabezado IPv4 (variable hasta 60 bytes).",
      "Flow Label identifica flujos de tráfico para QoS, no limita saltos.",
      "128 bits es el tamaño de una dirección IPv6, no de la cabecera."
    ]
  },
  {
    id: "q92",
    partId: 7,
    chapterId: 22,
    difficulty: "Intermedio",
    question: "¿Cuál es la forma completamente expandida (8 hextetos de 4 dígitos) de la dirección IPv6 2001:db8:a::1:0:5?",
    options: [
      "2001:0db8:000a:0000:0000:0001:0000:0005",
      "2001:0db8:000a:0000:0001:0000:0000:0005",
      "2001:0db8:00a0:0000:0000:0001:0000:0005",
      "2001:db80:000a:0000:0000:0001:0000:0005"
    ],
    answer: 0,
    explanation: "Hay 6 hextetos visibles (2001, db8, a, 1, 0, 5), por lo que '::' reemplaza exactamente 2 hextetos de ceros (0000:0000). Además los ceros se agregan siempre a la IZQUIERDA (a → 000a, db8 → 0db8).",
    distractors: [
      "La opción B coloca '0001' en el 5º hexteto en lugar del 6º.",
      "La opción C agrega el cero a la derecha de 'a' (00a0 ≠ 000a).",
      "La opción D agrega el cero a la derecha de 'db8' (db80 ≠ 0db8)."
    ]
  },
  {
    id: "q93",
    partId: 7,
    chapterId: 25,
    difficulty: "Básico",
    question: "¿Cuál es el prefijo estándar para configurar una ruta estática por defecto en IPv6?",
    options: [
      "0.0.0.0/0",
      "::/0",
      "::1/128",
      "FE80::/10"
    ],
    answer: 1,
    explanation: "En IPv6, '::/0' representa todos los ceros con longitud de prefijo 0, equivalente a '0.0.0.0/0' en IPv4.",
    distractors: [
      "0.0.0.0/0 es la sintaxis de IPv4.",
      "::1/128 es la dirección de loopback IPv6.",
      "FE80::/10 es el rango Link-Local."
    ]
  },
  {
    id: "q94",
    partId: 7,
    chapterId: 25,
    difficulty: "Intermedio",
    question: "En la salida de 'show ipv6 route', ¿qué representan las entradas marcadas con el código 'L' y prefijo '/128'?",
    options: [
      "Rutas Link-Local aprendidas por NDP",
      "La dirección IPv6 exacta configurada en una interfaz activa del propio router",
      "Rutas estáticas flotantes",
      "Rutas hacia servidores DHCPv6"
    ],
    answer: 1,
    explanation: "Al igual que las rutas 'L' (/32) en IPv4, Cisco IOS agrega una entrada 'L' (/128) para cada dirección IPv6 unicast configurada en una interfaz activa del router.",
    distractors: [
      "Las direcciones Link-Local no se enrutan entre subredes ni crean rutas L globales.",
      "Las rutas estáticas usan el código 'S'.",
      "DHCPv6 no crea rutas con código 'L'."
    ]
  },
  {
    id: "q95",
    partId: 8,
    chapterId: 27,
    difficulty: "Intermedio",
    question: "En una arquitectura inalámbrica Cisco Split-MAC (Lightweight AP + WLC), ¿qué funciones en tiempo real se mantienen ejecutándose directamente en el AP?",
    options: [
      "Administración centralizada de políticas 802.1X y roaming entre controladores",
      "Envío de tramas Beacon, respuestas Probe/ACK y cifrado/descifrado de tramas 802.11",
      "Enrutamiento OSPF entre VLANs del campus",
      "Asignación de direcciones IP por DHCP a todos los clientes"
    ],
    answer: 1,
    explanation: "En Split-MAC, el Lightweight AP procesa las tareas sensibles al tiempo en capa RF (Beacons, ACKs, Probe Responses, cifrado), mientras el WLC maneja gestión, políticas, roaming y control.",
    distractors: [
      "Las políticas 802.1X y el control centralizado residen en el WLC, no en el AP.",
      "El enrutamiento OSPF ocurre en routers o switches Capa 3.",
      "DHCP normalmente corre en un servidor DHCP o router, no como función Split-MAC del AP."
    ]
  },
  {
    id: "q96",
    partId: 8,
    chapterId: 29,
    difficulty: "Intermedio",
    question: "Has creado una nueva WLAN en la interfaz gráfica de un Cisco WLC y la asociaste a su Dynamic Interface (VLAN 30), pero ningún cliente ve el SSID en el aire. ¿Qué configuración olvidada es la causa más típica?",
    options: [
      "Falta configurar 'ipv6 unicast-routing' en el WLC",
      "Olvidaste marcar la casilla 'Status: Enabled' al crear la WLAN (viene deshabilitada por defecto)",
      "El WLC solo permite un máximo de 1 SSID activo",
      "Falta conectar un cable cruzado al servidor RADIUS"
    ],
    answer: 1,
    explanation: "En los Cisco WLC, toda WLAN recién creada nace en estado Disabled por defecto hasta que activas explícitamente 'Status: Enabled'.",
    distractors: [
      "El anuncio del SSID en 802.11 no depende de IPv6.",
      "Un WLC soporta decenas o cientos de WLANs simultáneas.",
      "Los cables cruzados no son necesarios con Auto-MDIX y no impiden transmitir el SSID."
    ]
  },
  {
    id: "q97",
    partId: 8,
    chapterId: 29,
    difficulty: "Intermedio",
    question: "¿Qué interfaz lógica dentro de un Cisco WLC se utiliza para mapear un SSID específico a una VLAN de usuarios de la red cableada?",
    options: [
      "Virtual Interface",
      "Dynamic Interface",
      "Service Port Interface",
      "Loopback Interface"
    ],
    answer: 1,
    explanation: "Las Dynamic Interfaces son creadas por el administrador en el WLC con un VLAN ID e IP propios, y cada WLAN se vincula a una Dynamic Interface para salir etiquetada por el puerto trunk hacia el switch.",
    distractors: [
      "La Virtual Interface se usa para autenticación web (WebAuth) y DHCP relay.",
      "El Service Port es un puerto fuera de banda dedicado solo a gestión local.",
      "WLC no usa interfaces Loopback para mapear VLANs de clientes."
    ]
  },
  {
    id: "q98",
    partId: 1,
    chapterId: 1,
    difficulty: "Intermedio",
    question: "¿Qué diferencia fundamental existe entre TCP y UDP respecto a la entrega confiable de datos?",
    options: [
      "UDP usa 3-way handshake y números de secuencia; TCP no",
      "TCP ofrece recuperación de errores mediante números de secuencia y ACKs; UDP es sin conexión y no retransmite paquetes perdidos",
      "TCP opera en Capa 3 y UDP en Capa 4",
      "UDP solo funciona sobre IPv6"
    ],
    answer: 1,
    explanation: "TCP garantiza entrega ordenada y confiable (SYN/SYN-ACK/ACK, números de secuencia, ACKs y control de flujo), mientras UDP sacrifica confiabilidad para obtener menor latencia (voz, DNS, NTP).",
    distractors: [
      "Es exactamente al revés: TCP usa 3-way handshake, no UDP.",
      "Tanto TCP como UDP son protocolos de Capa 4 (Transporte).",
      "UDP funciona tanto sobre IPv4 como sobre IPv6."
    ]
  },
  {
    id: "q99",
    partId: 3,
    chapterId: 8,
    difficulty: "Intermedio",
    question: "¿En qué archivo del sistema de archivos de un switch Cisco Catalyst se almacenan normalmente las VLANs de rango normal (1–1005)?",
    options: [
      "nvram:startup-config",
      "flash:vlan.dat",
      "ram:running-config",
      "rom:ios.bin"
    ],
    answer: 1,
    explanation: "En switches Cisco en modo VTP Server/Client (por defecto), las VLANs de rango normal (1–1005) se guardan en el archivo 'flash:vlan.dat' (por eso 'erase startup-config' NO borra las VLANs; hay que ejecutar 'delete flash:vlan.dat').",
    distractors: [
      "startup-config en NVRAM no guarda la base de datos de VLANs en modo VTP Server por defecto.",
      "running-config está en RAM y es volátil.",
      "ROM solo contiene código de arranque (bootstrap/ROMMON)."
    ]
  },
  {
    id: "q100",
    partId: 6,
    chapterId: 21,
    difficulty: "Avanzado",
    question: "Dos routers OSPFv2 conectados por GigabitEthernet tienen la misma área, misma subred, mismos timers Hello/Dead y RIDs distintos, pero en 'show ip ospf neighbor' permanecen atascados en estado EXSTART/EXCHANGE. ¿Cuál es la causa clásica?",
    options: [
      "Diferente OSPF Process ID",
      "Desajuste de MTU (MTU Mismatch) entre las interfaces de ambos routers",
      "Uno de los routers tiene prioridad OSPF 0",
      "Falta configurar 'default-information originate'"
    ],
    answer: 1,
    explanation: "Cuando dos routers OSPF pasan 2-Way pero se quedan atascados en EXSTART o EXCHANGE sin llegar a FULL, la causa clásica en examen y producción es un MTU Mismatch (diferente tamaño máximo de paquete IP en cada extremo).",
    distractors: [
      "El Process ID es local y nunca bloquea una adyacencia.",
      "Prioridad 0 solo impide ser DR/BDR, no bloquea en EXSTART.",
      "'default-information originate' solo anuncia una ruta 0.0.0.0/0 y no afecta las vecindades."
    ]
  }
];


