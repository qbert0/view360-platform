import { Euler, Quaternion, Vector3 } from 'three';
import type { TourScene, PanoramaTilt } from '#view360/types/tour';

type ScenePose = Pick<TourScene, 'panoramaRotation' | 'panoramaRoll' | 'panoramaPitch' | 'panoramaTilt'>;
const up = new Vector3(0, 1, 0);

export function panoramaOrientation(scene: ScenePose): Quaternion {
  const heading = scene.panoramaRotation ?? 0;
  if (scene.panoramaTilt) {
    const tilt = new Quaternion().fromArray(scene.panoramaTilt).normalize();
    return new Quaternion().setFromAxisAngle(up, heading).multiply(tilt);
  }
  // Older scenes rotated the mesh with Three's default XYZ Euler order.
  return new Quaternion().setFromEuler(new Euler(scene.panoramaPitch ?? 0, heading, -(scene.panoramaRoll ?? 0)));
}

/** Capture the starting pose and optical axis once per slider gesture. */
export function viewTiltGesture(scene: ScenePose, forward: Vector3) {
  const initial = panoramaOrientation(scene);
  const axis = forward.clone().normalize();
  const inverseHeading = new Quaternion().setFromAxisAngle(up, -(scene.panoramaRotation ?? 0));
  return (radians: number): PanoramaTilt => {
    const world = new Quaternion().setFromAxisAngle(axis, radians).multiply(initial);
    const { x, y, z, w } = world.premultiply(inverseHeading).normalize();
    return [x, y, z, w];
  };
}
