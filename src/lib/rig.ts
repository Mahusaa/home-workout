/**
 * Tiny 2D cartoon rig.
 *
 * World units, y-UP, floor at y = 0. Side view faces +x (right).
 * A pose places the hip, tilts the torso, and puts each limb either by
 * a target point (2-bone IK) or by absolute angles.
 * Angle convention for {a,b}: degrees from straight DOWN, positive = forward
 * (side view) or outward (front view).
 */

export type Vec = [number, number];
export type Ang = { a: number; b: number };
export type Limb = Vec | Ang;

export type Pose = {
  hip?: Vec;
  t?: number; // torso tilt from vertical, + = forward (side) / toward +x (front)
  arch?: number; // spine curve, + = round the back
  h?: number; // head nod, + = forward/down
  lift?: number; // whole-body vertical offset (jumps)
  a1?: Limb; // near arm (side) / figure's right arm = screen left (front)
  a2?: Limb;
  l1?: Limb;
  l2?: Limb;
  f1?: number | null; // foot direction override (math degrees, y-up)
  f2?: number | null;
  e1?: boolean; // flip elbow bend
  e2?: boolean;
  k1?: boolean; // flip knee bend
  k2?: boolean;
};

export type Prop = { k: "box" | "table"; x: number; w: number; h: number };

export type Anim = {
  view: "side" | "front";
  frames: Pose[];
  mode?: "yoyo" | "loop";
  beat?: number | number[];
  hold?: number | number[];
  props?: Prop[];
  db?: "both" | "near" | "none";
  mat?: boolean;
};

// ---- skeleton ------------------------------------------------------------

export const BONE = { torso: 50, neck: 6, head: 11, ua: 30, fa: 28, th: 38, sh: 38, foot: 13 };
const SHOULDER_HALF = 14;
const HIP_HALF = 8;

const rad = (d: number) => (d * Math.PI) / 180;
const deg = (r: number) => (r * 180) / Math.PI;
const dir = (thetaDeg: number): Vec => [Math.cos(rad(thetaDeg)), Math.sin(rad(thetaDeg))];
const add = (a: Vec, b: Vec, s = 1): Vec => [a[0] + b[0] * s, a[1] + b[1] * s];
const angOf = (from: Vec, to: Vec) => deg(Math.atan2(to[1] - from[1], to[0] - from[0]));

/** canonical, interpolatable form: positions of roots + absolute bone angles */
type Canon = {
  hip: Vec;
  t: number;
  arch: number;
  h: number;
  lift: number;
  arm: [number, number, number, number]; // ua1 fa1 ua2 fa2 (math deg)
  leg: [number, number, number, number]; // th1 sh1 th2 sh2
  foot: [number, number];
};

function isVec(l: Limb): l is Vec {
  return Array.isArray(l);
}

function ik(root: Vec, target: Vec, a: number, b: number, pick: (c1: Vec, c2: Vec) => Vec): [Vec, Vec] {
  let dx = target[0] - root[0];
  let dy = target[1] - root[1];
  let d = Math.hypot(dx, dy) || 0.0001;
  const max = a + b - 0.05;
  const min = Math.abs(a - b) + 0.05;
  const dd = Math.max(min, Math.min(max, d));
  dx /= d;
  dy /= d;
  d = dd;
  const along = (a * a - b * b + d * d) / (2 * d);
  const h = Math.sqrt(Math.max(0, a * a - along * along));
  const base: Vec = [root[0] + dx * along, root[1] + dy * along];
  const c1: Vec = [base[0] - dy * h, base[1] + dx * h]; // rotCCW side
  const c2: Vec = [base[0] + dy * h, base[1] - dx * h]; // rotCW side
  const mid = pick(c1, c2);
  const end: Vec = [root[0] + dx * d, root[1] + dy * d];
  return [mid, end];
}

function frameRoots(view: Anim["view"], hip: Vec, t: number) {
  const up = dir(90 - t);
  const top = add(hip, up, BONE.torso);
  if (view === "side") return { top, s1: top, s2: top, h1: hip, h2: hip };
  const p = dir(-t); // body's left→right axis
  return {
    top,
    s1: add(top, p, -SHOULDER_HALF),
    s2: add(top, p, SHOULDER_HALF),
    h1: add(hip, p, -HIP_HALF),
    h2: add(hip, p, HIP_HALF),
  };
}

