
function safetyPage() {
  const sensorRows = [
    ["shield", "Detección de metales", "metal"], ["thermometer", "Temperatura", "heat"],
    ["wave", "Vapor", "vapor"], ["door", "Puerta", "door"]
  ];
  return `${heading("Prevención de accidentes", "Consulta los sensores virtuales y practica cómo responder a una alerta.", {back:true})}
    <div class="page-grid">
      <section class="panel">
        <div class="section-heading"><h2>Sensores del equipo</h2>${badge(model.alert ? "Alerta" : model.online ? "En línea" : "Desconectado", model.alert ? "red" : model.online ? "green" : "muted")}</div>
        <div class="sensor-list">
          ${sensorRows.map(([symbol, title, key]) => {
            const risk = model.alert?.kind === key;
            return `<div class="sensor-row">${pillIcon(symbol, risk ? "red" : "blue")}<div><strong>${title}</strong><small>Sensor simulado</small></div>
              ${badge(risk ? "Riesgo" : !model.online ? "Sin señal" : key === "door" ? "Cerrada" : "Normal", risk ? "red" : model.online ? "green" : "muted")}
            </div>`;
          }).join("")}
        </div>
      </section>
      <section class="panel safety-test">
        ${pillIcon("shield", "red")}<h2>Simular una alerta</h2>
        <p>Una alerta de prueba bloquea los nuevos ciclos y detiene el ciclo activo.</p>
        <form id="risk-form">
          <label for="risk-select">Escenario</label>
          <select id="risk-select" name="risk">${Object.entries(alerts).map(([key, item]) => `<option value="${key}">${item.label}</option>`).join("")}</select>
          ${model.alert ? link("Ver alerta activa", "alerta", { klass: "btn btn-danger full", symbol: "alert" }) :
            `<button type="submit" class="btn btn-danger full" ${model.online ? "" : "disabled"}>${icon("alert")} Simular alerta</button>`}
        </form>
        ${!model.online ? `<p class="inline-notice">Conecta el equipo virtual para simular una alerta.</p>` : ""}
      </section>
    </div>`;
}

function alertPage() {
  const event = model.alert;
  if (!event) return `${heading("Alerta de seguridad", "", {back:true})}<section class="panel empty-state">
    ${pillIcon("check", "green")}<h2>Sin alertas activas</h2>${link("Volver a seguridad", "seguridad", {klass:"btn btn-primary"})}</section>`;
  const risk = alerts[event.kind];
  return `${heading("Alerta de seguridad", "", {back:true})}
    <section class="alert-panel">
      <div class="alert-mark">${icon("alert")}</div>
      <div>${badge("Alerta simulada", "red")}<h2>${risk.label}</h2><p>${risk.detail}</p></div>
    </section>
    <section class="panel alert-actions">
      <h2>${event.interrupted ? "El ciclo se detuvo automáticamente" : "Inicio bloqueado"}</h2>
      <p>${event.interrupted ? "El programa «" + safe(event.interrupted.title) + "» quedó registrado como interrumpido." : "El equipo virtual bloqueará el inicio hasta que completes la revisión."}</p>
      <div class="button-row">
        ${button("Ver instrucciones", "protocol", { klass: "btn btn-danger", symbol: "book" })}
        ${link("Volver al inicio", "inicio", { klass: "btn btn-outline", symbol: "home" })}
      </div>
    </section>`;
}

