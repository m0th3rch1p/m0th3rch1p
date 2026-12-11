// @ts-check
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const ASSETS_DIR = path.join(ROOT, 'assets');

// Nairobi CBD coordinates (general city-level forecast, no street-level precision)
const LATITUDE = -1.2921;
const LONGITUDE = 36.8219;
const TIMEZONE = 'Africa/Nairobi';

const OPEN_METEO_URL =
  `https://api.open-meteo.com/v1/forecast` +
  `?latitude=${LATITUDE}&longitude=${LONGITUDE}` +
  `&daily=weather_code,temperature_2m_max` +
  `&timezone=${encodeURIComponent(TIMEZONE)}&forecast_days=1`;

/** @typedef {'sun' | 'partly' | 'cloud' | 'fog' | 'rain' | 'storm' | 'snow'} WeatherIcon */

/** @type {Record<number, { label: string; icon: WeatherIcon }>} */
const WMO_MAP = {
  0: { label: 'Clear', icon: 'sun' },
  1: { label: 'Mostly Clr', icon: 'sun' },
  2: { label: 'Pt. Cloudy', icon: 'partly' },
  3: { label: 'Overcast', icon: 'cloud' },
  45: { label: 'Foggy', icon: 'fog' },
  48: { label: 'Rime Fog', icon: 'fog' },
  51: { label: 'Lt Drizzle', icon: 'rain' },
  53: { label: 'Drizzle', icon: 'rain' },
  55: { label: 'Drizzle', icon: 'rain' },
  56: { label: 'Frz Driz', icon: 'rain' },
  57: { label: 'Frz Driz', icon: 'rain' },
  61: { label: 'Light Rain', icon: 'rain' },
  63: { label: 'Rain', icon: 'rain' },
  65: { label: 'Heavy Rain', icon: 'rain' },
  66: { label: 'Frz Rain', icon: 'rain' },
  67: { label: 'Frz Rain', icon: 'rain' },
  71: { label: 'Light Snow', icon: 'snow' },
  73: { label: 'Snow', icon: 'snow' },
  75: { label: 'Heavy Snow', icon: 'snow' },
  77: { label: 'Snow', icon: 'snow' },
  80: { label: 'Showers', icon: 'rain' },
  81: { label: 'Showers', icon: 'rain' },
  82: { label: 'Heavy Shwr', icon: 'storm' },
  85: { label: 'Snow Shwr', icon: 'snow' },
  86: { label: 'Snow Shwr', icon: 'snow' },
  95: { label: 'Storm', icon: 'storm' },
  96: { label: 'Storm/Hail', icon: 'storm' },
  99: { label: 'Severe Stm', icon: 'storm' },
};

const THEMES = {
  dark: {
    bg: '#0d1117',
    panel: '#121821',
    chrome: '#161d27',
    card: '#0f141c',
    border: '#242d3a',
    divider: '#1f2733',
    text: '#e6edf3',
    subtext: '#b1bac4',
    muted: '#7d8590',
    accent: '#3fb950',
    accentSoft: '#193524',
    amber: '#f5b82e',
    amberSoft: '#3b2e12',
    cyan: '#58a6ff',
    dot1: '#484f58',
    dot2: '#484f58',
    dot3: '#484f58',
    catFill: '#070a0f',
    catStroke: '#384354',
    catEarInner: '#1f2633',
    cellOff: '#1a222d',
    cellOffStroke: '#242f3e',
    scanFill: '#3fb950',
  },
  light: {
    bg: '#ffffff',
    panel: '#f6f8fa',
    chrome: '#eef2f6',
    card: '#ffffff',
    border: '#d0d7de',
    divider: '#d8dee4',
    text: '#1f2328',
    subtext: '#424a53',
    muted: '#656d76',
    accent: '#1a7f37',
    accentSoft: '#dafbe1',
    amber: '#cf8200',
    amberSoft: '#fff4d6',
    cyan: '#0969da',
    dot1: '#afb8c1',
    dot2: '#afb8c1',
    dot3: '#afb8c1',
    catFill: '#181c22',
    catStroke: '#0d1117',
    catEarInner: '#363d47',
    cellOff: '#e6ebf0',
    cellOffStroke: '#d0d7de',
    scanFill: '#1a7f37',
  },
};

/** @param {string} value */
function escapeXml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

