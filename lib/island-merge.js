// The shape of the Dynamic Island as its three pieces (clock, island and signpost) flow together.
// `merge` runs from 0, three separate pieces, to 1, one capsule. A spring may carry it slightly past either end.

const EDGE = 0.5; // Half of the 1px outline, so the outline lines up with the pieces' own borders.
const TOUCH = 2.5; // The pieces reach out to each other once they are this close, in pixels.
const PULL = 8; // How far the outer pieces sink into the island before the capsule stretches back out.
const RECOIL = 60; // How far a full spring overshoot would throw the outer edges.

const clamp = (value) => Math.min(1, Math.max(0, value));

export function ramp(value, from, to) {
  const t = clamp((value - from) / (to - from));
  return t * t * (3 - 2 * t);
}

export function advanceSpring(spring, target, seconds) {
  const frequency = 8.5;
  const damping = 0.7;
  let { position, velocity } = spring;
  // Short steps keep the spring stable when a frame is late.
  for (let left = Math.min(seconds, 0.064); left > 0; left -= 0.004) {
    const step = Math.min(left, 0.004);
    velocity += (frequency ** 2 * (target - position) - 2 * damping * frequency * velocity) * step;
    position += velocity * step;
  }
  if (Math.abs(target - position) < 0.003 && Math.abs(velocity) < 0.05) return { position: target, velocity: 0 };
  return { position, velocity };
}

// How far the outer pieces move toward the island, in pixels. Negative values are recoil.
export function outerShift(gap, merge) {
  const overshoot = merge > 1 ? 1 - merge : Math.min(0, merge);
  return (gap + PULL) * ramp(merge, 0, 0.45) * (1 - ramp(merge, 0.4, 1)) + overshoot * RECOIL;
}

export function mergeOutline(width, height, gap, merge) {
  const middle = height / 2;
  const radius = middle - EDGE;
  const shift = outerShift(gap, merge);
  const reach = gap * 0.3 * ramp(merge, 0, 0.4);
  const n = (value) => value.toFixed(2);

  // Centers of the round ends, from left to right.
  const clock = middle + shift;
  const islandStart = height + gap + middle - reach;
  const islandEnd = width - islandStart;
  const signpost = width - clock;

  const distance = islandStart - clock;
  const space = distance - 2 * radius;
  const round = `A ${n(radius)} ${n(radius)} 0 0 1`;

  // Once joined, the pieces stay joined while the capsule stretches back to full width.
  if (merge < 0.4 && space > TOUCH) {
    const circle = (center) => `M ${n(center - radius)} ${n(middle)} ${round} ${n(center + radius)} ${n(middle)} ${round} ${n(center - radius)} ${n(middle)} Z`;
    return [
      circle(clock),
      `M ${n(islandStart)} ${EDGE} L ${n(islandEnd)} ${EDGE} ${round} ${n(islandEnd)} ${n(height - EDGE)} L ${n(islandStart)} ${n(height - EDGE)} ${round} ${n(islandStart)} ${EDGE} Z`,
      circle(signpost),
    ].join(' ');
  }

  // The neck leaves both round ends at this angle. At 90 degrees it is level with their tops.
  const narrowest = 0.25 + (space < 0 ? Math.acos(distance / (2 * radius)) : 0);
  const angle = narrowest + (Math.PI / 2 - narrowest) * ramp(merge, 0.2, 0.9);
  const cos = Math.cos(angle);
  const sin = Math.sin(angle);
  const span = Math.max(0, distance - 2 * radius * cos);
  const rise = radius * sin;
  // Long handles make a smooth curve, but must not let the top and bottom of the neck cross.
  const handle = Math.min(span / (2 * sin), cos > 0.001 ? (rise - 2) / (0.75 * cos) : Infinity);

  const neck = (from, to, side) => {
    const direction = Math.sign(to - from);
    const start = from + direction * radius * cos;
    const end = to - direction * radius * cos;
    const y = middle + side * rise;
    const dip = y - side * handle * cos;
    return {
      start: `${n(start)} ${n(y)}`,
      curve: `C ${n(start + direction * handle * sin)} ${n(dip)} ${n(end - direction * handle * sin)} ${n(dip)} ${n(end)} ${n(y)}`,
    };
  };
  const topLeft = neck(clock, islandStart, -1);
  const topRight = neck(islandEnd, signpost, -1);
  const bottomRight = neck(signpost, islandEnd, 1);
  const bottomLeft = neck(islandStart, clock, 1);

  return [
    `M ${n(clock - radius)} ${n(middle)}`,
    `${round} ${topLeft.start}`, topLeft.curve,
    `${round} ${n(islandStart)} ${EDGE} L ${n(islandEnd)} ${EDGE}`,
    `${round} ${topRight.start}`, topRight.curve,
    `${round} ${n(signpost + radius)} ${n(middle)}`,
    `${round} ${bottomRight.start}`, bottomRight.curve,
    `${round} ${n(islandEnd)} ${n(height - EDGE)} L ${n(islandStart)} ${n(height - EDGE)}`,
    `${round} ${bottomLeft.start}`, bottomLeft.curve,
    `${round} ${n(clock - radius)} ${n(middle)} Z`,
  ].join(' ');
}
