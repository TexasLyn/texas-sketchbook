// Three small scenes drawn for the whiteboard. Keep faces clear at corner size.
const cat = `
<g transform="translate(243 153) rotate(6)">
  <path d="M21 12C60 8 37 -28 52 -21C68 -10 52 27 21 25" fill="var(--apricot)"/>
  <path d="M-33 -9L-34 -41Q-33 -46 -14 -30Q-2 -35 12 -30L31 -42L34 -8Q39 5 26 11L28 24Q-2 28 -29 24L-26 11Q-39 5 -33 -9Z" fill="var(--apricot)"/>
  <path d="M-28 -15Q-19 -28 0 -11Q20 -27 30 -12Q32 16 0 13Q-32 16 -28 -15" fill="var(--scene-white)" stroke="none"/>
  <path d="M-12 -9v2m24 -2v2M-7 -2q2 6 7 0q6 6 8 0M-2 -5h4M-30 0l-11 3m13 1l-9 6M30 0l10 3m-12 1l9 6" stroke-width="2.4"/>
  <path d="M-7 -30l1 6m6 -7v9m7 -8l-1 6M-20 -4h3m34 0h3" stroke="var(--apricot-ink)" stroke-width="3.5"/>
  <path d="M-21 25q-2 -10 11 -6l2 6m16 0q0 -10 11 -6l2 6" fill="var(--scene-white)"/>
</g>`;

const happy = `<path d="M-39 -6q11 -18 22 0M11 -6q12 -18 23 0" stroke-width="4.5"/>
<path d="M-14 4L8 3Q1 34 -14 4Z" fill="var(--coral)"/>`;
const think = `<path d="M-32 -11l4 -4m40 -8l9 1M-25 -4v5m44 -8v5" stroke-width="5"/>
<ellipse cx="-3" cy="13" rx="4" ry="5" fill="var(--ink)"/>`;
const debug = `<path d="M-31 -9v5m46 -5v5" stroke-width="5"/>
<path d="M-19 -7q10 -6 21 0m-47 -1l-13 -4m88 4l13 -3"/>
<g stroke-width="3" stroke="var(--pen)"><circle cx="-32" cy="-6" r="15"/><circle cx="17" cy="-6" r="15"/></g>
<path d="M-14 13q5 -6 11 -1q6 -6 10 0"/>`;
const laptop = `<path d="M34 173l130 -4l33 8l-9 9l-144 -1Z" fill="var(--periwinkle)"/>
<path d="M47 177L29 111Q28 103 34 103L141 104Q146 105 148 111L164 177Z" fill="var(--sky)"/>
<path d="M67 158l-7 -33m14 14l-4 -13" stroke="var(--scene-white)" stroke-width="4"/>
<path d="M96 151Q68 128 94 129Q100 112 110 129Q118 136 96 151Z" fill="var(--rose)"/>
<path d="M9 89l9 -10l-6 -10l11 -14m-2 44l12 -11" stroke="var(--coral-ink)"/>`;
const light = `<g transform="translate(59 56) rotate(-21)">
<path fill="var(--lemon)" d="M-9 28Q-9 19 -21 6C-44 -46 44 -47 22 6Q10 19 9 28Z"/>
<path d="M-10 22H10V35Q0 45 -10 35ZM-9 30l18 -2" fill="var(--mint)"/>
<path d="M-3 21Q-2 7 -9 0L1 5L8 -1L2 20" stroke-width="2.2"/>
<path d="M-33 -6l-11 -1m19 -22l-7 -9M0 -36v-11m26 19l8 -8m-6 41l13 4" stroke="var(--lemon-ink)"/></g>`;
const pencil = `<g transform="translate(180 146) rotate(32)">
<path d="M0 10l-10 -23v-78H10v78Z" fill="var(--lemon)"/><path d="M-10 -84V-99Q0 -105 10 -99V-84Z" fill="var(--coral)"/>
<path d="M0 10l-10 -23H10Z" fill="var(--scene-white)"/><path d="M0 8v-4m0 -24v-57"/></g>`;
const question = `<g transform="translate(244 49) rotate(14)" stroke="var(--pen)" stroke-width="6"><path d="M-14 -4C-19 -27 19 -30 14 -9Q14 -4 4 3Q0 6 2 13M2 24v1"/></g>`;

export const poses = {
  think: '小纸 · 疑惑',
  cheer: '小纸 · 灵光一闪',
  debug: '小纸 · 查错',
} as const;
export type Pose = keyof typeof poses;
export function mascot(pose: Pose) {
  const face = pose === 'cheer' ? happy : pose === 'think' ? think : debug;
  const angle = pose === 'think' ? 9 : -6;
  return `<svg class="paper-art little-paper" role="img" aria-label="${poses[pose]}和猫" viewBox="0 0 312 203" xmlns="http://www.w3.org/2000/svg">
  <path d="M25 183Q146 180 279 185L98 191L265 192" stroke="var(--wash)" stroke-width="9"/>
  <path d="M18 182q137 -4 275 1m-204 8l83 -1" stroke-width="2"/>
  <path fill="var(--wash)" d="M93 176C46 119 164 95 176 132Q191 152 186 180Z"/>
  <path d="M104 138l22 23l26 -21m-26 21v16"/>
  <g transform="translate(134 86) rotate(${angle})">
    <path d="M-66 -49L33 -50L56 -17L57 60Q-1 64 -64 61Z" fill="var(--wash)"/>
    <path d="M-57 -57Q-7 -60 29 -56L64 -24L63 52Q-1 57 -58 52Z" fill="var(--scene-white)"/>
    <path d="M29 -56L28 -23L64 -24Z" fill="var(--wash)"/>
    <path d="M-47 -41l29 -1m-28 7l12 -1m51 71l29 -2m-17 9l17 -2" stroke-width="2" opacity=".6"/>
    <path d="M-41 8h9m57 0l9 -1" stroke="var(--coral)" stroke-width="7"/>${face}
  </g>
  ${pose === 'think' ? question : pose === 'cheer' ? light : ''}
  ${pose === 'debug' ? laptop : pose === 'cheer' ? pencil : ''}
  ${
    pose === 'think'
      ? `<path d="M96 172Q77 144 118 116q10 -6 12 2l-5 8q19 0 2 21l-8 28Z" fill="var(--scene-white)"/><path d="M54 55q-31 -30 -25 3q7 16 19 1q7 -23 -16 -16q-9 2 -13 9" stroke-width="2.2"/>`
      : pose === 'cheer'
        ? `<path d="M105 176Q63 164 57 115q-6 -13 5 -11q6 -13 11 -1q14 0 6 15Q84 143 109 148M165 165q16 -25 22 -42q-5 -15 8 -10q12 -8 11 5q12 5 -1 13q-1 38 -28 46" fill="var(--scene-white)"/><path d="M224 18q-2 18 -14 18q13 2 14 17q2 -14 14 -17q-12 -3 -14 -18Z" fill="var(--lemon)"/>`
        : `<path d="M171 169q-2 -16 12 -15q5 -14 14 -6q13 -2 8 23Z" fill="var(--scene-white)"/><path d="M225 50q8 12 -1 17q-13 -2 1 -17Z" fill="var(--sky)"/>`
  }
  ${cat}
  </svg>`;
}