/**
 * Crisp 14x14 monochrome/accent vector weather icon (avoids broken cross-OS emoji glyphs)
 * @param {WeatherIcon} icon
 * @param {typeof THEMES.dark} t
 */
function renderWeatherIcon(icon, t) {
  switch (icon) {
    case 'sun':
      return `
        <g transform="translate(38, 194)" stroke="${t.amber}" stroke-width="1.4" stroke-linecap="round" fill="none">
          <circle cx="7" cy="7" r="3.1" fill="${t.amber}" fill-opacity="0.25"/>
          <line x1="7" y1="0.8" x2="7" y2="2.4"/>
          <line x1="7" y1="11.6" x2="7" y2="13.2"/>
          <line x1="0.8" y1="7" x2="2.4" y2="7"/>
          <line x1="11.6" y1="7" x2="13.2" y2="7"/>
          <line x1="2.6" y1="2.6" x2="3.8" y2="3.8"/>
          <line x1="10.2" y1="10.2" x2="11.4" y2="11.4"/>
          <line x1="11.4" y1="2.6" x2="10.2" y2="3.8"/>
          <line x1="3.8" y1="10.2" x2="2.6" y2="11.4"/>
        </g>`;
    case 'partly':
      return `
        <g transform="translate(38, 194)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <circle cx="5.2" cy="5.2" r="2.4" stroke="${t.amber}" fill="${t.amber}" fill-opacity="0.22"/>
          <line x1="5.2" y1="0.9" x2="5.2" y2="1.9" stroke="${t.amber}"/>
          <line x1="1.1" y1="5.2" x2="2.0" y2="5.2" stroke="${t.amber}"/>
          <line x1="2.2" y1="2.2" x2="2.9" y2="2.9" stroke="${t.amber}"/>
          <path d="M4.5 11.8h6.4a2.3 2.3 0 0 0 .3-4.58 3.2 3.2 0 0 0-6.12-.72 2.1 2.1 0 0 0-.58 4.15z" fill="${t.card}" stroke="${t.subtext}"/>
        </g>`;
    case 'rain':
      return `
        <g transform="translate(38, 194)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <path d="M3.6 9.1h7.1a2.2 2.2 0 0 0 .25-4.38 3.1 3.1 0 0 0-5.95-.78A2 2 0 0 0 3.6 9.1z" stroke="${t.subtext}"/>
          <line x1="4.8" y1="11.1" x2="4.1" y2="13.2" stroke="${t.cyan}"/>
          <line x1="7.7" y1="11.1" x2="7.0" y2="13.2" stroke="${t.cyan}"/>
          <line x1="10.5" y1="11.1" x2="9.8" y2="13.2" stroke="${t.cyan}"/>
        </g>`;
    case 'storm':
      return `
        <g transform="translate(38, 194)" stroke-width="1.3" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <path d="M3.4 8.7h7.3a2.1 2.1 0 0 0 .25-4.18 3.1 3.1 0 0 0-6-.74A2 2 0 0 0 3.4 8.7z" stroke="${t.subtext}"/>
          <polyline points="7.5,8.9 5.8,11.4 7.7,11.4 6.5,13.6" stroke="${t.amber}"/>
        </g>`;
    case 'fog':
      return `
        <g transform="translate(38, 194)" stroke="${t.subtext}" stroke-width="1.4" stroke-linecap="round" fill="none">
          <line x1="1.8" y1="4.2" x2="12.2" y2="4.2"/>
          <line x1="3.2" y1="7.2" x2="11.0" y2="7.2"/>
          <line x1="1.8" y1="10.2" x2="12.2" y2="10.2"/>
        </g>`;
    case 'snow':
      return `
        <g transform="translate(38, 194)" stroke="${t.cyan}" stroke-width="1.3" stroke-linecap="round" fill="none">
          <line x1="7" y1="1.5" x2="7" y2="12.5"/>
          <line x1="2.2" y1="4.2" x2="11.8" y2="9.8"/>
          <line x1="11.8" y1="4.2" x2="2.2" y2="9.8"/>
        </g>`;
    case 'cloud':
    default:
      return `
        <g transform="translate(38, 194)" stroke="${t.subtext}" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round" fill="none">
          <path d="M3.6 10.8h7.1a2.3 2.3 0 0 0 .28-4.58 3.25 3.25 0 0 0-6.25-.78A2.15 2.15 0 0 0 3.6 10.8z"/>
        </g>`;
  }
}

