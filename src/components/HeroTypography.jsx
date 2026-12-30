import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const LINE_ONE = 'BALA'.split('');
const LINE_TWO = 'MURALI'.split('');

/**
 * Upgraded Animated Editorial 3D Typography for BALA MURALI.
 * - BALA: Bold solid charcoal architectural display with energetic elastic 3D letter drop-in
 * - MURALI: Sleek architectural outline with sweeping vibrant orange fill glow
 * - Orange accent block period pops in with spring overshoot
 * - Mouse-responsive 3D perspective tilt
 */
export function HeroTypography({ revealed = false, reducedMotion = false }) {
  const containerRef = useRef(null);
  const targetRef = useRef({ rx: 0, ry: 0 });
  const currentRef = useRef({ rx: 0, ry: 0 });

  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0;

    const onPointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      targetRef.current.ry = nx * 8.0;
      targetRef.current.rx = -ny * 5.2;
    };

    const tick = () => {
      const cur = currentRef.current;
      const tgt = targetRef.current;
      cur.rx += (tgt.rx - cur.rx) * 0.065;
      cur.ry += (tgt.ry - cur.ry) * 0.065;
      if (containerRef.current) {
        containerRef.current.style.transform = `perspective(1200px) rotateX(${cur.rx.toFixed(
          3
        )}deg) rotateY(${cur.ry.toFixed(3)}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    raf = requestAnimationFrame(tick);

    return () => {
      window.removeEventListener('pointermove', onPointerMove);
      cancelAnimationFrame(raf);
    };
  }, [reducedMotion]);

  const solidLetter = {
    hidden: (i) => ({
      opacity: 0,
      y: 68,
      x: -24 + i * 4,
      rotateX: -65,
      scale: 0.88,
    }),
    visible: (i) => ({
      opacity: 1,
      y: 0,
      x: 0,
      rotateX: 0,
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 150,
        damping: 16,
        mass: 0.85,
        delay: 0.1 + i * 0.065,
      },
    }),
  };

  const outlineLetter = {
    hidden: (i) => ({
      opacity: 0,
      y: 52,
      x: 24,
      rotateY: 38,
      scale: 0.9,
    }),
    visible: (i) => ({
      opacity: 1,
      y: 0,
      x: 0,
      rotateY: 0,
      scale: 1,
      transition: {
        type: 'spring',
        stiffness: 135,
        damping: 15,
        mass: 0.9,
        delay: 0.34 + i * 0.06,
      },
    }),
  };

  const dotVariant = {
    hidden: { opacity: 0, scale: 0, y: -36 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: {
        type: 'spring',
        stiffness: 260,
        damping: 14,
        delay: 0.78,
      },
    },
  };

  return (
    <div
      ref={containerRef}
      className="select-none will-change-transform"
      style={{ transformStyle: 'preserve-3d' }}
    >
      <h1 className="hero-wordmark font-display uppercase leading-[0.86] tracking-[-0.02em]">
        {/* BALA — Bold 3D solid charcoal */}
        <span className="block whitespace-nowrap">
          {LINE_ONE.map((char, idx) => (
            <motion.span
              key={`b-${idx}`}
              custom={idx}
              initial="hidden"
              animate={revealed ? 'visible' : 'hidden'}
              variants={solidLetter}
              className="hero-letter-solid inline-block"
              style={{ transformOrigin: '50% 85%' }}
            >
              {char}
            </motion.span>
          ))}
        </span>

        {/* MURALI — Sleek outlined with warm animated orange sweep */}
        <span className="mt-1 block whitespace-nowrap md:pl-[0.42em]">
          {LINE_TWO.map((char, idx) => (
            <motion.span
              key={`m-${idx}`}
              custom={idx}
              initial="hidden"
              animate={revealed ? 'visible' : 'hidden'}
              variants={outlineLetter}
              className="hero-letter-outline inline-block"
              style={{ transformOrigin: '50% 85%' }}
            >
              {char}
            </motion.span>
          ))}
          <motion.span
            initial="hidden"
            animate={revealed ? 'visible' : 'hidden'}
            variants={dotVariant}
            className="hero-accent-block ml-1 inline-block h-[0.22em] w-[0.22em] align-baseline bg-[#F15A24]"
          />
        </span>
      </h1>
    </div>
  );
}
