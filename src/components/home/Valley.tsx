'use client';

import { useTranslations } from 'next-intl';
import { useState, useSyncExternalStore } from 'react';

// The preview can display the scene before React has attached its handlers.
const subscribe = () => () => {
  // The hydration snapshot has no external listener to release.
};

function Flock() {
  return (
    <div className="sky-flock" aria-hidden="true">
      <i />
      <i />
      <i />
    </div>
  );
}

export function Valley(props: { children: React.ReactNode }) {
  const t = useTranslations('LandingPage');
  const ready = useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
  const [night, setNight] = useState(false);
  const [paused, setPaused] = useState(false);
  const [flying, setFlying] = useState(false);
  const lightLabel = t(night ? 'sky_day' : 'sky_night');
  const motionLabel = t(paused ? 'sky_play' : 'sky_pause');
  function toggleLight() {
    setNight(!night);
  }
  return (
    <section id="top" className="valley" data-night={night} data-paused={paused}>
      <div className="sky-air" aria-hidden="true">
        <i />
        <i />
        <i />
        <i />
        <i />
        <i />
        <Flock />
        <Flock />
      </div>
      <div className="sky-copy">{props.children}</div>
      <div className="sky-world">
        <div className="sky-peaks" />
        <div className="sky-lab">
          <button
            disabled={!ready}
            type="button"
            className="sky-scope"
            aria-label={lightLabel}
            title={lightLabel}
            onClick={toggleLight}
          />
          <button
            disabled={!ready}
            type="button"
            className="sky-launch"
            aria-label={t('sky_launch')}
            title={t('sky_launch')}
            data-flying={flying}
            onClick={() => {
              setFlying(true);
            }}
          >
            <span
              onAnimationEnd={(event) => {
                if (event.animationName !== 'blast') {
                  setFlying(false);
                }
              }}
            />
          </button>
        </div>
        <div className="sky-meadow" />
      </div>
      <div className="sky-controls">
        <button
          disabled={!ready}
          type="button"
          title={lightLabel}
          aria-label={lightLabel}
          onClick={toggleLight}
        >
          <svg
            aria-hidden="true"
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            {night ? (
              <>
                <circle cx="12" cy="12" r="4" />
                <path d="M12 1v4m0 14v4M1 12h4m14 0h4M4 4l3 3m10 10 3 3M4 20l3-3M17 7l3-3" />
              </>
            ) : (
              <path d="M20.9 14A9 9 0 0 1 10 3a9 9 0 1 0 10.9 11Z" />
            )}
          </svg>
        </button>
        <button
          disabled={!ready}
          type="button"
          title={motionLabel}
          aria-label={motionLabel}
          onClick={() => {
            setPaused(!paused);
          }}
        >
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
            <path d={paused ? 'M6 3 21 12 6 21Z' : 'M6 4h4v16H6zM14 4h4v16h-4z'} />
          </svg>
        </button>
      </div>
    </section>
  );
}
