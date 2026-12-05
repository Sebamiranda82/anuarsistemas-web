/* TEMA — Anuar Sistemas (landing page)
   La página usa SOLO el modo claro. No hay interruptor ni modo oscuro (5 dic 2026).
   Se carga en el <head> para que el tema se aplique antes de pintar. */
(function(){
  document.documentElement.setAttribute('data-theme', 'light');
  try { localStorage.removeItem('anuar_web_tema_v1'); } catch (e) {}
})();
