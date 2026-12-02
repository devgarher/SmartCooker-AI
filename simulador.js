"use strict";

window.Simulador = (() => {
  const key = "smartcooker-ai:v1";
  const initial = () => ({
    profile: { name: "", sound: true, tutorial: false },
    online: true, locked: false, session: null, alert: null, history: [], favorites: []
  });
  let memory = initial();
  let storageOK = true;
  try {
    localStorage.getItem(key);
  } catch {
    storageOK = false;
  }

  function state() {
    if (!storageOK) return memory;
    try {
      const stored = localStorage.getItem(key);
      if (!stored) return memory;
      const parsed = JSON.parse(stored);
      return { ...initial(), ...parsed, profile: { ...initial().profile, ...parsed.profile } };
    } catch {
      return memory;
    }
  }

  function save(value) {
    memory = value;
    if (storageOK) {
      try { localStorage.setItem(key, JSON.stringify(value)); }
      catch { storageOK = false; }
    }
    return value;
  }

  function remaining(session, now = Date.now()) {
    return Math.max(0, session.status === "paused" ? session.remainingMs : session.deadline - now);
  }

  function log(value, session, outcome, now, alert = null) {
    const result = { id: session.id, program: session.program, outcome, endedAt: now, alert };
    value.history = [result, ...value.history.filter(row => row.id !== result.id)].slice(0, 100);
    value.session = null;
    return value;
  }

  function advance(now = Date.now()) {
    const value = state();
    if (value.session?.status === "running" && remaining(value.session, now) === 0) {
      const session = value.session;
      save(log(value, session, "completed", session.deadline));
      return { value, completed: session };
    }
    return { value };
  }

  function change(update) {
    const { value } = advance();
    const error = update(value);
    return error ? { ok: false, error } : { ok: true, value: save(value) };
  }

  function startBlock(value) {
    if (value.alert) return "Revisa la alerta de seguridad para continuar.";
    if (value.locked) return "Desactiva el bloqueo infantil en Configuración.";
    if (!value.online) return "Conecta el equipo de demostración en Configuración.";
    if (value.session) return "Ya hay un ciclo de demostración en curso.";
    return "";
  }

  function validProgram(program) {
    return Boolean(program && Catalogo.modes[program.mode]?.items.includes(program.item)
      && Number.isInteger(program.seconds) && program.seconds >= 5 && program.seconds <= 600
      && Number.isInteger(program.power) && program.power >= 10 && program.power <= 100 && program.power % 10 === 0);
  }

  function start(program) {
    return change(value => {
      const block = startBlock(value);
      if (block) return block;
      if (!validProgram(program)) return "Elige entre 5 segundos y 10 minutos y una potencia válida.";
      const now = Date.now();
      value.session = {
        id: globalThis.crypto?.randomUUID?.() || (now + "-" + Math.random().toString(36).slice(2)),
        program, status: "running", startedAt: now, deadline: now + program.seconds * 1000
      };
    });
  }

  function control(action, id) {
    return change(value => {
      const job = value.session;
      if (!job || job.id !== id) return "El ciclo ya terminó o cambió.";
      const now = Date.now();
      if (action === "cancel") { log(value, job, "cancelled", now); return; }
      if (action === "pause" && job.status === "running") {
        job.remainingMs = remaining(job, now);
        job.status = "paused";
        return;
      }
      if (action === "resume" && job.status === "paused") {
        if (value.locked || value.alert || !value.online) return "Revisa el estado del equipo antes de reanudar.";
        job.deadline = now + job.remainingMs;
        job.status = "running";
        return;
      }
      return "El estado del ciclo cambió.";
    });
  }

  function trigger(kind) {
    return change(value => {
      if (!Catalogo.alerts[kind]) return "Selecciona un escenario de seguridad.";
      if (value.alert) return "Primero resuelve la alerta activa.";
      if (!value.online) return "Conecta el equipo de demostración para probar un sensor.";
      const job = value.session;
      const now = Date.now();
      value.alert = { kind, interrupted: job?.program || null, at: now };
      if (job) log(value, job, "interrupted", now, kind);
    });
  }

  function clearAlert(expected) {
    return change(value => {
      if (value.alert?.at !== expected) return "La alerta cambió. Vuelve a revisar el estado.";
      value.alert = null;
    });
  }

  function setOnline(online) {
    return change(value => {
      if (value.session) return "Finaliza el ciclo antes de desconectar el equipo.";
      value.online = online;
    });
  }

  function programKey(program) {
    return [program.mode, program.item, program.amount, program.seconds, program.power].join(":");
  }

  function favorite(program) {
    return change(value => {
      if (!validProgram(program)) return "Revisa el tiempo y la potencia antes de guardar.";
      const id = programKey(program);
      if (value.favorites.some(row => row.id === id)) {
        value.favorites = value.favorites.filter(row => row.id !== id);
      } else {
        value.favorites = [{ id, program }, ...value.favorites].slice(0, 50);
      }
    });
  }

  function mostUsed(history) {
    const counts = new Map();
    for (const entry of history) {
      if (entry.outcome !== "completed") continue;
      const id = programKey(entry.program);
      const previous = counts.get(id);
      counts.set(id, { id, program: entry.program, count: (previous?.count || 0) + 1 });
    }
    return [...counts.values()].filter(row => row.count > 1).sort((a, b) => b.count - a.count).slice(0, 5);
  }

  return { key, state, advance, remaining, change, start, startBlock, control, trigger, clearAlert, setOnline, programKey, favorite, mostUsed, validProgram };
})();
