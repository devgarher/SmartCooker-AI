"use strict";

const { modes, foods, smart, alerts, tutorials, proposal } = Catalogo;
const sim = Simulador;
const main = document.querySelector("#contenido");
const dialog = document.querySelector("#dialogo");
const toasts = document.querySelector("#toasts");
const routes = {
  inicio: "Inicio", calentar: "Calentar", descongelar: "Descongelar",
  modos: "Modos inteligentes", seguridad: "Prevención de accidentes",
  alerta: "Alerta de seguridad", ciclo: "Monitoreo en tiempo real", asistente: "Asistente",
  historial: "Historial", configuracion: "Configuración", perfil: "Perfil"
};
const nav = [
  ["inicio", "home", "Inicio"], ["historial", "history", "Historial"],
  ["configuracion", "settings", "Configuración"], ["perfil", "user", "Perfil"]
];
const modeRoutes = { heat: "calentar", thaw: "descongelar", smart: "modos" };
const routeModes = { calentar: "heat", descongelar: "thaw", modos: "smart" };
const outcomeLabels = { completed: "Completado", cancelled: "Cancelado", interrupted: "Interrumpido" };
const iconPaths = {
  logo: '<rect x="3" y="6" width="18" height="13" rx="3"/><path d="M13 7v11m4-7h.01M17 15h.01M7 11c1 1 1 2 0 3m3-3c1 1 1 2 0 3"/>',
  home: '<path d="m3 10 9-7 9 7v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><path d="M9 21v-7h6v7"/>',
  history: '<path d="M3 12a9 9 0 1 1 2.7 6.4M3 5v7h7m2-5v5l3 2"/>',
  settings: '<path d="M10 3h4l.7 2.4 2 .9 2.3-.9 2 3.5-1.6 1.8v2.5l1.6 1.8-2 3.5-2.3-.9-2 .9-.7 2.5h-4l-.7-2.5-2-.9-2.3.9-2-3.5 1.6-1.8v-2.5L3 8.9l2-3.5 2.3.9 2-.9z"/><circle cx="12" cy="12" r="3"/>',
  user: '<circle cx="12" cy="8" r="3.2"/><path d="M5 21v-2a5 5 0 0 1 5-5h4a5 5 0 0 1 5 5v2"/>',
  bowl: '<path d="M3 12h18a9 9 0 0 1-18 0Zm5 8h8M8 8c-2-2 2-2 0-4m4 4c-2-2 2-2 0-4m4 4c-2-2 2-2 0-4"/>',
  snow: '<path d="M12 2v20M3.3 7l17.4 10M3.3 17 20.7 7M9 4l3 3 3-3m-6 16 3-3 3 3M4 10l4-1-1-4m10 14-1-4 4-1M4 14l4 1-1 4m10-14-1 4 4 1"/>',
  spark: '<path d="M12 2c0 6-4 10-10 10 6 0 10 4 10 10 0-6 4-10 10-10-6 0-10-4-10-10ZM19 2v4m-2-2h4M5 18v4m-2-2h4"/>',
  shield: '<path d="M12 22s7-3.5 7-10V5l-7-3-7 3v7c0 6.5 7 10 7 10Z"/><path d="m9 12 2 2 4-4"/>',
  alert: '<path d="M10.3 4 2.6 17.5A1.7 1.7 0 0 0 4 20h16a1.7 1.7 0 0 0 1.4-2.5L13.7 4a2 2 0 0 0-3.4 0ZM12 9v4m0 3h.01"/>',
  chat: '<path d="M21 11.5a8.5 8.5 0 0 1-8.5 8.5H4l1.5-3.5A8.5 8.5 0 1 1 21 11.5Z"/><path d="M8.5 11.5h.01m3.5 0h.01m3.5 0h.01"/>',
  timer: '<circle cx="12" cy="13" r="8"/><path d="M12 9v4l2 1M9 2h6m3 4 2-2"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  wifi: '<path d="M2 8a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0m-11 4a5.5 5.5 0 0 1 8 0m-4 4h.01"/>',
  download: '<path d="M12 3v12m-4-4 4 4 4-4M4 16v4h16v-4"/>',
  share: '<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="m8.6 10.5 6.8-4m-6.8 7 6.8 4"/>',
  zap: '<path d="m13 2-9 12h7l-1 8 10-12h-7z"/>',
  wave: '<path d="M3 8c3-5 6 5 9 0s6 5 9 0M3 13c3-5 6 5 9 0s6 5 9 0M3 18c3-5 6 5 9 0s6 5 9 0"/>',
  leaf: '<path d="M20 4c0 11-3 15-9 15a7 7 0 1 1 0-14c4 0 6 0 9-1ZM4 21l10-10"/>',
  book: '<path d="M12 6a7 7 0 0 0-5-2H3v15h4a7 7 0 0 1 5 2 7 7 0 0 1 5-2h4V4h-4a7 7 0 0 0-5 2Zm0 0v15"/>',
  heart: '<path d="M20 7a4.8 4.8 0 0 0-7-1l-1 1-1-1a4.8 4.8 0 0 0-7 6.5L12 20l8-7.5A4.8 4.8 0 0 0 20 7Z"/>',
  back: '<path d="m14 6-6 6 6 6"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  check: '<path d="m5 12 4 4L19 6"/>',
  play: '<path d="m8 5 11 7-11 7z"/>',
  pause: '<path d="M8 5v14m8-14v14"/>',
  stop: '<rect x="6" y="6" width="12" height="12" rx="2"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 4v3"/>',
  thermometer: '<path d="M10 14.5V5a2 2 0 0 1 4 0v9.5a4 4 0 1 1-4 0ZM12 9v8"/><path d="M12 18h.01"/>',
  door: '<path d="M4 21h16M7 21V4h10v17m-4-8h.01"/>',
  mic: '<rect x="9" y="2" width="6" height="13" rx="3"/><path d="M5 10v2a7 7 0 0 0 14 0v-2m-7 9v3m-3 0h6"/>',
  send: '<path d="m22 2-7 20-4-9-9-4 20-7ZM11 13 22 2"/>',
  volume: '<path d="M3 9v6h4l5 4V5L7 9H3Zm13 0a4 4 0 0 1 0 6m3-9a8 8 0 0 1 0 12"/>',
  link: '<path d="m10 13 4-4m-6 6-2 2a3 3 0 0 1-4-4l4-4a3 3 0 0 1 4 0m4 0 2-2a3 3 0 0 1 4 4l-4 4a3 3 0 0 1-4 0"/>'
};

