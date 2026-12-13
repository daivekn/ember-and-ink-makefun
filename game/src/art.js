// Original inline-SVG art: card glyphs, room icons and the creatures
// of the flooded archive, drawn as layered silhouettes so the game
// needs no image files and stays crisp at any size.

const GLYPHS = {
  slash: '<path d="M14 50 L46 14" /><path d="M38 12 l10 2 -2 10" /><path d="M18 42 l8 8" />',
  shield: '<path d="M32 8 L52 16 V32 C52 46 44 53 32 58 C20 53 12 46 12 32 V16 Z" /><path d="M32 16 V50" />',
  flame: '<path d="M32 6 C38 18 48 24 48 38 a16 16 0 1 1 -32 0 C16 28 24 22 27 14 C29 20 32 22 34 22 C32 16 31 11 32 6 Z" />',
  wave: '<path d="M6 26 C16 16 24 36 34 26 C42 18 50 24 58 20" /><path d="M6 42 C16 32 24 52 34 42 C42 34 50 40 58 36" />',
  eye: '<path d="M6 32 C16 16 48 16 58 32 C48 48 16 48 6 32 Z" /><circle cx="32" cy="32" r="8" />',
  moon: '<path d="M44 8 A26 26 0 1 0 56 44 A21 21 0 0 1 44 8 Z" />',
  key: '<circle cx="22" cy="40" r="12" /><path d="M30 32 L54 10" /><path d="M44 20 l8 6" /><path d="M50 14 l7 5" />',
  bell: '<path d="M32 8 a4 4 0 0 1 4 4 C44 16 46 24 46 36 L50 46 H14 L18 36 C18 24 20 16 28 12 a4 4 0 0 1 4-4 Z" /><circle cx="32" cy="53" r="4" />',
  feather: '<path d="M50 8 C34 10 18 24 14 46 L12 56 L22 54 C40 48 52 30 50 8 Z" /><path d="M16 50 C26 36 36 26 48 16" />',
  storm: '<path d="M36 6 L16 36 H30 L24 58 L50 26 H35 Z" />',
  book: '<path d="M14 10 H46 a6 6 0 0 1 6 6 V54 H20 a6 6 0 0 1 -6-6 Z" /><path d="M14 48 a6 6 0 0 1 6-6 h32" /><path d="M24 20 h18" />',
  lantern: '<path d="M26 8 h12" /><path d="M22 16 h20 l4 30 H18 Z" /><path d="M32 24 c4 5 6 8 6 12 a6 6 0 1 1 -12 0 c0-4 2-7 6-12 Z" /><path d="M20 54 h24" />',
  anchor: '<circle cx="32" cy="12" r="5" /><path d="M32 17 V52" /><path d="M16 30 H48" /><path d="M12 40 C14 52 22 56 32 56 C42 56 50 52 52 40" /><path d="M12 40 l-2 8 M12 40 l8 2 M52 40 l2 8 M52 40 l-8 2" />',
};

export function glyph(icon, cls = 'glyph') {
  return `<svg class="${cls}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${GLYPHS[icon] || GLYPHS.book}</svg>`;
}

