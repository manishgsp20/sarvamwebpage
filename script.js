/* ============================================================
   SARVAM AI — JavaScript
   Nav dropdown, scroll reveals, logo carousel, interactions
   ============================================================ */

document.addEventListener('DOMContentLoaded', () => {



  // ── HEADER & SCROLL STATE ────────────────────────────────
  const header    = document.getElementById('site-header');
  const navPill   = document.getElementById('nav-pill');
  const backdrop  = document.getElementById('nav-backdrop');

  function updateHeader() {
    if (window.scrollY > 20) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

  }

  // ── HAMBURGER / MOBILE MENU ──────────────────────────────
  const hamburger  = document.getElementById('hamburger');
  const mobileMenu = document.getElementById('mobile-menu');
  let   menuOpen   = false;

  hamburger.addEventListener('click', () => {
    menuOpen = !menuOpen;
    hamburger.classList.toggle('open', menuOpen);
    mobileMenu.classList.toggle('open', menuOpen);
  });
  document.querySelectorAll('.mobile-nav-item').forEach(item => {
    item.addEventListener('click', () => {
      menuOpen = false;
      hamburger.classList.remove('open');
      mobileMenu.classList.remove('open');
    });
  });

  // ── NAV DROPDOWN (hover mega-menu) ──────────────────────
  // Each .nav-btn[data-dropdown] controls a #dropdown-{key} panel.
  // Hovering triggers open; leaving both button AND panel closes it.

  const navBtns = document.querySelectorAll('.nav-btn[data-dropdown]');
  let   activeDropdown = null;
  let   closeTimer     = null;

  function openDropdown(key) {
    clearTimeout(closeTimer);

    // Close any other open dropdown
    if (activeDropdown && activeDropdown !== key) {
      const prev = document.getElementById('dropdown-' + activeDropdown);
      const prevBtn = document.querySelector(`.nav-btn[data-dropdown="${activeDropdown}"]`);
      if (prev)    { prev.classList.remove('open'); prev.setAttribute('aria-hidden', 'true'); }
      if (prevBtn) { prevBtn.classList.remove('active'); prevBtn.setAttribute('aria-expanded', 'false'); }
    }

    activeDropdown = key;
    const panel = document.getElementById('dropdown-' + key);
    const btn   = document.querySelector(`.nav-btn[data-dropdown="${key}"]`);

    if (panel) {
      panel.classList.add('open');
      panel.setAttribute('aria-hidden', 'false');

      // Position dropdown horizontally under the button
      positionDropdown(btn, panel);
    }
    if (btn) {
      btn.classList.add('active');
      btn.setAttribute('aria-expanded', 'true');
    }

    backdrop.classList.add('active');
  }

  function closeDropdown(immediate = false) {
    clearTimeout(closeTimer);
    const delay = immediate ? 0 : 120;

    closeTimer = setTimeout(() => {
      if (activeDropdown) {
        const panel = document.getElementById('dropdown-' + activeDropdown);
        const btn   = document.querySelector(`.nav-btn[data-dropdown="${activeDropdown}"]`);
        if (panel) { panel.classList.remove('open'); panel.setAttribute('aria-hidden', 'true'); }
        if (btn)   { btn.classList.remove('active'); btn.setAttribute('aria-expanded', 'false'); }
      }
      activeDropdown = null;
      backdrop.classList.remove('active');
    }, delay);
  }

  function positionDropdown(btn, panel) {
    const headerInner = document.querySelector('.header-inner');
    if (!headerInner || !btn || !panel) return;
    const btnRect  = btn.getBoundingClientRect();
    const hiRect   = headerInner.getBoundingClientRect();
    const panelW   = panel.offsetWidth || 610;
    // Center under the clicked/hovered button
    let left = btnRect.left + btnRect.width / 2 - panelW / 2 - hiRect.left;
    // Constrain to viewport
    const maxLeft = hiRect.width - panelW - 8;
    left = Math.max(8, Math.min(left, maxLeft));
    panel.style.left = left + 'px';
    // Do NOT touch panel.style.transform — CSS handles the open/close animation
  }

  // Recalculate on open
  function openDropdownWithPos(key) {
    openDropdown(key);
    requestAnimationFrame(() => {
      const btn   = document.querySelector(`.nav-btn[data-dropdown="${key}"]`);
      const panel = document.getElementById('dropdown-' + key);
      positionDropdown(btn, panel);
    });
  }

  navBtns.forEach(btn => {
    const key = btn.dataset.dropdown;

    btn.addEventListener('mouseenter', () => openDropdownWithPos(key));
    btn.addEventListener('mouseleave', () => closeDropdown());

    // Click toggles (keyboard/touch)
    btn.addEventListener('click', () => {
      if (activeDropdown === key) {
        closeDropdown(true);
      } else {
        openDropdownWithPos(key);
      }
    });
  });

  // Keep open while hovering dropdown panel
  document.querySelectorAll('.nav-dropdown').forEach(panel => {
    panel.addEventListener('mouseenter', () => clearTimeout(closeTimer));
    panel.addEventListener('mouseleave', () => closeDropdown());
  });

  // Click backdrop or outside → close
  backdrop.addEventListener('click', () => closeDropdown(true));

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeDropdown(true);
  });

  // ── DARK BUTTON MOUSE GLOW ───────────────────────────────
  document.querySelectorAll('.btn-dark').forEach(btn => {
    btn.addEventListener('mousemove', (e) => {
      const r = btn.getBoundingClientRect();
      btn.style.setProperty('--gx', ((e.clientX - r.left) / r.width * 100) + '%');
      btn.style.setProperty('--gy', ((e.clientY - r.top)  / r.height * 100) + '%');
    });
  });

  // ── SCROLL REVEAL (IntersectionObserver) ────────────────
  const revealObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        // Stagger children if any have data-reveal
        const kids = entry.target.querySelectorAll('[data-reveal]');
        kids.forEach((kid, i) => {
          kid.style.transitionDelay = (i * 80) + 'ms';
          setTimeout(() => kid.classList.add('is-revealed'), i * 80);
        });
        entry.target.classList.add('is-revealed');
        revealObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -50px 0px' });

  document.querySelectorAll('[data-reveal]').forEach(el => revealObserver.observe(el));

  // ── PLAYGROUND TABS ──────────────────────────────────────
  document.querySelectorAll('.playground-tab').forEach(tab => {
    tab.addEventListener('click', () => {
      const target = tab.dataset.tab;
      document.querySelectorAll('.playground-tab').forEach(t => t.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach(p => {
        p.classList.remove('active');
        p.style.animation = '';
      });
      tab.classList.add('active');
      const panel = document.getElementById('panel-' + target);
      if (panel) {
        panel.classList.add('active');
        panel.style.animation = 'tabFadeIn .3s cubic-bezier(.25,1,.5,1) forwards';
      }
    });
  });

  // ── TTS PLAY BUTTON ──────────────────────────────────────
  const ttsPlay     = document.getElementById('tts-play');
  const ttsWaveform = document.getElementById('tts-waveform');
  let   isPlaying   = false;
  let   playTimer   = null;

  if (ttsPlay && ttsWaveform) {
    const bars = ttsWaveform.querySelectorAll('.waveform-bars span');

    // Start paused
    ttsWaveform.style.opacity = '.45';
    bars.forEach(b => b.style.animationPlayState = 'paused');

    ttsPlay.addEventListener('click', () => {
      isPlaying = !isPlaying;
      if (isPlaying) {
        ttsPlay.innerHTML = '<span class="play-icon">⏸</span> Playing…';
        ttsWaveform.style.opacity = '1';
        bars.forEach(b => b.style.animationPlayState = 'running');
        playTimer = setTimeout(() => {
          isPlaying = false;
          ttsPlay.innerHTML = '<span class="play-icon">▶</span> Play';
          ttsWaveform.style.opacity = '.45';
          bars.forEach(b => b.style.animationPlayState = 'paused');
        }, 4200);
      } else {
        clearTimeout(playTimer);
        ttsPlay.innerHTML = '<span class="play-icon">▶</span> Play';
        ttsWaveform.style.opacity = '.45';
        bars.forEach(b => b.style.animationPlayState = 'paused');
      }
    });
  }

  // ── STT RECORD BUTTON ────────────────────────────────────
  const sttRecord = document.getElementById('stt-record');
  const sttOutput = document.getElementById('stt-output');
  let   recording = false;
  let   recTimer  = null;

  const sampleLines = [
    'नमस्ते, मेरा नाम राज है। मुझे अपना अकाउंट बैलेंस जानना है।',
    'Hello, I need help with my loan application.',
    'வணக்கம், என் கணக்கு விவரங்கள் தேவை.',
    'నమస్కారం, నా ఖాతా వివరాలు కావాలి.',
  ];

  if (sttRecord) {
    sttRecord.addEventListener('click', () => {
      if (recording) {
        recording = false;
        clearTimeout(recTimer);
        sttRecord.style.background = 'linear-gradient(135deg,#4f46e5 0%,#6366f1 100%)';
        sttRecord.innerHTML = '<span class="mic-icon">🎙</span><span>Tap to Record</span>';
      } else {
        recording = true;
        sttRecord.style.background = 'linear-gradient(135deg,#dc2626 0%,#ef4444 100%)';
        sttRecord.innerHTML = '<span class="mic-icon">⏹</span><span>Recording… tap to stop</span>';
        sttOutput.innerHTML = '<p style="color:#6366f1;animation:typeDot 1s ease-in-out infinite;font-size:14px">Listening…</p>';

        recTimer = setTimeout(() => {
          recording = false;
          sttRecord.style.background = 'linear-gradient(135deg,#4f46e5 0%,#6366f1 100%)';
          sttRecord.innerHTML = '<span class="mic-icon">🎙</span><span>Tap to Record</span>';
          typewriter(sttOutput, sampleLines[Math.floor(Math.random() * sampleLines.length)]);
        }, 2600);
      }
    });
  }

  function typewriter(el, text) {
    el.innerHTML = '';
    const p = document.createElement('p');
    p.style.cssText = 'font-size:14px;color:#1a1c2e;line-height:1.6';
    el.appendChild(p);
    let i = 0;
    const iv = setInterval(() => {
      if (i < text.length) p.textContent += text[i++];
      else clearInterval(iv);
    }, 38);
  }

  // ── TRANSLATE BUTTON ─────────────────────────────────────
  const translateBtn = document.getElementById('translate-btn');
  const translateOut = document.getElementById('translate-output');
  const translations = {
    hi: 'भारत विविध भाषाओं और संस्कृतियों की भूमि है, जो अपनी समृद्ध विरासत और लोकतांत्रिक मूल्यों से एकजुट है।',
    ta: 'இந்தியா பல்வேறு மொழிகள் மற்றும் கலாச்சாரங்களின் நாடு, தனது வளமான பாரம்பரியம் மற்றும் ஜனநாயக மதிப்புகளால் ஒன்றிணைந்தது.',
    te: 'భారతదేశం వివిధ భాషలు మరియు సంస్కృతుల భూమి, దాని సంపన్నమైన వారసత్వం మరియు ప్రజాస్వామ్య విలువలతో ఏకీకృతమైంది.',
  };

  if (translateBtn) {
    translateBtn.addEventListener('click', () => {
      const lang = document.getElementById('translate-to')?.value || 'hi';
      translateBtn.textContent = 'Translating…';
      translateBtn.disabled = true;
      translateOut.style.opacity = '.4';
      setTimeout(() => {
        translateOut.innerHTML = `<span>${translations[lang] || translations.hi}</span>`;
        translateOut.style.opacity = '1';
        translateBtn.textContent = 'Translate';
        translateBtn.disabled = false;
      }, 900);
    });
  }

  // ── LOGO CAROUSEL pause on hover ─────────────────────────
  const logoInner = document.getElementById('logo-inner');
  if (logoInner) {
    logoInner.addEventListener('mouseenter', () => logoInner.style.animationPlayState = 'paused');
    logoInner.addEventListener('mouseleave', () => logoInner.style.animationPlayState = 'running');
  }

  // ── PRODUCT / CARD 3D TILT ───────────────────────────────
  document.querySelectorAll('.product-card, .model-card, .blog-card').forEach(card => {
    card.addEventListener('mousemove', e => {
      const r = card.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width  - 0.5;
      const y = (e.clientY - r.top)  / r.height - 0.5;
      card.style.transform = `translateY(-4px) rotateX(${y * 4}deg) rotateY(${-x * 4}deg)`;
      card.style.transition = 'transform .1s ease, box-shadow .3s ease, border-color .3s ease';
    });
    card.addEventListener('mouseleave', () => {
      card.style.transform = '';
      card.style.transition = 'transform .4s ease, box-shadow .3s ease, border-color .3s ease';
    });
  });

  // ── SAMVAAD CHAT auto-reply ───────────────────────────────
  const samPanel = document.getElementById('panel-samvaad');
  let samvaadDone = false;
  const samObserver = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting && !samvaadDone) {
        samvaadDone = true;
        const typing = samPanel?.querySelector('.chat-typing');
        if (!typing) return;
        setTimeout(() => {
          const msg = document.createElement('div');
          msg.className = 'chat-message agent';
          msg.innerHTML = `<span class="chat-avatar">🤖</span><div class="chat-bubble" style="animation:tabFadeIn .3s ease forwards">आपका अकाउंट नंबर XXXXX1234 है।</div>`;
          typing.style.display = 'none';
          typing.parentNode.appendChild(msg);
        }, 2800);
      }
    });
  }, { threshold: 0.5 });
  if (samPanel) samObserver.observe(samPanel);

  // ── MOTIF CARD AUTO-CYCLE ────────────────────────────────
  const motifCards = document.querySelectorAll('.motif-card');
  let motifIdx = 0;

  function cycleMotifs() {
    motifCards.forEach(c => {
      c.style.borderColor = '';
      c.style.background  = '';
      c.style.transform   = '';
    });
    if (motifCards[motifIdx]) {
      motifCards[motifIdx].style.borderColor = 'var(--indigo-300)';
      motifCards[motifIdx].style.background  = 'var(--indigo-50)';
      motifCards[motifIdx].style.transform   = 'translateX(4px)';
    }
    motifIdx = (motifIdx + 1) % motifCards.length;
  }
  if (motifCards.length) {
    cycleMotifs();
    setInterval(cycleMotifs, 1800);
  }

  // ── HERO PARALLAX (via CSS background — no separate glow divs) ──────────────────────────────
  // The hero uses CSS background gradients, no JS needed.

  // ── CTA / SIGNUP BUTTONS ─────────────────────────────────
  document.querySelectorAll('[id*="signup"], [id*="login"]').forEach(b => {
    b.addEventListener('click', () => window.open('https://dashboard.sarvam.ai/', '_blank'));
  });
  document.querySelectorAll('[id*="contact"]').forEach(b => {
    b.addEventListener('click', () => window.open('https://www.sarvam.ai/contact-us', '_blank'));
  });

  // ── FOOTER BLOOM — circular glow grows upward on scroll ─────
  const footerEl = document.getElementById('footer');
  if (footerEl) {
    const footerObserver = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          footerEl.classList.add('footer-visible');
        }
      });
    }, { threshold: 0.05, rootMargin: '0px 0px 0px 0px' });
    footerObserver.observe(footerEl);
  }

  // ── COMBINED SCROLL ──────────────────────────────────────
  let ticking = false;
  window.addEventListener('scroll', () => {
    if (!ticking) {
      requestAnimationFrame(() => { updateHeader(); ticking = false; });
      ticking = true;
    }
  }, { passive: true });

  updateHeader(); // init
  console.log('%c✦ Sarvam AI loaded', 'color:#6366f1;font-weight:600');
});