let model = sim.advance().value;
let route = currentRoute();
let filter = "all";
let selection = null;
let lesson = 0;
let installPrompt = null;
let lastResult = null;
let chatMode = "heat";
let pendingChat = null;
let voice = null;
let audio = null;
const chat = [
  { text: "¡Hola! Puedo sugerir un programa, revisar el estado del equipo virtual o ayudarte a entender una alerta." },
  { text: "Prueba con «quiero descongelar 500 g de pollo»." }
];

function currentRoute() {
  const hash = location.hash.slice(1);
  return Object.prototype.hasOwnProperty.call(routes, hash) ? hash : "inicio";
}

function icon(name, className = "") {
  return `<svg class="icon ${className}" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${iconPaths[name] || ""}</svg>`;
}
function safe(value) {
  return String(value).replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[ch]);
}
function pillIcon(name, color) {
  return `<span class="icon-tile tone-${color}">${icon(name)}</span>`;
}
function button(label, action, options = {}) {
  const { klass = "btn", symbol = "", data = "", disabled = false } = options;
  return `<button type="button" class="${klass}" data-action="${action}" ${data} ${disabled ? "disabled" : ""}>${symbol ? icon(symbol) : ""}<span>${label}</span></button>`;
}
function link(label, path, options = {}) {
  const { klass = "btn", symbol = "" } = options;
  return `<a href="#${path}" class="${klass}" data-route="${path}">${symbol ? icon(symbol) : ""}<span>${label}</span></a>`;
}
function time(seconds, minuteDigits = 1) {
  const elapsed = Math.ceil(seconds);
  return String(Math.floor(elapsed / 60)).padStart(minuteDigits, "0") + ":" + String(elapsed % 60).padStart(2, "0");
}
function date(timestamp) {
  return new Intl.DateTimeFormat("es-MX", { dateStyle: "medium", timeStyle: "short" }).format(timestamp);
}
function initials() {
  const names = model.profile.name.trim().split(/\s+/).filter(Boolean);
  return names.length ? safe(names.slice(0, 2).map(name => Array.from(name)[0].toUpperCase()).join("")) : icon("user");
}
function status() {
  if (model.alert) return ["Alerta activa", "red"];
  if (!model.online) return ["Desconectado", "muted"];
  if (model.session?.status === "paused") return ["En pausa", "orange"];
  if (model.session) return ["En curso", "blue"];
  return ["En espera", "green"];
}
function badge(label, tone) {
  return `<span class="badge badge-${tone}"><span class="status-dot"></span>${label}</span>`;
}

