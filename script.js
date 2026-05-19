/**
 * SwiftMove — Packers & Movers
 * script.js
 * Handles: navbar scroll, mobile menu, scroll-reveal, form validation
 */

'use strict';

/* ============================================
   1. NAVBAR — sticky shadow & active link
   ============================================ */
(function initNavbar() {
  const navbar = document.getElementById('navbar');
  if (!navbar) return;

  const onScroll = () => {
    if (window.scrollY > 20) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // run on load
})();


/* ============================================
   2. MOBILE HAMBURGER MENU
   ============================================ */
(function initHamburger() {
  const hamburger = document.getElementById('hamburger');
  const navLinks  = document.getElementById('navLinks');
  if (!hamburger || !navLinks) return;

  hamburger.addEventListener('click', () => {
    const isOpen = hamburger.classList.toggle('open');
    navLinks.classList.toggle('open', isOpen);
    hamburger.setAttribute('aria-expanded', String(isOpen));
  });

  // Close menu when a link is clicked
  navLinks.querySelectorAll('a').forEach(link => {
    link.addEventListener('click', () => {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    });
  });

  // Close on outside click
  document.addEventListener('click', (e) => {
    if (!navbar.contains(e.target)) {
      hamburger.classList.remove('open');
      navLinks.classList.remove('open');
      hamburger.setAttribute('aria-expanded', 'false');
    }
  });
})();


/* ============================================
   3. SCROLL-REVEAL ANIMATION
   ============================================ */
(function initScrollReveal() {
  // Add reveal class to target elements
  const targets = [
    '.service-card',
    '.feature-item',
    '.contact-info',
    '.contact-form-wrapper',
    '.footer-brand',
    '.footer-links',
  ];

  targets.forEach(selector => {
    document.querySelectorAll(selector).forEach((el, i) => {
      el.classList.add('reveal');
      // Stagger within same parent
      el.style.transitionDelay = `${i * 0.08}s`;
    });
  });

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          observer.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12 }
  );

  document.querySelectorAll('.reveal').forEach(el => observer.observe(el));
})();


/* ============================================
   4. ACTIVE NAV LINK ON SCROLL
   ============================================ */
(function initActiveNav() {
  const sections = document.querySelectorAll('section[id]');
  const navLinks = document.querySelectorAll('.nav-links a[href^="#"]');

  if (!sections.length || !navLinks.length) return;

  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          navLinks.forEach(link => {
            link.style.color = '';
            if (link.getAttribute('href') === `#${entry.target.id}`) {
              link.style.color = 'var(--clr-dark)';
            }
          });
        }
      });
    },
    { rootMargin: '-40% 0px -55% 0px' }
  );

  sections.forEach(section => observer.observe(section));
})();


/* ============================================
   5. CONTACT FORM VALIDATION & SUBMISSION
   ============================================ */
(function initContactForm() {
  const form       = document.getElementById('contactForm');
  const submitBtn  = document.getElementById('submitBtn');
  const formSuccess= document.getElementById('formSuccess');
  if (!form) return;

  // Set today as min date for move date picker
  const datePicker = document.getElementById('move-date');
  if (datePicker) {
    const today = new Date().toISOString().split('T')[0];
    datePicker.setAttribute('min', today);
  }

  /* --- Validators --- */
  const rules = {
    name: {
      field: 'name',
      errorId: 'nameError',
      validate(val) {
        if (!val.trim())              return 'Full name is required.';
        if (val.trim().length < 2)    return 'Please enter at least 2 characters.';
        if (!/^[a-zA-Z\s.''-]+$/.test(val)) return 'Name can only contain letters and spaces.';
        return '';
      },
    },
    phone: {
      field: 'phone',
      errorId: 'phoneError',
      validate(val) {
        if (!val.trim())              return 'Phone number is required.';
        if (!/^[6-9][0-9]{9}$/.test(val.trim())) return 'Enter a valid 10-digit Indian mobile number.';
        return '';
      },
    },
    service: {
      field: 'service',
      errorId: 'serviceError',
      validate(val) {
        if (!val) return 'Please select a service.';
        return '';
      },
    },
  };

  function showError(fieldId, errorId, message) {
    const field = document.getElementById(fieldId);
    const error = document.getElementById(errorId);
    if (field)  field.classList.toggle('error', !!message);
    if (error)  error.textContent = message;
  }

  function validateField(rule) {
    const field = document.getElementById(rule.field);
    if (!field) return true;
    const msg = rule.validate(field.value);
    showError(rule.field, rule.errorId, msg);
    return !msg;
  }

  // Live validation on blur
  Object.values(rules).forEach(rule => {
    const field = document.getElementById(rule.field);
    if (field) {
      field.addEventListener('blur', () => validateField(rule));
      field.addEventListener('input', () => {
        if (field.classList.contains('error')) validateField(rule);
      });
    }
  });

  // Phone — allow only digits
  const phoneField = document.getElementById('phone');
  if (phoneField) {
    phoneField.addEventListener('input', () => {
      phoneField.value = phoneField.value.replace(/\D/g, '').slice(0, 10);
    });
  }

  /* --- Form Submit --- */
  form.addEventListener('submit', async (e) => {
    e.preventDefault();

    // Validate all required rules
    const valid = Object.values(rules)
      .map(rule => validateField(rule))
      .every(Boolean);

    // Also check required inputs not in rules
    const fromCity = document.getElementById('from-city');
    const toCity   = document.getElementById('to-city');
    let extraValid = true;

    [fromCity, toCity].forEach(field => {
      if (field && !field.value.trim()) {
        field.classList.add('error');
        extraValid = false;
      } else if (field) {
        field.classList.remove('error');
      }
    });

    if (!valid || !extraValid) {
      // Scroll to first error
      const firstError = form.querySelector('.error');
      if (firstError) firstError.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }

    // Simulate async submission
    submitBtn.classList.add('loading');
    submitBtn.disabled = true;

    await new Promise(resolve => setTimeout(resolve, 1800)); // mock API delay

    submitBtn.classList.remove('loading');
    submitBtn.disabled = false;

    // Show success
    form.style.display = 'none';
    formSuccess.style.display = 'block';

    // Optional: reset after 5s and show form again
    setTimeout(() => {
      form.reset();
      form.style.display = 'flex';
      formSuccess.style.display = 'none';
    }, 6000);
  });
})();


/* ============================================
   6. SMOOTH SCROLL POLYFILL (for older Safari)
   ============================================ */
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
  anchor.addEventListener('click', function (e) {
    const target = document.querySelector(this.getAttribute('href'));
    if (target) {
      e.preventDefault();
      target.scrollIntoView({ behavior: 'smooth' });
    }
  });
});