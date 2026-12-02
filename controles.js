"use strict";

function openDialog(kind) {
  if (kind === "protocol" && !model.alert) return;
  const close = `<button aria-label="Cerrar" class="icon-btn dialog-close" type="button" data-action="dialog-close">${icon("close")}</button>`;
  const build = (symbol, color, title, body) => `<div class="dialog-content">${close}${pillIcon(symbol, color)}<h2 id="dialog-title">${title}</h2>${body}</div>`;
  if (kind === "cancel-open") {
    dialog.innerHTML = build("stop", "red", "¿Detener el ciclo?", `
      <p>El ciclo se detendrá y quedará registrado en el historial.</p>
      <div class="button-row">
        ${button("Seguir con el ciclo", "dialog-close", {klass:"btn btn-outline"})}
        ${button("Detener ciclo", "cancel-confirm", {klass:"btn btn-danger",data:`data-id="${safe(model.session.id)}"`})}
      </div>`);
  } else if (kind === "protocol") {
    const event = model.alert;
    dialog.innerHTML = build("shield", "red", "Instrucciones de seguridad", `
      <p>${alerts[event.kind].label} · Escenario de demostración</p>
      <ol class="steps">${alerts[event.kind].steps.map(line => `<li>${line}</li>`).join("")}</ol>
      <form id="resolve-form" data-at="${event.at}">
        <label class="check-row"><input type="checkbox" required id="acknowledge"> Ya completé la revisión simulada.</label>
        <button type="submit" class="btn btn-primary full" disabled>${event.interrupted ? "Revisar programa para reintentar" : "Resolver alerta"}</button>
      </form>`);
  } else if (kind === "tutorial-open") {
    const step = tutorials[lesson];
    dialog.innerHTML = build(step.icon, "purple", "Guía de inicio", `
      <p class="tutorial-progress">Paso ${lesson + 1} de ${tutorials.length}</p>
      <h3>${step.title}</h3><p>${step.text}</p>
      <div class="button-row">
        ${lesson ? button("Anterior", "lesson-prev", {klass:"btn btn-outline"}) : ""}
        ${button(lesson === tutorials.length - 1 ? "Terminar" : "Siguiente", "lesson-next", {klass:"btn btn-primary"})}
      </div>`);
  } else if (kind === "install-open") {
    const installed = matchMedia("(display-mode: standalone)").matches || window.navigator.standalone === true;
    const file = location.protocol === "file:";
    dialog.innerHTML = build("download", "blue", "Instalar SmartCooker AI", `
      ${installed ? "<p>Estás usando la versión instalada de la aplicación.</p>" : file ?
        "<p>Estás usando la copia descargada. La instalación en la pantalla de inicio está disponible desde la versión publicada por HTTPS.</p>" :
      `<p>Agrega la app a tu pantalla de inicio para acceder rápidamente y usarla sin conexión después de la primera carga.</p>
      ${installPrompt ? button("Instalar ahora", "install", {klass:"btn btn-primary full",symbol:"download"}) : `
        <ul class="steps">
          <li><strong>Android o computadora:</strong> abre el menú de Chrome o Edge y busca «Instalar» o «Agregar a la pantalla de inicio».</li>
          <li><strong>iPhone o iPad:</strong> en Safari, toca Compartir y elige «Agregar a inicio».</li>
        </ul>`}`}
      ${!file ? `<a class="btn btn-outline full" href="./SmartCooker-AI.zip" download>${icon("download")}<span>Descargar copia ZIP</span></a>` : ""}`);
  } else if (kind === "share-open") {
    const local = location.protocol === "file:" || ["localhost", "127.0.0.1", "::1", "[::1]"].includes(location.hostname);
    const url = local ? "" : new URL("./", location.href).href;
    dialog.innerHTML = build("share", "blue", "Compartir SmartCooker AI", url ? `
      <p>Comparte el enlace para que otra persona pueda abrir e instalar la app.</p>
      <label for="share-url">Enlace de la aplicación</label>
      <input id="share-url" readonly type="url" value="${safe(url)}">
      ${button("Copiar enlace", "copy", {klass:"btn btn-primary full",symbol:"link"})}
      <a class="btn btn-outline full" href="./SmartCooker-AI.zip" download>${icon("download")}<span>Descargar copia ZIP</span></a>` :
      `<p>Esta copia se abre en tu equipo. Puedes compartir el archivo ZIP completo.</p>
      ${location.protocol !== "file:" ? `<a class="btn btn-outline full" href="./SmartCooker-AI.zip" download>${icon("download")}<span>Descargar copia ZIP</span></a>` : ""}`);
  }
  dialog.dataset.kind = kind;
  if (!dialog.open) {
    if (typeof dialog.showModal === "function") dialog.showModal();
    else dialog.setAttribute("open","");
  } else {
    dialog.querySelector(".dialog-close").focus();
  }
  if (kind === "tutorial-open") {
    const title = dialog.querySelector("h3");
    title.tabIndex = -1;
    title.focus();
  }
}

