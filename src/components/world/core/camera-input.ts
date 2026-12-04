interface DragState {
  active: boolean;
  deltaAz: number;
  lastX: number;
  pointerId: number;
  travel: number;
}

interface CameraInput {
  drag: DragState;
  reset: boolean;
  zoom: number;
}

export const ZOOM_MAX = 1.8;
export const ZOOM_MIN = 0.4;

export const cameraInput: CameraInput = {
  drag: { active: false, deltaAz: 0, lastX: 0, pointerId: -1, travel: 0 },
  reset: false,
  zoom: 1,
};

export const ZOOM_STEP = 1.3;

export const requestViewReset = (): void => {
  cameraInput.reset = true;
};

export const resetZoom = (): void => {
  cameraInput.zoom = 1;
};

export const zoomBy = (factor: number): void => {
  cameraInput.zoom = Math.min(
    ZOOM_MAX,
    Math.max(ZOOM_MIN, cameraInput.zoom * factor)
  );
};

export const startDrag = (pointerId: number, x: number): void => {
  cameraInput.drag = {
    active: true,
    deltaAz: 0,
    lastX: x,
    pointerId,
    travel: 0,
  };
};

export const endDrag = (): void => {
  cameraInput.drag.active = false;
};