function historyRow(row, index, controls = true) {
  const { program, outcome } = row;
  const mode = modes[program.mode];
  return `<div class="history-row">
    ${pillIcon(mode.icon, mode.color)}
    <div class="history-info"><strong>${safe(program.title)}</strong><small>${mode.short} · ${time(program.seconds)} min · ${program.power}%</small>
      ${row.endedAt ? `<small>${date(row.endedAt)}</small>` : ""}
      ${row.count ? `<small>${row.count} ciclos completados</small>` : ""}
    </div>
    ${outcome ? badge(outcomeLabels[outcome], outcome === "completed" ? "green" : outcome === "interrupted" ? "red" : "muted") : ""}
    ${controls ? `<div class="row-actions">
      ${button("Usar ajustes", "use-program", { klass:"text-button", data:`data-index="${index}"` })}
      <button class="icon-btn favorite-row" type="button" data-action="favorite-row" data-index="${index}" aria-pressed="${model.favorites.some(item => item.id === sim.programKey(program))}" aria-label="Alternar favorito para ${safe(program.title)}">${icon("heart")}</button>
    </div>` : ""}
  </div>`;
}
function historyEntries() {
  if (filter === "favorites") return model.favorites;
  if (filter === "frequent") return sim.mostUsed(model.history);
  return model.history;
}
function historyPage() {
  const rows = historyEntries();
  const tabs = [["all", "Todos"], ["favorites", "Favoritos"], ["frequent", "Más usados"]];
  const empty = { all: "Completa o cancela un ciclo para ver su registro.", favorites: "Guarda un programa para encontrarlo rápidamente aquí.", frequent: "Completa dos ciclos con los mismos ajustes para que aparezcan aquí." };
  return `${heading("Historial", "Consulta tus ciclos y reutiliza tus ajustes favoritos.")}
    <section class="panel history-panel">
      <div class="filters" aria-label="Filtrar historial">${tabs.map(([key, label]) =>
        `<button type="button" class="filter-btn" data-action="filter" data-filter="${key}" aria-pressed="${filter === key}">${label}</button>`).join("")}
      </div>
      ${rows.length ? rows.map((row, index) => historyRow(row, index)).join("") :
        `<div class="empty-state compact">${pillIcon(filter === "favorites" ? "heart" : "history", "blue")}<h2>Sin registros todavía</h2><p>${empty[filter]}</p>${link("Elegir programa", "calentar", { klass: "btn btn-outline" })}</div>`}
    </section>`;
}

function toggle(id, label, description, checked, disabled = false) {
  return `<label class="toggle-row" for="${id}"><span><strong>${label}</strong><small>${description}</small></span>
    <span class="toggle"><input type="checkbox" role="switch" id="${id}" ${checked ? "checked" : ""} ${disabled ? "disabled" : ""}><span></span></span></label>`;
}
function settingsPage() {
  return `${heading("Configuración", "Gestiona la conexión de prueba y los controles de la aplicación.")}
    <div class="page-grid">
      <section class="panel">
        <div class="section-heading"><h2>Equipo SC-AI-01</h2></div>
        ${toggle("online", "Vincular equipo de demostración", model.session ? "Finaliza el ciclo antes de cambiar la conexión." : "Activa los sensores y temporizadores virtuales.", model.online, Boolean(model.session))}
        ${toggle("locked", "Bloqueo infantil", "Impide iniciar o reanudar un ciclo de demostración.", model.locked)}
        ${toggle("sound", "Aviso sonoro", "Reproduce un tono al completar un ciclo o simular una alerta.", model.profile.sound)}
        <p class="inline-notice">${icon("wifi")}Los controles de esta app corresponden a un equipo virtual.</p>
      </section>
      <section class="panel settings-links">
        <div class="section-heading"><h2>Aplicación</h2></div>
        ${button("Instalar SmartCooker AI", "install-open", { klass:"btn btn-outline full", symbol:"download" })}
        ${button("Compartir aplicación", "share-open", { klass:"btn btn-outline full", symbol:"share" })}
        ${button("Ver tutorial", "tutorial-open", { klass:"btn btn-outline full", symbol:"book" })}
        ${button("Configurar notificaciones", "notifications", { klass:"btn btn-outline full", symbol:"volume" })}
        <p>Los avisos del navegador se generan al usar la app con el equipo virtual.</p>
      </section>
    </div>`;
}
function profilePage() {
  return `${heading("Perfil", "Personaliza tu nombre y accede a tus preferencias.")}
    <div class="page-grid">
      <section class="panel">
        <div class="profile-top"><span class="avatar large">${initials()}</span><div><h2>${safe(model.profile.name || "Mi perfil")}</h2><p>Perfil local</p></div></div>
        <form id="profile-form" class="profile-form">
          <label for="profile-name">Nombre para mostrar</label>
          <input id="profile-name" name="name" value="${safe(model.profile.name)}" placeholder="Tu nombre" maxlength="40" autocomplete="nickname">
          <button class="btn btn-primary" type="submit">Guardar cambios</button>
        </form>
      </section>
      <section class="panel settings-links"><div class="section-heading"><h2>Tus accesos</h2></div>
        ${button("Mis favoritos", "favorites-open", { klass:"btn btn-outline full", symbol:"heart" })}
        ${button("Tutorial de SmartCooker", "tutorial-open", { klass:"btn btn-outline full", symbol:"book" })}
        <p class="muted">Tus ajustes, historial y favoritos se guardan en este navegador.</p>
      </section>
    </div>`;
}

