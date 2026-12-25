// Veydelevka Car Wash — Main Script
// Premium dark theme with magnetic buttons and 3D tilt effects

(() => {
  'use strict';

  // ========================================
  // Menu tab switching logic - INSTANT, no delays
  // ========================================
  const initMenuTabs = () => {
    const menuTabs = document.querySelectorAll('.menu__tab');
    const menuContentPanels = document.querySelectorAll('.menu__content');

    if (!menuTabs.length || !menuContentPanels.length) return;

    // Force proper initial state - ensure only coffee is visible
    menuTabs.forEach(tab => tab.classList.remove('menu__tab--active'));
    menuContentPanels.forEach(panel => {
      panel.classList.remove('menu__content--active');
      panel.style.display = 'none';
    });

    // Activate coffee tab
    const coffeeTab = document.querySelector('.menu__tab[data-tab="coffee"]');
    const coffeePanel = document.getElementById('tab-coffee');
    if (coffeeTab && coffeePanel) {
      coffeeTab.classList.add('menu__tab--active');
      coffeePanel.classList.add('menu__content--active');
      coffeePanel.style.display = 'block';
    }

    // Tab click handler - INSTANT switch, no animations/ delays
    menuTabs.forEach(tab => {
      tab.addEventListener('click', (e) => {
        // Skip if already active
        if (tab.classList.contains('menu__tab--active')) return;

        // Remove active state from all tabs instantly
        menuTabs.forEach(t => t.classList.remove('menu__tab--active'));

        // Hide all content panels instantly
        menuContentPanels.forEach(panel => {
          panel.classList.remove('menu__content--active');
          panel.style.display = 'none';
        });

        // Add active state to clicked tab instantly
        tab.classList.add('menu__tab--active');

        // Show matching content panel instantly
        const targetId = tab.getAttribute('data-tab');
        if (targetId) {
          const targetPanel = document.getElementById(`tab-${targetId}`);
          if (targetPanel) {
            targetPanel.classList.add('menu__content--active');
            targetPanel.style.display = 'block';
          }
        }
      });

      // Keyboard support
      tab.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          tab.click();
        }
      });
    });
  };

  // ========================================
  // 3D Tilt effect for buttons - only on PC with mouse
  // ========================================
  const init3DTiltEffects = () => {
    // Completely disabled on touch devices (hover: none / pointer: coarse)
    // and for users who prefer reduced motion. No mousemove listeners
    // are attached at all on phones.
    if (window.matchMedia('(hover: none)').matches ||
        window.matchMedia('(pointer: coarse)').matches ||
        !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return;
    }

    const MAX_TILT_RAD = 5 * Math.PI / 180; // hard cap: rotation never exceeds ±5°
    const PERSPECTIVE = 600;

    const tiltBtns = document.querySelectorAll('.btn--tilt');

    tiltBtns.forEach(btn => {
      let isPressed = false;

      const applyTilt = (clientX, clientY) => {
        const rect = btn.getBoundingClientRect();
        if (!rect.width || !rect.height) return;

        // Cursor position relative to button center, normalized to -1..1
        const relX = (clientX - rect.left) / (rect.width / 2) - 1;
        const relY = (clientY - rect.top) / (rect.height / 2) - 1;

        // Clamp so rotation is guaranteed to stay within ±5°
        const clampedX = Math.max(-1, Math.min(1, relX));
        const clampedY = Math.max(-1, Math.min(1, relY));

        // Short transition while the cursor moves: smooths jitter without lag
        btn.style.transition = 'transform 0.15s ease-out';
        btn.style.transform =
          `perspective(${PERSPECTIVE}px) ` +
          `rotateX(${(clampedY * MAX_TILT_RAD).toFixed(4)}rad) ` +
          `rotateY(${(clampedX * MAX_TILT_RAD).toFixed(4)}rad) ` +
          `scale(1.02)`;
      };

      btn.addEventListener('mousemove', (e) => {
        if (isPressed) return; // keep press feedback stable - no skew while held
        applyTilt(e.clientX, e.clientY);
      });

      btn.addEventListener('mouseleave', () => {
        isPressed = false;
        // Smooth return to rest - 0.2s ease-out
        btn.style.transition = 'transform 0.2s ease-out';
        btn.style.transform = '';
      });

      btn.addEventListener('mousedown', () => {
        isPressed = true;
        // Tactile press: quick spring, flat and slightly smaller
        btn.style.transition = 'transform 0.1s cubic-bezier(0.34, 1.56, 0.64, 1)';
        btn.style.transform = `perspective(${PERSPECTIVE}px) rotateX(0.15deg) rotateY(0deg) scale(0.97)`;
      });

      btn.addEventListener('mouseup', () => {
        if (!isPressed) return;
        isPressed = false;
        // Bounce back to hover scale; tilt resumes on the next mousemove
        btn.style.transition = 'transform 0.15s ease-out';
        btn.style.transform = `perspective(${PERSPECTIVE}px) rotateX(0deg) rotateY(0deg) scale(1.02)`;
      });
    });
  };

  // ========================================
  // Magnetic button effect
  // ========================================
  const initMagneticButtons = () => {
    // Only apply on devices with a mouse (not touch) and not for reduced motion
    if (window.matchMedia('(hover: none)').matches ||
        window.matchMedia('(pointer: coarse)').matches ||
        !window.matchMedia('(hover: hover) and (pointer: fine)').matches ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return; // Skip on touch devices
    }

    const magneticBtns = document.querySelectorAll('.btn--magnetic');

    magneticBtns.forEach(btn => {
      btn.addEventListener('mousemove', (e) => {
        const rect = btn.getBoundingClientRect();
        const x = e.clientX - rect.left - rect.width / 2;
        const y = e.clientY - rect.top - rect.height / 2;

        // Store mouse position
        btn.style.setProperty('--mouse-x', x);
        btn.style.setProperty('--mouse-y', y);

        // Apply magnetic pull
        btn.style.transform = `translate(${x * 0.15}px, ${y * 0.15}px) scale(1.02)`;
      });

      btn.addEventListener('mouseleave', () => {
        // Return to original position
        btn.style.transform = '';
        btn.style.setProperty('--mouse-x', '0px');
        btn.style.setProperty('--mouse-y', '0px');
      });

      btn.addEventListener('mousedown', () => {
        // Spring effect when pressed
        btn.style.transform = `translate(var(--mouse-x, 0), var(--mouse-y, 0)) scale(0.95)`;
      });

      btn.addEventListener('mouseup', () => {
        // Bounce back
        btn.style.transform = `translate(var(--mouse-x, 0), var(--mouse-y, 0)) scale(1)`;
      });
    });
  };

  // ========================================
  // Intersection Observer for scroll animations - FAST, no stagger delays
  // ========================================
  const initScrollAnimations = () => {
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    const observerOptions = {
      root: null,
      rootMargin: '0px 0px -10% 0px',
      threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    }, observerOptions);

    // Elements to animate - use data-attribute for fast sections
    const animatedElements = document.querySelectorAll(
      '.service-card, .why-choose__item, .menu__item, .hero__content > *, .cta__card > *, .process__step'
    );

    animatedElements.forEach((el, index) => {
      const isFastSection = el.closest('.menu, .why-choose, .process');
      const duration = isFastSection ? '0.15s' : '0.2s';
      const delay = isFastSection ? '0s' : `${index * 0.03}s`;
      el.style.opacity = '0';
      el.style.transform = 'translateY(20px)';
      el.style.transition = `opacity ${duration} ease ${delay}, transform ${duration} ease ${delay}`;
      observer.observe(el);
    });

    // Add visible class styles
    const style = document.createElement('style');
    style.textContent = `
      .visible {
        opacity: 1 !important;
        transform: translateY(0) !important;
      }
    `;
    document.head.appendChild(style);
  };

  // ========================================
  // Header scroll effect
  // ========================================
  const initHeaderScroll = () => {
    const header = document.querySelector('.header');
    if (!header) return;

    let lastScrollY = window.scrollY;
    let ticking = false;
    // On touch devices skip backdrop-filter: blur (GPU-heavy on weak phones)
    const isTouch = window.matchMedia('(hover: none)').matches ||
                    window.matchMedia('(pointer: coarse)').matches;

    const updateHeader = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY > 100) {
        header.style.boxShadow = 'var(--shadow-md)';
        header.style.backgroundColor = 'rgba(11, 13, 18, 0.95)';
        header.style.backdropFilter = isTouch ? 'none' : 'blur(8px)';
      } else {
        header.style.boxShadow = 'none';
        header.style.backgroundColor = '';
        header.style.backdropFilter = '';
      }

      lastScrollY = currentScrollY;
      ticking = false;
    };

    window.addEventListener('scroll', () => {
      if (!ticking) {
        window.requestAnimationFrame(updateHeader);
        ticking = true;
      }
    }, { passive: true });
  };

  // ========================================
  // Active navigation highlight
  // ========================================
  const initActiveNav = () => {
    const sections = document.querySelectorAll('section[id]');
    const navLinks = document.querySelectorAll('.header a[href^="#"]');

    if (!sections.length || !navLinks.length) return;

    const observerOptions = {
      root: null,
      rootMargin: '-50% 0px -50% 0px',
      threshold: 0
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const id = entry.target.getAttribute('id');
          navLinks.forEach(link => {
            link.classList.toggle('is-active', link.getAttribute('href') === `#${id}`);
          });
        }
      });
    }, observerOptions);

    sections.forEach(section => observer.observe(section));
  };

  // ========================================
  // External link handling
  // ========================================
  const initExternalLinks = () => {
    document.querySelectorAll('a[target="_blank"]').forEach(link => {
      if (!link.hasAttribute('rel')) {
        link.setAttribute('rel', 'noopener noreferrer');
      }

      const srText = document.createElement('span');
      srText.className = 'visually-hidden';
      srText.textContent = ' (открывается в новой вкладке)';
      link.appendChild(srText);
    });
  };

  // ========================================
  // Image loading optimization
  // ========================================
  const initImageLoading = () => {
    const images = document.querySelectorAll('img[loading="lazy"]');

    if ('IntersectionObserver' in window) {
      const imageObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            const img = entry.target;
            img.style.opacity = '0';
            img.style.transition = 'opacity 0.3s ease';

            img.addEventListener('load', () => {
              img.style.opacity = '1';
            }, { once: true });

            if (img.complete) {
              img.style.opacity = '1';
            }

            imageObserver.unobserve(img);
          }
        });
      }, { rootMargin: '50px' });

      images.forEach(img => imageObserver.observe(img));
    }
  };

  // ========================================
  // Map placeholder click tracking
  // ========================================
  const initMapTracking = () => {
    const mapLink = document.querySelector('.btn--map, .footer__map-link');
    if (mapLink) {
      mapLink.addEventListener('click', () => {
        console.log('Navigation to Yandex Maps initiated');
      });
    }
  };

  // ========================================
  // FAQ accordion logic - ALL HIDDEN ON LOAD
  // ========================================
  const initFaqAccordion = () => {
    const faqQuestions = document.querySelectorAll('.faq__question');

    // Initialize all answers as hidden on load
    faqQuestions.forEach(question => {
      const answer = question.nextElementSibling;
      if (answer) {
        answer.style.maxHeight = '0';
        answer.style.padding = '0 var(--space-4)';
        answer.classList.remove('faq__answer--open');
      }
      question.classList.remove('faq__question--open');
      question.setAttribute('aria-expanded', 'false');
    });

    faqQuestions.forEach(question => {
      question.addEventListener('click', () => {
        const answer = question.nextElementSibling;
        const isOpen = question.classList.contains('faq__question--open');

        if (isOpen) {
          question.classList.remove('faq__question--open');
          if (answer) {
            answer.style.maxHeight = '0';
            answer.style.padding = '0 var(--space-4)';
            answer.classList.remove('faq__answer--open');
            question.setAttribute('aria-expanded', 'false');
          }
        } else {
          // Close all other questions first
          faqQuestions.forEach(q => {
            const a = q.nextElementSibling;
            q.classList.remove('faq__question--open');
            if (a) {
              a.style.maxHeight = '0';
              a.style.padding = '0 var(--space-4)';
              a.classList.remove('faq__answer--open');
              q.setAttribute('aria-expanded', 'false');
            }
          });
          // Open current question
          question.classList.add('faq__question--open');
          if (answer) {
            // Apply padding first so scrollHeight includes it
            answer.style.padding = '16px 20px 24px';
            // Then measure scrollHeight and add a 40px bottom margin so text
            // never touches the edge when expanded
            const fullHeight = answer.scrollHeight + 40;
            answer.style.maxHeight = fullHeight + 'px';
            answer.classList.add('faq__answer--open');
            question.setAttribute('aria-expanded', 'true');
          }
        }
      });

      // Add keyboard support (Enter/Space)
      question.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          question.click();
        }
      });
    });
  };

  // ========================================
  // Initialize all
  // ========================================
  const init = () => {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
      return;
    }

    initMenuTabs();
    init3DTiltEffects();
    initMagneticButtons();
    initScrollAnimations();
    initHeaderScroll();
    initActiveNav();
    initExternalLinks();
    initImageLoading();
    initMapTracking();
    initFaqAccordion();

    console.log('Veydelevka Car Wash site initialized');
  };

  init();
})();