import { useEffect, useState } from 'react';

function computeTier() {
  if (typeof window === 'undefined') {
    return {
      tier: 'desktop',
      dpr: [1, 1.75],
      shadowMapSize: 2048,
      textureSize: 512,
      enableTransmission: true,
      particleBudget: 1200,
      reducedMotion: false,
    };
  }

  const width = window.innerWidth;
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const memory = navigator.deviceMemory || 8;
  const cores = navigator.hardwareConcurrency || 8;

  if (width < 768 || memory <= 4 || cores <= 4) {
    return {
      tier: 'mobile',
      dpr: [1, 1.25],
      shadowMapSize: 1024,
      textureSize: 256,
      enableTransmission: false,
      particleBudget: 450,
      reducedMotion,
    };
  }

  if (width < 1180) {
    return {
      tier: 'tablet',
      dpr: [1, 1.5],
      shadowMapSize: 1536,
      textureSize: 512,
      enableTransmission: true,
      particleBudget: 800,
      reducedMotion,
    };
  }

  return {
    tier: 'desktop',
    dpr: [1, 1.85],
    shadowMapSize: 2048,
    textureSize: 512,
    enableTransmission: true,
    particleBudget: 1400,
    reducedMotion,
  };
}

export function useDeviceTier() {
  const [config, setConfig] = useState(computeTier);

  useEffect(() => {
    const onResize = () => setConfig(computeTier());
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    mq.addEventListener?.('change', onResize);
    window.addEventListener('resize', onResize, { passive: true });
    return () => {
      mq.removeEventListener?.('change', onResize);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return config;
}
