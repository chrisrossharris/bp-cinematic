import Lenis from 'lenis';
import Swup from 'swup';
import SwupBodyClassPlugin from '@swup/body-class-plugin';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Flip } from 'gsap/Flip';

gsap.registerPlugin(ScrollTrigger, Flip);

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

let lenis: Lenis | null = null;
let swup: Swup | null = null;
let rafId = 0;
const signalState = {
  topX: Number(sessionStorage.getItem('bp.signal.topX') ?? '0'),
  bottomX: Number(sessionStorage.getItem('bp.signal.bottomX') ?? '0')
};

function emitIntroReady() {
  window.dispatchEvent(new Event('bp:intro-ready'));
}

function initPreloader() {
  const preloader = document.getElementById('preloader');
  if (!preloader) return;

  if (prefersReducedMotion) {
    preloader.remove();
    emitIntroReady();
    return;
  }

  const count = preloader.querySelector<HTMLElement>('[data-preloader-count]');
  const tagline = preloader.querySelector<HTMLElement>('[data-preloader-tagline]');
  const thumbs = Array.from(preloader.querySelectorAll<HTMLElement>('.preloader-thumb'));
  const thumbVideos = Array.from(preloader.querySelectorAll<HTMLVideoElement>('[data-preload-thumb]'));
  if (!count || !tagline) return;

  thumbVideos.forEach((video) => {
    const offset = Number(video.dataset.offset ?? '0');
    const seekThenPlay = () => {
      if (Number.isFinite(offset) && offset > 0) {
        video.currentTime = Math.min(offset, Math.max(0, video.duration - 0.2));
      }
      video.play().catch(() => undefined);
    };

    if (video.readyState >= 1) {
      seekThenPlay();
    } else {
      video.addEventListener('loadedmetadata', seekThenPlay, { once: true });
    }
  });

  gsap.set(thumbs, { y: 26, autoAlpha: 0 });
  gsap.set(tagline, { y: 20, autoAlpha: 0 });

  const meter = { value: 0 };
  const tl = gsap.timeline();

  tl.to(meter, {
    value: 99,
    duration: 1.05,
    ease: 'power2.out',
    onUpdate: () => {
      count.textContent = String(Math.round(meter.value)).padStart(2, '0');
    }
  })
    .to(count, { autoAlpha: 1, duration: 0.16 }, 0)
    .to(thumbs, { autoAlpha: 1, y: 0, stagger: 0.08, duration: 0.55, ease: 'power2.out' }, 0.16)
    .to(count, { autoAlpha: 0, y: -10, duration: 0.42, ease: 'power2.in' }, 0.96)
    .to(tagline, { autoAlpha: 1, y: 0, duration: 0.68, ease: 'power2.out' }, 1.02)
    .to(tagline, { autoAlpha: 0, y: -8, duration: 0.35, ease: 'power2.in' }, 1.72)
    .to(preloader, {
      opacity: 0,
      duration: 0.45,
      delay: 0.12,
      onComplete: () => {
        preloader.remove();
        emitIntroReady();
      }
    });
}

function initLenis() {
  if (prefersReducedMotion) return;

  lenis = new Lenis({
    duration: 1.1,
    smoothWheel: true,
    wheelMultiplier: 0.95,
    touchMultiplier: 1.25
  });

  const raf = (time: number) => {
    lenis?.raf(time);
    rafId = requestAnimationFrame(raf);
  };

  rafId = requestAnimationFrame(raf);
}

function initReveals() {
  if (prefersReducedMotion) return;

  gsap.utils.toArray<HTMLElement>('[data-reveal]').forEach((item) => {
    gsap.to(item, {
      opacity: 1,
      y: 0,
      duration: 0.8,
      ease: 'power2.out',
      scrollTrigger: {
        trigger: item,
        start: 'top 88%'
      }
    });
  });
}

function initSignalLines() {
  const top = document.querySelector<HTMLElement>('.signal-line-top');
  const bottom = document.querySelector<HTMLElement>('.signal-line-bottom');
  if (!top || !bottom) return;

  gsap.set(top, { x: signalState.topX });
  gsap.set(bottom, { x: signalState.bottomX });

  if (prefersReducedMotion) return;

  let lastY = window.scrollY;

  const updateLines = () => {
    const currentY = window.scrollY;
    const velocity = (currentY - lastY) * 0.85;

    signalState.topX += velocity;
    signalState.bottomX -= velocity;

    gsap.to(top, { x: signalState.topX, duration: 0.3, ease: 'power3.out' });
    gsap.to(bottom, { x: signalState.bottomX, duration: 0.3, ease: 'power3.out' });

    lastY = currentY;
    sessionStorage.setItem('bp.signal.topX', String(signalState.topX));
    sessionStorage.setItem('bp.signal.bottomX', String(signalState.bottomX));
  };

  window.addEventListener('scroll', updateLines, { passive: true });
}