function chrome() {
  const navItems = nav.map(([path, symbol, label]) => `
    <a class="nav-item" href="#${path}" data-route="${path}" ${(route === path || (path === "inicio" && !nav.some(([key]) => key === route) && route !== "asistente")) ? 'aria-current="page"' : ""}>${icon(symbol)}<span>${label}</span></a>`).join("");
  const [label, tone] = status();
  document.querySelector("#sidebar").innerHTML = `
    <a href="#inicio" data-route="inicio" class="brand" aria-label="SmartCooker AI, inicio"><span class="brand-mark">${icon("logo")}</span><span>SmartCooker <strong>AI</strong><small>Panel de control</small></span></a>
    <nav class="side-nav" aria-label="Navegación principal">${navItems}</nav>
    <div class="side-divider"></div>
    <a class="nav-item assistant-nav" href="#asistente" data-route="asistente" ${route === "asistente" ? 'aria-current="page"' : ""}>${icon("chat")}<span>Asistente</span></a>
    <div class="side-bottom">
      ${button("Compartir app", "share-open", { klass: "nav-item", symbol: "share" })}
      <div class="side-divider"></div>
      <a href="#perfil" data-route="perfil" class="side-profile"><span class="avatar">${initials()}</span><span><strong>${safe(model.profile.name || "Mi perfil")}</strong><small>Datos en este dispositivo</small></span></a>
    </div>`;
  document.querySelector("#topbar").innerHTML = `
    <div class="topbar-inner">
      <a href="#inicio" data-route="inicio" class="mobile-brand"><span class="brand-mark">${icon("logo")}</span><strong>SmartCooker <span>AI</span></strong></a>
      <div class="context"><span class="context-icon">${icon("logo")}</span><span>${routes[route]}</span></div>
      <div class="top-actions">
        <span class="demo-label" title="Modo de demostración">${icon("wifi")}<span class="demo-full">Modo demo</span><span class="demo-compact">Demo</span></span>
        ${button("Instalar", "install-open", { klass: "btn btn-sm btn-outline install-button", symbol: "download" })}
        <a href="#perfil" data-route="perfil" class="avatar top-avatar" aria-label="Mi perfil">${initials()}</a>
      </div>
    </div>
    ${model.alert && route !== "alerta" ? `<a class="global-banner critical" data-route="alerta" href="#alerta" role="alert">${icon("alert")} ${alerts[model.alert.kind].label} · Ver alerta</a>` :
      model.session && route !== "ciclo" ? `<a class="global-banner" href="#ciclo" data-route="ciclo">${icon("timer")} ${label} · <span data-live-time>${time(sim.remaining(model.session) / 1000)}</span></a>` : ""}`;
  document.querySelector("#mobile-nav").innerHTML = navItems;
}