function chatMessages() {
  return chat.map(entry => `<article class="message ${entry.user ? "message-user" : ""}">
    ${entry.user ? "" : `<span class="chat-avatar" aria-hidden="true">${icon("spark")}</span>`}
    <div class="message-bubble"><span class="sr-only">${entry.user ? "Tú" : "Asistente"}</span><p>${safe(entry.text)}</p>
      ${entry.program ? button("Revisar programa", "chat-program", { klass:"btn btn-outline btn-sm", data:`data-index="${chat.indexOf(entry)}"` }) : ""}
      ${entry.path ? link(entry.label, entry.path, {klass:"btn btn-outline btn-sm"}) : ""}
    </div>
  </article>`).join("");
}
function assistantPage() {
  return `${heading("Asistente SmartCooker", "Pide una sugerencia con texto o voz y revisa los ajustes antes de iniciar.", {back:true})}
    <section class="panel chat-panel">
      <div class="chat-title">${pillIcon("spark", "purple")}<div><h2>Asistente conversacional</h2><p>Sugerencias de demostración</p></div></div>
      <div class="messages" id="messages" role="log" aria-label="Conversación" tabindex="0">${chatMessages()}</div>
      <div class="chat-chips" aria-label="Mensajes sugeridos">
        ${["Calentar comida", "Descongelar pollo", "Estado del equipo"].map(text => button(text, "chat-quick", {klass:"chip",data:`data-text="${text}"`})).join("")}
      </div>
      <form id="chat-form" class="chat-form">
        <label for="chat-input" class="sr-only">Escribe un mensaje</label>
        <input id="chat-input" name="message" placeholder="Escribe un mensaje…" required maxlength="280" autocomplete="off">
        <button type="button" class="icon-btn mic" data-action="voice" aria-label="Dictar mensaje" aria-pressed="false">${icon("mic")}</button>
        <button type="submit" class="btn btn-primary" aria-label="Enviar mensaje">${icon("send")}<span>Enviar</span></button>
      </form>
      <p id="voice-status" class="voice-status" role="status"></p>
    </section>`;
}

