import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import { useEffect } from 'react';
import { flight, stationIds } from './store';

export function Driver(props: { full: boolean }) {
  useEffect(() => {
    gsap.registerPlugin(ScrollTrigger);
    const lenis = props.full ? new Lenis({ anchors: true, lerp: 0.12 }) : null;
    const tick = (time: number) => lenis?.raf(time * 1000);
    lenis?.on('scroll', () => {
      ScrollTrigger.update();
    });
    gsap.ticker.add(tick);
    const html = document.documentElement;
    const sections = stationIds
      .map((id) => document.querySelector(`#${id}`))
      .filter((el): el is HTMLElement => Boolean(el));
    const values = sections.map(() => ({ travel: 0 }));
    const ctx = gsap.context(() => {
      for (const [i, section] of sections.entries()) {
        const trigger = {
          trigger: section,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
          invalidateOnRefresh: true,
        };
        if (i === 6) {
          gsap.to(flight, { exit: 1, ease: 'none', scrollTrigger: { ...trigger, end: '+=95%' } });
          continue;
        }
        // Allow reading taller sections and scrubbing the festival before leaving.
        const progress = values[i];
        if (!progress) {
          continue;
        }
        gsap.to(progress, {
          travel: 1,
          ease: 'none',
          scrollTrigger: {
            ...trigger,
            start: 'bottom bottom',
            onUpdate: (self) => {
              flight.velocity = self.getVelocity();
            },
          },
          onUpdate: () => {
            flight.station = values.reduce((sum, v) => sum + v.travel, 0);
          },
        });
        if (i === 4 && props.full) {
          gsap.to(flight, {
            fest: 1,
            ease: 'none',
            scrollTrigger: { ...trigger, end: 'bottom bottom' },
            onUpdate: () => {
              html.style.setProperty('--fest', `${flight.fest * 100}%`);
            },
          });
        }
      }
      gsap.to('.obs-copy', {
        yPercent: 40,
        opacity: 0,
        ease: 'none',
        scrollTrigger: { trigger: '#top', start: '40% top', end: '70% top', scrub: 1 },
      });
    });
    const resize = new ResizeObserver(() => {
      ScrollTrigger.refresh();
    });
    for (const section of sections) {
      resize.observe(section);
    }
    const controls = document.querySelectorAll<HTMLElement>('[data-division]');
    function choose(e: Event) {
      if (e.currentTarget instanceof HTMLElement) {
        flight.division = Number(e.currentTarget.dataset.division);
      }
    }
    function reset() {
      flight.division = Number(
        document.querySelector<HTMLElement>('[data-division][open]')?.dataset.division ?? -1,
      );
    }
    for (const control of controls) {
      control.addEventListener('mouseenter', choose);
      control.addEventListener('focusin', choose);
      control.addEventListener('mouseleave', reset);
      control.addEventListener('focusout', reset);
    }
    return () => {
      for (const control of controls) {
        control.removeEventListener('mouseenter', choose);
        control.removeEventListener('focusin', choose);
        control.removeEventListener('mouseleave', reset);
        control.removeEventListener('focusout', reset);
      }
      resize.disconnect();
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis?.destroy();
      html.style.removeProperty('--fest');
      Object.assign(flight, { station: 0, fest: 0, exit: 0, velocity: 0, division: -1 });
    };
  }, [props.full]);
  return null;
}
