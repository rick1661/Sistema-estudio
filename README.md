# CCNA 200-301 Study Hub (Volumen 1 & Volumen 2)

Plataforma web local interactiva, sin dependencias externas (sin Node.js ni Python), diseñada para estudiar el **100% del temario oficial de Cisco CCNA 200-301** (Volumen 1 y Volumen 2).

> **Aviso de derechos de autor:** este repositorio **NO incluye archivos PDF** de libros con derechos de autor ni bases de datos personales (`*.pdf` y `data/` están excluidos en `.gitignore`). Si cuentas con tus propias copias legales de los libros oficiales, puedes colocarlas localmente en la carpeta raíz del proyecto y el lector integrado los detectará automáticamente.

---

## Características principales

- **Sistema Multiusuario con Base de Datos en Disco:** perfiles independientes con PIN opcional, escritura atómica en `data\` (`users.json`, `session.json`, `progress\<id>.json` + respaldo `.bak`), cambio rápido de usuario, respaldo JSON e **insignias / ranking XP** entre perfiles.
- **Ruta de Estudio Completa (48 Capítulos · 13 Partes · Vol. 1 + Vol. 2):**
  - Resúmenes en español, puntos clave, trampas típicas de examen, comandos Cisco IOS copiables, notas personales autoguardadas y **Mini-Diagnósticos DIKTA** (*Do I Know This Already?*) en cada capítulo.
- **Lector PDF Interactivo Nivel Pro (PDF.js local):**
  - Detección automática de PDFs locales de Volumen 1 y Volumen 2 con salto directo a la página exacta de cada capítulo.
  - **Traductor instantáneo EN → ES** (auto-traducción al subrayar texto y traducción de página completa lado a lado con caché local en disco).
  - Última página leída (*Continuar lectura*), marcadores favoritos, vista doble hoja (`2 Págs`), modo lectura nocturna, lectura en voz alta en español (Text-to-Speech), glosario técnico offline y guardado directo a notas o flashcards.
- **Banco de 138 Preguntas y Simulacros CCNA:**
  - Modos: **Estudio** (con análisis de distractores), **Examen Cronometrado (300–1000)**, **Examen Real Estricto Cisco** (sin botón *Anterior*), **Lectura de Salidas Cisco IOS (`show`)**, **Selección Múltiple ("Elige 2")**, **Metacognición ("Adiviné")** y **6 Retos Drag & Drop**.
  - **Reporte de Preparación Imprimible/PDF** desglosado en los **6 Dominios Oficiales de Cisco 200-301**.
- **108+ Flashcards con Repetición Espaciada SM-2:** intervalos reales por fecha, tarjetas personalizadas, tarjeta **Mi Repaso de Hoy** y **4 Memory Tables rellenables** + Apéndice A interactivo (0–255).
- **Laboratorio de Subnetting IPv4/IPv6:** entrenador infinito con Método del Número Mágico, **Speed Subnetting 60s** con récords, **Diseñador VLSM** con barra visual y detector de solapamientos, calculadora visual binaria de 32 bits y calculadora **EUI-64**.
- **Simuladores Visuales SVG:** **Spanning Tree (STP/RSTP)** interactivo (4 escenarios) y **Viaje del Paquete L2/L3 + Tablas MAC** con predicción activa.
- **Simulador Cisco IOS CLI:** **18 laboratorios guiados** (12 de configuración Vol. 1 & 2 + 6 de *Troubleshooting* "Red Rota") + **Mini Packet Tracer Multi-Dispositivo** (3 topologías con `PC1`, `SW1`, `R1`, `R2`, `PC2` y `ping`/`tracert` reales).

---

## Cómo ejecutarlo en Windows

1. Clona o descarga este repositorio.
2. Inicia el servidor local en `http://localhost:8301/` ejecutando:
   ```powershell
   powershell -ExecutionPolicy Bypass -File .\iniciar-servidor.ps1 -OpenBrowser
   ```
   O haz doble clic en `reiniciar-sistema.bat`.
3. *(Opcional)* Para que arranque automáticamente con Windows: ejecuta `instalar-inicio-automatico.ps1` (puedes revertirlo con `desinstalar-inicio-automatico.ps1`).
4. *(Opcional)* Si tienes tus propios PDFs del libro, colócalos en la raíz del proyecto (por ejemplo `CCNA.pdf` para Vol. 1 y `*vol.-2.pdf` para Vol. 2). Git los ignorará automáticamente gracias a `.gitignore`.
