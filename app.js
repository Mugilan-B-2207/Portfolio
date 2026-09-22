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
    if (savedTheme) {
      return savedTheme;
    }
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: light)').matches
      ? 'light'
      : 'dark';
  };

  const applyTheme = (theme) => {
    if (theme === 'light') {
      document.body.classList.remove('dark-theme');
      document.body.classList.add('light-theme');
      if (themeIcon) {
        themeIcon.classList.remove('fa-moon');
        themeIcon.classList.add('fa-sun');
      }
    } else {
      document.body.classList.remove('light-theme');
      document.body.classList.add('dark-theme');
      if (themeIcon) {
        themeIcon.classList.remove('fa-sun');
        themeIcon.classList.add('fa-moon');
      }
    }
    localStorage.setItem('theme', theme);
  };

  // Initial theme application
  const currentTheme = getPreferredTheme();
  applyTheme(currentTheme);

  if (themeToggle) {
    themeToggle.addEventListener('click', () => {
      const activeTheme = document.body.classList.contains('light-theme') ? 'dark' : 'light';
      applyTheme(activeTheme);
    });
  }

  // ---------------- 2. Sticky Navigation & Scroll Spy ----------------
  const header = document.getElementById('header');
  const navLinks = document.querySelectorAll('.nav-link');
  const sections = document.querySelectorAll('section[id]');
  const mobileToggle = document.getElementById('mobileToggle');
  const navMenu = document.getElementById('navMenu');

  const handleScroll = () => {
    if (window.scrollY > 50) {
      header.classList.add('scrolled');
    } else {
      header.classList.remove('scrolled');
    }

    let current = '';
    const scrollPosition = window.scrollY + 180;

    sections.forEach(section => {
      const sectionTop = section.offsetTop;
      const sectionHeight = section.offsetHeight;
      if (scrollPosition >= sectionTop && scrollPosition < sectionTop + sectionHeight) {
        current = section.getAttribute('id');
      }
    });

    navLinks.forEach(link => {
      link.classList.remove('active');
      const href = link.getAttribute('href');
      if (href === `#${current}`) {
        link.classList.add('active');
      }
    });
  };

  window.addEventListener('scroll', handleScroll);
  handleScroll();

  // Mobile Menu Toggle
  if (mobileToggle && navMenu) {
    mobileToggle.addEventListener('click', () => {
      navMenu.classList.toggle('open');
    });

    navLinks.forEach(link => {
      link.addEventListener('click', () => {
        navMenu.classList.remove('open');
      });
    });
  }

  // ---------------- 3. Project Filtering ----------------
  const filterBtns = document.querySelectorAll('.filter-btn');
  const projectCards = document.querySelectorAll('.project-card');

  filterBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      filterBtns.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      const filter = btn.getAttribute('data-filter');

      projectCards.forEach(card => {
        if (filter === 'all') {
          card.style.display = 'flex';
          card.style.animation = 'fadeIn 0.35s ease forwards';
        } else {
          const categories = card.getAttribute('data-category') || '';
          if (categories.includes(filter)) {
            card.style.display = 'flex';
            card.style.animation = 'fadeIn 0.35s ease forwards';
          } else {
            card.style.display = 'none';
          }
        }
      });
    });
  });

  // ---------------- 4. Contact Form Submission & Google Sheet Sync ----------------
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
    if (!isValid) {
      parent.classList.add('has-error');
    } else {
      parent.classList.remove('has-error');
    }
  };

  [nameInput, emailInput, messageInput].forEach(input => {
    if (input) {
      input.addEventListener('input', () => {
        setGroupError(input, true);
      });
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

      // Show Sending State
      if (btnText && btnLoader) {
        btnText.style.display = 'none';
        btnLoader.style.display = 'inline-flex';
      }
      submitBtn.disabled = true;

      // Google Sheet Integration Endpoint
      const endpoint = GOOGLE_SHEETS_SCRIPT_URL || window.GOOGLE_SHEETS_SCRIPT_URL || '';

      const formDataPayload = {
        timestamp: new Date().toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }),
        name: nameInput.value.trim(),
        email: emailInput.value.trim(),
        subject: document.getElementById('contactSubject') ? document.getElementById('contactSubject').value : 'General Inquiry',
        message: messageInput.value.trim()
      };

      // Dispatch to Google Sheet (using universal dual-dispatch: hidden iframe + fetch keepalive)
      if (endpoint) {
        sendToGoogleSheet(endpoint, formDataPayload);
      }

      // Also store locally in localStorage for backup
      try {
        const savedSubmissions = JSON.parse(localStorage.getItem('portfolio_submissions') || '[]');
        savedSubmissions.push(formDataPayload);
        localStorage.setItem('portfolio_submissions', JSON.stringify(savedSubmissions));
      } catch (e) { }

      // Complete submission animation & trigger success modal
      setTimeout(() => {
        if (btnText && btnLoader) {
          btnText.style.display = 'inline';
          btnLoader.style.display = 'none';
        }
        submitBtn.disabled = false;
        contactForm.reset();

        // Trigger Success Modal
        openModal(successModal);
      }, 500);
    });
  }

  // Explicit App Picker triggers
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

  // Universal Google Sheet Dispatcher (Supports file://, http://, and https://)
  function sendToGoogleSheet(endpoint, data) {
    if (!endpoint) return;

    // Method A: Hidden Iframe + Form (Guaranteed delivery regardless of CORS or file:// origin)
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

      setTimeout(() => {
        form.remove();
      }, 2000);
    } catch (e) {
      console.log('Iframe dispatch notice:', e);
    }

    // Method B: Keepalive Fetch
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
    } catch (e) {}
  }

  // ---------------- 5. Modal Helpers ----------------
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

  // Close modals on backdrop click
  const detailModal = document.getElementById('projectDetailModal');
  [successModal, detailModal].forEach(modal => {
    if (modal) {
      modal.addEventListener('click', (e) => {
        if (e.target === modal) {
          closeModal(modal);
        }
      });
    }
  });

  // Close modals on Escape key
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeModal(successModal);
      closeModal(detailModal);
    }
  });

  // ---------------- 6. Project Details Modal Content ----------------
  window.openProjectModal = (projectId) => {
    const contentContainer = document.getElementById('projectDetailContent');

    const projectData = {
      wgt: {
        title: "WGT Corporate Platform (Singapore)",
        category: "Enterprise Web Engineering · Singapore Client",
        summary: "End-to-end web platform engineered for Singapore corporate enterprise WGT, delivering high performance, responsive aesthetics, and global client workflows.",
        features: [
          "Developed modular, cross-device web interfaces tailored to Singapore enterprise requirements.",
          "Engineered lightweight asset loading and SEO optimization for international business accessibility.",
          "Seamless navigation structure for international logistics and technical solutions showcase.",
          "Hosted source repository on GitHub with clean branch architecture."
        ],
        repo: "https://github.com/Mugilan-B-2207/WGT",
        ieee: null
      },
      vision: {
        title: "Gender, Age & Emotion Detection Vision Suite",
        category: "Deep Learning · Computer Vision Research",
        summary: "Multi-task convolutional neural network leveraging ResNet50 transfer learning to perform simultaneous facial feature extraction and multi-label prediction.",
        features: [
          "Achieved 97.2% classification accuracy for Gender Detection.",
          "Achieved 84.6% accuracy in Age Bracket Classification.",
          "Achieved 81.4% accuracy across 7 discrete Facial Emotion states.",
          "Integrated OpenCV pipeline for real-time video feed face alignment and bounding box inference."
        ],
        repo: null,
        ieee: null
      },
      security: {
        title: "API Security Assessment using Machine Learning",
        category: "Cybersecurity & Predictive AI",
        summary: "Machine learning classifier designed to audit REST and GraphQL APIs for latent security risks and authorization configuration flaws.",
        features: [
          "Trained K-Nearest Neighbors (KNN) algorithm on security token patterns, encryption methods, and authentication headers.",
          "Automated vulnerability scoring and similarity clustering with known vulnerable API schemas.",
          "Engineered domain-specific feature extractors for high recall anomaly detection.",
          "Delivered actionable remediation recommendations for developer teams."
        ],
        repo: null,
        ieee: null
      }
    };

    const data = projectData[projectId];
    if (!data || !contentContainer) return;

    contentContainer.innerHTML = `
      <div class="project-modal-header">
        <span class="project-modal-domain">${data.category}</span>
        <h2 class="project-modal-title">${data.title}</h2>
      </div>
      <div class="project-modal-body">
        <p class="modal-summary">${data.summary}</p>
        
        <h4 class="modal-subheading"><i class="fa-solid fa-list-check"></i> Key Engineering Highlights</h4>
        <ul class="modal-list">
          ${data.features.map(f => `<li>${f}</li>`).join('')}
        </ul>

        <div class="modal-actions" style="margin-top: 2rem; display: flex; gap: 1rem; flex-wrap: wrap;">
          ${data.repo ? `<a href="${data.repo}" target="_blank" rel="noopener noreferrer" class="btn btn-primary btn-sm"><i class="fa-brands fa-github"></i> View GitHub Repo</a>` : ''}
          <button class="btn btn-secondary btn-sm" onclick="document.getElementById('projectDetailModal').classList.remove('active'); document.body.style.overflow='';">Close Details</button>
        </div>
      </div>
    `;

    openModal(detailModal);
  };

  const closeDetailBtn = document.getElementById('closeDetailModal');
  if (closeDetailBtn && detailModal) {
    closeDetailBtn.addEventListener('click', () => {
      closeModal(detailModal);
    });
  }
});