function heading(title, description = "", opts = {}) {
  return `<div class="page-heading">
    ${opts.back ? link("Inicio", "inicio", {klass:"back-link", symbol:"back"}) : ""}
    <h1>${title}</h1>
    ${description ? `<p>${description}</p>` : ""}
  </div>`;
}
function quickCard(path, title, text, symbol, color) {
  return `<a class="quick-card tone-${color}" href="#${path}" data-route="${path}">
    ${pillIcon(symbol, color)}
    <div><h3>${title}</h3><p>${text}</p></div>
    <span class="quick-dot" aria-hidden="true"></span>
  </a>`;
}
function deviceCard() {
  const [label, tone] = status();
  return `<section class="panel device-card">
    <div class="device-top">${pillIcon("logo", "blue")} <div><h2>Mi microondas</h2><p>SmartCooker SC-AI-01</p></div></div>
    <div class="device-meta"><span>Equipo virtual</span>${badge(label, tone)}</div>
    <div class="device-meta"><span>Monitoreo simulado</span><strong>${model.online ? "Activo" : "Sin conexión"}</strong></div>
    ${link(model.alert ? "Ver alerta" : model.session ? "Ver ciclo" : "Ver equipo", model.alert ? "alerta" : model.session ? "ciclo" : "configuracion", { klass: "btn btn-outline full" })}
  </section>`;
}
function home() {
  return `
    <section class="hero" aria-labelledby="home-title">
      <div class="hero-visual" aria-hidden="true"><img src="./assets/microondas.webp" alt="" width="960" height="640" fetchpriority="high"></div>
      <div class="hero-body">
        <div class="hero-feature">SmartCooker SC-AI-01</div>
        <h1 id="home-title">Tu cocina,<br>bajo control.</h1>
        <p>Configura un programa o pide ayuda al asistente.</p>
        ${link("Abrir asistente", "asistente", { klass: "btn btn-hero", symbol: "chat" })}
      </div>
    </section>
    <div class="dashboard-grid">
      <section class="quick-section">
        <div class="section-heading"><h2>¿Qué quieres hacer?</h2></div>
        <div class="quick-grid">
          ${quickCard("calentar", modes.heat.title, "Sugerencias de tiempo y potencia", "bowl", "orange")}
          ${quickCard("descongelar", modes.thaw.title, "Ajustes según el alimento y su peso", "snow", "blue")}
          ${quickCard("modos", modes.smart.title, "Programas listos para configurar", "spark", "purple")}
          ${quickCard("seguridad", "Prevención de accidentes", "Sensores y alertas de prueba", "shield", "red")}
        </div>
      </section>
      ${deviceCard()}
    </div>
    <div class="dashboard-grid dashboard-lower">
      <section class="panel recent-card">
        <div class="section-heading"><h2>Actividad reciente</h2>${link("Ver historial", "historial", {klass: "text-button"})}</div>
        ${model.history.length ? model.history.slice(0, 2).map((row, index) => historyRow(row, index, false)).join("") :
          `<div class="compact-empty">${icon("history")}<p>Tus ciclos de demostración aparecerán aquí.</p></div>`}
      </section>
      <section class="panel tutorial-card">
        ${pillIcon("book", "purple")}
        <div><h2>${model.profile.tutorial ? "Guía de uso" : "Guía de inicio"}</h2><p>${model.profile.tutorial ? "Repasa los controles del equipo." : "Haz tu primer recorrido por la app."}</p></div>
        ${button(model.profile.tutorial ? "Ver guía" : "Empezar tutorial", "tutorial-open", { klass: "text-button" })}
      </section>
    </div>`;
}