/** limb angle {a,b} → math degrees */
function conv(view: Anim["view"], side: 1 | 2, a: number) {
  if (view === "side" || side === 2) return -90 + a;
  return -90 - a;
}

function solveLimb(
  view: Anim["view"],
  kind: "arm" | "leg",
  side: 1 | 2,
  root: Vec,
  limb: Limb,
  flip: boolean,
  cx: number,
): [number, number] {
  const [la, lb] = kind === "arm" ? [BONE.ua, BONE.fa] : [BONE.th, BONE.sh];
  if (!isVec(limb)) return [conv(view, side, limb.a), conv(view, side, limb.b)];
  const pick = (c1: Vec, c2: Vec) => {
    let first: Vec;
    if (view === "side") first = kind === "leg" ? c1 : c2; // knees forward, elbows back
    else first = Math.abs(c1[0] - cx) >= Math.abs(c2[0] - cx) ? c1 : c2; // outward
    const other = first === c1 ? c2 : c1;
    return flip ? other : first;
  };
  const [mid, end] = ik(root, limb, la, lb, pick);
  return [angOf(root, mid), angOf(mid, end)];
}

const STAND_SIDE: Required<Pick<Pose, "hip" | "t" | "a1" | "a2" | "l1" | "l2">> = {
  hip: [0, 79],
  t: 0,
  a1: { a: 6, b: 10 },
  a2: { a: -6, b: -2 },
  l1: [3, 4],
  l2: [-3, 4],
};
const STAND_FRONT: typeof STAND_SIDE = {
  hip: [0, 79],
  t: 0,
  a1: { a: 6, b: 3 },
  a2: { a: 6, b: 3 },
  l1: [-11, 4],
  l2: [11, 4],
};

function canon(view: Anim["view"], p: Pose): Canon {
  const d = view === "side" ? STAND_SIDE : STAND_FRONT;
  const hip = p.hip ?? d.hip;
  const t = p.t ?? d.t;
  const r = frameRoots(view, hip, t);
  const cx = hip[0];
  const [ua1, fa1] = solveLimb(view, "arm", 1, r.s1, p.a1 ?? d.a1, !!p.e1, cx);
  const [ua2, fa2] = solveLimb(view, "arm", 2, r.s2, p.a2 ?? d.a2, !!p.e2, cx);
  const [th1, sh1] = solveLimb(view, "leg", 1, r.h1, p.l1 ?? d.l1, !!p.k1, cx);
  const [th2, sh2] = solveLimb(view, "leg", 2, r.h2, p.l2 ?? d.l2, !!p.k2, cx);
  const autoFoot = (sh: number, side: 1 | 2) =>
    view === "side" ? sh + 90 : sh + (side === 1 ? -25 : 25);
  return {
    hip,
    t,
    arch: p.arch ?? 0,
    h: p.h ?? 0,
    lift: p.lift ?? 0,
    arm: [ua1, fa1, ua2, fa2],
    leg: [th1, sh1, th2, sh2],
    foot: [p.f1 ?? autoFoot(sh1, 1), p.f2 ?? autoFoot(sh2, 2)],
  };
}

const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
const lerpAng = (a: number, b: number, k: number) => {
  let d = ((b - a) % 360 + 540) % 360 - 180;
  return a + d * k;
};

function mix(A: Canon, B: Canon, k: number): Canon {
  return {
    hip: [lerp(A.hip[0], B.hip[0], k), lerp(A.hip[1], B.hip[1], k)],
    t: lerp(A.t, B.t, k),
    arch: lerp(A.arch, B.arch, k),
    h: lerp(A.h, B.h, k),
    lift: lerp(A.lift, B.lift, k),
    arm: A.arm.map((v, i) => lerpAng(v, B.arm[i], k)) as Canon["arm"],
    leg: A.leg.map((v, i) => lerpAng(v, B.leg[i], k)) as Canon["leg"],
    foot: A.foot.map((v, i) => lerpAng(v, B.foot[i], k)) as Canon["foot"],
  };
}

/** joint positions for a canonical pose */
export type Joints = ReturnType<typeof fk>;