// Creature silhouettes, one per enemy kind. Drawn in a 200x200 box
// with two tones: body (currentColor) and a darker shade + glowing
// eyes, so each reads instantly at screenshot size.
const CREATURES = {
  moth: `
    <ellipse cx="52" cy="78" rx="46" ry="26" transform="rotate(-28 52 78)" opacity=".75"/>
    <ellipse cx="148" cy="78" rx="46" ry="26" transform="rotate(28 148 78)" opacity=".75"/>
    <ellipse cx="60" cy="128" rx="34" ry="18" transform="rotate(24 60 128)" opacity=".55"/>
    <ellipse cx="140" cy="128" rx="34" ry="18" transform="rotate(-24 140 128)" opacity=".55"/>
    <ellipse cx="100" cy="108" rx="17" ry="44"/>
    <circle cx="100" cy="58" r="16"/>
    <path d="M92 46 C80 28 66 22 52 24 M108 46 C120 28 134 22 148 24" stroke="currentColor" stroke-width="5" fill="none" stroke-linecap="round"/>`,
  hound: `
    <path d="M30 118 C28 88 52 70 92 68 L128 66 C146 50 168 48 182 62 L188 78 L162 84 C158 100 150 110 138 116 L142 158 L124 158 L116 124 L70 126 L62 158 L44 158 L42 128 C34 126 30 124 30 118 Z"/>
    <path d="M34 104 C16 96 8 78 14 58 C26 70 34 84 40 98 Z" opacity=".7"/>
    <path d="M140 62 L128 34 L152 48 Z M162 56 L160 28 L178 46 Z" opacity=".85"/>`,
  crab: `
    <ellipse cx="100" cy="116" rx="52" ry="36"/>
    <circle cx="34" cy="74" r="24"/><circle cx="166" cy="74" r="24"/>
    <path d="M34 52 L20 30 L46 40 Z M166 52 L180 30 L154 40 Z" opacity=".85"/>
    <path d="M52 140 L26 166 M66 148 L48 176 M148 140 L174 166 M134 148 L152 176" stroke="currentColor" stroke-width="9" fill="none" stroke-linecap="round"/>
    <path d="M84 84 L80 58 M116 84 L120 58" stroke="currentColor" stroke-width="7" stroke-linecap="round"/>`,
  wraith: `
    <path d="M100 22 C128 22 144 48 144 84 L148 168 L128 146 L112 170 L98 148 L82 170 L68 146 L52 168 L56 84 C56 48 72 22 100 22 Z"/>
    <path d="M58 96 C38 104 28 122 30 140 L52 128 Z M142 96 C162 104 172 122 170 140 L148 128 Z" opacity=".8"/>`,
  toad: `
    <ellipse cx="100" cy="122" rx="66" ry="44"/>
    <circle cx="64" cy="76" r="17"/><circle cx="136" cy="76" r="17"/>
    <path d="M40 150 C24 156 16 168 18 180 L58 176 C54 164 48 155 40 150 Z M160 150 C176 156 184 168 182 180 L142 176 C146 164 152 155 160 150 Z" opacity=".8"/>
    <circle cx="84" cy="112" r="6" opacity=".5"/><circle cx="122" cy="100" r="8" opacity=".5"/><circle cx="104" cy="132" r="5" opacity=".5"/>`,
  eel: `
    <path d="M24 150 C60 150 52 96 92 92 C132 88 124 44 168 36 L182 24 L178 52 C186 62 184 76 172 82 C140 96 150 128 112 138 C76 148 60 176 24 168 Z"/>
    <path d="M92 92 C86 72 92 54 108 44 C106 62 104 78 92 92 Z" opacity=".7"/>`,
  golem: `
    <path d="M62 58 L138 58 L148 150 L52 150 Z"/>
    <rect x="76" y="22" width="48" height="38" rx="6"/>
    <path d="M62 66 L28 84 L36 150 L58 150 Z M138 66 L172 84 L164 150 L142 150 Z" opacity=".85"/>
    <path d="M70 150 L68 182 L94 182 L96 150 Z M106 150 L108 182 L134 182 L132 150 Z" opacity=".9"/>
    <path d="M74 92 h52 M74 112 h52" stroke="rgba(0,0,0,.35)" stroke-width="6"/>`,
  herald: `
    <path d="M100 30 C124 30 138 52 138 82 L142 176 L120 156 L104 178 L90 156 L72 176 L62 82 C62 52 76 30 100 30 Z"/>
    <path d="M64 74 C36 60 18 36 16 10 C40 24 58 44 68 62 Z M136 74 C164 60 182 36 184 10 C160 24 142 44 132 62 Z" opacity=".8"/>
    <path d="M84 30 L100 8 L116 30 L108 40 L92 40 Z"/>`,
  curator: `
    <path d="M100 44 C130 44 146 72 146 110 L152 186 L124 164 L106 188 L92 164 L72 188 L50 186 L56 110 C56 72 70 44 100 44 Z"/>
    <rect x="72" y="8" width="56" height="34" rx="4"/>
    <rect x="58" y="40" width="84" height="8" rx="4"/>
    <path d="M58 104 C34 112 22 132 24 154 L54 140 Z M144 104 C168 112 180 132 178 154 L148 140 Z" opacity=".85"/>
    <rect x="86" y="118" width="30" height="38" rx="3" opacity=".55"/>`,
};

