/* Road-sign style graphics (original artwork). */
(function () {
  const diamond = (inner) => `<svg class="sign" viewBox="0 0 100 100" aria-hidden="true">
    <rect x="15" y="15" width="70" height="70" rx="6" transform="rotate(45 50 50)" fill="#111"/>
    <rect x="19" y="19" width="62" height="62" rx="4" transform="rotate(45 50 50)" fill="#ffd100"/>
    ${inner}</svg>`;
  const S = {
    licence: diamond(`
      <rect x="27" y="35" width="46" height="31" rx="4" fill="#fff" stroke="#111" stroke-width="3"/>
      <circle cx="38" cy="48" r="5.5" fill="#111"/>
      <path d="M30 61c1.5-5.5 5-8 8-8s6.5 2.5 8 8z" fill="#111"/>
      <rect x="50" y="42" width="17" height="3.5" rx="1.5" fill="#111"/>
      <rect x="50" y="49" width="17" height="3.5" rx="1.5" fill="#111"/>
      <rect x="50" y="56" width="11" height="3.5" rx="1.5" fill="#111"/>`),
    crash: diamond(`
      <g transform="rotate(-18 36 54)"><rect x="20" y="47" width="30" height="13" rx="4" fill="#111"/><rect x="25" y="41" width="17" height="9" rx="3" fill="#111"/><circle cx="27" cy="61" r="4" fill="#111"/><circle cx="44" cy="61" r="4" fill="#111"/></g>
      <g transform="rotate(18 64 54)"><rect x="50" y="47" width="30" height="13" rx="4" fill="#111"/><rect x="58" y="41" width="17" height="9" rx="3" fill="#111"/><circle cx="56" cy="61" r="4" fill="#111"/><circle cx="73" cy="61" r="4" fill="#111"/></g>
      <path d="M50 30l3 8 8-3-5 7 7 4-8 1 1 8-6-6-6 6 1-8-8-1 7-4-5-7 8 3z" fill="#c8102e" stroke="#111" stroke-width="1.2"/>`),
    plate: `<svg class="sign" viewBox="0 0 100 100" aria-hidden="true">
      <rect x="6" y="26" width="88" height="48" rx="7" fill="#111"/>
      <rect x="10" y="30" width="80" height="40" rx="5" fill="#fff"/>
      <text x="50" y="42" font-family="Arial Narrow, Arial, sans-serif" font-size="8" font-weight="700" text-anchor="middle" fill="#111" letter-spacing="2">VEHICLE</text>
      <text x="50" y="63" font-family="Arial Narrow, Arial, sans-serif" font-size="20" font-weight="700" text-anchor="middle" fill="#111" textLength="64" lengthAdjust="spacingAndGlyphs">1ABC·234</text>
      <circle cx="17" cy="36" r="2" fill="#999"/><circle cx="83" cy="36" r="2" fill="#999"/></svg>`,
    drink: `<svg class="sign" viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="44" fill="#fff" stroke="#c8102e" stroke-width="10"/>
      <rect x="40" y="24" width="20" height="46" rx="5" fill="#111"/>
      <rect x="44" y="30" width="12" height="9" rx="2" fill="#ffd100"/>
      <text x="50" y="37.5" font-family="Arial, sans-serif" font-size="6.5" font-weight="700" text-anchor="middle" fill="#111">.05</text>
      <rect x="47" y="70" width="6" height="8" fill="#111"/>
      <circle cx="46" cy="47" r="2" fill="#ffd100"/><circle cx="54" cy="47" r="2" fill="#ffd100"/>
      <line x1="22" y1="22" x2="78" y2="78" stroke="#c8102e" stroke-width="8"/></svg>`,
    rego: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="4" y="14" width="92" height="72" rx="10" fill="#00703c" stroke="#fff" stroke-width="3"/>
      <rect x="18" y="44" width="64" height="30" rx="4" fill="#fff" stroke="#111" stroke-width="2.5"/>
      <text x="50" y="65" font-family="Arial Narrow, Arial, sans-serif" font-size="15" font-weight="700" text-anchor="middle" fill="#111">AUS</text>
      <text x="50" y="35" font-family="Arial Narrow, Arial, sans-serif" font-size="13" font-weight="700" text-anchor="middle" fill="#fff" letter-spacing="1">REGO</text></svg>`,
    search: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="4" y="4" width="92" height="92" rx="12" fill="#0b5cad" stroke="#fff" stroke-width="3"/>
      <circle cx="44" cy="44" r="20" fill="none" stroke="#fff" stroke-width="8"/>
      <line x1="58" y1="58" x2="78" y2="78" stroke="#fff" stroke-width="10" stroke-linecap="round"/></svg>`,
    calc: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <circle cx="50" cy="50" r="45" fill="#fff" stroke="#c8102e" stroke-width="9"/>
      <text x="50" y="62" font-family="Arial Narrow, Arial, sans-serif" font-size="34" font-weight="700" text-anchor="middle" fill="#111">PU</text></svg>`,
    code: `<svg class="sign" viewBox="0 0 100 100" aria-hidden="true">
      <rect x="12" y="12" width="76" height="76" rx="8" fill="#111"/>
      <rect x="16" y="16" width="68" height="68" rx="5" fill="#fff"/>
      <rect x="38" y="24" width="24" height="44" rx="4" fill="#111"/>
      <rect x="41" y="29" width="18" height="30" rx="1.5" fill="#fff"/>
      <circle cx="50" cy="63.5" r="2.2" fill="#fff"/>
      <circle cx="50" cy="46" r="27" fill="none" stroke="#c8102e" stroke-width="6"/>
      <path d="M31 27l38 38" stroke="#c8102e" stroke-width="6" stroke-linecap="round"/>
      <rect x="26" y="74" width="48" height="6" rx="3" fill="#111"/></svg>`,
    proc: `<svg class="sign" viewBox="0 0 100 100" aria-hidden="true">
      <rect x="10" y="14" width="80" height="72" rx="8" fill="#00703c"/>
      <rect x="14" y="18" width="72" height="64" rx="6" fill="none" stroke="#fff" stroke-width="2.5"/>
      <rect x="30" y="26" width="40" height="50" rx="4" fill="#fff"/>
      <rect x="40" y="21" width="20" height="10" rx="3" fill="#ffd100" stroke="#111" stroke-width="1.5"/>
      <path d="M36 42l4 4 7-8M36 55l4 4 7-8M36 68l4 4 7-8" fill="none" stroke="#00703c" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/>
      <path d="M52 43h12M52 56h12M52 69h12" stroke="#111" stroke-width="3" stroke-linecap="round"/></svg>`,
    classes: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="6" y="16" width="52" height="52" rx="5" fill="#ffd100" stroke="#111" stroke-width="3"/>
      <text x="32" y="58" font-family="Arial, sans-serif" font-size="42" font-weight="700" text-anchor="middle" fill="#111">L</text>
      <rect x="42" y="34" width="52" height="52" rx="5" fill="#d71920" stroke="#fff" stroke-width="3"/>
      <text x="68" y="76" font-family="Arial, sans-serif" font-size="42" font-weight="700" text-anchor="middle" fill="#fff">P</text></svg>`,
    brand: `<svg viewBox="0 0 100 100" aria-hidden="true">
      <rect x="14" y="14" width="72" height="72" rx="6" transform="rotate(45 50 50)" fill="#ffd100" stroke="#111" stroke-width="4"/>
      <path d="M50 26 L50 74" stroke="#111" stroke-width="5" stroke-dasharray="7 6"/>
      <path d="M36 74 L44 26 M64 74 L56 26" stroke="#111" stroke-width="4"/></svg>`,
    back: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg>`,
    moon: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/></svg>`,
    info: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="10"/><path d="M12 16v-5M12 8h.01"/></svg>`
  };
  window.SIGNS = S;
})();
