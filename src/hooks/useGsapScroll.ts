import { useEffect } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

let lenisInstance: Lenis | null = null;

export const getLenis = (): Lenis | null => lenisInstance;

export const useGsapScroll = (viewKey?: string) => {
  // 1. Initialize Lenis smooth scrolling once and sync with GSAP ScrollTrigger
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    const lenis = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.95,
      touchMultiplier: 1.15,
      prevent: () => document.body.style.overflow === 'hidden',
    });

    lenisInstance = lenis;
    lenis.on('scroll', ScrollTrigger.update);

    const tick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    // Smooth anchor navigation using Lenis
    const handleAnchorClick = (e: MouseEvent) => {
      const target = (e.target as HTMLElement).closest('a');
      if (!target) return;

      const href = target.getAttribute('href');
      if (href && href.startsWith('#') && href.length > 1) {
        const targetElement = document.querySelector(href);
        if (targetElement) {
          e.preventDefault();
          lenis.scrollTo(targetElement as HTMLElement, { offset: -85 });
        }
      }
    };

    document.addEventListener('click', handleAnchorClick);

    return () => {
      document.removeEventListener('click', handleAnchorClick);
      gsap.ticker.remove(tick);
      lenis.destroy();
      if (lenisInstance === lenis) {
        lenisInstance = null;
      }
    };
  }, []);

  // 2. GSAP ScrollTrigger section & card reveals (replays on every scroll in/out)
  useEffect(() => {
    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReducedMotion) return;

    let ctx: gsap.Context | null = null;

    const animateIn = (targets: gsap.TweenTarget, duration = 0.55, stagger = 0) => {
      gsap.to(targets, {
        opacity: 1,
        y: 0,
        duration,
        stagger,
        ease: 'power3.out',
        clearProps: 'transform',
        overwrite: 'auto',
      });
    };

    const resetOffscreen = (targets: gsap.TweenTarget, yOffset: number) => {
      gsap.set(targets, { opacity: 0, y: yOffset, overwrite: 'auto' });
    };

    const setupAnimations = () => {
      ctx?.revert();
      ctx = gsap.context(() => {
        const foldY = window.innerHeight * 0.95;

        // Hero background subtle scroll parallax
        const heroBg = document.querySelector('.gsap-hero-bg');
        if (heroBg) {
          gsap.to(heroBg, {
            yPercent: 10,
            ease: 'none',
            scrollTrigger: {
              trigger: '.gsap-hero-section',
              start: 'top top',
              end: 'bottom top',
              scrub: 1.1,
            },
          });
        }

        // Section headers smooth entrance on every scroll into view
        gsap.utils.toArray<HTMLElement>('.gsap-section-header').forEach((header) => {
          if (header.getBoundingClientRect().top >= foldY) {
            resetOffscreen(header, 20);
          }
          ScrollTrigger.create({
            trigger: header,
            start: 'top 90%',
            end: 'bottom 8%',
            onEnter: () => animateIn(header, 0.6),
            onEnterBack: () => animateIn(header, 0.6),
            onLeave: () => resetOffscreen(header, -16),
            onLeaveBack: () => resetOffscreen(header, 20),
          });
        });

        // Category cards staggered pop-in on every scroll into view
        const categoryCards = gsap.utils.toArray<HTMLElement>('#categories .gsap-category-card');
        if (categoryCards.length > 0) {
          if (categoryCards[0].getBoundingClientRect().top >= foldY) {
            resetOffscreen(categoryCards, 24);
          }
          ScrollTrigger.create({
            trigger: '#categories',
            start: 'top 88%',
            end: 'bottom 10%',
            onEnter: () => animateIn(categoryCards, 0.55, 0.04),
            onEnterBack: () => animateIn(categoryCards, 0.55, 0.03),
            onLeave: () => resetOffscreen(categoryCards, -18),
            onLeaveBack: () => resetOffscreen(categoryCards, 24),
          });
        }

        // Homepage shelf product cards (scoped to shelves so ShopCataloguePage keeps its Framer Motion)
        const shelfCards = gsap.utils.toArray<HTMLElement>(
          '#fresh-picks .gsap-product-card, #bakery-dairy .gsap-product-card, #most-selling .gsap-product-card, #pantry .gsap-product-card'
        );
        if (shelfCards.length > 0) {
          shelfCards.forEach((el) => {
            if (el.getBoundingClientRect().top >= foldY) {
              resetOffscreen(el, 24);
            }
          });
          ScrollTrigger.batch(shelfCards, {
            start: 'top 90%',
            end: 'bottom 8%',
            onEnter: (batch) => animateIn(batch, 0.55, 0.05),
            onEnterBack: (batch) => animateIn(batch, 0.55, 0.04),
            onLeave: (batch) => resetOffscreen(batch, -18),
            onLeaveBack: (batch) => resetOffscreen(batch, 24),
          });
        }

        // Farm Fresh Banner reveal + inner image parallax
        const farmBanner = document.querySelector('.gsap-farm-banner');
        if (farmBanner) {
          if (farmBanner.getBoundingClientRect().top >= foldY) {
            resetOffscreen(farmBanner, 28);
          }
          ScrollTrigger.create({
            trigger: farmBanner,
            start: 'top 88%',
            end: 'bottom 10%',
            onEnter: () => animateIn(farmBanner, 0.7),
            onEnterBack: () => animateIn(farmBanner, 0.7),
            onLeave: () => resetOffscreen(farmBanner, -20),
            onLeaveBack: () => resetOffscreen(farmBanner, 28),
          });

          const farmImg = farmBanner.querySelector('.gsap-farm-img');
          if (farmImg) {
            gsap.to(farmImg, {
              yPercent: 8,
              ease: 'none',
              scrollTrigger: {
                trigger: farmBanner,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1,
              },
            });
          }
        }

        // 3 Promo Cards staggered reveal on every scroll into view
        const promoCards = gsap.utils.toArray<HTMLElement>('#promotions .gsap-promo-card');
        if (promoCards.length > 0) {
          if (promoCards[0].getBoundingClientRect().top >= foldY) {
            resetOffscreen(promoCards, 30);
          }
          ScrollTrigger.create({
            trigger: '#promotions',
            start: 'top 88%',
            end: 'bottom 10%',
            onEnter: () => animateIn(promoCards, 0.65, 0.1),
            onEnterBack: () => animateIn(promoCards, 0.65, 0.08),
            onLeave: () => resetOffscreen(promoCards, -20),
            onLeaveBack: () => resetOffscreen(promoCards, 30),
          });
        }
      });

      ScrollTrigger.refresh();
    };

    const rafId = requestAnimationFrame(setupAnimations);
    const refreshTimer = setTimeout(() => ScrollTrigger.refresh(), 500);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(refreshTimer);
      ctx?.revert();
    };
  }, [viewKey]);
};
