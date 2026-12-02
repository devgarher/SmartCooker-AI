"use strict";

window.Catalogo = (() => {
  const foods = {
    drinks: { title: "Bebidas", emoji: "☕", color: "blue", seconds: 45, power: 70, hint: "Café, té y otras bebidas", terms: /bebidas?|caf[eé]|leche|t[eé]/ },
    plate: { title: "Comida en plato", emoji: "🍽️", color: "orange", seconds: 90, power: 70, hint: "Porciones de comida ya preparada", terms: /plato|comida|sobras|arroz|pasta/ },
    chicken: { title: "Pollo", emoji: "🍗", color: "orange", seconds: 110, power: 70, thaw: 120, hint: "Porciones de pollo", terms: /pollo|pechuga/ },
    meat: { title: "Carne", emoji: "🥩", color: "red", seconds: 105, power: 70, thaw: 145, hint: "Porciones de carne", terms: /carne|bistec|res/ },
    bread: { title: "Pan", emoji: "🍞", color: "gold", seconds: 25, power: 50, thaw: 50, hint: "Pan y piezas de bollería", terms: /pan|bolillo|tortillas?/ },
    vegetables: { title: "Verduras", emoji: "🥦", color: "green", seconds: 85, power: 70, thaw: 100, hint: "Porciones de verduras", terms: /verduras?|vegetales?|br[oó]coli|zanahorias?/ }
  };
  const smart = {
    express: { title: "Recalentado exprés", icon: "zap", color: "orange", seconds: 60, power: 90, hint: "Un ciclo corto para una porción." },
    gentle: { title: "Calor suave", icon: "wave", color: "blue", seconds: 120, power: 50, hint: "Potencia moderada durante más tiempo." },
    steam: { title: "Verduras al vapor", icon: "leaf", color: "green", seconds: 165, power: 80, hint: "Una configuración de demostración para verduras." }
  };
  const modes = {
    heat: { title: "Calentar alimento", short: "Calentar", icon: "bowl", color: "orange", description: "Elige un alimento para obtener un tiempo y una potencia sugeridos.", items: Object.keys(foods) },
    thaw: { title: "Descongelar alimento", short: "Descongelar", icon: "snow", color: "blue", description: "Selecciona el alimento y su peso para ajustar la sugerencia.", items: Object.keys(foods).filter(key => foods[key].thaw) },
    smart: { title: "Modos inteligentes", short: "Modo inteligente", icon: "spark", color: "purple", description: "Elige un programa predefinido y revisa su configuración.", items: Object.keys(smart) }
  };
  const alerts = {
    metal: { label: "Metal detectado", icon: "shield", detail: "El sensor virtual detectó aluminio u otro objeto metálico dentro de la cavidad.", steps: ["Comprueba que el ciclo simulado esté detenido.", "En el simulador, retira el objeto metálico de la cavidad.", "Marca la revisión como completada para volver a configurar el programa."] },
    heat: { label: "Sobrecalentamiento", icon: "thermometer", detail: "La temperatura virtual superó el límite de seguridad del equipo.", steps: ["Comprueba que el ciclo simulado esté detenido.", "Deja enfriar el equipo virtual hasta que el sensor vuelva al estado normal.", "Marca la revisión como completada para quitar el bloqueo."] },
    vapor: { label: "Vapor excesivo", icon: "wave", detail: "El sensor virtual de vapor notificó un nivel demasiado alto.", steps: ["Comprueba que el ciclo simulado esté detenido.", "Espera a que disminuya el vapor en el escenario simulado.", "Marca la revisión como completada para quitar el bloqueo."] },
    door: { label: "Puerta abierta", icon: "door", detail: "El simulador detectó que la puerta permaneció abierta.", steps: ["Comprueba que el ciclo simulado esté detenido.", "Cierra la puerta del equipo virtual.", "Marca la revisión como completada para volver a configurar el programa."] }
  };
  const tutorials = [
    { title: "Selecciona un programa", text: "Abre Calentar, Descongelar o Modos inteligentes. Elige un alimento o un programa para ver la sugerencia de tiempo y potencia.", icon: "bowl" },
    { title: "Revisa y prueba el ciclo", text: "Acepta la sugerencia o ajusta los valores. Después de iniciar la simulación, puedes pausarla, reanudarla o cancelarla.", icon: "timer" },
    { title: "Practica una alerta", text: "Abre Prevención de accidentes y activa un escenario. El equipo virtual bloquea el inicio y detiene el ciclo hasta que revises la alerta.", icon: "shield" },
    { title: "Pide ayuda al asistente", text: "Escribe «quiero descongelar pollo» o usa el micrófono si tu navegador lo permite. El asistente abrirá la configuración sugerida para que puedas revisarla.", icon: "chat" }
  ];

  function proposal(mode, item, quantity) {
    const base = mode === "smart" ? smart[item] : foods[item];
    if (!base || !modes[mode]?.items.includes(item)) return null;
    const amount = mode === "thaw" ? Number(quantity || 250) : mode === "heat" ? Number(quantity || 1) : 1;
    const seconds = mode === "thaw" ? Math.min(600, Math.round(base.thaw * amount / 250 / 5) * 5) :
      Math.round(base.seconds * [1, 1.65, 2.2][amount - 1] / 5) * 5;
    return { mode, item, amount, title: base.title, seconds, power: mode === "thaw" ? 30 : base.power };
  }

  return { foods, smart, modes, alerts, tutorials, proposal };
})();