/**
 * 4x16 Signal Commons rhythm sequencer grid (KICK, PULSE, SYNC, CHIME)
 * @param {typeof THEMES.dark} t
 */
function renderSequencerGrid(t) {
  const tracks = [
    { label: 'K', active: new Set([0, 4, 8, 12, 14]), cls: 'gk' },
    { label: 'P', active: new Set([2, 6, 10, 13, 15]), cls: 'gp' },
    { label: 'S', active: new Set([0, 3, 7, 10, 12]), cls: 'gs' },
    { label: 'C', active: new Set([4, 9, 14]), cls: 'gc' },
  ];

  const startX = 621;
  const startY = 152;
  const stepX = 13.4;
  const stepY = 14;

  const lines = [];
  tracks.forEach((track, rowIdx) => {
    const y = startY + rowIdx * stepY;
    lines.push(`    <text x="605" y="${y + 8.5}" class="mono track-lbl">${track.label}</text>`);
    for (let col = 0; col < 16; col++) {
      const x = +(startX + col * stepX).toFixed(1);
      const isOn = track.active.has(col);
      const cls = isOn ? (col % 4 === 0 ? `${track.cls} b` : track.cls) : 'go';
      lines.push(`    <rect x="${x}" y="${y}" width="10" height="10" rx="2" class="${cls}"/>`);
    }
  });

  return lines.join('\n');
}

/**
 * Generates a single-theme lean SVG banner (<10 KB, zero embedded fonts or rasters)
 * @param {'dark' | 'light'} mode
 * @param {{ tempC: number; tempF: number; weatherLabel: string; weatherIcon: WeatherIcon; weekday: string }} data
 */
