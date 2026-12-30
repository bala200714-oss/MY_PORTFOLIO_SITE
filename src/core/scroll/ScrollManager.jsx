import { createContext, useContext, useEffect, useRef } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const ScrollContext = createContext(null);

/**
 * Provides Lenis smooth scrolling synced to GSAP ScrollTrigger.
 * Exposes a mutable `scrollState` ref so Three.js `useFrame` reads progress at 60fps
 * with zero React re-renders.
 */
export function ScrollManager({ children, reducedMotion = false }) {
  const scrollState = useRef({
    progress: 0,
    velocity: 0,
    direction: 1,
    activeChapter: 'hero',
  });
  const lenisRef = useRef(null);

  useEffect(() => {
    if (reducedMotion) {
      const onNativeScroll = () => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        scrollState.current.progress = max > 0 ? Math.min(1, Math.max(0, window.scrollY / max)) : 0;
        ScrollTrigger.update();
      };
      window.addEventListener('scroll', onNativeScroll, { passive: true });
      return () => window.removeEventListener('scroll', onNativeScroll);
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.4,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', (e) => {
      scrollState.current.progress = e.progress ?? 0;
      scrollState.current.velocity = e.velocity ?? 0;
      scrollState.current.direction = e.direction ?? 1;
      ScrollTrigger.update();
    });

    const tick = (time) => {
      lenis.raf(time * 1000);
    };
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  return (
    <ScrollContext.Provider value={{ scrollState, lenisRef }}>
      {children}
    </ScrollContext.Provider>
  );
}

export function useScrollState() {
  const ctx = useContext(ScrollContext);
  if (!ctx) {
    throw new Error('useScrollState must be used inside <ScrollManager>');
  }
  return ctx;
}
