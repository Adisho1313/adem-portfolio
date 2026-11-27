/* ==========================================================================
   Adem Assen Mohammed - Portfolio JavaScript
   ========================================================================== */

(function () {
  'use strict';

  // ============================
  // Helpers
  // ============================
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const isReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (isReducedMotion) {
    document.documentElement.setAttribute('data-reduced-motion', 'true');
  }

  // ============================
  // Header scroll state
  // ============================
  const header = $('#header');

  function onScroll() {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    updateActiveNavLink();
    updateBackToTop();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  window.addEventListener('load', onScroll);

  // ============================
  // Mobile navigation
  // ============================
  const navToggle = $('.nav-toggle');
  const navMenu = $('#nav-menu');
  const navLinks = $$('.nav-link');

  navToggle.addEventListener('click', () => {
    const isOpen = navMenu.classList.toggle('open');
    navToggle.setAttribute('aria-expanded', isOpen);

    const lines = $$('.nav-toggle-line');
    if (isOpen) {
      lines[0].style.transform = 'translateY(7px) rotate(45deg)';
      lines[1].style.opacity = '0';
      lines[2].style.transform = 'translateY(-7px) rotate(-45deg)';
    } else {
      lines[0].style.transform = 'none';
      lines[1].style.opacity = '1';
      lines[2].style.transform = 'none';
    }
  });

  navLinks.forEach((link) => {
    link.addEventListener('click', () => {
      navMenu.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      const lines = $$('.nav-toggle-line');
      lines[0].style.transform = 'none';
      lines[1].style.opacity = '1';
      lines[2].style.transform = 'none';
    });
  });

  // Close mobile menu on escape
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && navMenu.classList.contains('open')) {
      navMenu.classList.remove('open');
      navToggle.setAttribute('aria-expanded', 'false');
      const lines = $$('.nav-toggle-line');
      lines[0].style.transform = 'none';
      lines[1].style.opacity = '1';
      lines[2].style.transform = 'none';
    }
  });

  // ============================
  // Active nav link on scroll
  // ============================
  const sections = $$('section[id]');

  function updateActiveNavLink() {
    let current = '';
    sections.forEach((section) => {
      const top = window.scrollY;
      const offset = section.offsetTop - 120;
      const height = section.offsetHeight;
      const id = section.getAttribute('id');

      if (top >= offset && top < offset + height) {
        current = id;
      }
    });

    navLinks.forEach((link) => {
      link.classList.remove('active');
      if (link.getAttribute('href') === '#' + current) {
        link.classList.add('active');
      }
    });
  }

  // ============================
  // Scroll-triggered animations
  // ============================
  const observerOptions = {
    root: null,
    rootMargin: '0px 0px -10% 0px',
    threshold: 0.1,
  };

  const observer = new IntersectionObserver((entries) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, observerOptions);

  $$('[data-animate]').forEach((el) => {
    el.classList.add('reveal');
    observer.observe(el);
  });

  // Skill bar animation
  const skillObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const progress = entry.target.querySelector('.skill-progress');
          if (progress && progress.style.width === '0%') {
            progress.style.width = progress.getAttribute('data-width') || progress.style.width;
          }
          skillObserver.unobserve(entry.target);
        }
      });
    },
    { rootMargin: '0px 0px -10% 0px', threshold: 0.1 }
  );

  $$('.skill-category').forEach((cat) => skillObserver.observe(cat));

  // ============================
  // Typing effect in terminal
  // ============================
  const typingEl = $('#typing');
  const typingText = 'ls -la projects/';
  let charIndex = 0;

  function typeWriter() {
    if (!typingEl || charIndex > typingText.length) return;
    typingEl.textContent = typingText.slice(0, charIndex);
    charIndex++;
    setTimeout(typeWriter, isReducedMotion ? 10 : 100);
  }

  setTimeout(typeWriter, 1500);

  // ============================
  // Project filters
  // ============================
  const filterBtns = $$('.filter-btn');
  const projectCards = $$('.project-card');
  const emptyMsg = $('#projects-empty');

  filterBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.getAttribute('data-filter');

      filterBtns.forEach((b) => b.classList.remove('active'));
      btn.classList.add('active');

      let visibleCount = 0;

      projectCards.forEach((card) => {
        const category = card.getAttribute('data-category');
        const show = filter === 'all' || category === filter;

        if (show) {
          card.style.display = 'flex';
          card.style.opacity = '0';
          card.style.transform = 'translateY(20px)';
          requestAnimationFrame(() => {
            card.style.transition = 'opacity 0.4s ease, transform 0.4s ease';
            card.style.opacity = '1';
            card.style.transform = 'translateY(0)';
          });
          visibleCount++;
        } else {
          card.style.display = 'none';
        }
      });

      if (emptyMsg) {
        emptyMsg.style.display = visibleCount > 0 ? 'none' : 'block';
      }
    });
  });

  // ============================
  // Contact form validation & submit
  // ============================
  const contactForm = $('#contactForm');
  const formMessage = $('#formMessage');
  const submitBtn = $('#submitBtn');
  const btnText = $('.btn-text', submitBtn);
  const btnLoading = $('.btn-loading', submitBtn);

  const fields = {
    name: { el: $('#contactName'), error: $('#nameError'), required: true },
    email: { el: $('#contactEmail'), error: $('#emailError'), required: true },
    message: { el: $('#contactMessage'), error: $('#messageError'), required: true },
  };

  function validateField(key) {
    const field = fields[key];
    const value = field.el.value.trim();
    let valid = true;
    let msg = '';

    if (field.required && !value) {
      valid = false;
      msg = 'This field is required.';
    } else if (key === 'email' && value) {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(value)) {
        valid = false;
        msg = 'Please enter a valid email address.';
      }
    }

    field.error.textContent = valid ? '' : msg;
    field.el.setAttribute('aria-invalid', valid ? 'false' : 'true');
    return valid;
  }

  Object.keys(fields).forEach((key) => {
    fields[key].el.addEventListener('blur', () => validateField(key));
    fields[key].el.addEventListener('input', () => validateField(key));
  });

  function showMessage(text, type) {
    formMessage.textContent = text;
    formMessage.className = 'form-message ' + type;
    formMessage.style.display = 'block';
    formMessage.setAttribute('role', 'alert');
  }

  function hideMessage() {
    formMessage.style.display = 'none';
  }

  contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    hideMessage();

    let allValid = true;
    Object.keys(fields).forEach((key) => {
      if (!validateField(key)) allValid = false;
    });

    if (!allValid) return;

    const submitData = {
      name: fields.name.el.value.trim(),
      email: fields.email.el.value.trim(),
      subject: fields.subject ? fields.subject.el.value.trim() : '',
      message: fields.message.el.value.trim(),
    };

    // Set loading state
    submitBtn.disabled = true;
    if (btnText) btnText.style.display = 'none';
    if (btnLoading) btnLoading.style.display = 'inline';

    // Simulate submission. Replace with actual backend integration.
    // Never expose API keys or secrets in frontend code.
    setTimeout(() => {
      submitBtn.disabled = false;
      if (btnText) btnText.style.display = 'inline';
      if (btnLoading) btnLoading.style.display = 'none';

      showMessage('Thank you! Your message has been sent successfully.', 'success');
      contactForm.reset();
      Object.keys(fields).forEach((key) => fields[key].el.setAttribute('aria-invalid', 'false'));

      setTimeout(hideMessage, 5000);
    }, 1500);
  });

  // ============================
  // Back to top button
  // ============================
  const backToTop = $('#backToTop');

  function updateBackToTop() {
    if (window.scrollY > 400) {
      backToTop.classList.add('show');
    } else {
      backToTop.classList.remove('show');
    }
  }

  backToTop.addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // Add show class via CSS
  const style = document.createElement('style');
  style.textContent = `
    #backToTop { opacity: 0; pointer-events: none; transform: translateY(10px); transition: all 0.4s ease; }
    #backToTop.show { opacity: 1; pointer-events: auto; transform: translateY(0); }
  `;
  document.head.appendChild(style);

  // ============================
  // Current year in footer
  // ============================
  const yearEl = $('#currentYear');
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  // ============================
  // Smooth scroll for anchor links
  // ============================
  $$('a[href^="#"]').forEach((anchor) => {
    anchor.addEventListener('click', function (e) {
      const targetId = this.getAttribute('href');
      if (targetId === '#') return;
      const target = $(targetId);
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
    });
  });

})();
