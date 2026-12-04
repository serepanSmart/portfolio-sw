import { Vector3 } from 'three';
import type { Camera } from 'three';

import { DISTRICTS } from '../config/districts';
import { useSectionStore, useWorldStore } from '@/stores';

import type { DistrictId } from '@/models';

import { labelEntries } from './label-registry';

const v = new Vector3();
const TOOLBAR_CLEARANCE = 56;

interface Placed {
  depth: number;
  el: HTMLElement;
  h: number;
  id: DistrictId;
  w: number;
  x: number;
  y: number;
}

export const updateLabels = (
  camera: Camera,
  width: number,
  height: number
): void => {
  const { hovered } = useWorldStore.getState();
  const stop = useSectionStore.getState().activeSection;
  const placed: Placed[] = [];

  DISTRICTS.forEach((d) => {
    const label = labelEntries.get(d.id);
    if (!label) {
      return;
    }
    const { el, height: h, width: w } = label;
    v.set(d.position[0], d.labelHeight, d.position[1]).project(camera);
    const x = (v.x * 0.5 + 0.5) * width;
    const y = (-v.y * 0.5 + 0.5) * height;
    const outside =
      v.z > 1 ||
      x < -w ||
      x > width + w ||
      y < h + TOOLBAR_CLEARANCE ||
      y > height + h;

    if (outside) {
      el.dataset.visible = 'false';
      return;
    }

    placed.push({ depth: v.z, el, h, id: d.id, w, x, y });
  });

  const priority = (p: Placed): number => {
    if (p.id === hovered || p.id === stop) {
      return 0;
    }
    return p.id === 'hero' ? 2 : 1;
  };
  placed.sort((a, b) => priority(a) - priority(b) || a.depth - b.depth);

  const kept: Placed[] = [];
  placed.forEach((p) => {
    const overlaps = kept.some(
      (k) =>
        Math.abs(k.x - p.x) < (k.w + p.w) / 2 + 4 &&
        Math.abs(k.y - p.y) < (k.h + p.h) / 2 + 2
    );
    p.el.dataset.visible = overlaps ? 'false' : 'true';
    p.el.dataset.state = p.id === hovered ? 'hover' : String(p.id === stop);
    const cx = Math.min(Math.max(p.x, p.w / 2 + 8), width - p.w / 2 - 8);
    p.el.style.transform = `translate3d(${cx.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
    if (!overlaps) {
      kept.push(p);
    }
  });
};