const EYES = {
  moth: [[93, 56], [107, 56]], hound: [[168, 66]], crab: [[80, 54], [120, 54]],
  wraith: [[86, 66], [114, 66]], toad: [[64, 74], [136, 74]], eel: [[166, 52]],
  golem: [[90, 40], [110, 40]], herald: [[88, 62], [112, 62]], curator: [[88, 76], [112, 76]],
};

export function creatureArt(kind) {
  const eyes = (EYES[kind] || []).map(([x, y]) =>
    `<circle cx="${x}" cy="${y}" r="4.6" class="eye"/>`).join('');
  return `<svg class="creature" viewBox="0 0 200 200" aria-hidden="true"><g fill="currentColor">${CREATURES[kind] || CREATURES.wraith}</g>${eyes}</svg>`;
}

export function heroArt() {
  return `<svg class="creature hero-art" viewBox="0 0 200 200" aria-hidden="true">
    <path d="M100 26 C126 26 140 50 140 84 L146 182 L118 160 L102 184 L88 160 L66 182 L60 84 C60 50 74 26 100 26 Z" fill="currentColor"/>
    <path d="M100 26 C84 26 72 40 68 60 L132 60 C128 40 116 26 100 26 Z" fill="rgba(0,0,0,.38)"/>
    <circle cx="89" cy="72" r="4.4" class="eye"/><circle cx="111" cy="72" r="4.4" class="eye"/>
    <path d="M140 96 C162 102 172 118 174 136 L146 126 Z" fill="currentColor" opacity=".85"/>
    <g transform="translate(158 128)"><rect x="-11" y="-16" width="22" height="30" rx="4" fill="none" stroke="#ffc46b" stroke-width="3.4"/><circle cx="0" cy="0" r="6" fill="#ffd98a"/></g>
    <path d="M62 100 C44 108 36 124 38 140 L62 130 Z" fill="currentColor" opacity=".85"/>
  </svg>`;
}

// A ring of drifting embers/stars behind every screen, generated
// once with fixed positions so screenshots are stable.
export function backdrop() {
  let dots = '';
  let s = 1234567;
  const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
  for (let i = 0; i < 90; i++) {
    const x = (rnd() * 1280).toFixed(0), y = (rnd() * 720).toFixed(0);
    const r = (rnd() * 1.9 + 0.7).toFixed(1), o = (rnd() * 0.55 + 0.15).toFixed(2);
    dots += `<circle cx="${x}" cy="${y}" r="${r}" opacity="${o}"/>`;
  }
  return `<svg class="backdrop" viewBox="0 0 1280 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
    <g fill="#ffd98a">${dots}</g>
    <g fill="rgba(10,16,34,.5)">
      <path d="M0 720 V470 L90 470 V350 L150 350 V720 Z"/>
      <path d="M1070 720 V400 L1150 400 V290 L1280 290 V720 Z"/>
      <path d="M250 720 V580 L350 580 V720 Z"/>
      <path d="M850 720 V600 L960 600 V720 Z"/>
    </g>
    <path d="M0 672 C220 646 420 690 660 668 C900 646 1080 686 1280 662 V720 H0 Z" fill="rgba(16,60,74,.45)"/>
  </svg>`;
}
