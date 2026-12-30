import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { PROFILE } from './config/worldConfig';
import { useDeviceTier } from './core/performance/useDeviceTier';
import { ScrollManager, useScrollState } from './core/scroll/ScrollManager';
import { Preloader } from './components/Preloader';
import { PortraitCutout } from './components/PortraitCutout';
import { PortfolioNavigation, PortfolioSections } from './components/PortfolioSections';

const MARQUEE_ITEMS = ['BALA MURALI', 'BALA MURALI', 'BALA MURALI', 'BALA MURALI'];

function HeroStage({ deviceTier, revealed }) {
  const portraitRef = useRef(null);
  const marqueeTrackRef = useRef(null);
  const { scrollState } = useScrollState();

  useEffect(() => {
    if (deviceTier.reducedMotion) return;

    let raf = 0;
    let tx = 0;
    let ty = 0;
    let px = 0;
    let py = 0;

    const onMove = (e) => {
      tx = (e.clientX / window.innerWidth - 0.5) * 2;
      ty = (e.clientY / window.innerHeight - 0.5) * 2;
    };

    const tick = () => {
      px += (tx - px) * 0.055;
      py += (ty - py) * 0.055;
      const p = scrollState.current.progress;

      if (portraitRef.current) {
        const moveX = px * 14;
        const moveY = py * 8 - p * 40;
        const scale = 1 + Math.min(p * 0.08, 0.06);
        portraitRef.current.style.transform = `translate3d(-50%, 0, 0) translate3d(${moveX.toFixed(
          2
        )}px, ${moveY.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      }

      if (marqueeTrackRef.current) {
        const skew = px * -3.2;
        const driftY = p * -50 + py * -10;
        marqueeTrackRef.current.style.transform = `translate3d(0, ${driftY.toFixed(
          2
        )}px, 0) skewX(${skew.toFixed(2)}deg)`;
      }

      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onMove);
      cancelAnimationFrame(raf);
    };
  }, [deviceTier.reducedMotion, scrollState]);

  return (
    <section
      id="home"
      aria-label="Bala Murali"
      className="hero-poster-bg relative flex h-screen w-full items-end justify-center overflow-hidden"
    >
      <div
        aria-hidden="true"
        className="hero-architectural-grid pointer-events-none absolute inset-0 z-[1]"
      />
      <div
        aria-hidden="true"
        className="hero-light-beam pointer-events-none absolute inset-0 z-[1]"
      />

      {/* OVERSIZED KINETIC ORANGE MARQUEE NAME — BEHIND PORTRAIT */}
      <div
        ref={marqueeTrackRef}
        className="pointer-events-none absolute inset-x-0 bottom-[6vh] z-[2] overflow-hidden will-change-transform md:bottom-[7vh]"
        aria-hidden="true"
      >
        <motion.div
          initial={{ opacity: 0, y: 70 }}
          animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: 70 }}
          transition={{ duration: 0.9, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
          className="hero-marquee-track flex w-max items-center"
        >
          {MARQUEE_ITEMS.map((text, idx) => (
            <span
              key={`m1-${idx}`}
              className="hero-marquee-word font-display uppercase"
            >
              {text}
              <span className="hero-marquee-sep mx-8 inline-block md:mx-14">✦</span>
            </span>
          ))}
        </motion.div>
      </div>

      {/* Secondary ghosted reverse outline marquee */}
      <div
        className="pointer-events-none absolute inset-x-0 top-[14vh] z-[2] overflow-hidden md:top-[16vh]"
        aria-hidden="true"
      >
        <motion.div
          initial={{ opacity: 0, y: -30 }}
          animate={revealed ? { opacity: 1, y: 0 } : { opacity: 0, y: -30 }}
          transition={{ duration: 0.95, delay: 0.16, ease: [0.16, 1, 0.3, 1] }}
          className="hero-marquee-track-reverse flex w-max items-center"
        >
          {MARQUEE_ITEMS.map((text, idx) => (
            <span
              key={`m2-${idx}`}
              className="hero-marquee-ghost font-display uppercase"
            >
              {text}
              <span className="mx-10 inline-block md:mx-16">·</span>
            </span>
          ))}
        </motion.div>
      </div>

      <h1 className="sr-only">Bala Murali</h1>

      {/* CRISP WATERMARK-FREE CUTOUT PORTRAIT — CENTERED IN FRONT (Silky Smooth Arrival) */}
      <motion.div
        ref={portraitRef}
        initial={{ opacity: 0, y: 38, scale: 0.985 }}
        animate={
          revealed
            ? { opacity: 1, y: 0, scale: 1 }
            : { opacity: 0, y: 38, scale: 0.985 }
        }
        transition={{ duration: 1.15, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        className="pointer-events-none absolute bottom-0 left-1/2 z-[4] flex -translate-x-1/2 items-end justify-center will-change-transform"
      >
        <PortraitCutout
          src={PROFILE.portraitHq}
          className="hero-cutout-img h-[66vh] w-auto max-w-none sm:h-[78vh] md:h-[94vh]"
        />
      </motion.div>
    </section>
  );
}

export default function App() {
  const deviceTier = useDeviceTier();
  const [showLoader, setShowLoader] = useState(true);
  const [revealed, setRevealed] = useState(false);

  // Pre-decode portrait PNG immediately during the BM loader so hero reveal has ZERO frame hitch!
  useEffect(() => {
    const img = new Image();
    img.src = PROFILE.portraitHq;
    img.decode?.().catch(() => {});
  }, []);

  const handleReadyToReveal = useCallback(() => {
    setRevealed(true);
  }, []);

  const handleLoaderComplete = useCallback(() => {
    setShowLoader(false);
  }, []);

  return (
    <ScrollManager reducedMotion={deviceTier.reducedMotion}>
      <main className="relative bg-[#F7F5EF]">
        <PortfolioNavigation revealed={revealed} />
        <HeroStage deviceTier={deviceTier} revealed={revealed} />
        {/* Defer heavy below-the-fold WebGL canvases until BM preloader clears -> instant 60fps startup! */}
        {!showLoader && <PortfolioSections />}

        {showLoader && (
          <Preloader
            onReadyToReveal={handleReadyToReveal}
            onComplete={handleLoaderComplete}
            reducedMotion={deviceTier.reducedMotion}
            isMobile={deviceTier.tier === 'mobile'}
          />
        )}
      </main>
    </ScrollManager>
  );
}
