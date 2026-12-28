const flight = `
<path stroke-dasharray="6 8" stroke-width="2.2" d="M269 151C309 114 362 131 355 170C350 199 297 184 314 149S389 115 420 67"/>
<g transform="translate(411 49) rotate(-13)">
<path fill="var(--sky)" d="M-20 -13L78 -21L31 39L17 11L-20 -13Z"/>
<path fill="var(--paper)" d="M-20 -13L78 -21L13 5Z"/><path fill="var(--sky-ink)" d="M13 5L4 32L25 24L17 11L78 -21Z"/></g>
<g transform="translate(102 84) rotate(-10 60 68)">
<path stroke-width="4" d="M32 128q2 24 -18 37m69 -33q7 29 31 33"/>
<path class="ink" d="M15 161q9 9 5 13q-24 10 -28 6q-6 -9 23 -19M108 161q-4 8 1 15l28 -3q1 -16 -29 -12"/>
<path fill="var(--lavender)" d="M-10 8Q43 11 98 7L109 141L-9 140Z"/>
<path fill="var(--paper)" d="M-1 -2Q47 -4 88 -2L122 31Q120 95 123 130Q64 128 0 132Z"/>
<path fill="var(--lavender)" d="M88 -2L88 30L122 31Z"/>
<path class="ink" d="M42 46a4 8 0 1 0 8 0a4 8 0 1 0 -8 0M79 46a4 8 0 1 0 8 0a4 8 0 1 0 -8 0"/>
<path d="M53 59Q63 74 76 58"/>
<path stroke="var(--coral)" stroke-width="8" d="M30 58l9 -1m49 0l8 1"/>
<path d="M23 91q27 -2 73 0m-73 13l46 1" class="fine"/>
<path d="M0 59Q-28 72 -30 96M122 75q22 32 33 23" stroke-width="4"/>
<path d="M-31 95l-7 6m8 -6v9m1 -9l6 6"/>
</g>
<g transform="translate(267 151) rotate(33)">
<path d="M0 0L-10 27v101q10 5 20 0V27Z" fill="var(--lemon)"/><path fill="var(--paper)" d="M0 0L-10 27q11 -3 20 0Z"/>
<path class="ink" d="M0 -1L-5 13H5Z"/><path d="M0 30v77" class="fine"/><path fill="var(--coral)" d="M-10 113h20v15q-10 5 -20 0Z"/>
</g>
<path d="M258 170q-8 -9 -13 0q-2 8 10 8q6 -1 3 -8" fill="var(--paper)"/>
<path d="M61 283q86 -8 189 -3m-66 8l98 -2" class="fine"/>
<path fill="var(--lemon)" d="M64 58q-2 24 -20 27q19 2 21 21q3 -19 21 -24q-21 -2 -22 -24Z"/>
<path d="M344 230l10 9m-9 1l9 -12M255 75l7 -17m7 26l16 -8" stroke-width="3"/>
<text transform="translate(94 48) rotate(-7)" style="font-size:23px;fill:var(--lavender-ink)">what if ...?</text>
<text transform="translate(390 190) rotate(8)" style="font-size:17px">fly!</text>
<path class="fine" d="M420 162q23 -14 31 -50m-10 10l11 -12l4 15"/>
`;

// All SVG fragments here are constants. Imported text never goes into SVG markup.
const face = `
  <path class="ink" d="M-20 -4a3 6 0 1 1 6 0a3 6 0 1 1 -6 0M14 -4a3 6 0 1 1 6 0a3 6 0 1 1 -6 0"/>
  <path stroke="var(--coral)" stroke-width="6" d="M-27 6l7 -1m40 0l7 1"/>
  <path d="M-8 4Q0 16 8 4"/>`;
const spark = '<path fill="var(--lemon)" d="M0 -19Q1 -2 16 0Q2 2 0 19Q-2 1 -16 0Q-2 -3 0 -19Z"/>';
const feet = `
  <path stroke-width="4" d="M-21 0q6 18 -10 29M17 0q-2 14 14 27"/>
  <path class="ink" d="M-31 24q-19 -1 -18 10l22 1q3 -10 -4 -11M36 23q17 -2 14 10l-22 1q-4 -12 8 -11"/>`;
const page = `
  <path fill="var(--lavender)" d="M-58 -46l104 1l1 111l-106 1Z"/>
  <path fill="var(--scene-white)" d="M-51 -54Q-11 -56 28 -54L54 -29L53 60Q1 58 -52 60Z"/>
  <path fill="var(--lavender)" d="M28 -54l-1 26l27 -1Z"/>${face}
  <path class="fine" d="M-29 29q38 -3 56 0m-57 11l39 -1"/>`;