function closeDialog() {
  if (dialog.open && typeof dialog.close === "function") dialog.close();
  else dialog.removeAttribute("open");
}

function toast(message, kind = "normal") {
  const item = document.createElement("div");
  item.className = "toast toast-" + kind;
  item.textContent = message;
  while (toasts.children.length >= 2) toasts.firstElementChild.remove();
  toasts.append(item);
  setTimeout(() => item.remove(), 4600);
}

function prepareAudio() {
  if (audio) return;
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;
    if (Audio) audio = new Audio();
  } catch {}
}

function ring() {
  if (!model.profile.sound || !audio || audio.state !== "running") return;
  const oscillator = audio.createOscillator();
  const volume = audio.createGain();
  const now = audio.currentTime;
  oscillator.type = "sine";
  oscillator.frequency.setValueAtTime(660, now);
  oscillator.frequency.setValueAtTime(880, now + 0.12);
  volume.gain.setValueAtTime(0.0001, now);
  volume.gain.exponentialRampToValueAtTime(0.12, now + 0.035);
  volume.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
  oscillator.connect(volume).connect(audio.destination);
  oscillator.start(now);
  oscillator.stop(now + 0.35);
}

async function notifyDevice(title, body, path) {
  if (!("Notification" in window) || Notification.permission !== "granted" || !("serviceWorker" in navigator)) return;
  try {
    const registration = await navigator.serviceWorker.getRegistration();
    await registration?.showNotification(title, {
      body, icon:"./assets/icon-192.png", tag:"smartcooker-" + path, data:{route:path}
    });
  } catch {}
}

async function enableNotifications() {
  if (!window.isSecureContext || location.protocol === "file:" || !("Notification" in window)) {
    toast("Los avisos requieren un navegador compatible y abrir la app por HTTPS.");
    return;
  }
  try {
    const permission = await Notification.requestPermission();
    if (permission === "granted") {
      toast("Avisos del navegador habilitados.");
      notifyDevice("SmartCooker AI", "Avisos de demostración habilitados.", "ciclo");
    } else {
      toast("Puedes habilitar los avisos desde los permisos del navegador.");
    }
  } catch { toast("El navegador no pudo activar los avisos."); }
}

function paint(focusSelector) {
  chrome();
  if (routeModes[route]) main.innerHTML = programPage(routeModes[route]);
  else {
    const page = { inicio: home, ciclo: monitorPage, seguridad: safetyPage, alerta: alertPage, historial: historyPage, configuracion: settingsPage, perfil: profilePage, asistente: assistantPage }[route];
    main.innerHTML = page();
    if (route === "asistente") {
      const log = document.querySelector("#messages");
      log.scrollTop = log.scrollHeight;
    }
  }
  syncUpdateNotice();
  if (focusSelector) {
    const focus = document.querySelector(focusSelector);
    if (focus) {
      if (focus.tagName === "H1" || focus.tagName === "H2") focus.tabIndex = -1;
      focus.focus({preventScroll:true});
    }
  }
}

function go(path) {
  if (!Object.prototype.hasOwnProperty.call(routes,path)) return;
  if (path === route) { paint("main h1"); return; }
  if (path === "alerta" || path !== "asistente" && route === "asistente") voice?.abort();
  route = path;
  history.pushState(null, "", "#" + path);
  paint("main h1");
  window.scrollTo(0, 0);
}