function renderSvg(mode, data) {
  const t = THEMES[mode];
  const wxText = `${data.tempC}°C (${data.tempF}°F) · ${data.weatherLabel}`;
  const dayText = data.weekday;

  return `<svg xmlns="http://www.w3.org/2000/svg" width="860" height="272" viewBox="0 0 860 272" fill="none" role="img" aria-label="Njagi Muriithi (m0th3rch1p) — Full-Stack Systems Engineer and Cloud Architect in Nairobi, Kenya">
  <title>Njagi Muriithi // m0th3rch1p — BlackCat Signal Commons</title>
  <style>
    .sans {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Helvetica, Arial, sans-serif;
    }
    .mono {
      font-family: ui-monospace, "SFMono-Regular", "JetBrains Mono", Menlo, Consolas, "Liberation Mono", monospace;
    }
    .chrome-cmd { font-size: 11.5px; fill: ${t.muted}; }
    .chrome-host { fill: ${t.accent}; font-weight: 600; }
    .chrome-loc { font-size: 11px; fill: ${t.muted}; letter-spacing: 0.4px; }
    .eyebrow { font-size: 10px; font-weight: 600; fill: ${t.accent}; letter-spacing: 1.5px; }
    .name { font-size: 30px; font-weight: 700; fill: ${t.text}; letter-spacing: -0.6px; }
    .handle { font-size: 16px; font-weight: 500; fill: ${t.muted}; }
    .role { font-size: 14.5px; font-weight: 600; fill: ${t.subtext}; }
    .thesis { font-size: 12.8px; font-weight: 400; fill: ${t.muted}; }
    .card-lbl { font-size: 9px; font-weight: 600; fill: ${t.muted}; letter-spacing: 1px; }
    .card-val { font-size: 11.5px; font-weight: 600; fill: ${t.text}; }
    .footer-cmd { font-size: 11.5px; fill: ${t.subtext}; }
    .footer-prompt { fill: ${t.accent}; font-weight: 700; }
    .footer-meta { font-size: 10.5px; fill: ${t.muted}; }
    .arena-hdr { font-size: 9.2px; font-weight: 600; fill: ${t.muted}; letter-spacing: 1px; }
    .arena-live { font-size: 9.2px; font-weight: 700; fill: ${t.accent}; letter-spacing: 0.8px; }
    .track-lbl { font-size: 8.5px; font-weight: 600; fill: ${t.muted}; }
    .arena-sub { font-size: 8.5px; fill: ${t.muted}; letter-spacing: 0.4px; }
    .go { fill: ${t.cellOff}; stroke: ${t.cellOffStroke}; stroke-width: 0.6; }
    .gk { fill: ${t.accent}; fill-opacity: 0.74; }
    .gp { fill: ${t.amber}; fill-opacity: 0.74; }
    .gs { fill: ${t.cyan}; fill-opacity: 0.74; }
    .gc { fill: ${t.accent}; fill-opacity: 0.74; }
    .b { fill-opacity: 0.96; }

    @keyframes pulse {
      0%, 100% { opacity: 1; }
      50% { opacity: 0.35; }
    }
    @keyframes blink-cursor {
      0%, 49% { opacity: 1; }
      50%, 100% { opacity: 0; }
    }
    @keyframes cat-blink {
      0%, 44%, 48%, 94%, 98%, 100% { transform: scaleY(1); }
      46%, 96% { transform: scaleY(0.1); }
    }
    @keyframes scan-step {
      0% { transform: translateX(0px); }
      100% { transform: translateX(214.4px); }
    }

    .live-dot {
      animation: pulse 2.4s ease-in-out infinite;
    }
    .cursor {
      fill: ${t.accent};
      animation: blink-cursor 1.1s step-end infinite;
    }
    .cat-eyes {
      transform-box: fill-box;
      transform-origin: center;
      animation: cat-blink 6.5s ease-in-out infinite;
    }
    .playhead {
      animation: scan-step 4.8s steps(16, end) infinite;
    }

    @media (prefers-reduced-motion: reduce) {
      .live-dot, .cursor, .cat-eyes, .playhead {
        animation: none;
      }
    }
  </style>

  <defs>
    <clipPath id="frame-clip">
      <rect x="1" y="1" width="858" height="270" rx="12"/>
    </clipPath>
    <clipPath id="grid-clip">
      <rect x="620" y="150" width="214" height="56" rx="2"/>
    </clipPath>
  </defs>

  <!-- Main container -->
  <g clip-path="url(#frame-clip)">
    <rect x="1" y="1" width="858" height="270" fill="${t.panel}"/>

    <!-- Top terminal chrome -->
    <rect x="1" y="1" width="858" height="35" fill="${t.chrome}"/>
    <line x1="1" y1="36" x2="859" y2="36" stroke="${t.divider}" stroke-width="1"/>

    <!-- Minimal rack dots -->
    <circle cx="22" cy="18.5" r="4" fill="${t.dot1}" fill-opacity="0.7"/>
    <circle cx="36" cy="18.5" r="4" fill="${t.dot2}" fill-opacity="0.5"/>
    <circle cx="50" cy="18.5" r="4" fill="${t.dot3}" fill-opacity="0.35"/>

    <text x="66" y="22.5" class="mono chrome-cmd">
      <tspan class="chrome-host">m0th3rch1p@blackcat</tspan>:~$ cat /etc/motd
    </text>

    <!-- Live Nairobi indicator -->
    <circle cx="678" cy="18.5" r="3.5" fill="${t.accent}" class="live-dot"/>
    <text x="834" y="22.5" text-anchor="end" class="mono chrome-loc">NAIROBI · EAT (UTC+3)</text>

    <!-- Left Column: Identity & Telemetry -->
    <text x="26" y="64" class="mono eyebrow">SYSTEMS ARCHITECTURE · OFFLINE-FIRST · SIGNAL COMMONS</text>

    <text x="26" y="102" class="sans name">Njagi Muriithi<tspan dx="12" class="mono handle">// m0th3rch1p</tspan></text>

    <text x="26" y="128" class="sans role">Full-Stack Systems Engineer &amp; Cloud Architect</text>
    <text x="26" y="150" class="sans thesis">Resilient local-first software, M-Pesa pipelines &amp; deterministic cores — zero theater.</text>

    <!-- Telemetry Cards Row -->
    <!-- Card 1: Nairobi Weather -->
    <rect x="26" y="170" width="218" height="48" rx="7" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
    <text x="38" y="185" class="mono card-lbl">NAIROBI FORECAST</text>
    ${renderWeatherIcon(data.weatherIcon, t)}
    <text x="58" y="205.5" class="mono card-val">${escapeXml(wxText)}</text>

    <!-- Card 2: Local Day -->
    <rect x="254" y="170" width="118" height="48" rx="7" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
    <text x="266" y="185" class="mono card-lbl">LOCAL DAY</text>
    <text x="266" y="205.5" class="mono card-val">${escapeXml(dayText)}</text>

    <!-- Card 3: Stack Budget -->
    <rect x="382" y="170" width="186" height="48" rx="7" fill="${t.card}" stroke="${t.border}" stroke-width="1"/>
    <text x="394" y="185" class="mono card-lbl">INFRA BUDGET</text>
    <text x="394" y="205.5" class="mono card-val">1 VPS · SQLite · 0 K8s</text>

    <!-- Vertical Divider -->
    <line x1="588" y1="52" x2="588" y2="220" stroke="${t.divider}" stroke-width="1"/>

    <!-- Right Column: BlackCat Perched on Signal Commons Arena -->
    <text x="605" y="63" class="mono arena-hdr">SIGNAL COMMONS</text>
    <text x="834" y="63" text-anchor="end" class="mono arena-live">4x16 ARENA</text>

    <!-- Sequencer Shelf Line (drawn beneath cat paws for clean layering) -->
    <line x1="604" y1="144" x2="834" y2="144" stroke="${t.border}" stroke-width="1.2"/>

    <!-- Minimalist Geometric Black Cat Silhouette perched on shelf y=144 -->
    <g transform="translate(672, 74)">
      <!-- Tail outline behind, inner fill on top (clean crisp rim without center line) -->
      <path d="M56 64 C74 64, 83 56, 80 46 C78 39, 70 40, 72 47"
            stroke="${t.catStroke}" stroke-width="7.4" stroke-linecap="round" fill="none"/>
      <path d="M56 64 C74 64, 83 56, 80 46 C78 39, 70 40, 72 47"
            stroke="${t.catFill}" stroke-width="5" stroke-linecap="round" fill="none"/>

      <!-- Sitting body resting flush on shelf -->
      <path d="M24 70 C21 54, 24 38, 32 31 L50 31 C58 39, 61 55, 58 70 Z"
            fill="${t.catFill}" stroke="${t.catStroke}" stroke-width="1.2" stroke-linejoin="round"/>

      <!-- Head & pointed ears -->
      <path d="M27 25 L26 8 L36 16 C39 15, 43 15, 46 16 L56 8 L55 25 C56 32, 50 37, 41 37 C32 37, 26 32, 27 25 Z"
            fill="${t.catFill}" stroke="${t.catStroke}" stroke-width="1.2" stroke-linejoin="round"/>

      <!-- Subtle inner ears -->
      <polygon points="29,13 34,17.5 29.5,20" fill="${t.catEarInner}"/>
      <polygon points="53,13 48,17.5 52.5,20" fill="${t.catEarInner}"/>

      <!-- Glowing amber eyes (periodic blink) -->
      <g class="cat-eyes">
        <ellipse cx="35.5" cy="25.5" rx="2.7" ry="2.2" fill="${t.amber}"/>
        <ellipse cx="46.5" cy="25.5" rx="2.7" ry="2.2" fill="${t.amber}"/>
        <rect x="35" y="23.9" width="1" height="3.2" rx="0.5" fill="${t.catFill}"/>
        <rect x="46" y="23.9" width="1" height="3.2" rx="0.5" fill="${t.catFill}"/>
      </g>

      <!-- Minimal whiskers -->
      <g stroke="${t.muted}" stroke-width="0.9" stroke-linecap="round" opacity="0.7">
        <line x1="25" y1="27.5" x2="17" y2="26.5"/>
        <line x1="25" y1="30" x2="17.5" y2="31"/>
        <line x1="57" y1="27.5" x2="65" y2="26.5"/>
        <line x1="57" y1="30" x2="64.5" y2="31"/>
      </g>

      <!-- Front paws resting cleanly on top of shelf edge -->
      <ellipse cx="35" cy="69.5" rx="4.2" ry="2.1" fill="${t.catFill}" stroke="${t.catStroke}" stroke-width="1"/>
      <ellipse cx="47" cy="69.5" rx="4.2" ry="2.1" fill="${t.catFill}" stroke="${t.catStroke}" stroke-width="1"/>
    </g>

    <!-- 4x16 Rhythm Sequencer Grid -->
${renderSequencerGrid(t)}

    <!-- Subtle travelling playhead column -->
    <g clip-path="url(#grid-clip)">
      <rect x="620" y="150" width="12" height="56" rx="2" fill="${t.scanFill}" fill-opacity="0.14" class="playhead"/>
    </g>

    <!-- Grid Legend -->
    <text x="605" y="220" class="mono arena-sub">KICK · PULSE · SYNC · CHIME</text>
    <text x="834" y="220" text-anchor="end" class="mono arena-sub">939MB VPS</text>

    <!-- Bottom CLI Footer -->
    <rect x="1" y="236" width="858" height="35" fill="${t.chrome}"/>
    <line x1="1" y1="236" x2="859" y2="236" stroke="${t.divider}" stroke-width="1"/>

    <text x="26" y="257.5" class="mono footer-cmd">
      <tspan class="footer-prompt">$</tspan> curl -H "Accept: text/markdown" https://blackcat.co.ke<tspan dx="5" class="cursor">▌</tspan>
    </text>

    <text x="834" y="257.5" text-anchor="end" class="mono footer-meta">blackcat.co.ke/api/mcp · zero-asset build</text>
  </g>

  <!-- Crisp outer border -->
  <rect x="1" y="1" width="858" height="270" rx="12" stroke="${t.border}" stroke-width="1.2"/>
</svg>
`;
}

