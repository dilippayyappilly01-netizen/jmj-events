/**
 * JMJ Events — Interactive Behavior & WhatsApp Lead Delivery
 * Handles: WhatsApp configuration, sticky navbar, mobile menu,
 * animated stat counters, portfolio category filtering, lightbox preview,
 * service quick-select, scroll reveal animations, booking form -> WhatsApp delivery,
 * and floating quick WhatsApp callback widget.
 */

// ============================================================================
// JMJ EVENTS WHATSAPP CONFIGURATION
// Replace whatsappNumber with JMJ Events' actual WhatsApp number:
// Format: country code + phone number (digits only, no '+' or spaces).
// Example for India (+91 98765 43210): '919876543210'
// ============================================================================
const JMJ_CONFIG = {
  whatsappNumber: '919961480054',
  displayPhone: '+91 99614 80054',
  defaultGreeting: 'Hi JMJ Events, I would like to inquire about an upcoming event.',
};

function buildWhatsAppUrl(message) {
  const cleanNumber = JMJ_CONFIG.whatsappNumber.replace(/\D/g, '');
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(message)}`;
}

function isValidPhone(phone) {
  const digits = phone.replace(/\D/g, '');
  return digits.length >= 10 && digits.length <= 15;
}

document.addEventListener('DOMContentLoaded', () => {
  // 0. Sync Direct WhatsApp & Phone Links from JMJ_CONFIG
  const defaultWaUrl = buildWhatsAppUrl(JMJ_CONFIG.defaultGreeting);
  document.querySelectorAll('.js-wa-link').forEach((link) => {
    link.href = defaultWaUrl;
  });
  document.querySelectorAll('.js-phone-link').forEach((link) => {
    link.href = `tel:+${JMJ_CONFIG.whatsappNumber.replace(/\D/g, '')}`;
    link.textContent = JMJ_CONFIG.displayPhone;
  });
  // 1. Sticky Navbar on Scroll
  const navbar = document.getElementById('navbar');
  const handleScroll = () => {
    if (window.scrollY > 40) {
      navbar.classList.add('scrolled');
    } else {
      navbar.classList.remove('scrolled');
    }
  };
  handleScroll();
  window.addEventListener('scroll', handleScroll, { passive: true });

  // 2. Mobile Menu Toggle
  const menuToggle = document.getElementById('menuToggle');
  const navLinks = document.getElementById('navLinks');

  if (menuToggle && navLinks) {
    menuToggle.addEventListener('click', () => {
      const isOpen = navLinks.classList.toggle('open');
      menuToggle.classList.toggle('open', isOpen);
      menuToggle.setAttribute('aria-expanded', String(isOpen));
    });

    navLinks.querySelectorAll('a').forEach((link) => {
      link.addEventListener('click', () => {
        navLinks.classList.remove('open');
        menuToggle.classList.remove('open');
        menuToggle.setAttribute('aria-expanded', 'false');
      });
    });
  }

  // 3. Scroll Reveal Observer
  const revealElements = document.querySelectorAll('.reveal');
  const revealObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('visible');
          revealObserver.unobserve(entry.target);
        }
      });
    },
    { threshold: 0.12, rootMargin: '0px 0px -30px 0px' }
  );

  revealElements.forEach((el) => revealObserver.observe(el));

  // 4. Animated Stat Counters (500+, 150K+, 4, 100%)
  const statNumbers = document.querySelectorAll('.stat-number');
  const animateCounter = (el) => {
    const target = Number(el.dataset.target || 0);
    const suffix = el.dataset.suffix || '';
    const duration = 1400;
    const startTime = performance.now();

    const tick = (now) => {
      const progress = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(eased * target);
      el.textContent = `${current}${suffix}`;
      if (progress < 1) {
        requestAnimationFrame(tick);
      }
    };
    requestAnimationFrame(tick);
  };

  const statsContainer = document.querySelector('.hero-stats');
  if (statsContainer) {
    const statsObserver = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            statNumbers.forEach(animateCounter);
            statsObserver.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.35 }
    );
    statsObserver.observe(statsContainer);
  }

  // 5. Service Quick-Select -> Scrolls to Booking Form & Pre-Selects Category
  const eventTypeSelect = document.getElementById('eventType');
  const contactSection = document.getElementById('contact');
  document.querySelectorAll('[data-select-event]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const chosenType = btn.dataset.selectEvent;
      if (eventTypeSelect && chosenType) {
        eventTypeSelect.value = chosenType;
      }
      if (contactSection) {
        contactSection.scrollIntoView({ behavior: 'smooth' });
        setTimeout(() => {
          document.getElementById('clientName')?.focus({ preventScroll: true });
        }, 550);
      }
    });
  });

  // 6. Portfolio Category Filter
  const filterButtons = document.querySelectorAll('.filter-btn');
  const portfolioItems = document.querySelectorAll('.portfolio-item');

  filterButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const filter = btn.dataset.filter;

      filterButtons.forEach((b) => {
        b.classList.remove('active');
        b.setAttribute('aria-selected', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-selected', 'true');

      portfolioItems.forEach((item) => {
        const matches = filter === 'all' || item.dataset.category === filter;
        item.classList.toggle('hidden', !matches);
      });
    });
  });

  // 7. Portfolio Lightbox Modal
  const lightbox = document.getElementById('lightbox');
  const lightboxImg = document.getElementById('lightboxImg');
  const lightboxTitle = document.getElementById('lightboxTitle');
  const lightboxMeta = document.getElementById('lightboxMeta');
  const lightboxClose = document.getElementById('lightboxClose');
  const lightboxBackdrop = document.getElementById('lightboxBackdrop');

  const closeLightbox = () => {
    if (!lightbox) return;
    lightbox.hidden = true;
    document.body.style.overflow = '';
  };

  portfolioItems.forEach((item) => {
    item.addEventListener('click', () => {
      if (!lightbox) return;
      lightboxImg.src = item.dataset.img || '';
      lightboxImg.alt = item.dataset.title || 'JMJ Events Production';
      lightboxTitle.textContent = item.dataset.title || '';
      lightboxMeta.textContent = item.dataset.meta || '';
      lightbox.hidden = false;
      document.body.style.overflow = 'hidden';
    });
  });

  lightboxClose?.addEventListener('click', closeLightbox);
  lightboxBackdrop?.addEventListener('click', closeLightbox);
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && lightbox && !lightbox.hidden) {
      closeLightbox();
    }
  });

  // 8. Booking Inquiry Form Validation & WhatsApp Delivery
  const bookingForm = document.getElementById('bookingForm');
  const formError = document.getElementById('formError');
  const formSuccess = document.getElementById('formSuccess');
  const successSummary = document.getElementById('successSummary');
  const whatsappDirectLink = document.getElementById('whatsappDirectLink');
  const copyInquiryBtn = document.getElementById('copyInquiryBtn');
  const resetFormBtn = document.getElementById('resetFormBtn');
  let lastPreparedMessage = '';

  if (bookingForm) {
    bookingForm.addEventListener('submit', (e) => {
      e.preventDefault();
      formError.textContent = '';

      const name = document.getElementById('clientName').value.trim();
      const phone = document.getElementById('clientPhone').value.trim();
      const type = document.getElementById('eventType').value;
      const date = document.getElementById('eventDate').value;
      const guests = document.getElementById('guestCount').value;
      const location = document.getElementById('eventLocation').value.trim();
      const notes = document.getElementById('eventNotes').value.trim();

      if (!name || !phone || !type) {
        formError.textContent = 'Please enter your name, phone number, and select an event category.';
        return;
      }

      if (!isValidPhone(phone)) {
        formError.textContent = 'Please enter a valid 10-digit phone or WhatsApp number.';
        return;
      }

      const messageLines = [
        '🎉 *New Event Inquiry — JMJ Events*',
        '',
        `📞 *Customer Number:* ${phone}`,
        `👤 *Name:* ${name}`,
        `🎪 *Event Type:* ${type}`,
        `📅 *Preferred Date:* ${date || 'Flexible / To be decided'}`,
        `👥 *Expected Guests:* ${guests}`,
        `📍 *Venue / City:* ${location || 'Not specified'}`,
      ];

      if (notes) {
        messageLines.push(`📝 *Event Vision / Notes:* ${notes}`);
      }

      messageLines.push('', 'Please call or message me on the number above.');

      lastPreparedMessage = messageLines.join('\n');
      const waUrl = buildWhatsAppUrl(lastPreparedMessage);

      if (whatsappDirectLink) {
        whatsappDirectLink.href = waUrl;
      }

      const dateText = date ? ` on ${date}` : '';
      successSummary.textContent = `Thank you, ${name}! Your phone number (${phone}) and ${type}${dateText} details are ready. Tap "Send" in WhatsApp to deliver your number directly to JMJ Events.`;

      bookingForm.hidden = true;
      formSuccess.hidden = false;

      // Open WhatsApp immediately in a new tab
      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }

  copyInquiryBtn?.addEventListener('click', async () => {
    if (!lastPreparedMessage) return;
    try {
      await navigator.clipboard.writeText(lastPreparedMessage);
      const originalText = copyInquiryBtn.textContent;
      copyInquiryBtn.textContent = 'Copied!';
      setTimeout(() => {
        copyInquiryBtn.textContent = originalText;
      }, 2000);
    } catch {
      copyInquiryBtn.textContent = 'Copy Failed';
    }
  });

  resetFormBtn?.addEventListener('click', () => {
    bookingForm.reset();
    bookingForm.hidden = false;
    formSuccess.hidden = true;
  });

  // 9. Floating Quick WhatsApp Callback Widget
  const waFloatBtn = document.getElementById('waFloatBtn');
  const waPopup = document.getElementById('waPopup');
  const waPopupClose = document.getElementById('waPopupClose');
  const waQuickForm = document.getElementById('waQuickForm');
  const waQuickError = document.getElementById('waQuickError');

  const toggleWaPopup = (open) => {
    if (!waPopup || !waFloatBtn) return;
    waPopup.hidden = !open;
    waFloatBtn.setAttribute('aria-expanded', String(open));
    if (open) {
      document.getElementById('waQuickPhone')?.focus();
    }
  };

  waFloatBtn?.addEventListener('click', () => {
    toggleWaPopup(waPopup.hidden);
  });

  waPopupClose?.addEventListener('click', () => {
    toggleWaPopup(false);
  });

  waQuickForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    waQuickError.textContent = '';

    const name = document.getElementById('waQuickName').value.trim();
    const phone = document.getElementById('waQuickPhone').value.trim();
    const eventType = document.getElementById('waQuickEvent').value;

    if (!phone || !isValidPhone(phone)) {
      waQuickError.textContent = 'Please enter a valid 10-digit phone number.';
      return;
    }

    const quickMsg = [
      '📞 *Quick Callback Request — JMJ Events*',
      '',
      `📱 *Customer Number:* ${phone}`,
      `👤 *Name:* ${name || 'Not provided'}`,
      `🎪 *Event Type:* ${eventType}`,
      '',
      'Hi JMJ Events, please call me back regarding my event!',
    ].join('\n');

    const waUrl = buildWhatsAppUrl(quickMsg);
    window.open(waUrl, '_blank', 'noopener,noreferrer');
    waQuickForm.reset();
    toggleWaPopup(false);
  });

  // 10. Dynamic Copyright Year
  const yearEl = document.getElementById('year');
  if (yearEl) {
    yearEl.textContent = String(new Date().getFullYear());
  }
});
