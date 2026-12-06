import { useEffect, useState } from 'react';

export interface DevicePerformance {
  isMobile: boolean;
  dpr: [number, number];
  particleCount: number;
  enableBloom: boolean;
}

export function useDevicePerformance(): DevicePerformance {
  const [perf, setPerf] = useState<DevicePerformance>(() => {
    if (typeof window === 'undefined') {
      return { isMobile: false, dpr: [1, 2], particleCount: 22, enableBloom: true };
    }
    const mobile = window.innerWidth < 768;
    return {
      isMobile: mobile,
      dpr: mobile ? [1, 1.5] : [1, 2],
      particleCount: mobile ? 10 : 22,
      enableBloom: !mobile,
    };
  });

  useEffect(() => {
    const onResize = () => {
      const mobile = window.innerWidth < 768;
      setPerf({
        isMobile: mobile,
        dpr: mobile ? [1, 1.5] : [1, 2],
        particleCount: mobile ? 10 : 22,
        enableBloom: !mobile,
      });
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  return perf;
}