function programPage(mode) {
  const config = modes[mode];
  if (!selection || selection.mode !== mode) selection = { mode, item: "", amount: mode === "thaw" ? 250 : 1, stage: "suggestion" };
  const options = mode === "smart" ? smart : foods;
  return `
    ${heading(config.title, config.description, { back:true })}
    <div class="page-grid">
      <section class="panel">
        <div class="section-heading"><h2>${mode === "smart" ? "Programas" : "Tipo de alimento"}</h2></div>
        <div class="food-grid ${mode === "smart" ? "smart-grid" : ""}">
          ${config.items.map(key => {
            const item = options[key];
            return `<button class="food-card tone-${item.color}" type="button" data-action="select-item" data-item="${key}" aria-pressed="${selection.item === key}">
              <span class="food-symbol">${item.emoji || icon(item.icon)}</span><strong>${item.title}</strong>
              ${mode === "smart" ? `<small>${item.hint}</small>` : ""}
            </button>`;
          }).join("")}
        </div>
        ${mode !== "smart" ? `<div class="option-row">
          <label for="quantity">${mode === "thaw" ? "Peso del alimento" : "Cantidad aproximada"}</label>
          <select id="quantity">
            ${(mode === "thaw" ? [100,250,500,750,1000] : [1,2,3]).map(value =>
              `<option value="${value}" ${selection.amount === value ? "selected" : ""}>${value} ${mode === "thaw" ? "g" : value === 1 ? "porción" : "porciones"}</option>`).join("")}
          </select>
        </div>` : ""}
      </section>
      ${programPanel()}
    </div>`;
}

function programPanel() {
  if (!selection.item) return `<section class="panel suggestion empty-suggestion">
    ${pillIcon("timer", "blue")}<h2>Tu configuración</h2><p>Elige una opción para ver el tiempo y la potencia sugeridos.</p>
  </section>`;
  const suggested = proposal(selection.mode, selection.item, selection.amount);
  const configured = selection.custom || suggested;
  const state = selection.stage;
  const block = sim.startBlock(model);
  const saved = model.favorites.some(row => row.id === sim.programKey(configured));
  return `<section class="panel suggestion" id="program-panel">
    <div class="section-heading"><h2>${state === "manual" ? "Ajuste manual" : state === "review" ? "Revisar programa" : "Sugerencia de cocción"}</h2></div>
    <p class="suggestion-name">${configured.title}</p>
    ${state === "manual" ? `
      <form id="manual-form">
        <div class="manual-grid">
          <label>Minutos<input id="manual-min" name="minutes" type="number" required min="0" max="10" inputmode="numeric" value="${Math.floor(configured.seconds / 60)}"></label>
          <label>Segundos<input name="seconds" type="number" required min="0" max="59" inputmode="numeric" value="${configured.seconds % 60}"></label>
        </div>
        <label>Potencia<select name="power">${Array.from({length:10}, (_, index) => (index + 1) * 10).map(value => `<option value="${value}" ${configured.power === value ? "selected" : ""}>${value}%</option>`).join("")}</select></label>
        <p class="field-error" id="manual-error" role="alert"></p>
        <button class="btn btn-primary full" type="submit">Usar estos ajustes</button>
      </form>
      ${button("Volver a la sugerencia", "suggestion-reset", { klass: "text-button" })}` : `
      <div class="metrics">
        <div class="metric">${icon("clock")}<span>Tiempo<strong>${time(configured.seconds)} min</strong></span></div>
        <div class="metric">${icon("zap")}<span>Potencia<strong>${configured.power}%</strong></span></div>
      </div>
      <p class="muted">${state === "review" ? "El ciclo se ejecutará en el equipo virtual." : "Valores de demostración según el programa y la cantidad seleccionados."}</p>
      ${state === "review" ? `
        ${block ? `<p class="inline-notice" role="status">${icon("lock")}${block}</p>` : ""}
        ${button("Iniciar simulación", "start", { klass: "btn btn-primary full", symbol: "play", disabled: Boolean(block) })}
      ` : button("Aceptar sugerencia", "accept", { klass: "btn btn-primary full", symbol: "check" })}
      ${button("Ajustar manualmente", "manual", { klass: "btn btn-outline full" })}
      ${button(saved ? "Quitar de favoritos" : "Guardar en favoritos", "favorite-current", { klass: "text-button", symbol: "heart" })}
    `}
  </section>`;
}

