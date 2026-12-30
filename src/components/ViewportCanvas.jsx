import { useEffect, useRef, useState } from 'react';

/**
 * Only mounts heavy 3D WebGL <Canvas> children when scrolled near the viewport.
 * Eliminates simultaneous multi-canvas GPU contention -> locked silky 60fps scrolling!
 */
export function ViewportCanvas({ children, minHeight = 520, rootMargin = '280px 0px', className = '' }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          setVisible(entry.isIntersecting);
        });
      },
      { rootMargin, threshold: 0.01 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [rootMargin]);

  return (
    <div ref={ref} className={className} style={{ minHeight }}>
      {visible ? children : null}
    </div>
  );
}
