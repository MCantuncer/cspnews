import type { Pose } from './breaks.js';

/**
 * The break figure: shoulders, a neck and a head drawn as a small globe. Two lines on the
 * globe (a meridian and an equator) cross at the face, marked by one station dot, so a turn,
 * nod or tilt reads at a glance without drawing a face (docs/design/decisions/breaks.md).
 * Pure geometry: it returns SVG path data for a 240 by 240 view box.
 */

export const VIEW = 240;
const R = 40;
const NECK_BASE = { x: 120, y: 160 };
/** The head's centre sits this far above the neck base, before a tilt. */
const HEAD_RISE = 64;
const STEPS = 48;

type Vec = readonly [number, number, number];

const rad = (deg: number) => (deg * Math.PI) / 180;

/** The reader sees the head from slightly above, so the level head reads as a globe. */
const CAMERA = rad(16);

/** Turn, then nod, then tilt a point on the unit sphere; z points at the reader. */
function orient(point: Vec, pose: Pose): Vec {
  const [x0, y0, z0] = point;
  const yaw = rad(pose.yaw);
  const x1 = x0 * Math.cos(yaw) + z0 * Math.sin(yaw);
  const z1 = -x0 * Math.sin(yaw) + z0 * Math.cos(yaw);
  const pitch = rad(pose.pitch);
  const y2 = y0 * Math.cos(pitch) + z1 * Math.sin(pitch);
  const z2 = -y0 * Math.sin(pitch) + z1 * Math.cos(pitch);
  const roll = rad(pose.roll);
  const x3 = x1 * Math.cos(roll) - y2 * Math.sin(roll);
  const y3 = x1 * Math.sin(roll) + y2 * Math.cos(roll);
  return [
    x3,
    y3 * Math.cos(CAMERA) + z2 * Math.sin(CAMERA),
    -y3 * Math.sin(CAMERA) + z2 * Math.cos(CAMERA),
  ];
}

/** Where the head's centre is: tilting swings it around the neck base. */
export function headCentre(pose: Pose): { x: number; y: number } {
  const roll = rad(pose.roll);
  const lift = pose.lift * 6;
  return {
    x: NECK_BASE.x + HEAD_RISE * Math.sin(roll),
    y: NECK_BASE.y - lift - HEAD_RISE * Math.cos(roll) + Math.sin(rad(pose.pitch)) * 6,
  };
}

/** One half of a great circle as path data: the front, or the back seen through the head. */
function arc(
  circle: (t: number) => Vec,
  pose: Pose,
  centre: { x: number; y: number },
  back = false,
): string {
  let path = '';
  let drawing = false;
  for (let step = 0; step <= STEPS; step += 1) {
    const [x, y, z] = orient(circle((step / STEPS) * 2 * Math.PI), pose);
    if (back ? z > 0.02 : z < -0.02) {
      drawing = false;
      continue;
    }
    path += `${drawing ? 'L' : 'M'}${(centre.x + x * R).toFixed(1)} ${(centre.y + y * R).toFixed(1)}`;
    drawing = true;
  }
  return path;
}

export interface Figure {
  head: { x: number; y: number; r: number };
  meridian: string;
  equator: string;
  meridianBack: string;
  equatorBack: string;
  face: { x: number; y: number; visible: boolean };
  neck: string;
  shoulders: string;
  /** The breath ring's radius, around the chest. */
  breath: number;
}

export function drawFigure(pose: Pose): Figure {
  const centre = headCentre(pose);
  const [fx, fy, fz] = orient([0, 0, 1], pose);
  const lift = pose.lift * 20;
  const inward = pose.back * 10;
  const top = 168 - lift;
  // The neck: two short lines from under the head to the shoulders.
  const roll = rad(pose.roll);
  const under = (side: number) => ({
    x: centre.x + side * 11 * Math.cos(roll) - (R - 4) * Math.sin(roll),
    y: centre.y + side * 11 * Math.sin(roll) + (R - 4) * Math.cos(roll),
  });
  const left = under(-1);
  const right = under(1);
  const neck = `M${left.x.toFixed(1)} ${left.y.toFixed(1)}L${(NECK_BASE.x - 13).toFixed(1)} ${top.toFixed(1)}M${right.x.toFixed(1)} ${right.y.toFixed(1)}L${(NECK_BASE.x + 13).toFixed(1)} ${top.toFixed(1)}`;
  const outer = 82 - inward;
  const shoulders =
    `M${(NECK_BASE.x - outer - 12).toFixed(1)} 232` +
    `C${(NECK_BASE.x - outer - 8).toFixed(1)} ${(top + 14).toFixed(1)} ${(NECK_BASE.x - outer + 10).toFixed(1)} ${top.toFixed(1)} ${(NECK_BASE.x - 13).toFixed(1)} ${top.toFixed(1)}` +
    `L${(NECK_BASE.x + 13).toFixed(1)} ${top.toFixed(1)}` +
    `C${(NECK_BASE.x + outer - 10).toFixed(1)} ${top.toFixed(1)} ${(NECK_BASE.x + outer + 8).toFixed(1)} ${(top + 14).toFixed(1)} ${(NECK_BASE.x + outer + 12).toFixed(1)} 232`;
  return {
    head: { x: centre.x, y: centre.y, r: R },
    meridian: arc((t) => [0, Math.sin(t), Math.cos(t)], pose, centre),
    equator: arc((t) => [Math.sin(t), 0, Math.cos(t)], pose, centre),
    meridianBack: arc((t) => [0, Math.sin(t), Math.cos(t)], pose, centre, true),
    equatorBack: arc((t) => [Math.sin(t), 0, Math.cos(t)], pose, centre, true),
    face: { x: centre.x + fx * R, y: centre.y + fy * R, visible: fz > 0.05 },
    neck,
    shoulders,
    breath: 70 + pose.breath * 34,
  };
}
