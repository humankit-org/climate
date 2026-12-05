export interface RingSegment {
  id: string;
  label: string;
  short?: string;
  share: number;
  color: string;
}

export interface ArcSegment extends RingSegment {
  frac: number;
  path: string;
  startAngle: number;
  endAngle: number;
  midAngle: number;
  index: number;
}

const TAU = Math.PI * 2;
const START = -Math.PI / 2;

const polar = (cx: number, cy: number, radius: number, angle: number) => ({
  x: cx + radius * Math.cos(angle),
  y: cy + radius * Math.sin(angle),
});

/**
 * Annular sector path. Angles are in radians, measured from 12 o'clock.
 * A full circle is drawn as two half arcs because an SVG arc cannot span 360°.
 */
export function annularPath(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  start: number,
  end: number,
): string {
  const span = end - start;
  if (span >= TAU - 0.0001) {
    const o1 = polar(cx, cy, rOuter, start);
    const o2 = polar(cx, cy, rOuter, start + Math.PI);
    const i2 = polar(cx, cy, rInner, start + Math.PI);
    const i1 = polar(cx, cy, rInner, start);
    return [
      `M${o1.x} ${o1.y}`,
      `A${rOuter} ${rOuter} 0 1 1 ${o2.x} ${o2.y}`,
      `A${rOuter} ${rOuter} 0 1 1 ${o1.x} ${o1.y}`,
      `L${i1.x} ${i1.y}`,
      `A${rInner} ${rInner} 0 1 0 ${i2.x} ${i2.y}`,
      `A${rInner} ${rInner} 0 1 0 ${i1.x} ${i1.y}`,
      "Z",
    ].join(" ");
  }

  const large = span > Math.PI ? 1 : 0;
  const oStart = polar(cx, cy, rOuter, start);
  const oEnd = polar(cx, cy, rOuter, end);
  const iEnd = polar(cx, cy, rInner, end);
  const iStart = polar(cx, cy, rInner, start);

  return [
    `M${oStart.x} ${oStart.y}`,
    `A${rOuter} ${rOuter} 0 ${large} 1 ${oEnd.x} ${oEnd.y}`,
    `L${iEnd.x} ${iEnd.y}`,
    `A${rInner} ${rInner} 0 ${large} 0 ${iStart.x} ${iStart.y}`,
    "Z",
  ].join(" ");
}

/**
 * Build arcs in a single ring. Shares are expected to sum to 1 (they are
 * normalised here as a safety net). The gap is expressed in radians.
 */
export function buildArcs(
  segments: RingSegment[],
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  gap = 0.006,
  startAngle = START,
): ArcSegment[] {
  const total = segments.reduce((sum, s) => sum + Math.max(0, s.share), 0) || 1;
  let cursor = startAngle;

  return segments.map((segment, index) => {
    const share = Math.max(0, segment.share) / total;
    const span = share * TAU;
    const actualGap = span > gap * 4 ? gap : 0;
    const start = cursor + actualGap / 2;
    const end = cursor + span - actualGap / 2;
    const safeEnd = end > start ? end : start + Math.max(span, 0.0001);

    const arc: ArcSegment = {
      ...segment,
      frac: share,
      index,
      startAngle: start,
      endAngle: safeEnd,
      midAngle: cursor + span / 2,
      path: annularPath(cx, cy, rOuter, rInner, start, safeEnd),
    };

    cursor += span;
    return arc;
  });
}

export function arcLabelPoint(
  cx: number,
  cy: number,
  radius: number,
  angle: number,
) {
  return polar(cx, cy, radius, angle);
}