/**
 * Parse simple CLI flags for deterministic/offline builds:
 *   --offline            Skip network call, use fallback/override values
 *   --temp-c <number>    Override temperature in Celsius
 *   --weather-code <num> Override WMO weather code
 *   --day <string>       Override weekday label
 */
function parseArgs(argv) {
  /** @type {{ offline: boolean; tempC?: number; weatherCode?: number; day?: string }} */
  const opts = { offline: false };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--offline') opts.offline = true;
    else if (arg === '--temp-c') opts.tempC = Number(argv[++i]);
    else if (arg === '--weather-code') opts.weatherCode = Number(argv[++i]);
    else if (arg === '--day') opts.day = argv[++i];
  }
  return opts;
}

async function fetchWeather() {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);
  try {
    const res = await fetch(OPEN_METEO_URL, { signal: controller.signal });
    if (!res.ok) {
      throw new Error(`Open-Meteo HTTP ${res.status}`);
    }
    const json = await res.json();
    const code = json?.daily?.weather_code?.[0];
    const maxC = json?.daily?.temperature_2m_max?.[0];
    if (typeof code !== 'number' || typeof maxC !== 'number') {
      throw new Error('Unexpected Open-Meteo response schema');
    }
    return { weatherCode: code, tempC: Math.round(maxC) };
  } finally {
    clearTimeout(timeout);
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const weekday =
    opts.day ||
    new Intl.DateTimeFormat('en-US', {
      weekday: 'long',
      timeZone: TIMEZONE,
    }).format(new Date());

  let weatherCode = opts.weatherCode ?? 2;
  let tempC = opts.tempC ?? 24;

  if (!opts.offline && (opts.tempC === undefined || opts.weatherCode === undefined)) {
    try {
      const live = await fetchWeather();
      if (opts.weatherCode === undefined) weatherCode = live.weatherCode;
      if (opts.tempC === undefined) tempC = live.tempC;
    } catch (err) {
      console.error(`Weather fetch failed (${err instanceof Error ? err.message : err}); using fallback.`);
      if (process.env.CI === 'true') {
        process.exitCode = 1;
        return;
      }
    }
  }

  const tempF = Math.round((tempC * 9) / 5 + 32);
  const wmo = WMO_MAP[weatherCode] ?? { label: 'Fair', icon: /** @type {WeatherIcon} */ ('partly') };

  const payload = {
    tempC,
    tempF,
    weatherLabel: wmo.label,
    weatherIcon: wmo.icon,
    weekday,
  };

  fs.mkdirSync(ASSETS_DIR, { recursive: true });

  for (const mode of /** @type {const} */ (['dark', 'light'])) {
    const svg = renderSvg(mode, payload);
    const outPath = path.join(ASSETS_DIR, `header-${mode}.svg`);
    fs.writeFileSync(outPath, svg, 'utf8');
    const kb = (Buffer.byteLength(svg, 'utf8') / 1024).toFixed(2);
    console.log(`Generated ${path.relative(ROOT, outPath)} (${kb} KB)`);
  }
}

main();
