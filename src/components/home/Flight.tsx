'use client';
import { useTranslations } from 'next-intl';
import dynamic from 'next/dynamic';
import { Component, useEffect, useState } from 'react';
import { Boot, Chrome } from './Chrome';
import { stationIds } from './observatory/store';

const Canvas = dynamic(
  async () => {
    const scene = await import('./observatory/ObservatoryCanvas');
    return scene.ObservatoryCanvas;
  },
  { ssr: false },
);
class Rescue extends Component<
  { fail: () => void; children: React.ReactNode },
  { failed: boolean }
> {
  constructor(props: { fail: () => void; children: React.ReactNode }) {
    super(props);
    this.state = { failed: false };
  }
  static getDerivedStateFromError() {
    return { failed: true };
  }
  override componentDidCatch() {
    this.props.fail();
  }
  override render(): React.ReactNode {
    return this.state.failed ? null : this.props.children;
  }
}
function tierFor(reduce: boolean) {
  const query = new URLSearchParams(location.search);
  const device: Navigator & { deviceMemory?: number; connection?: { saveData?: boolean } } =
    navigator;
  if (
    reduce ||
    query.has('poster') ||
    query.get('tier') === '1' ||
    device.connection?.saveData ||
    (device.deviceMemory ?? 8) < 4 ||
    device.hardwareConcurrency < 3
  ) {
    return 1;
  }
  const gl = document.createElement('canvas').getContext('webgl2');
  if (!gl) {
    return 1;
  }
  const renderer = gl.getExtension('WEBGL_debug_renderer_info');
  const software =
    renderer &&
    /swiftshader|llvmpipe/iu.test(String(gl.getParameter(renderer.UNMASKED_RENDERER_WEBGL)));
  gl.getExtension('WEBGL_lose_context')?.loseContext();
  if (query.has('capture') || query.get('tier') === '3') {
    return 3;
  }
  if (software) {
    return 1;
  }
  return window.innerWidth <= 900 || device.hardwareConcurrency <= 4 || query.get('tier') === '2'
    ? 2
    : 3;
}
export function Flight() {
  const [tier, setTier] = useState(1);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const t = useTranslations('LandingPage');
  useEffect(() => {
    const html = document.documentElement;
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    function resolve() {
      const level = failed ? 1 : tierFor(media.matches);
      html.dataset.tier = String(level);
      setTier(level);
      setReady(false);
    }
    resolve();
    media.addEventListener('change', resolve);
    html.dataset.route = 'home';
    return () => {
      delete html.dataset.route;
      delete html.dataset.tier;
      media.removeEventListener('change', resolve);
    };
  }, [failed]);
  useEffect(() => {
    const rail = document.querySelectorAll('.obs-rail a');
    const sections = stationIds.map((id) => document.querySelector(`#${id}`));
    const html = document.documentElement;
    function update() {
      const frac = window.scrollY / Math.max(1, html.scrollHeight - innerHeight);
      html.style.setProperty('--progress', String(frac));
      html.toggleAttribute('data-scrolled', scrollY > 20);
      const percent = document.querySelector('.obs-percent');
      if (percent) {
        percent.textContent = `${Math.round(frac * 100)}%`;
      }
      const active = sections.findLastIndex(
        (el) => el && el.getBoundingClientRect().top < innerHeight * 0.52,
      );
      for (const [i, a] of rail.entries()) {
        a.setAttribute('aria-current', String(i === active));
      }
    }
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('resize', update);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('resize', update);
      delete html.dataset.scrolled;
      html.style.removeProperty('--progress');
    };
  }, []);
  return (
    <>
      {tier > 1 && !location.search.includes('capture=1') && (
        <>
          <Boot />
          <Chrome />
        </>
      )}
      {tier > 1 && (
        <Rescue
          fail={() => {
            setFailed(true);
          }}
        >
          <div className="obs-canvas" aria-hidden="true" data-ready={ready}>
            <Canvas
              full={tier === 3}
              capture={location.search.includes('capture=1')}
              ready={() => {
                setReady(true);
              }}
              lost={() => {
                setFailed(true);
              }}
            />
          </div>
        </Rescue>
      )}
      {failed && (
        <button
          type="button"
          className="obs-reload"
          onClick={() => {
            location.reload();
          }}
        >
          {t('reload')}
        </button>
      )}
      <nav className="obs-rail" aria-label={t('stations')}>
        {stationIds.map((id) => (
          <a href={`#${id}`} key={id} aria-label={t(`station_${id}`)}>
            <span>{t(`station_${id}`)}</span>
          </a>
        ))}
        <small className="obs-percent">0%</small>
      </nav>
    </>
  );
}
