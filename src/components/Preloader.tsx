import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCms } from '../cms/CmsProvider';

/**
 * Minimal brand loading screen. Stays until CMS content has loaded at least once;
 * repeat visits use cached copy and play only the brief entrance & hairline sweep.
 */
export const Preloader: React.FC = () => {
  const cms = useCms();
  const [progress, setProgress] = useState(0);
  const [animDone, setAnimDone] = useState(false);
  const [isDone, setIsDone] = useState(false);
  const [isRendered, setIsRendered] = useState(true);
  const ready = cms.status === 'ready';

  useEffect(() => {
    const startTime = Date.now();
    const duration = 600;
    const interval = setInterval(() => {
      const raw = Math.min(100, Math.round(((Date.now() - startTime) / duration) * 100));
      const t = raw / 100;
      setProgress(Math.round((1 - Math.pow(1 - t, 3)) * 100));
      if (raw >= 100) {
        clearInterval(interval);
        setAnimDone(true);
      }
    }, 20);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!animDone || !ready) return;
    const a = setTimeout(() => setIsDone(true), 100);
    const b = setTimeout(() => setIsRendered(false), 700);
    return () => {
      clearTimeout(a);
      clearTimeout(b);
    };
  }, [animDone, ready]);

  const handleSkip = () => {
    if (!ready) return;
    setIsDone(true);
    setTimeout(() => setIsRendered(false), 300);
  };

  if (!isRendered) return null;

  return (
    <AnimatePresence>
      {!isDone && (
        <motion.div
          key="preloader-overlay"
          initial={{ opacity: 1 }}
          exit={{
            opacity: 0,
            y: -16,
            transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
          }}
          onClick={handleSkip}
          className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-white text-[#18181B] cursor-pointer select-none overflow-hidden"
          aria-label={ready ? cms.t('global.common.loading') : 'Loading'}
          role="status"
        >
          {/* Whisper-soft warm ambient glow */}
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_rgba(245,209,3,0.07)_0%,_transparent_55%)] pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center px-6">
            {ready && (
              <motion.div
                initial={{ opacity: 0, scale: 0.96, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                className="mb-7"
              >
                <img
                  src="/varam-logo-main.jpg"
                  alt="Varam Foods"
                  className="w-44 sm:w-52 h-auto object-contain rounded-xl shadow-sm"
                />
              </motion.div>
            )}

            {cms.status === 'error' ? (
              <div className="flex flex-col items-center gap-3 text-sm text-stone-600 text-center max-w-xs" role="alert">
                <p>We can&apos;t load the shop right now. Please check your connection.</p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    void cms.reload();
                  }}
                  className="px-5 py-2 rounded-full bg-[#F7D046] hover:bg-[#ECC024] text-[#18181B] font-bold text-xs cursor-pointer transition-colors"
                >
                  Try again
                </button>
              </div>
            ) : (
              <div className="w-32 sm:w-40 h-[2px] bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                  className="h-full bg-gradient-to-r from-[#18181B] via-[#B45309] to-[#F7D046] rounded-full"
                  style={{ width: `${ready ? progress : Math.min(progress, 88)}%` }}
                  transition={{ ease: 'linear' }}
                />
              </div>
            )}
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