function cycleProgress(job, remaining) {
  const total = job.program.seconds * 1000;
  return Math.floor(Math.max(0, Math.min(100, (total - remaining) * 100 / total)));
}

function monitorPage() {
  const job = model.session;
  if (!job) {
    const result = lastResult || model.history[0];
    return `${heading("Ciclo de demostración", "", {back:true})}
      <section class="panel empty-state">
        ${pillIcon(result?.outcome === "completed" ? "check" : "timer", result?.outcome === "completed" ? "green" : "blue")}
        <h2>${result ? outcomeLabels[result.outcome] : "Sin ciclo activo"}</h2>
        <p>${result ? safe(result.program.title) + " · " + time(result.program.seconds) + " min · " + result.program.power + "%" : "Selecciona un programa para iniciar el temporizador."}</p>
        ${link("Ir al inicio", "inicio", {klass:"btn btn-primary", symbol:"home"})}
      </section>`;
  }
  const { program } = job;
  const mode = modes[program.mode];
  const paused = job.status === "paused";
  const activity = paused ? mode.short : { heat: "Calentando", thaw: "Descongelando", smart: "Cocinando" }[program.mode];
  const remaining = sim.remaining(job);
  const progress = cycleProgress(job, remaining);
  return `${heading(routes.ciclo, "", {back:true})}
    <section class="panel monitor" aria-label="Ciclo activo">
      <p class="monitor-program tone-${mode.color}">${icon(mode.icon)}<strong>${activity} · ${safe(program.title)}</strong></p>
      <div class="monitor-body">
        <div class="monitor-dial">
          <div class="monitor-ring" id="cycle-progress" role="progressbar" aria-label="Avance del ciclo" aria-valuenow="${progress}" style="--cycle-progress: ${progress}%"></div>
          <p class="countdown" data-live-time="2" role="timer" aria-label="Tiempo restante">${time(remaining / 1000, 2)}</p>
          <p class="monitor-caption" aria-hidden="true">Tiempo restante</p>
        </div>
        <div class="monitor-readings">
          <div class="monitor-reading monitor-status">
            <span class="monitor-caption">Estado</span>
            ${badge(paused ? "En pausa" : "En funcionamiento", paused ? "orange" : "green")}
          </div>
          <div class="monitor-reading">
            ${pillIcon("zap", "orange")}
            <div><p class="monitor-caption">${paused ? "Potencia configurada" : "Potencia activa"}</p><strong>${program.power}%</strong></div>
          </div>
          <section class="monitor-reading" aria-labelledby="monitor-sensors">
            ${pillIcon("wifi", "green")}
            <div>
              <h2 id="monitor-sensors">Sensores virtuales</h2>
              <ul class="monitor-sensors">
                <li>${icon("check")} Temperatura estable</li>
                <li>${icon("check")} Sensor de vapor activo</li>
                <li>${icon("check")} Sin alertas de seguridad</li>
              </ul>
            </div>
          </section>
        </div>
      </div>
      <div class="monitor-controls">
        ${button(paused ? "Reanudar" : "Pausar", paused ? "resume" : "pause", { klass:"btn btn-primary", symbol:paused ? "play" : "pause", disabled: paused && model.locked })}
        ${button("Detener", "cancel-open", { klass:"btn btn-outline", symbol:"stop" })}
      </div>
      ${link("Probar un sensor", "seguridad", { klass:"text-button" })}
    </section>`;
}