function useProgram(program) {
  selection = { mode:program.mode, item:program.item, amount:program.amount, custom:{...program}, stage:"review" };
  go(modeRoutes[program.mode]);
  if (matchMedia("(max-width: 760px)").matches) {
    const panel = document.querySelector("#program-panel");
    if (panel) panel.scrollIntoView({block:"nearest"});
  }
}
function selectedProgram() {
  return selection?.custom || proposal(selection.mode, selection.item, selection.amount);
}
function update(result) {
  if (!result.ok) { model = sim.state(); paint(); toast(result.error, "error"); return false; }
  model = result.value;
  return true;
}
function editStage(stage, focus) {
  selection.stage = stage;
  paint(focus);
}
function operate(action) {
  if (!model.session || !update(sim.control(action, model.session.id))) return;
  if (action === "cancel") lastResult = model.history[0];
  paint(action === "cancel" ? "main h1" : '[data-action="' + (action === "pause" ? "resume" : "pause") + '"]');
}
function toggleFavorite(program, focus) {
  const saved = model.favorites.some(row => row.id === sim.programKey(program));
  if (update(sim.favorite(program))) {
    paint(focus);
    toast(saved ? "Configuración eliminada de favoritos." : "Configuración guardada en favoritos.");
  }
}

const actions = {
  "select-item": node => {
    selection.item = node.dataset.item;
    selection.custom = null;
    editStage("suggestion", '[data-item="' + selection.item + '"]');
  },
  accept: () => editStage("review", "#program-panel h2"),
  manual: () => editStage("manual", "#manual-min"),
  "suggestion-reset": () => { selection.custom = null; editStage("suggestion", "#program-panel h2"); },
  start: () => {
    if (!update(sim.start(selectedProgram()))) return;
    lastResult = null;
    go("ciclo");
  },
  pause: () => operate("pause"),
  resume: () => operate("resume"),
  "update-app": applyAppUpdate,
  "cancel-confirm": node => {
    closeDialog();
    if (model.session?.id !== node.dataset.id) { toast("El ciclo ya cambió.", "error"); return; }
    operate("cancel");
  },
  "favorite-current": () => toggleFavorite(selectedProgram(), '[data-action="favorite-current"]'),
  filter: node => { filter = node.dataset.filter; paint('[data-filter="' + filter + '"]'); },
  "use-program": node => { const entry = historyEntries()[Number(node.dataset.index)]; if (entry) useProgram(entry.program); },
  "favorite-row": node => { const entry = historyEntries()[Number(node.dataset.index)]; if (entry) toggleFavorite(entry.program, '[data-filter="' + filter + '"]'); },
  "favorites-open": () => { filter = "favorites"; go("historial"); },
  "chat-quick": node => sendChat(node.dataset.text),
  "chat-program": node => { const entry = chat[Number(node.dataset.index)]; if (entry?.program) useProgram(entry.program); },
  voice: useVoice,
  notifications: enableNotifications,
  "dialog-close": closeDialog,
  "tutorial-open": () => { lesson = 0; openDialog("tutorial-open"); },
  "lesson-prev": () => { if (lesson > 0) lesson--; openDialog("tutorial-open"); },
  "lesson-next": () => {
    if (lesson + 1 < tutorials.length) { lesson++; openDialog("tutorial-open"); return; }
    closeDialog();
    if (update(sim.change(value => { value.profile.tutorial = true; }))) paint('[data-action="tutorial-open"]');
    toast("Tutorial completado.");
  },
  "cancel-open": () => { if (model.session) openDialog("cancel-open"); },
  protocol: () => openDialog("protocol"),
  "install-open": () => openDialog("install-open"),
  "share-open": () => openDialog("share-open"),
  install: async () => {
    if (!installPrompt) return;
    const prompt = installPrompt;
    installPrompt = null;
    try {
      await prompt.prompt();
      const choice = await prompt.userChoice;
      if (choice.outcome === "accepted") closeDialog();
      else openDialog("install-open");
    } catch { openDialog("install-open"); }
  },
  copy: async () => {
    const input = document.querySelector("#share-url");
    if (!input) return;
    try {
      await navigator.clipboard.writeText(input.value);
      toast("Enlace copiado.");
    } catch {
      input.focus();
      input.select();
      if (document.execCommand("copy")) toast("Enlace copiado.");
      else toast("Selecciona y copia el enlace.");
    }
  }
};

