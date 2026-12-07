/**
 * Input mutable untuk Mode Pesawat Bebas (Free-Fly) agar joystick sentuh HP
 * dan keyboard WASD dapat dibaca di 60 FPS tanpa memicu re-render React.
 */
export const flightInput = {
  /** -1 (mundur) s/d +1 (maju) */
  touchForward: 0,
  /** -1 (kiri) s/d +1 (kanan) */
  touchStrafe: 0,
  /** -1 (turun) s/d +1 (naik) */
  touchVertical: 0,
  reset() {
    this.touchForward = 0;
    this.touchStrafe = 0;
    this.touchVertical = 0;
  },
};
