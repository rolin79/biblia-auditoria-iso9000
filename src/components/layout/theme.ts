export const THEME_STORAGE_KEY = "hea-iso-theme";

/**
 * Script estático (constante, sin datos del usuario) que aplica el tema antes del primer
 * pintado para evitar el parpadeo. Es el único uso de `dangerouslySetInnerHTML` (ADR-0008).
 */
export const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem("${THEME_STORAGE_KEY}");var d=t?t==="dark":window.matchMedia("(prefers-color-scheme: dark)").matches;document.documentElement.classList.toggle("dark",d);}catch(e){}})();`;