function fk(view: Anim["view"], c: Canon) {
  const hip: Vec = [c.hip[0], c.hip[1] + c.lift];
  const r = frameRoots(view, hip, c.t);
  const limb = (root: Vec, a1: number, a2: number, l1: number, l2: number) => {
    const m = add(root, dir(a1), l1);
    return [root, m, add(m, dir(a2), l2)] as const;
  };
  const arm1 = limb(r.s1, c.arm[0], c.arm[1], BONE.ua, BONE.fa);
  const arm2 = limb(r.s2, c.arm[2], c.arm[3], BONE.ua, BONE.fa);
  const leg1 = limb(r.h1, c.leg[0], c.leg[1], BONE.th, BONE.sh);
  const leg2 = limb(r.h2, c.leg[2], c.leg[3], BONE.th, BONE.sh);
  const up = 90 - c.t;
  const head = add(r.top, dir(up - c.h), BONE.neck + BONE.head);
  return {
    hip,
    top: r.top,
    t: c.t,
    arch: c.arch,
    headAng: up - c.h,
    head,
    arm1,
    arm2,
    leg1,
    leg2,
    toe1: add(leg1[2], dir(c.foot[0]), BONE.foot),
    toe2: add(leg2[2], dir(c.foot[1]), BONE.foot),
  };
}

// ---- timeline ------------------------------------------------------------

const ease = (k: number) => 0.5 - 0.5 * Math.cos(Math.PI * k);

export type Compiled = {
  view: Anim["view"];
  keys: Canon[];
  seq: { from: number; to: number; hold: number; beat: number }[];
  total: number;
  props: Prop[];
  db: NonNullable<Anim["db"]>;
  mat: boolean;
  box: { x0: number; x1: number; y1: number };
};

export function compile(anim: Anim): Compiled {
  // each frame is a diff on top of the previous one
  const merged: Pose[] = [];
  anim.frames.forEach((f, i) => merged.push(i === 0 ? { ...f } : { ...merged[i - 1], ...f }));
  const keys = merged.map((p) => canon(anim.view, p));
  const n = keys.length;
  const at = (v: number | number[] | undefined, i: number, dflt: number) =>
    v === undefined ? dflt : Array.isArray(v) ? v[i % v.length] : v;

  const order: number[] = [];
  if (n === 1) order.push(0, 0);
  else if ((anim.mode ?? "yoyo") === "yoyo") {
    for (let i = 0; i < n; i++) order.push(i);
    for (let i = n - 2; i >= 0; i--) order.push(i);
  } else {
    for (let i = 0; i < n; i++) order.push(i);
    order.push(0);
  }
  const seq = [];
  let total = 0;
  for (let i = 0; i < order.length - 1; i++) {
    const from = order[i];
    const s = { from, to: order[i + 1], hold: at(anim.hold, from, 150), beat: at(anim.beat, from, 700) };
    total += s.hold + s.beat;
    seq.push(s);
  }

  // camera box from all key poses
  let x0 = Infinity,
    x1 = -Infinity,
    y1 = -Infinity;
  const pts = (j: Joints) => [j.hip, j.top, j.toe1, j.toe2, ...j.arm1, ...j.arm2, ...j.leg1, ...j.leg2];
  for (const k of keys) {
    const j = fk(anim.view, k);
    for (const p of pts(j)) {
      x0 = Math.min(x0, p[0]);
      x1 = Math.max(x1, p[0]);
      y1 = Math.max(y1, p[1]);
    }
    x0 = Math.min(x0, j.head[0] - 12);
    x1 = Math.max(x1, j.head[0] + 12);
    y1 = Math.max(y1, j.head[1] + 12);
  }
  for (const p of anim.props ?? []) {
    x0 = Math.min(x0, p.x);
    x1 = Math.max(x1, p.x + p.w);
    y1 = Math.max(y1, p.h + 6);
  }
  const lowHip = Math.min(...keys.map((k) => k.hip[1]));
  return {
    view: anim.view,
    keys,
    seq,
    total: Math.max(total, 1),
    props: anim.props ?? [],
    db: anim.db ?? "none",
    mat: anim.mat ?? lowHip < 32,
    box: { x0, x1, y1 },
  };
}

export function poseAt(c: Compiled, ms: number): Joints {
  let t = ((ms % c.total) + c.total) % c.total;
  for (const s of c.seq) {
    if (t < s.hold) return fk(c.view, c.keys[s.from]);
    t -= s.hold;
    if (t < s.beat) return fk(c.view, mix(c.keys[s.from], c.keys[s.to], ease(t / s.beat)));
    t -= s.beat;
  }
  return fk(c.view, c.keys[0]);
}

// ---- drawing -------------------------------------------------------------

