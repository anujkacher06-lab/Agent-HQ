import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import * as THREE from 'three';
import {
  DEFAULT_CAMERA_POS,
  DEFAULT_CAMERA_TARGET,
  DEFAULT_CAMERA_ZOOM,
  useOfficeStore,
} from '../../store/useOfficeStore';

export function CameraController() {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { camera } = useThree();
  const cameraGoal = useOfficeStore((s) => s.cameraGoal);
  const clearCameraGoal = useOfficeStore((s) => s.clearCameraGoal);
  const resetCamera = useOfficeStore((s) => s.resetCamera);

  const desiredPos = useRef(new THREE.Vector3(...DEFAULT_CAMERA_POS));
  const desiredTarget = useRef(new THREE.Vector3(...DEFAULT_CAMERA_TARGET));
  const desiredZoom = useRef(DEFAULT_CAMERA_ZOOM);
  const animatePosAndTarget = useRef(false);
  const isAnimating = useRef(false);

  useEffect(() => {
    camera.position.set(...DEFAULT_CAMERA_POS);
    if ('zoom' in camera) {
      (camera as THREE.OrthographicCamera).zoom = DEFAULT_CAMERA_ZOOM;
      (camera as THREE.OrthographicCamera).updateProjectionMatrix();
    }
    if (controlsRef.current) {
      controlsRef.current.target.set(...DEFAULT_CAMERA_TARGET);
      controlsRef.current.update();
    }
  }, [camera]);

  useEffect(() => {
    if (!cameraGoal) return;
    const ortho = camera as THREE.OrthographicCamera;

    if (typeof cameraGoal.zoomDelta === 'number') {
      desiredZoom.current = THREE.MathUtils.clamp(
        ortho.zoom + cameraGoal.zoomDelta,
        14,
        95,
      );
      animatePosAndTarget.current = false;
      isAnimating.current = true;
      return;
    }

    if (cameraGoal.position) desiredPos.current.set(...cameraGoal.position);
    if (cameraGoal.target) desiredTarget.current.set(...cameraGoal.target);
    if (typeof cameraGoal.zoom === 'number') desiredZoom.current = cameraGoal.zoom;
    animatePosAndTarget.current = true;
    isAnimating.current = true;
  }, [cameraGoal, camera]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;
      if (e.key === 'r' || e.key === 'R') {
        resetCamera();
      } else if (e.key === 'Escape') {
        if (useOfficeStore.getState().commandOpen) {
          useOfficeStore.getState().setCommandOpen(false);
        } else if (useOfficeStore.getState().notificationsOpen) {
          useOfficeStore.getState().setNotificationsOpen(false);
        } else {
          resetCamera();
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [resetCamera]);

  useFrame((_, delta) => {
    if (!isAnimating.current || !controlsRef.current) return;

    const ortho = camera as THREE.OrthographicCamera;
    const t = 1 - Math.exp(-6.0 * Math.min(delta, 0.05));

    if (animatePosAndTarget.current) {
      camera.position.lerp(desiredPos.current, t);
      controlsRef.current.target.lerp(desiredTarget.current, t);
    }

    ortho.zoom = THREE.MathUtils.lerp(ortho.zoom, desiredZoom.current, t);
    ortho.updateProjectionMatrix();
    controlsRef.current.update();

    const zoomDone = Math.abs(ortho.zoom - desiredZoom.current) < 0.14;
    if (!animatePosAndTarget.current) {
      if (zoomDone) {
        isAnimating.current = false;
        clearCameraGoal();
      }
      return;
    }

    const posDone = camera.position.distanceTo(desiredPos.current) < 0.06;
    const targetDone = controlsRef.current.target.distanceTo(desiredTarget.current) < 0.04;

    if (posDone && targetDone && zoomDone) {
      isAnimating.current = false;
      clearCameraGoal();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping
      dampingFactor={0.07}
      enableRotate
      enablePan
      enableZoom
      minZoom={14}
      maxZoom={95}
      minPolarAngle={0.42}
      maxPolarAngle={Math.PI / 2.25}
      onStart={() => {
        if (isAnimating.current) {
          isAnimating.current = false;
          clearCameraGoal();
        }
      }}
    />
  );
}
