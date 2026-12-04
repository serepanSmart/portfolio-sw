import type { District, SectionId } from '@/models';

import { cameraInput, resetZoom } from '../../core/camera-input';
import { DEFAULT_FOV } from '../../config/sky';
import { clamp, damp, dampAngle } from '../../core/math';

export interface RigState {
  az: number;
  dist: number;
  el: number;
  fov: number;
  hold: number;
  panX: number;
  panZ: number;
  spin: number;
  x: number;
  z: number;
}

export interface FlightState {
  from: number;
  lastStop: SectionId;
  progress: number;
}

export interface StepInput {
  aspect: number;
  district: District;
  dt: number;
  elapsed: number;
  reducedMotion: boolean;
}

export const MAX_PAN = 28;

const MAX_HOLD = 1.1;
const FLIGHT_PULLBACK = 0.28;
const FLIGHT_SECONDS = 1.6;

export const stepRig = (
  rig: RigState,
  flight: FlightState,
  input: StepInput
): boolean => {
  const { aspect, district, dt, elapsed, reducedMotion } = input;
  const { view } = district;

  if (flight.lastStop !== district.id) {
    flight.lastStop = district.id;
    flight.from = Math.hypot(
      rig.x - district.position[0],
      rig.z - district.position[1]
    );
    flight.progress = 0;
    rig.hold = 0;
    rig.panX = 0;
    rig.panZ = 0;
    resetZoom();
  }

  if (cameraInput.reset) {
    cameraInput.reset = false;
    rig.hold = 0;
    rig.panX = 0;
    rig.panZ = 0;
    rig.spin = 0;
    resetZoom();
  }

  const drag = cameraInput.drag;

  if (drag.deltaAz !== 0) {
    rig.spin = drag.deltaAz / Math.max(dt, 1e-3);
    rig.hold = clamp(rig.hold + drag.deltaAz, -MAX_HOLD, MAX_HOLD);
    drag.deltaAz = 0;
  } else if (!drag.active) {
    rig.hold = clamp(rig.hold + rig.spin * dt, -MAX_HOLD, MAX_HOLD);
    rig.spin = damp(rig.spin, 0, 5, dt);
  }

  const fit = aspect < 1 ? 1 + (1 - aspect) * 0.9 : 1;
  const sway =
    reducedMotion || district.id !== 'hero'
      ? 0
      : Math.sin(elapsed * 0.16) * 0.07;

  flight.progress = Math.min(1, flight.progress + dt / FLIGHT_SECONDS);
  const arcBoost =
    Math.sin(flight.progress * Math.PI) *
    clamp(flight.from / 30, 0, 1) *
    FLIGHT_PULLBACK;

  const targetAz = view.az + rig.hold + sway;
  const targetDist = view.dist * fit * cameraInput.zoom * (1 + arcBoost);
  const targetEl = view.el + arcBoost * 0.25;
  const targetFov = view.fov ?? DEFAULT_FOV;
  const lambda = reducedMotion ? 60 : 2.6;

  rig.az = dampAngle(rig.az, targetAz, lambda, dt);
  rig.dist = damp(rig.dist, targetDist, lambda, dt);
  rig.el = damp(rig.el, targetEl, lambda, dt);
  rig.fov = damp(rig.fov, targetFov, lambda, dt);
  rig.x = damp(rig.x, district.position[0] + rig.panX, lambda, dt);
  rig.z = damp(rig.z, district.position[1] + rig.panZ, lambda, dt);

  return (
    Math.abs(rig.dist - targetDist) > 0.02 * targetDist ||
    Math.abs(rig.fov - targetFov) > 0.1 ||
    Math.abs(rig.x - district.position[0]) +
      Math.abs(rig.z - district.position[1]) >
      0.05 ||
    Math.abs(rig.spin) > 0.01 ||
    flight.progress < 1
  );
};
