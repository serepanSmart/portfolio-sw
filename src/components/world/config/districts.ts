import { SECTION_LABELS } from '@/data';
import type { BuildingKind, District, DistrictId } from '@/models';

import { HERO_VIEW_AZIMUTH } from './sky';

// "You will never find a more wretched hive of scum and villainy."

interface Ring {
  accent: string;
  id: Exclude<DistrictId, 'hero'>;
  kind: BuildingKind;
  labelHeight: number;
  locationName: string;
  radius: number;
}

const RING: readonly Ring[] = [
  {
    accent: '#ffb347',
    id: 'about',
    kind: 'homestead',
    labelHeight: 4.6,
    locationName: 'Lars Homestead',
    radius: 5.2,
  },
  {
    accent: '#e8553a',
    id: 'skills',
    kind: 'bazaar',
    labelHeight: 4.6,
    locationName: 'Arms Bazaar',
    radius: 5,
  },
  {
    accent: '#ffb347',
    id: 'experience',
    kind: 'docking-bay',
    labelHeight: 4.4,
    locationName: 'Docking Bay 94',
    radius: 6.2,
  },
  {
    accent: '#6fd16f',
    id: 'clients',
    kind: 'cantina',
    labelHeight: 5.2,
    locationName: "Chalmun's Cantina",
    radius: 5,
  },
  {
    accent: '#7ec8ff',
    id: 'portfolio',
    kind: 'kenobi-hut',
    labelHeight: 5.6,
    locationName: "Kenobi's Hut",
    radius: 4.4,
  },
  {
    accent: '#d9c9a0',
    id: 'certifications',
    kind: 'canyon',
    labelHeight: 10.4,
    locationName: "Beggar's Canyon",
    radius: 5.8,
  },
  {
    accent: '#ffe81f',
    id: 'contact',
    kind: 'comms-tower',
    labelHeight: 12.4,
    locationName: 'Comms Spire',
    radius: 4,
  },
];

export const RING_START = 0.35;
export const RING_STEP = (Math.PI * 2) / RING.length;
const RING_RADII = [17.5, 18.5, 19.5, 19, 19, 20.5, 17.5];

const ringDistricts = RING.map((entry, index): District => {
  const angle = RING_START + index * RING_STEP;
  const r = RING_RADII[index] ?? 18;

  return {
    ...entry,
    label: SECTION_LABELS[entry.id],
    position: [Math.sin(angle) * r, Math.cos(angle) * r],
    rotation: angle,
    view: { az: angle + 0.32, dist: 46, el: 0.64 },
  };
});

export const DISTRICTS: readonly District[] = [
  {
    accent: '#ffe81f',
    id: 'hero',
    kind: 'control-tower',
    label: SECTION_LABELS.hero,
    labelHeight: 11.5,
    locationName: 'Spaceport Control',
    position: [0, 0],
    radius: 4.2,
    rotation: 0,
    view: { az: HERO_VIEW_AZIMUTH, dist: 112, el: 0.22, fov: 56 },
  },
  ...ringDistricts,
];

export const getDistrict = (id: DistrictId): District => {
  const found = DISTRICTS.find((d) => d.id === id);

  if (!found) {
    throw new Error(`Unknown district: ${id}`);
  }

  return found;
};
