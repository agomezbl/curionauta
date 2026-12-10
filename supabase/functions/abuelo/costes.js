// Precios de la API (USD por millón de tokens), según https://platform.claude.com/docs/en/about-claude/pricing
// (consultado el 10/12/2026). Si cambian, se actualizan aquí; el panel suma lo que dice cada llamada.

export const MODELOS = {
  capataz: 'claude-haiku-5-5',
  delineante: 'claude-opus-5-5',
  revisor: 'claude-sonnet-5-5',
};

export const PRECIOS = {
  'claude-opus-5-5':   { entrada: 4,    salida: 20,   cacheLeida: 0.20, cacheEscrita: 5 },
  'claude-sonnet-5-5': { entrada: 2,    salida: 10,   cacheLeida: 0.10, cacheEscrita: 2.5 },
  'claude-haiku-5-5':  { entrada: 0.10, salida: 0.50, cacheLeida: 0.01, cacheEscrita: 0.125 },
};

// usage tal y como lo devuelve la API de mensajes
export function costeUsd(modelo, u) {
  const p = PRECIOS[modelo];
  if (!p || !u) return 0;
  const n = (v) => (Number.isFinite(v) ? v : 0);
  return (n(u.input_tokens) * p.entrada + n(u.output_tokens) * p.salida +
    n(u.cache_read_input_tokens) * p.cacheLeida + n(u.cache_creation_input_tokens) * p.cacheEscrita) / 1e6;
}

// Haiku 5.5 cobra más si el prompt pasa de 100.000 tokens; aquí no debería pasar nunca, pero se avisa.
export function avisoLargo(modelo, u) {
  if (modelo !== 'claude-haiku-5-5' || !u) return null;
  const total = (u.input_tokens || 0) + (u.cache_read_input_tokens || 0) + (u.cache_creation_input_tokens || 0);
  return total > 100000 ? 'Prompt de Haiku por encima de 100.000 tokens (tarifa más cara)' : null;
}
