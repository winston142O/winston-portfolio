import { create } from "zustand";

interface Stage {
  /** The hero figure's texture is loaded (or will never load) */
  figureReady: boolean;
  /** The loader has pulled away, so the hero can start printing */
  revealed: boolean;
  /** Device tilt in -1..1, read by the hero figure */
  tilt: { x: number; y: number } | null;
  /** Night print is on */
  night: boolean;
}

export const useStage = create<Stage>(() => ({
  figureReady: false,
  revealed: false,
  tilt: null,
  night: false,
}));

let tiltAttached = false;

/** Start listening for device tilt. Safe to call more than once. */
export function attachTilt() {
  if (tiltAttached || typeof window === "undefined") return;
  tiltAttached = true;
  window.addEventListener("deviceorientation", (e) => {
    if (e.gamma == null || e.beta == null) return;
    const clamp = (v: number) => Math.max(-1, Math.min(1, v));
    useStage.setState({
      tilt: { x: clamp(e.gamma / 35), y: clamp((e.beta - 45) / 35) },
    });
  });
}

type PermissionedOrientation = typeof DeviceOrientationEvent & {
  requestPermission?: () => Promise<"granted" | "denied">;
};

/** iOS only hands out tilt data after an explicit tap-triggered request. */
export function tiltNeedsPermission() {
  return (
    typeof DeviceOrientationEvent !== "undefined" &&
    typeof (DeviceOrientationEvent as PermissionedOrientation)
      .requestPermission === "function"
  );
}

export async function requestTilt() {
  try {
    const result = await (
      DeviceOrientationEvent as PermissionedOrientation
    ).requestPermission?.();
    if (result === "granted") attachTilt();
    return result === "granted";
  } catch {
    return false;
  }
}
