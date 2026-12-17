/**
 * 示意图绘制工具：统一线宽、闭合圆角形状、统一箭头。
 * 手绘感来自「边线略微外鼓」这一处克制的变形，而不是随机抖动。
 */

const n = (value: number) => Number(value.toFixed(1));

/** 闭合圆角盒子：四边略微外鼓，像用尺子比着画的。 */
export function box(x: number, y: number, w: number, h: number, r = 9, bulge = 1.1): string {
  return [
    `M${n(x + r)} ${n(y)}`,
    `Q${n(x + w / 2)} ${n(y - bulge)} ${n(x + w - r)} ${n(y)}`,
    `Q${n(x + w)} ${n(y)} ${n(x + w)} ${n(y + r)}`,
    `Q${n(x + w + bulge)} ${n(y + h / 2)} ${n(x + w)} ${n(y + h - r)}`,
    `Q${n(x + w)} ${n(y + h)} ${n(x + w - r)} ${n(y + h)}`,
    `Q${n(x + w / 2)} ${n(y + h + bulge)} ${n(x + r)} ${n(y + h)}`,
    `Q${n(x)} ${n(y + h)} ${n(x)} ${n(y + h - r)}`,
    `Q${n(x - bulge)} ${n(y + h / 2)} ${n(x)} ${n(y + r)}`,
    `Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}`,
    'Z',
  ].join(' ');
}

/**
 * 统一箭头：一条略微弯曲的线 + 一个实心三角箭头。
 * 线条停在箭头根部，避免描边从箭头尖里穿出来。
 */
export function arrow(x1: number, y1: number, x2: number, y2: number, head = 9): [string, string] {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const baseX = x2 - Math.cos(angle) * head;
  const baseY = y2 - Math.sin(angle) * head;
  const mx = (x1 + baseX) / 2;
  const my = (y1 + baseY) / 2 - 1.2;

  const line = `M${n(x1)} ${n(y1)} Q${n(mx)} ${n(my)} ${n(baseX)} ${n(baseY)}`;

  const spread = head * 0.46;
  const p1 = [baseX + Math.cos(angle + Math.PI / 2) * spread, baseY + Math.sin(angle + Math.PI / 2) * spread];
  const p2 = [baseX - Math.cos(angle + Math.PI / 2) * spread, baseY - Math.sin(angle + Math.PI / 2) * spread];
  const tip = `M${n(p1[0])} ${n(p1[1])} L${n(x2)} ${n(y2)} L${n(p2[0])} ${n(p2[1])} Z`;

  return [line, tip];
}

export type ChainItem = {
  label: string;
  w: number;
  tone?: 'plain' | 'mint' | 'lemon' | 'lavender' | 'sky';
  dashed?: boolean;
};

/** 一排等高盒子 + 之间的箭头，返回绘制所需的几何信息。 */
export function chain(items: ChainItem[], x: number, y: number, h: number, gap = 20) {
  const boxes: {
    x: number;
    y: number;
    w: number;
    h: number;
    label: string;
    tone: string;
    dashed: boolean;
  }[] = [];
  const arrows: [number, number, number, number][] = [];
  let cursor = x;

  items.forEach((item, index) => {
    boxes.push({
      x: cursor,
      y,
      w: item.w,
      h,
      label: item.label,
      tone: item.tone ?? 'plain',
      dashed: Boolean(item.dashed),
    });
    cursor += item.w;
    if (index < items.length - 1) {
      arrows.push([cursor + 4, y + h / 2, cursor + gap - 4, y + h / 2]);
      cursor += gap;
    }
  });

  return { boxes, arrows, end: cursor };
}