const idea = `
  <g transform="translate(120 138) rotate(-9)">
    <g transform="translate(0 60)">${feet}</g>${page}
    <path d="M-52 6q-26 3 -26 26m-6 -2l6 6l6 -6M53 7q36 15 44 -22m-6 2l6 -6l6 6"/>
  </g>
  <g transform="translate(318 89) rotate(9)">
    <path d="M-13 60Q-12 42 -28 31C-79 -20 -12 -75 31 -38Q66 -11 29 29Q12 44 13 60Z" fill="var(--lemon)"/>
    <path d="M-16 54L17 54L14 72Q0 88 -13 72ZM-13 65l28 -3" fill="var(--teal)"/>
    ${face}<path d="M-62 0l-19 -3m31 -39l-17 -15M-9 -65l-1 -15m56 32l15 -17M63 -5l21 -4M58 35l17 10"/>
  </g>
  <g transform="translate(424 148)">${spark}</g>
  <text x="207" y="212" transform="rotate(-4 207 212)">aha! a tiny idea.</text>`;
const lab = `
  <path d="M43 209Q196 206 436 209m-305 8l169 -1" class="fine"/>
  <g transform="translate(139 116) rotate(-6)">
    <g transform="translate(0 60)">${feet}</g>${page}
    <path d="M-52 5q-16 -6 -20 -39m-6 4l6 -8l7 5M54 6l37 -21"/>
    <path fill="var(--sky)" d="M85 -13l-7 -29l23 -6l-2 30Z"/>
    <path d="M89 -42l2 -9m6 8l5 -15"/>
  </g>
  <g transform="translate(319 143) rotate(3)">
    <path fill="var(--scene-white)" d="M-29 -103q-4 -11 8 -10l42 1q13 0 9 10l-9 3l1 39l57 102q9 19 -13 19l-130 -1q-22 1 -15 -18l57 -103l1 -38Z"/>
    <path fill="var(--teal)" d="M-48 -14Q-23 -24 3 -12T49 -12L77 43Q85 60 65 59L-63 58Q-82 60 -77 44Z"/>
    <g transform="translate(0 19)">${face}</g>
    <path class="fine" d="M-21 -86l14 1m-14 12l10 1M-43 9l-11 20"/>
    <g fill="var(--mint)"><circle cx="9" cy="-33" r="6"/><circle cx="-6" cy="-58" r="4"/><circle cx="28" cy="-132" r="8"/></g>
  </g>
  <g transform="translate(423 96)">${spark}</g><path d="M66 39l-8 -16m-8 28l-16 -6"/>`;
const build = `
  <g transform="translate(111 113) rotate(-8)">
    <g transform="translate(0 60)">${feet}</g>${page}
    <path d="M-52 3q-36 22 -12 41m118 -40l63 16m-3 -7l6 8l-9 3"/>
  </g>
  <g transform="rotate(3 320 120)">
    <path d="M246 139L400 137L403 202L245 204Z" fill="var(--apricot)"/>
    <path d="M257 72L361 71L364 136L256 138Z" fill="var(--teal)"/>
    <g transform="translate(311 107)">${face}</g>
    <path d="M302 55L306 10L415 21L410 64Z" fill="var(--rose)"/>
    <path class="fine" d="M264 160l76 -2m-76 14l49 -1m10 -140l66 6m-66 3l45 4"/>
    <path d="M422 31l19 -8m-17 19l18 5"/>
  </g>
  <g transform="translate(201 57)">${spark}</g>
  <path d="M45 212q198 -5 389 1" class="fine"/>`;
const write = `
  <g transform="translate(147 111) rotate(8)">
    <g transform="translate(0 60)">${feet}</g>${page}
    <path d="M-53 -1q-24 -18 -13 -43M54 0l40 27"/>
  </g>
  <g transform="translate(204 190) rotate(32)">
    <path fill="var(--lemon)" d="M0 0l-14 -32l1 -138l27 1l-1 137Z"/>
    <path fill="var(--rose)" d="M-14 -161l27 1l1 -20q-14 -7 -28 -1Z"/>
    <path fill="var(--scene-white)" d="M0 0l-14 -32l27 1Z"/><path d="M0 -36l1 -119M-2 -9l2 6l2 -6"/>
  </g>
  <path d="M211 192C422 233 449 144 377 132C305 118 300 177 371 170Q437 164 422 108" stroke-dasharray="6 8"/>
  <path d="M414 117l7 -15l12 12"/>
  <text x="333" y="94" transform="rotate(-6 333 94)">one line!</text>
  <g transform="translate(48 104)">${spark}</g>`;

const scenes = {
  flight: [flight, '纸页小人画出一架纸飞机'],
  idea: [idea, '纸页小人和一颗亮起来的灯泡'],
  lab: [lab, '纸页小人观察冒泡的锥形瓶'],
  build: [build, '纸页小人给积木搭上最后一层'],
  write: [write, '纸页小人握着铅笔画线'],
} as const;
export type Scene = keyof typeof scenes;
export const sceneNames = Object.keys(scenes) as Scene[];
export function drawing(name: Scene,tint=false) {
  const [art, label] = scenes[name];
  const box = name === 'flight' ? '0 0 510 305' : '0 -5 474 242';
  return `<svg class="paper-art" viewBox="${box}" role="img" aria-label="${label}" xmlns="http://www.w3.org/2000/svg">${tint?art.replaceAll('var(--lavender)','var(--wash)').replaceAll('var(--lavender-ink)','var(--pen)'):art}</svg>`;
}