function interpret(raw) {
  const text = raw.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  const steamProgram = /\bverduras? al vapor\b/.test(text);
  if (!steamProgram && /\b(metal|metales|aluminio|chispa[s]?|humo|vapor|sobrecalentamiento|puerta abierta|alertas?|seguridad)\b/.test(text)) {
    return { text: model.alert ? "Hay una alerta de demostración activa. Puedes consultar el diagnóstico y abrir las instrucciones de revisión." : "En Prevención de accidentes puedes revisar los sensores virtuales y practicar con una alerta de prueba.", path: model.alert ? "alerta" : "seguridad", label: model.alert ? "Ver alerta" : "Abrir seguridad" };
  }
  if (/\b(estado|como va|cuanto falta|tiempo restante|conectad[oa]|monitoreo)\b/.test(text)) {
    if (model.alert) return { text: "Hay una alerta activa que requiere revisión.", path:"alerta", label:"Ver alerta" };
    if (model.session) return { text: "El ciclo está " + status()[0].toLowerCase() + " y quedan " + time(sim.remaining(model.session) / 1000) + " min.", path:"ciclo", label:"Ver ciclo" };
    return { text: model.online ? "El equipo virtual está conectado y en espera." : "El equipo virtual está desconectado. Puedes vincularlo en Configuración.", path:"configuracion", label:"Ver equipo" };
  }
  if (/\b(cancel[ae]r?|paus[ae]r?|reanuda[r]?|deten[te]?r?|inicia[r]?)\b/.test(text) && !/\b(calentar|descongelar|recalentar)\b/.test(text)) {
    return model.session ? {text:"Abre el ciclo para gestionar sus controles.",path:"ciclo",label:"Ver ciclo"} : {text:"Elige un programa y confirma la configuración para iniciar un ciclo de demostración.",path:"calentar",label:"Elegir alimento"};
  }
  const thaw = /\b(descongel\w*|congelad[oa]s?)\b/.test(text);
  const heat = /\b(calient\w*|calent\w*|recalent\w*|recalient\w*)\b/.test(text);
  const auto = /\b(expr[eé]s|suave|vapor|modo|inteligente|programas)\b/.test(text);
  if (thaw || heat || auto) chatMode = steamProgram ? "smart" : thaw ? "thaw" : heat ? "heat" : "smart";
  const mode = chatMode;
  let item = mode === "smart" ? (steamProgram ? "steam" : /\bexpres\b/.test(text) ? "express" : /\bsuave\b/.test(text) ? "gentle" : "") :
    ["drinks", "chicken", "meat", "bread", "vegetables", "plate"].find(key => new RegExp("\\b(?:" + foods[key].terms.source + ")\\b").test(text));
  const grams = text.match(/\b(\d+(?:[.,]\d+)?)\s*(kg|kilos?|gramos?|g)\b/);
  const portions = text.match(/\b([1-3]|una|dos|tres)\s+porciones?\b/);
  if (!item && pendingChat?.mode === mode && (grams || portions)) item = pendingChat.item;
  if (item && !modes[mode].items.includes(item)) {
    return { text:"Ese alimento no está en los perfiles de descongelado. Puedes elegir pollo, carne, pan o verduras.", path:"descongelar", label:"Ver perfiles" };
  }
  if (item) {
    const reported = grams ? Number(grams[1].replace(",", ".")) * (/^k/.test(grams[2]) ? 1000 : 1) : 250;
    const quantity = mode === "thaw" ? [100,250,500,750,1000].reduce((best, n) => Math.abs(reported - n) < Math.abs(reported - best) ? n : best) :
      portions ? ({una:1,dos:2,tres:3}[portions[1]] || Number(portions[1])) : 1;
    const program = proposal(mode, item, quantity);
    pendingChat = {mode, item};
    const scale = mode === "thaw" ? " (" + quantity + " g" + (reported !== quantity ? ", perfil más cercano" : "") + ")" : "";
    return { text: "Para " + program.title.toLowerCase() + scale + " sugiero " + time(program.seconds) + " min al " + program.power + "% en el simulador. Puedes revisar y ajustar estos valores.", program };
  }
  if (mode === "smart" && auto) return {text:"Explora Recalentado exprés, Calor suave y Verduras al vapor en Modos inteligentes.", path:"modos", label:"Ver programas"};
  if (thaw) return {text:"¿Qué vas a descongelar? Puedes elegir pollo, carne, pan o verduras e incluir el peso."};
  if (heat) return {text:"¿Qué deseas calentar? Dime si es una bebida, comida en plato, pollo, carne, pan o verduras."};
  return {text:"Puedo ayudarte a calentar, descongelar, explorar programas o consultar el estado. Por ejemplo, escribe «calentar dos porciones de verduras»."};
}

function sendChat(text) {
  const message = text.trim().slice(0, 280);
  if (!message) return;
  chat.push({text:message, user:true}, interpret(message));
  if (chat.length > 62) chat.splice(2, 2);
  const log = document.querySelector("#messages");
  if (log) {
    log.innerHTML = chatMessages();
    log.scrollTop = log.scrollHeight;
    document.querySelector("#chat-input").value = "";
  }
}

function useVoice() {
  const status = document.querySelector("#voice-status");
  const mic = document.querySelector(".mic");
  const Speech = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!Speech) { status.textContent = "El dictado no está disponible en este navegador. Puedes escribir tu mensaje."; return; }
  if (voice) { voice.stop(); return; }
  const recognition = new Speech();
  voice = recognition;
  recognition.lang = "es-MX";
  recognition.onstart = () => {
    mic.setAttribute("aria-pressed", "true");
    status.textContent = "Escuchando…";
  };
  recognition.onresult = event => {
    const input = document.querySelector("#chat-input");
    if (!input) return;
    input.value = event.results[0][0].transcript.slice(0, 280);
    input.focus();
    status.textContent = "Puedes revisar el dictado y enviarlo.";
  };
  recognition.onerror = () => { status.textContent = "El dictado se interrumpió. Revisa el permiso del micrófono o escribe tu mensaje."; };
  recognition.onend = () => {
    if (voice === recognition) voice = null;
    mic.setAttribute("aria-pressed", "false");
    if (status.textContent === "Escuchando…") status.textContent = "Dictado finalizado.";
  };
  try { recognition.start(); }
  catch { voice = null; status.textContent = "El micrófono no está disponible."; }
}