export const VIEW_W = 300;
export const VIEW_H = 200;

const C = {
  skin: "#F6C8A2",
  skin2: "#E2AD85",
  shirt: "#0A84FF",
  shirt2: "#0669D1",
  shorts: "#2C2F3A",
  shorts2: "#1D1F27",
  shoe: "#FFFFFF",
  shoe2: "#DDE3EE",
  sole: "#C7CEDB",
  hair: "#3B2A20",
  db: "#3A3A44",
  dbHi: "#6E6E7A",
  floor: "#DCE3EF",
  mat: "rgba(10,132,255,0.13)",
  prop: "#E3E8F2",
  propTop: "#F2F5FA",
  propEdge: "#C9D2E1",
};

export function camera(c: Compiled) {
  const pad = 16;
  const bw = c.box.x1 - c.box.x0;
  const bh = c.box.y1 + 6;
  const s = Math.min((VIEW_W - pad * 2) / bw, (VIEW_H - pad * 2) / bh, 1.45);
  const ground = VIEW_H - pad - 4;
  const cx = (c.box.x0 + c.box.x1) / 2;
  return { s, ground, cx };
}

export function render(c: Compiled, j: Joints, cam = camera(c)): string {
  const { s, ground, cx } = cam;
  const X = (x: number) => (x - cx) * s + VIEW_W / 2;
  const Y = (y: number) => ground - y * s;
  const P = (p: Vec) => `${X(p[0]).toFixed(1)},${Y(p[1]).toFixed(1)}`;
  const line = (a: Vec, b: Vec, w: number, col: string) =>
    `<path d="M${P(a)}L${P(b)}" stroke="${col}" stroke-width="${(w * s).toFixed(1)}" stroke-linecap="round" fill="none"/>`;
  const circle = (p: Vec, r: number, col: string) =>
    `<circle cx="${X(p[0]).toFixed(1)}" cy="${Y(p[1]).toFixed(1)}" r="${(r * s).toFixed(1)}" fill="${col}"/>`;
  const part = (a: Vec, b: Vec, k: number): Vec => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k];

  let out = "";
  // floor
  out += `<line x1="0" y1="${ground + 1}" x2="${VIEW_W}" y2="${ground + 1}" stroke="${C.floor}" stroke-width="2"/>`;
  const midX = X((j.hip[0] + j.top[0]) / 2);
  const shadowW = Math.max(36, Math.abs(X(c.box.x1) - X(c.box.x0)) * 0.42);
  out += `<ellipse cx="${midX.toFixed(1)}" cy="${ground + 1}" rx="${shadowW.toFixed(1)}" ry="${(4 * s).toFixed(1)}" fill="rgba(31,38,68,0.08)"/>`;
  if (c.mat) {
    const mx0 = X(c.box.x0) - 10;
    const mx1 = X(c.box.x1) + 10;
    out += `<rect x="${mx0.toFixed(1)}" y="${ground - 3}" width="${(mx1 - mx0).toFixed(1)}" height="5" rx="2.5" fill="${C.mat}"/>`;
  }
  for (const p of c.props) {
    const x = X(p.x);
    const w = p.w * s;
    const top = Y(p.h);
    if (p.k === "box") {
      out += `<rect x="${x.toFixed(1)}" y="${top.toFixed(1)}" width="${w.toFixed(1)}" height="${(ground - top + 1).toFixed(1)}" rx="${(4 * s).toFixed(1)}" fill="${C.prop}" stroke="${C.propEdge}" stroke-width="1"/>`;
      out += `<rect x="${(x + 2).toFixed(1)}" y="${(top + 2).toFixed(1)}" width="${(w - 4).toFixed(1)}" height="${(4 * s).toFixed(1)}" rx="${(2 * s).toFixed(1)}" fill="${C.propTop}"/>`;
    } else {
      const th = 6 * s;
      out += `<rect x="${x.toFixed(1)}" y="${(top - th).toFixed(1)}" width="${w.toFixed(1)}" height="${th.toFixed(1)}" rx="${(2 * s).toFixed(1)}" fill="${C.prop}" stroke="${C.propEdge}" stroke-width="1"/>`;
      for (const lx of [x + 6 * s, x + w - 10 * s])
        out += `<rect x="${lx.toFixed(1)}" y="${top.toFixed(1)}" width="${(4 * s).toFixed(1)}" height="${(ground - top + 1).toFixed(1)}" rx="${(1.5 * s).toFixed(1)}" fill="${C.propEdge}"/>`;
    }
  }

  const arm = (a: readonly [Vec, Vec, Vec], near: boolean) => {
    const sk = near ? C.skin : C.skin2;
    return (
      line(a[0], a[1], 10, sk) +
      line(a[0], part(a[0], a[1], 0.42), 11.5, near ? C.shirt : C.shirt2) +
      line(a[1], a[2], 9, sk) +
      circle(a[2], 5.4, sk)
    );
  };
  const leg = (l: readonly [Vec, Vec, Vec], toe: Vec, near: boolean) =>
    line(l[0], l[1], 15, near ? C.skin : C.skin2) +
    line(l[0], part(l[0], l[1], 0.5), 17, near ? C.shorts : C.shorts2) +
    line(l[1], l[2], 12.5, near ? C.skin : C.skin2) +
    line(l[2], toe, 9.5, near ? C.shoe : C.shoe2) +
    line(part(l[2], toe, 0.15), toe, 3.2, C.sole);
  const dumbbell = (hand: Vec, fore: Vec) => {
    // small plate seen end-on, handle along forearm direction
    const d = [hand[0] - fore[0], hand[1] - fore[1]];
    const len = Math.hypot(d[0], d[1]) || 1;
    const n: Vec = [-d[1] / len, d[0] / len];
    return (
      line(add(hand, n, -6), add(hand, n, 6), 4, C.dbHi) +
      circle(add(hand, n, -7), 6.2, C.db) +
      circle(add(hand, n, 7), 6.2, C.db)
    );
  };
  const torso = () => {
    const a = j.hip;
    const b = j.top;
    const mid: Vec = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    const u = [b[0] - a[0], b[1] - a[1]];
    const L = Math.hypot(u[0], u[1]) || 1;
    const back: Vec = [-u[1] / L, u[0] / L]; // rotCCW = back side when facing right
    const ctrl = add(mid, back, j.arch * (c.view === "side" ? 1 : 0));
    const w = c.view === "side" ? 23 : 30;
    return (
      `<path d="M${P(a)}Q${P(ctrl)} ${P(b)}" stroke="${C.shirt}" stroke-width="${(w * s).toFixed(1)}" stroke-linecap="round" fill="none"/>` +
      circle(a, c.view === "side" ? 12.5 : 15, C.shorts)
    );
  };
  const head = () => {
    const hd = dir(j.headAng);
    const fwd: Vec = c.view === "side" ? [hd[1], -hd[0]] : [0, 0]; // facing direction (rotCW of up)
    const hairC = add(add(j.head, fwd, -1.6), hd, 1.2);
    const faceC = add(add(j.head, fwd, 1.4), hd, -1.3);
    const neck = line(j.top, add(j.top, hd, BONE.neck + 2), 8, C.skin2);
    return neck + circle(hairC, 11.6, C.hair) + circle(faceC, 10.3, C.skin);
  };

  const hasDb1 = c.db === "both" || c.db === "near";
  const hasDb2 = c.db === "both";

  if (c.view === "side") {
    out += arm(j.arm2, false);
    if (hasDb2) out += dumbbell(j.arm2[2], j.arm2[1]);
    out += leg(j.leg2, j.toe2, false);
    out += torso();
    out += head();
    out += leg(j.leg1, j.toe1, true);
    out += arm(j.arm1, true);
    if (hasDb1) out += dumbbell(j.arm1[2], j.arm1[1]);
  } else {
    out += leg(j.leg1, j.toe1, true) + leg(j.leg2, j.toe2, true);
    out += torso();
    out += line(j.arm1[0], j.arm2[0], 12, C.shirt);
    out += head();
    out += arm(j.arm1, true) + arm(j.arm2, true);
    if (hasDb1) out += dumbbell(j.arm1[2], j.arm1[1]);
    if (hasDb2) out += dumbbell(j.arm2[2], j.arm2[1]);
  }
  return out;
}

/** start time (ms) of each key pose, for stills / previews */
export function keyTimes(c: Compiled): number[] {
  const out: number[] = [];
  let t = 0;
  const seen = new Set<number>();
  for (const s of c.seq) {
    if (!seen.has(s.from)) {
      seen.add(s.from);
      out[s.from] = t;
    }
    t += s.hold + s.beat;
  }
  return out;
}