document.addEventListener("click", event => {
  const node = event.target.closest("[data-action], [data-route]");
  if (!node || node.disabled) return;
  if (node.hasAttribute("data-route") && (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)) return;
  if (event.isTrusted) {
    prepareAudio();
    if (audio?.state === "suspended") audio.resume().catch(() => {});
  }
  if (node.dataset.route) {
    event.preventDefault();
    go(node.dataset.route);
    return;
  }
  actions[node.dataset.action]?.(node);
});

document.addEventListener("submit", event => {
  const form = event.target;
  event.preventDefault();
  const data = new FormData(form);
  if (form.id === "manual-form") {
    const program = {...selectedProgram(), seconds:Number(data.get("minutes")) * 60 + Number(data.get("seconds")), power:Number(data.get("power"))};
    if (!sim.validProgram(program)) {
      document.querySelector("#manual-error").textContent = "El tiempo total debe estar entre 5 segundos y 10 minutos.";
      return;
    }
    selection.custom = program;
    editStage("review", "#program-panel h2");
  } else if (form.id === "risk-form") {
    if (!update(sim.trigger(data.get("risk")))) return;
    ring();
    notifyDevice("SmartCooker AI · Alerta de prueba", alerts[model.alert.kind].label, "alerta");
    go("alerta");
  } else if (form.id === "resolve-form") {
    if (!form.querySelector("#acknowledge").checked) return;
    const event = model.alert;
    if (!update(sim.clearAlert(Number(form.dataset.at)))) { closeDialog(); return; }
    closeDialog();
    if (event?.interrupted) useProgram(event.interrupted);
    else go("seguridad");
    toast("Revisión completada.");
  } else if (form.id === "profile-form") {
    if (!update(sim.change(value => { value.profile.name = String(data.get("name")).trim().slice(0,40); }))) return;
    paint("#profile-name");
    toast("Perfil actualizado.");
  } else if (form.id === "chat-form") {
    sendChat(data.get("message"));
    document.querySelector("#chat-input").focus();
  }
});

document.addEventListener("change", event => {
  const field = event.target;
  if (field.id === "quantity") {
    selection.amount = Number(field.value);
    selection.custom = null;
    editStage("suggestion", "#quantity");
  } else if (field.id === "acknowledge") {
    field.form.querySelector("button[type=submit]").disabled = !field.checked;
  } else if (field.id === "online") {
    if (update(sim.setOnline(field.checked))) {
      paint("#online");
      toast(model.online ? "Equipo de demostración vinculado." : "Equipo de demostración desconectado.");
    }
  } else if (field.id === "locked" || field.id === "sound") {
    if (update(sim.change(value => {
      if (field.id === "locked") value.locked = field.checked;
      else value.profile.sound = field.checked;
    }))) paint("#" + field.id);
  }
});

dialog.addEventListener("click", event => { if (event.target === dialog) closeDialog(); });
dialog.addEventListener("keydown", event => { if (event.key === "Escape" && typeof dialog.close !== "function") closeDialog(); });
function restoreRoute() {
  const next = currentRoute();
  if (next === route) return;
  if (route === "asistente") voice?.abort();
  route = next;
  paint("main h1");
  window.scrollTo(0,0);
}
window.addEventListener("popstate", restoreRoute);
window.addEventListener("hashchange", restoreRoute);
window.addEventListener("storage", event => {
  if (event.key !== sim.key) return;
  const previousAlert = model.alert;
  model = sim.advance().value;
  if (dialog.open && ["protocol", "cancel-open"].includes(dialog.dataset.kind)) closeDialog();
  if (model.alert && model.alert.at !== previousAlert?.at && document.visibilityState === "visible") go("alerta");
  else paint();
});
window.addEventListener("beforeinstallprompt", event => { event.preventDefault(); installPrompt = event; });
window.addEventListener("appinstalled", () => { installPrompt = null; closeDialog(); toast("SmartCooker AI se instaló."); });