function initHeroFilm() {
  const introSection = document.querySelector<HTMLElement>('[data-split-intro]');
  const heroFilm = document.querySelector<HTMLElement>('[data-hero-film]');
  const heroMedia = document.querySelector<HTMLVideoElement>('[data-hero-media]');
  const topShutter = document.querySelector<HTMLElement>('[data-intro-shutter-top]');
  const bottomShutter = document.querySelector<HTMLElement>('[data-intro-shutter-bottom]');
  const seam = document.querySelector<HTMLElement>('[data-intro-seam]');
  const thumbTop = document.querySelector<HTMLElement>('[data-intro-thumb-top]');
  const thumbBottom = document.querySelector<HTMLElement>('[data-intro-thumb-bottom]');
  const thumbVideos = Array.from(document.querySelectorAll<HTMLVideoElement>('[data-intro-thumb-media]'));
  const leftLine = document.querySelector<HTMLElement>('[data-intro-left]');
  const rightLine = document.querySelector<HTMLElement>('[data-intro-right]');
  const textBlocks = Array.from(document.querySelectorAll<HTMLElement>('[data-intro-text]'));

  if (!introSection || !heroFilm || !heroMedia || !topShutter || !bottomShutter || !seam || !leftLine || !rightLine) {
    return;
  }

  const setOpenedState = () => {
    gsap.set([topShutter, bottomShutter], { yPercent: (i) => (i === 0 ? -102 : 102) });
    gsap.set(seam, { autoAlpha: 0 });
    gsap.set(heroMedia, { scale: 1 });
    gsap.set([leftLine, rightLine, ...textBlocks, thumbTop, thumbBottom], { autoAlpha: 1, y: 0, x: 0 });
  };

  const runSplitReveal = () => {
    heroMedia.play().catch(() => undefined);
    thumbVideos.forEach((video) => {
      const offset = Number(video.dataset.offset ?? '0');
      const seekThenPlay = () => {
        if (Number.isFinite(offset) && offset > 0) {
          video.currentTime = Math.min(offset, Math.max(0, video.duration - 0.2));
        }
        video.play().catch(() => undefined);
      };

      if (video.readyState >= 1) {
        seekThenPlay();
      } else {
        video.addEventListener('loadedmetadata', seekThenPlay, { once: true });
      }
    });

    if (prefersReducedMotion) {
      setOpenedState();
      return;
    }

    gsap.set([leftLine, ...textBlocks], { autoAlpha: 0, x: -32 });
    gsap.set(rightLine, { autoAlpha: 0, x: 32 });
    gsap.set(thumbTop, { autoAlpha: 0, y: 90 });
    gsap.set(thumbBottom, { autoAlpha: 0, y: -90 });

    const tl = gsap.timeline({
      onComplete: () => sessionStorage.setItem('bp.intro.played', '1')
    });

    tl.to(
      [topShutter, bottomShutter],
      {
        yPercent: (i) => (i === 0 ? -102 : 102),
        duration: 1.15,
        ease: 'power4.inOut'
      },
      0
    )
      .to(seam, { autoAlpha: 0, duration: 0.35 }, 0.12)
      .fromTo(heroMedia, { scale: 1.18 }, { scale: 1, duration: 1.35, ease: 'power3.out' }, 0.02)
      .to([leftLine, ...textBlocks], { autoAlpha: 1, x: 0, duration: 0.8, stagger: 0.05, ease: 'power2.out' }, 0.6)
      .to(rightLine, { autoAlpha: 1, x: 0, duration: 0.85, ease: 'power2.out' }, 0.72)
      .to(thumbTop, { autoAlpha: 1, y: 0, duration: 0.72, ease: 'power2.out' }, 0.56)
      .to(thumbBottom, { autoAlpha: 1, y: 0, duration: 0.72, ease: 'power2.out' }, 0.62);
  };

  if (sessionStorage.getItem('bp.intro.played') === '1') {
    setOpenedState();
  } else {
    const preloader = document.getElementById('preloader');
    if (preloader) {
      window.addEventListener('bp:intro-ready', runSplitReveal, { once: true });
    } else {
      runSplitReveal();
    }
  }

  if (!prefersReducedMotion) {
    gsap.to(heroMedia, {
      scale: 1.1,
      ease: 'none',
      scrollTrigger: {
        trigger: introSection,
        start: 'top top',
        end: 'bottom top',
        scrub: true
      }
    });
  }
}

