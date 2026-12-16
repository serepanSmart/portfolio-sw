import { type RefObject, useEffect } from 'react';

import { setOverCanvas, wake } from '@/runtime/activity';

import {
  cameraInput,
  endDrag,
  requestViewReset,
  startDrag,
  zoomBy,
} from '../../core/camera-input';
import { clamp } from '../../core/math';

import { MAX_PAN, type RigState } from './step-rig';

const DRAG_START_PX = 4;
const ORBIT_SPEED = Math.PI * 1.1;
const PAN_SPEED = 1.8;
const WHEEL_SPEED = 0.002;

interface PanState {
  active: boolean;
  lastX: number;
  lastY: number;
  pointerId: number;
}

interface TouchPoint {
  x: number;
  y: number;
}

export const useOrbitInput = (
  element: HTMLElement,
  rig: RefObject<RigState>
): void => {
  useEffect(() => {
    const pan: PanState = { active: false, lastX: 0, lastY: 0, pointerId: -1 };

    const pointers = new Map<number, TouchPoint>();

    const getMid = (): TouchPoint => {
      const pts = [...pointers.values()];
      return {
        x: ((pts[0]?.x ?? 0) + (pts[1]?.x ?? 0)) / 2,
        y: ((pts[0]?.y ?? 0) + (pts[1]?.y ?? 0)) / 2,
      };
    };

    let twoFingerLastMidX = 0;
    let twoFingerLastMidY = 0;

    const capture = (id: number): void => {
      if (!element.hasPointerCapture(id)) {
        element.setPointerCapture(id);
      }
    };

    const applyPanDelta = (dx: number, dy: number): void => {
      const r = rig.current;
      const scale = (r.dist / Math.max(element.clientHeight, 1)) * PAN_SPEED;
      const cosA = Math.cos(r.az);
      const sinA = Math.sin(r.az);
      r.panX = clamp(
        r.panX - dx * scale * cosA + dy * scale * sinA,
        -MAX_PAN,
        MAX_PAN
      );
      r.panZ = clamp(
        r.panZ + dx * scale * sinA + dy * scale * cosA,
        -MAX_PAN,
        MAX_PAN
      );
    };

    const onDown = (e: PointerEvent): void => {
      if (e.button !== 0) {
        return;
      }

      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (e.shiftKey) {
        pan.active = true;
        pan.lastX = e.clientX;
        pan.lastY = e.clientY;
        pan.pointerId = e.pointerId;
        capture(e.pointerId);
        element.style.cursor = 'move';
      } else if (pointers.size === 2) {
        endDrag();
        const mid = getMid();
        twoFingerLastMidX = mid.x;
        twoFingerLastMidY = mid.y;
        capture(e.pointerId);
      } else {
        startDrag(e.pointerId, e.clientX);
        element.style.cursor = 'grab';
      }

      wake(500);
    };

    const onMove = (e: PointerEvent): void => {
      setOverCanvas(true);
      wake();

      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });

      if (pointers.size === 2) {
        const mid = getMid();
        applyPanDelta(mid.x - twoFingerLastMidX, mid.y - twoFingerLastMidY);
        twoFingerLastMidX = mid.x;
        twoFingerLastMidY = mid.y;
        element.style.cursor = 'move';
        return;
      }

      if (pan.active && e.pointerId === pan.pointerId) {
        const dx = e.clientX - pan.lastX;
        const dy = e.clientY - pan.lastY;
        pan.lastX = e.clientX;
        pan.lastY = e.clientY;
        applyPanDelta(dx, dy);
        element.style.cursor = 'move';
        return;
      }

      const drag = cameraInput.drag;

      if (drag.active && e.pointerId === drag.pointerId) {
        const dx = e.clientX - drag.lastX;
        drag.travel += Math.abs(dx);
        drag.lastX = e.clientX;

        if (drag.travel > DRAG_START_PX) {
          capture(e.pointerId);
          element.style.cursor = 'grabbing';
          drag.deltaAz -= (dx / Math.max(element.clientWidth, 1)) * ORBIT_SPEED;
        }
      }
    };

    const onUp = (e: PointerEvent): void => {
      pointers.delete(e.pointerId);

      if (element.hasPointerCapture(e.pointerId)) {
        element.releasePointerCapture(e.pointerId);
      }

      if (pan.active && pan.pointerId === e.pointerId) {
        pan.active = false;
        pan.pointerId = -1;
      } else if (pointers.size === 0) {
        endDrag();
      } else if (pointers.size === 1) {
        const [remainId, remainPos] = [...pointers.entries()][0];
        startDrag(remainId, remainPos.x);
        capture(remainId);
      }

      element.style.cursor = '';
      wake(1500);
    };

    const onLeave = (): void => {
      setOverCanvas(false);
    };

    const onDoubleClick = (): void => {
      requestViewReset();
      wake(1500);
    };

    const onWheel = (e: WheelEvent): void => {
      e.preventDefault();
      zoomBy(Math.exp(e.deltaY * WHEEL_SPEED));
      wake(1200);
    };

    element.addEventListener('pointerdown', onDown);
    element.addEventListener('pointermove', onMove);
    element.addEventListener('pointerup', onUp);
    element.addEventListener('pointercancel', onUp);
    element.addEventListener('pointerleave', onLeave);
    element.addEventListener('wheel', onWheel, { passive: false });
    element.addEventListener('dblclick', onDoubleClick);

    return (): void => {
      element.removeEventListener('pointerdown', onDown);
      element.removeEventListener('pointermove', onMove);
      element.removeEventListener('pointerup', onUp);
      element.removeEventListener('pointercancel', onUp);
      element.removeEventListener('pointerleave', onLeave);
      element.removeEventListener('wheel', onWheel);
      element.removeEventListener('dblclick', onDoubleClick);
    };
  }, [element, rig]);
};
