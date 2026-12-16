import type { Quality } from '@/models';

import { isCoarsePointer } from '@/utils/motion';

const DPR_CAP: Record<Quality, number> = { high: 2, low: 1, mid: 1.5 };
const DPR_CAP_TOUCH: Record<Quality, number> = { high: 1.5, low: 1, mid: 1.25 };
const PIXEL_BUDGET: Record<Quality, number> = { high: 2.2, low: 1, mid: 1.5 };
const PIXEL_BUDGET_TOUCH: Record<Quality, number> = {
  high: 1.8,
  low: 0.8,
  mid: 1.3,
};
const DPR_FLOOR: Record<Quality, number> = { high: 1, low: 0.7, mid: 0.85 };

export const dprFor = (quality: Quality, area: number): number => {
  const device = window.devicePixelRatio || 1;
  const touch = isCoarsePointer();
  const cap = touch ? DPR_CAP_TOUCH[quality] : DPR_CAP[quality];
  const budget =
    1e6 * (touch ? PIXEL_BUDGET_TOUCH[quality] : PIXEL_BUDGET[quality]);
  const byBudget = Math.sqrt(budget / Math.max(area, 1));
  const dpr = Math.max(
    Math.min(device, cap, byBudget),
    Math.min(device, DPR_FLOOR[quality])
  );

  return Math.round(dpr * 20) / 20;
};