function initVideoScrollEffects() {
  const sections = Array.from(document.querySelectorAll<HTMLElement>('[data-video-scroll]'));
  if (sections.length === 0) return;

  sections.forEach((section) => {
    const track = section.querySelector<HTMLElement>('[data-video-track]');
    const stages = Array.from(section.querySelectorAll<HTMLElement>('[data-vs-stage]'));
    const markers = Array.from(section.querySelectorAll<HTMLElement>('[data-vs-marker]'));
    const video = section.querySelector<HTMLVideoElement>('[data-vs-media]');

    if (!track || stages.length === 0) return;

    const setActive = (rawIndex: number) => {
      const current = Math.round(rawIndex);

      stages.forEach((stage, i) => {
        const distance = Math.abs(i - rawIndex);
        const opacity = gsap.utils.clamp(0, 1, 1 - distance * 1.15);

        gsap.set(stage, {
          autoAlpha: opacity,
          y: distance * 18
        });

        stage.classList.toggle('is-active', i === current);
      });

      markers.forEach((marker, i) => {
        marker.classList.toggle('is-current', i === current);
      });
    };

    setActive(0);

    if (video) {
      video.play().catch(() => undefined);
    }

    if (prefersReducedMotion) {
      return;
    }

    if (video) {
      gsap.to(video, {
        scale: 1.18,
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top top',
          end: () => `+=${window.innerHeight * 2}`,
          scrub: true
        }
      });
    }

    ScrollTrigger.create({
      trigger: section,
      start: 'top top',
      end: () => `+=${window.innerHeight * (stages.length * 0.95)}`,
      pin: section.querySelector('.video-sticky'),
      scrub: 1,
      anticipatePin: 1,
      onUpdate: (self) => {
        const raw = self.progress * (stages.length - 1);
        setActive(raw);
      }
    });
  });
}

function initFrameworkPillars() {
  const group = document.querySelector<HTMLElement>('[data-pillars]');
  if (!group) return;

  const cards = Array.from(group.querySelectorAll<HTMLElement>('[data-pillar]'));
  if (cards.length === 0) return;

  cards.forEach((card) => {
    const button = card.querySelector<HTMLButtonElement>('button[data-toggle]');
    if (!button) return;

    button.addEventListener('click', () => {
      const state = Flip.getState(cards);
      const wasOpen = card.dataset.open === 'true';

      cards.forEach((other) => {
        other.dataset.open = 'false';
        other.querySelector<HTMLElement>('[data-body]')?.classList.add('hidden');
      });

      if (!wasOpen) {
        card.dataset.open = 'true';
        card.querySelector<HTMLElement>('[data-body]')?.classList.remove('hidden');
      }

      if (!prefersReducedMotion) {
        Flip.from(state, {
          duration: 0.45,
          ease: 'power2.out',
          absolute: false,
          nested: true
        });
      }
    });
  });
}

function initSwup() {
  if (swup) return;

  swup = new Swup({
    plugins: [new SwupBodyClassPlugin()],
    animationSelector: '[class*="transition-"]',
    linkSelector: 'a[href]:not([data-no-swup])'
  });

  swup.hooks.on('visit:start', () => {
    if (prefersReducedMotion) return;
    gsap.to('#swup', { opacity: 0.15, y: 18, duration: 0.32, ease: 'power2.in' });
  });

  swup.hooks.on('content:replace', () => {
    ScrollTrigger.getAll().forEach((trigger) => trigger.kill());
    requestAnimationFrame(() => {
      initHeroFilm();
      initReveals();
      initVideoScrollEffects();
      initFrameworkPillars();
      gsap.fromTo('#swup', { opacity: 0, y: 16 }, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out' });
    });
  });
}

function bootstrap() {
  initPreloader();
  initLenis();
  initSignalLines();
  initHeroFilm();
  initReveals();
  initVideoScrollEffects();
  initFrameworkPillars();
  initSwup();
}

bootstrap();

window.addEventListener('beforeunload', () => {
  if (rafId) cancelAnimationFrame(rafId);
  lenis?.destroy();
});
