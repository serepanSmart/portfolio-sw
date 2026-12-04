import type { DistrictId } from '@/models';

interface LabelEntry {
  el: HTMLElement;
  height: number;
  width: number;
}

export const labelEntries = new Map<DistrictId, LabelEntry>();

const sizes = new ResizeObserver((entries) => {
  entries.forEach((entry) => {
    const { target } = entry;
    labelEntries.forEach((label) => {
      if (label.el === target) {
        label.width = target instanceof HTMLElement ? target.offsetWidth : 0;
        label.height = target instanceof HTMLElement ? target.offsetHeight : 0;
      }
    });
  });
});

export const registerLabel = (id: DistrictId, el: HTMLElement | null): void => {
  const current = labelEntries.get(id);

  if (current) {
    sizes.unobserve(current.el);
    labelEntries.delete(id);
  }

  if (el) {
    labelEntries.set(id, {
      el,
      height: el.offsetHeight,
      width: el.offsetWidth,
    });
    sizes.observe(el);
  }
};
