'use client';
import { useTranslations } from 'next-intl';
import { useRouter } from 'next/navigation';
import { useEffect, useRef, useState } from 'react';
import { flight } from './observatory/store';

export function Boot() {
  const [open, setOpen] = useState(true);
  const meter = useRef<HTMLOutputElement>(null);
  const t = useTranslations('LandingPage');
  useEffect(() => {
    if (!open) {
      return () => {
        /* No listeners installed. */
      };
    }
    const start = performance.now();
    let frame = 0;
    function close() {
      setOpen(false);
    }
    function tick(now: number) {
      const elapsed = now - start;
      const n = Math.min(100, Math.round(elapsed / 12));
      if (meter.current) {
        meter.current.value = String(n).padStart(3, '0');
        meter.current.style.setProperty('--load', String(n / 100));
      }
      if (elapsed > 2250 || (n === 100 && document.querySelector('.obs-canvas[data-ready=true]'))) {
        close();
      } else {
        frame = requestAnimationFrame(tick);
      }
    }
    frame = requestAnimationFrame(tick);
    window.addEventListener('keydown', close);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('keydown', close);
    };
  }, [open]);
  return open ? (
    <button
      type="button"
      className="obs-boot obs-label"
      aria-label={t('skip')}
      onClick={() => {
        setOpen(false);
      }}
    >
      <span aria-live="polite">{t('boot')}</span>
      <output aria-hidden="true" ref={meter}>
        000
      </output>
      {t('skip')}
    </button>
  ) : null;
}
export function Chrome() {
  const cursor = useRef<HTMLDivElement>(null);
  const iris = useRef<HTMLDivElement>(null);
  const t = useTranslations('LandingPage');
  const router = useRouter();
  useEffect(() => {
    const pointer = cursor.current;
    const overlay = iris.current;
    if (!pointer || !overlay) {
      return () => {
        /* No listeners installed. */
      };
    }
    let timer: number | undefined;
    let last: HTMLElement | null = null;
    function move(e: PointerEvent) {
      if (!pointer || e.pointerType !== 'mouse') {
        return;
      }
      const { clientX: x, clientY: y } = e;
      flight.x = (x / innerWidth) * 2 - 1;
      flight.y = (y / innerHeight) * 2 - 1;
      pointer.style.transform = `translate3d(${x}px,${y}px,0)`;
      pointer.style.opacity = '1';
      const target =
        e.target instanceof Element ? e.target.closest<HTMLElement>('a,summary,button') : null;
      pointer.toggleAttribute('data-hover', Boolean(target));
      if (last !== target) {
        last?.removeAttribute('style');
        last = target;
      }
      if (!target?.matches('.obs-btn,.obs-entry')) {
        return;
      }
      const box = target.getBoundingClientRect();
      const dx = x - box.left - box.width / 2;
      const dy = y - box.top - box.height / 2;
      if (target.matches('.obs-btn')) {
        target.style.transform = `translate(${dx * 0.06}px,${dy * 0.12}px)`;
      } else {
        target.style.setProperty('--rx', `${-dy * 0.05}deg`);
        target.style.setProperty('--ry', `${dx * 0.018}deg`);
      }
    }
    function leave() {
      if (pointer) {
        pointer.style.opacity = '0';
      }
    }
    function wipe(e: MouseEvent) {
      if (
        e.defaultPrevented ||
        e.button !== 0 ||
        e.metaKey ||
        e.ctrlKey ||
        e.shiftKey ||
        e.altKey ||
        !(e.target instanceof Element)
      ) {
        return;
      }
      const a = e.target.closest('a');
      if (
        !a ||
        a.target ||
        a.hasAttribute('download') ||
        a.origin !== location.origin ||
        a.pathname === '/'
      ) {
        return;
      }
      e.preventDefault();
      if (overlay) {
        overlay.dataset.open = '';
      }
      window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        router.push(a.pathname + a.search + a.hash);
        timer = window.setTimeout(() => {
          if (overlay) {
            delete overlay.dataset.open;
          }
        }, 1500);
      }, 480);
    }
    document.addEventListener('pointermove', move);
    document.addEventListener('pointerleave', leave);
    document.addEventListener('click', wipe, true);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', leave);
      document.removeEventListener('click', wipe, true);
    };
  }, [router]);
  return (
    <>
      <div className="obs-cursor" ref={cursor} aria-hidden="true">
        <span>{t('cursor')}</span>
      </div>
      <div ref={iris} className="obs-iris" aria-hidden="true" />
    </>
  );
}