function refreshTimer() {
  const {value, completed} = sim.advance();
  model = value;
  if (completed) {
    lastResult = model.history[0];
    if (dialog.open && dialog.dataset.kind === "cancel-open") closeDialog();
    paint();
    ring();
    if (route !== "ciclo") toast("Ciclo de demostración completado.");
    if (document.hidden) notifyDevice("SmartCooker AI", "El ciclo de demostración ha terminado.", "ciclo");
  } else if (model.session) {
    const remaining = sim.remaining(model.session);
    for (const node of document.querySelectorAll("[data-live-time]")) {
      const next = time(remaining / 1000, Number(node.dataset.liveTime) || 1);
      if (node.textContent !== next) node.textContent = next;
    }
    const bar = document.querySelector("#cycle-progress");
    if (bar) {
      const progress = cycleProgress(model.session, remaining);
      bar.setAttribute("aria-valuenow", progress);
      bar.style.setProperty("--cycle-progress", progress + "%");
    }
  }
}

const serviceWorkers = location.protocol !== "file:" && window.isSecureContext ? navigator.serviceWorker : null;
const updateNotice = document.querySelector("#update-notice");
const updateStatus = document.querySelector("#update-status");
const updateButton = document.querySelector('[data-action="update-app"]');
let pageWorker = serviceWorkers?.controller;
let appRegistration = null;
let applyingUpdate = false;
let updateTimeout = null;
let updateError = false;

function updateIsActive() {
  const controller = serviceWorkers?.controller;
  return Boolean(pageWorker && controller && controller !== pageWorker);
}

function syncUpdateNotice() {
  if (!serviceWorkers || !updateNotice) return;
  const activated = updateIsActive();
  const cycleActive = Boolean(model.session);
  if (applyingUpdate && activated) {
    clearTimeout(updateTimeout);
    if (!cycleActive && !sim.state().session) {
      applyingUpdate = false;
      location.reload();
      return;
    }
  }

  const ready = activated || Boolean(serviceWorkers.controller && appRegistration?.waiting);
  updateNotice.hidden = !(ready || applyingUpdate);
  updateButton.disabled = cycleActive || applyingUpdate;
  const detail = cycleActive ? "Termina el ciclo para actualizar." :
    applyingUpdate ? "Aplicando actualización…" :
    updateError ? "Intenta actualizar de nuevo." : "";
  if (updateStatus.textContent !== detail) updateStatus.textContent = detail;
}

function showUpdateError() {
  applyingUpdate = false;
  updateError = true;
  syncUpdateNotice();
}

function applyAppUpdate() {
  if (applyingUpdate || sim.state().session) return;
  const activated = updateIsActive();
  const waiting = appRegistration?.waiting;
  if (!activated && (!serviceWorkers?.controller || !waiting)) return;

  applyingUpdate = true;
  updateError = false;
  if (!activated) {
    try {
      waiting.postMessage({type: "activate-update"});
      updateTimeout = setTimeout(showUpdateError, 15000);
    } catch {
      showUpdateError();
      return;
    }
  }
  syncUpdateNotice();
}

function checkAppUpdate() {
  if (!appRegistration || document.hidden || !navigator.onLine) return;
  syncUpdateNotice();
  if (!appRegistration.waiting && !appRegistration.installing) {
    appRegistration.update().then(syncUpdateNotice).catch(() => {});
  }
}

if (serviceWorkers) {
  serviceWorkers.addEventListener("controllerchange", () => {
    if (!pageWorker) pageWorker = serviceWorkers.controller;
    syncUpdateNotice();
  });
  window.addEventListener("load", () => {
    serviceWorkers.register("./sw.js", {scope: "./", updateViaCache: "none"}).then(registration => {
      appRegistration = registration;
      const watchUpdate = () => registration.installing?.addEventListener("statechange", syncUpdateNotice);
      registration.addEventListener("updatefound", watchUpdate);
      watchUpdate();
      syncUpdateNotice();
      checkAppUpdate();
    }).catch(() => {});
  });
  document.addEventListener("visibilitychange", checkAppUpdate);
  window.addEventListener("online", checkAppUpdate);
}

if (model.alert && route === "ciclo") {
  route = "alerta";
  history.replaceState(null,"","#alerta");
}
paint();
setInterval(refreshTimer, 250);
document.addEventListener("visibilitychange", refreshTimer);
