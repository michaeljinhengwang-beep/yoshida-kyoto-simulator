// Keep the desktop interface on laptops with both touch and a mouse.
export const mobile = typeof window !== 'undefined' && (
  matchMedia('(pointer: coarse)').matches ||
  /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent) ||
  (navigator.maxTouchPoints>1 && /Macintosh/.test(navigator.userAgent))
)
