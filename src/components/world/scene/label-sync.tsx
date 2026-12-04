import { useFrame } from '@react-three/fiber';

import { updateLabels } from '../core/labels';

export const LabelSync = (): null => {
  useFrame((state) => {
    state.camera.updateMatrixWorld();
    updateLabels(state.camera, state.size.width, state.size.height);
  });
  return null;
};
