import type { SectionId } from './ids';

export type DistrictId = SectionId;

export type BuildingKind =
  | 'canyon'
  | 'cantina'
  | 'bazaar'
  | 'comms-tower'
  | 'control-tower'
  | 'docking-bay'
  | 'homestead'
  | 'kenobi-hut';

export type Quality = 'low' | 'mid' | 'high';

export interface CameraView {
  az: number;
  dist: number;
  el: number;
  fov?: number;
}

export interface District {
  accent: string;
  id: DistrictId;
  kind: BuildingKind;
  label: string;
  labelHeight: number;
  locationName: string;
  position: [number, number];
  radius: number;
  rotation: number;
  view: CameraView;
}
