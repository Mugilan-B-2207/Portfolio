/**
 * Mugilan B - Portfolio Interaction & Core Engine
 * Google Sheet Target: https://docs.google.com/spreadsheets/d/1kQKqPTAS1GSBcqy8FmNwwBKtD-JCjWM-BPuyWN3Vnfg/edit
 */

// Deployed Google Apps Script Web App URL for Mugilan's Google Sheet
const GOOGLE_SHEETS_SCRIPT_URL = "https://script.google.com/macros/s/AKfycbzH-qTAreE5oB1-p5sTCgKMJLOzfP1RmRGfWh-9pwFLsaLQj1cQnj_95tiHXWW46qBi/exec";

document.addEventListener('DOMContentLoaded', () => {
  // ---------------- 1. Theme Switcher (Light / Dark Mode) ----------------
  const themeToggle = document.getElementById('themeToggle');
  const themeIcon = document.getElementById('themeIcon');

  const getPreferredTheme = () => {
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) return savedTheme;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
      ? 'light'
      : 'dark';
  };

  const applyTheme = (theme) => {
    const isLight = theme === 'light';
    document.body.classList.toggle('light-theme', isLight);
    document.body.classList.toggle('dark-theme', !isLight);

    if (themeIcon) {
      themeIcon.classList.toggle('fa-sun', isLight);
      themeIcon.classList.toggle('fa-moon', !isLight);
    }

    const themeMeta = document.querySelector('meta[name="theme-color"]');
    if (themeMeta) {
      themeMeta.setAttribute('content', isLight ? '#f8fafc' : '#0c0d12');
    }

    localStorage.setItem('theme', theme);
  };

  applyTheme(getPreferredTheme());

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const nextTheme = document.body.classList.contains('light-theme') ? 'dark' : 'light';
      applyTheme(nextTheme);
    });
  }

  // ---------------- 2. Sticky Nav, Scroll Progress, Back-to-Top & Scroll Spy ----------------
  const header = document.getElementById('header');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');
  const scrollProgress = document.getElementById('scrollProgress');
  const backToTopBtn = document.getElementById('backToTop');

  const handleScroll = () => {
    const scrollY = window.scrollY;

    if (header) {
      header.classList.toggle('scrolled', scrollY > 50);
    }

    if (scrollProgress) {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      const progress = docHeight > 0 ? Math.min(100, (scrollY / docHeight) * 100) : 0;
      scrollProgress.style.width = `${progress}%`;
    }

    if (backToTopBtn) {
      backToTopBtn.classList.toggle('visible', scrollY > 500);
    }

    let current = '';
    const scrollPosition = scrollY + 180;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      const isActive = link.getAttribute('href') === `#${current}`;
      link.classList.toggle('active', isActive);
    });
  };

  window.addEventListener('scroll', handleScroll, { passive: true });
  handleScroll();

  if (backToTopBtn) {
    backToTopBtn.addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  if (mobileToggle && navMenu) {
    const setMenuOpen = (isOpen) => {
      navMenu.classList.toggle('open', isOpen);
      mobileToggle.setAttribute('aria-expanded', String(isOpen));
    };

    mobileToggle.addEventListener('click', () => {
      setMenuOpen(!navMenu.classList.contains('open'));
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => setMenuOpen(false));
    });
  }

  // ---------------- 3. Scroll Reveal Animations ----------------
  const revealElements = document.querySelectorAll('[data-reveal]');
  if ('IntersectionObserver' in window) {
    const revealObserver = new IntersectionObserver(
      (entries, observer) => {
        entries.forEach(entry => {
          if (entry.isIntersecting) {
            entry.target.classList.add('revealed');
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.08, rootMargin: '0px 0px -30px 0px' }
    );
    revealElements.forEach(el => revealObserver.observe(el));
  } else {
    revealElements.forEach(el => el.classList.add('revealed'));
  }

  // ---------------- 4. Skill Domain Filtering ----------------
  const skillFilterBtns = document.querySelectorAll('.skill-filter-btn');
  const skillCards = document.querySelectorAll('.skill-category[data-skill-group]');

  skillFilterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      skillFilterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      const group = btn.getAttribute('data-skill-filter');
      skillCards.forEach(card => {
        const matches = group === 'all' || card.getAttribute('data-skill-group') === group;
        card.style.display = matches ? '' : 'none';
        if (matches) {
          card.style.animation = 'fadeIn 0.3s ease forwards';
        }
      });
    });
  });

  // ---------------- 5. Project Filtering ----------------
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => {
        b.classList.remove('active');
        b.setAttribute('aria-pressed', 'false');
      });
      btn.classList.add('active');
      btn.setAttribute('aria-pressed', 'true');

      const filter = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        const categories = card.getAttribute('data-category') || '';
        const shouldShow = filter === 'all' || categories.includes(filter);
        // Clearing inline display preserves CSS flex or featured 2-column grid layout
        card.style.display = shouldShow ? '' : 'none';
        if (shouldShow) {
          card.style.animation = 'fadeIn 0.35s ease forwards';
        }
      });
    });
  });

  // ---------------- 6. Copy-to-Clipboard & Toast Notification ----------------
  const toastNotice = document.getElementById('toastNotice');
  let toastTimer = null;

  const showToast = (message) => {
    if (!toastNotice) return;
    toastNotice.textContent = message;
    toastNotice.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastNotice.classList.remove('show');
    }, 2400);
  };

  document.querySelectorAll('.copy-btn[data-copy]').forEach(btn => {
    btn.addEventListener('click', async () => {
      const value = btn.getAttribute('data-copy');
      if (!value) return;
      try {
        await navigator.clipboard.writeText(value);
        showToast(`Copied "${value}" to clipboard`);
      } catch (err) {
        showToast(`Copy value: ${value}`);
      }
    });
  });

  // ---------------- 7. Contact Form Submission & Google Sheet Sync ----------------
  const contactForm = document.getElementById('portfolioContactForm');
  const submitBtn = document.getElementById('submitBtn');
  const btnText = submitBtn ? submitBtn.querySelector('.btn-text') : null;
  const btnLoader = submitBtn ? submitBtn.querySelector('.btn-loader') : null;
  const successModal = document.getElementById('successModal');
  const closeSuccessModal = document.getElementById('closeSuccessModal');
  const dismissSuccessBtn = document.getElementById('dismissSuccessBtn');

  const nameInput = document.getElementById('contactName');
  const emailInput = document.getElementById('contactEmail');
  const messageInput = document.getElementById('contactMessage');

  const validateEmail = (email) => {
    return String(email)
      .toLowerCase()
      .match(
        /^(([^<>()[\]\\.,;:\s@"]+(\.[^<>()[\]\\.,;:\s@"]+)*)|(".+"))@((\[[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\.[0-9]{1,3}\])|(([a-zA-Z\-0-9]+\.)+[a-zA-Z]{2,}))$/
      );
  };

  const setGroupError = (input, isValid) => {
    const parent = input.closest('.form-group');
    if (!parent) return;
    parent.classList.toggle('has-error', !isValid);
  };

  [nameInput, emailInput, messageInput].forEach(input => {
    if (input) {
      input.addEventListener('input', () => setGroupError(input, true));
    }
  });

  if (contactForm) {
    contactForm.addEventListener('submit', (e) => {
      e.preventDefault();

      let isValid = true;

      if (!nameInput.value.trim()) {
        setGroupError(nameInput, false);
        isValid = false;
      }

      if (!emailInput.value.trim() || !validateEmail(emailInput.value.trim())) {
        setGroupError(emailInput, false);
        isValid = false;
      }

      if (!messageInput.value.trim()) {
        setGroupError(messageInput, false);
        isValid = false;
      }

      if (!isValid) return;

      if (btnText && btnLoader) {
        btnText.style.display = 'none';
        btnLoader.style.display = 'inline-flex';
      }
      submitBtn.disabled = true;

      const endpoint = GOOGLE_SHEETS_SCRIPT_URL || window.GOOGLE_SHEETS_SCRIPT_URL || '';

      const formDataPayload = {
        timestamp: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        subject: document.getElementById('contactSubject')
          ? document.getElementById('contactSubject').value
          : 'General Inquiry',
        message: messageInput.value.trim()
      };

      if (endpoint) {
        sendToGoogleSheet(endpoint, formDataPayload);
      }

      try {
        const savedSubmissions = JSON.parse(localStorage.getItem('portfolio_submissions') || '[]');
        savedSubmissions.push(formDataPayload);
        localStorage.setItem('portfolio_submissions', JSON.stringify(savedSubmissions));
      } catch (err) {}

      setTimeout(() => {
        if (btnText && btnLoader) {
          btnText.style.display = 'inline';
          btnLoader.style.display = 'none';
        }
        submitBtn.disabled = false;
        contactForm.reset();
        openModal(successModal);
      }, 500);
    });
  }

  const phoneAppPickerBtn = document.getElementById('phoneAppPickerBtn');
  const mailAppPickerBtn = document.getElementById('mailAppPickerBtn');

  if (phoneAppPickerBtn) {
    phoneAppPickerBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = 'tel:+919363374844';
    });
  }

  if (mailAppPickerBtn) {
    mailAppPickerBtn.addEventListener('click', (e) => {
      e.preventDefault();
      window.location.href = 'mailto:mugilanbara161@gmail.com';
    });
  }

  function sendToGoogleSheet(endpoint, data) {
    if (!endpoint) return;

    try {
      let iframe = document.getElementById('gscript_target_iframe');
      if (!iframe) {
        iframe = document.createElement('iframe');
        iframe.id = 'gscript_target_iframe';
        iframe.name = 'gscript_target_iframe';
        iframe.style.display = 'none';
        iframe.style.width = '0';
        iframe.style.height = '0';
        document.body.appendChild(iframe);
      }

      const form = document.createElement('form');
      form.method = 'POST';
      form.action = endpoint;
      form.target = 'gscript_target_iframe';
      form.style.display = 'none';

      for (const key in data) {
        const input = document.createElement('input');
        input.type = 'hidden';
        input.name = key;
        input.value = data[key];
        form.appendChild(input);
      }

      document.body.appendChild(form);
      form.submit();

      setTimeout(() => form.remove(), 2000);
    } catch (err) {
      console.log('Iframe dispatch notice:', err);
    }

    try {
      const params = new URLSearchParams();
      for (const key in data) {
        params.append(key, data[key]);
      }
      fetch(endpoint, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: params.toString(),
        keepalive: true
      }).catch(() => {});
    } catch (err) {}
  }

  // ---------------- 8. Modal Helpers ----------------
  const openModal = (modal) => {
    if (!modal) return;
    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  };

  const closeModal = (modal) => {
    if (!modal) return;
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  };

  if (closeSuccessModal) {
    closeSuccessModal.addEventListener('click', () => closeModal(successModal));
  }
  if (dismissSuccessBtn) {
    dismissSuccessBtn.addEventListener('click', () => closeModal(successModal));
  }

  const detailModal = document.getElementById('projectDetailModal');
  [successModal, detailModal].forEach(modal => {
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal(modal);
      });
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(successModal);
      closeModal(detailModal);
    }
  });

  // ---------------- 9. Project Details Modal Content ----------------
  const projectData = {
    aurafit: {
      title: "Real-Time Virtual Try-On for Fashion E-Commerce",
      category: "Generative AI · Diffusion Models · IEEE Published",
      summary: "Designed and trained a diffusion-based image generation model from scratch to transfer garments realistically onto human images, paired with full data preprocessing and training pipelines.",
      metrics: [
        { val: "64,000", label: "DressCode Images" },
        { val: "64 GB · 512px", label: "Dataset Pipeline" },
        { val: "RTX 3050", label: "Trained From Scratch" }
      ],
      features: [
        "Designed and trained a diffusion-based image generation architecture from scratch for realistic garment transfer onto human subjects.",
        "Built end-to-end preprocessing and training pipelines for the DressCode fashion dataset (64,000 images, 64 GB, 512 px resolution) on an RTX 3050 GPU.",
        "Integrated OTTDiffusion from Hugging Face with dual-mode CPU and CUDA/GPU inference optimization for web deployment.",
        "Published the research paper at IEEE ICISDIKSA 2026 (01/2026)."
      ],
      live: "https://aurafit-phi.vercel.app/",
      repo: "https://github.com/Mugilan-B-2207/VTON",
      ieee: "https://www.atlantis-press.com/proceedings/icisdiksa-26/126020272",
      video: "https://drive.google.com/drive/folders/1wWcZCoJnQxDLUptydLU5CVHhfdvvYb5d?usp=drive_link"
    },
    vision: {
      title: "Gender, Age & Emotion Detection System",
      category: "Deep Learning · Computer Vision",
      summary: "Multi-task facial attribute detection system powered by ResNet50 transfer learning and trained on the 13 GB UTKFace dataset with custom preprocessing and augmentation.",
      metrics: [
        { val: "97.2%", label: "Gender Accuracy" },
        { val: "84.6%", label: "Age Prediction" },
        { val: "81.4%", label: "Emotion Recognition" }
      ],
      features: [
        "Built a multi-task ResNet50 transfer learning architecture for simultaneous gender, age bracket, and emotion classification.",
        "Curated and augmented the UTKFace dataset (13 GB) with normalized facial crops, lighting invariance, and geometric transforms.",
        "Achieved 97.2% gender classification, 84.6% age prediction, and 81.4% emotion recognition accuracy.",
        "Integrated OpenCV pipeline for real-time face detection and attribute inference."
      ],
      live: null,
      repo: null,
      ieee: null,
      video: null
    },
    security: {
      title: "API Security Assessment",
      category: "Machine Learning · API Security",
      summary: "K-Nearest Neighbors (KNN) security classifier engineered to flag potential API vulnerabilities from authentication and encryption metadata and recommend comparable secure profiles.",
      metrics: [
        { val: "KNN", label: "Classifier Model" },
        { val: "Auth & Crypto", label: "Feature Vector" },
        { val: "Similarity", label: "Risk Matching" }
      ],
      features: [
        "Built a K-Nearest Neighbors classifier to detect latent API security vulnerabilities from authentication methods and encryption techniques.",
        "Applied structured feature engineering and preprocessing across API configuration attributes.",
        "Developed similarity-based recommendations surfacing APIs with comparable security profiles to guide remediation."
      ],
      live: null,
      repo: null,
      ieee: null,
      video: null
    },
    sivionx: {
      title: "SivionX SaaS Cloud & Flutter Platform",
      category: "Mobile Engineering · Auth · Automated QA",
      summary: "Production cross-platform mobile and API engineering delivered in a 2-person team on 2-week release cycles using OpenSpec-based spec-driven development.",
      metrics: [
        { val: "20 Screens", label: "Flutter & Dart" },
        { val: "100+ Tests", label: "Playwright & Robot" },
        { val: "75%+ Cov.", label: "50+ Bugs Caught" }
      ],
      features: [
        "Built 20 Flutter screens, features, and API integrations using Dart, Riverpod, Dio, and GoRouter.",
        "Implemented REST API workflows and AWS Cognito authentication across mobile and web surfaces.",
        "Automated 100+ functional and regression test cases with Playwright and Robot Framework, reaching 75%+ app and API coverage and catching 50+ bugs pre-release.",
        "Followed OpenSpec-based spec-driven development for predictable 2-week release cycles."
      ],
      live: "https://sivionx.in/",
      repo: null,
      ieee: null,
      video: null
    },
    wgt: {
      title: "WGT Corporate Platform (Singapore)",
      category: "Enterprise Web Engineering · Singapore Client",
      summary: "End-to-end corporate web platform engineered for Singapore enterprise WGT with modular UI architecture, fast asset delivery, and responsive cross-device workflows.",
      metrics: [
        { val: "Singapore", label: "Enterprise Client" },
        { val: "Responsive", label: "Cross-Device UI" },
        { val: "Optimized", label: "Fast Page Loads" }
      ],
      features: [
        "Developed modular, cross-device web interfaces tailored to Singapore enterprise requirements.",
        "Engineered lightweight asset loading and accessible navigation for client service discovery.",
        "Collaborated with stakeholders to translate business specifications into clean front-end code.",
        "Maintained clean source architecture on GitHub."
      ],
      live: null,
      repo: "https://github.com/Mugilan-B-2207/WGT",
      ieee: null,
      video: null
    }
  };

  window.openProjectModal = (projectId) => {
    const contentContainer = document.getElementById('projectDetailContent');
    const data = projectData[projectId];
    if (!data || !contentContainer) return;

    const metricsHtml = data.metrics
      ? `<div class="modal-metrics-grid">
          ${data.metrics.map(m => `
            <div class="modal-metric-box">
              <span class="modal-metric-val">${m.val}</span>
              <span class="modal-metric-label">${m.label}</span>
            </div>
          `).join('')}
        </div>`
      : '';

    contentContainer.innerHTML = `
      <div class="project-modal-header">
        <span class="project-modal-domain">${data.category}</span>
        <h2 class="project-modal-title">${data.title}</h2>
      </div>
      <div class="project-modal-body">
        ${metricsHtml}
        <p class="modal-summary">${data.summary}</p>
        <h4 class="modal-subheading"><i class="fa-solid fa-list-check"></i> Key Engineering Highlights</h4>
        <ul class="modal-list">
          ${data.features.map(f => `<li>${f}</li>`).join('')}
        </ul>
        <div class="modal-actions" style="margin-top: 2rem; display: flex; gap: 0.75rem; flex-wrap: wrap;">
          ${data.live ? `<a href="${data.live}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm"><i class="fa-solid fa-arrow-up-right-from-square"></i> Live Site</a>` : ''}
          ${data.repo ? `<a href="${data.repo}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm"><i class="fa-brands fa-github"></i> GitHub Repo</a>` : ''}
          ${data.ieee ? `<a href="${data.ieee}" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm"><i class="fa-solid fa-scroll"></i> IEEE Paper</a>` : ''}
          ${data.video ? `<a href="${data.video}" target="_blank" rel="noopener noreferrer" class="btn btn-ghost btn-sm"><i class="fa-solid fa-play"></i> Demo Video</a>` : ''}
          <button class="btn btn-secondary btn-sm" id="closeModalActionBtn">Close</button>
        </div>
      </div>
    `;

    const closeActionBtn = document.getElementById('closeModalActionBtn');
    if (closeActionBtn) {
      closeActionBtn.addEventListener('click', () => closeModal(detailModal));
    }

    openModal(detailModal);
  };

  const closeDetailBtn = document.getElementById('closeDetailModal');
  if (closeDetailBtn && detailModal) {
    closeDetailBtn.addEventListener('click', () => closeModal(detailModal));
  }
});
