// --- Theme Toggle ---
const root = document.documentElement;
const body = document.body;
const themeToggle = document.getElementById("theme-toggle");
const icon = themeToggle.querySelector("i");

function setThemeUI(theme) {
  icon.className = theme === "light" ? "fas fa-sun" : "fas fa-moon";
  themeToggle.setAttribute("aria-pressed", String(theme === "light"));
  const meta = document.querySelector('meta[name="theme-color"]');
  if (meta) meta.setAttribute("content", theme === "light" ? "#fffbf2" : "#0c0b14");
}
// The saved theme was already applied by the inline <head> script
setThemeUI(root.getAttribute("data-theme") || "dark");

themeToggle.addEventListener("click", () => {
  const newTheme = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
  root.setAttribute("data-theme", newTheme);
  setThemeUI(newTheme);
  try { localStorage.setItem("theme", newTheme); } catch (e) {}
  updateParticlesTheme(newTheme); // particle colours follow the theme
});

// --- Modals (single, accessible implementation) ---
let lastFocused = null;

function openModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  lastFocused = document.activeElement;
  modal.classList.add('active');
  document.body.style.overflow = 'hidden'; // stop background scrolling
  const closeBtn = modal.querySelector('.close-modal');
  if (closeBtn) closeBtn.focus();
}

function closeModal(modalId) {
  const modal = document.getElementById(modalId);
  if (!modal) return;
  modal.classList.remove('active');
  document.body.style.overflow = '';
  if (lastFocused) lastFocused.focus();
}

// Close when clicking the dark backdrop
window.addEventListener('click', (e) => {
  if (e.target.classList.contains('modal-overlay')) closeModal(e.target.id);
});
// Close with Esc
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') document.querySelectorAll('.modal-overlay.active').forEach(m => closeModal(m.id));
});

// --- Mobile Menu ---
const hamburger = document.querySelector(".hamburger");
const navMenu = document.querySelector(".nav-menu");
const navLinks = document.querySelectorAll(".nav-link");

function setMenu(open) {
  hamburger.classList.toggle("active", open);
  navMenu.classList.toggle("active", open);
  hamburger.setAttribute("aria-expanded", String(open));
  hamburger.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  document.body.classList.toggle("menu-open", open);
}

hamburger.addEventListener("click", () => setMenu(!navMenu.classList.contains("active")));
navLinks.forEach(link => link.addEventListener("click", () => setMenu(false)));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") setMenu(false); });
window.addEventListener("resize", () => { if (window.innerWidth > 768) setMenu(false); });

// --- Scroll Animation ---
const observerOptions = { threshold: 0.15 };
const observer = new IntersectionObserver((entries, observer) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add("show");
      observer.unobserve(entry.target);
    }
  });
}, observerOptions);

document.querySelectorAll('.hidden-left, .hidden-right, .hidden-up').forEach((el) => observer.observe(el));

// --- Contact Form Handling ---
const contactForm = document.getElementById('contactForm');
const formStatus = contactForm.querySelector('.form-status');

function setStatus(message, type) {
  formStatus.textContent = message;
  formStatus.className = 'form-status' + (type ? ' ' + type : '');
}

contactForm.addEventListener('submit', async (e) => {
  e.preventDefault(); // prevents page reload
  const btn = contactForm.querySelector('.submit-btn');
  if (btn.disabled) return; // ignore double clicks
  const originalHTML = btn.innerHTML;

  btn.disabled = true;
  btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
  setStatus('');

  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
      body: JSON.stringify(Object.fromEntries(new FormData(contactForm)))
    });
    const data = await response.json();
    if (!response.ok || !data.success) throw new Error(data.message || 'Request failed');

    btn.innerHTML = '<i class="fas fa-check"></i> Sent!';
    btn.classList.add('is-success');
    setStatus("Thanks! Your message was sent. I'll get back to you soon.", 'success');
    contactForm.reset();
  } catch (error) {
    console.error(error);
    btn.innerHTML = '<i class="fas fa-triangle-exclamation"></i> Failed';
    btn.classList.add('is-error');
    setStatus('Something went wrong. Please try again, or email me directly.', 'error');
  } finally {
    setTimeout(() => {
      btn.innerHTML = originalHTML;
      btn.disabled = false;
      btn.classList.remove('is-success', 'is-error');
    }, 3000);
  }
});


/* =========================================
   UNIFIED SKILLS & CERTIFICATIONS HUB
   Accessible Tabs + Keyboard Navigation
========================================= */

(() => {

    function initializeSkillsHub() {

        const hubs = document.querySelectorAll(".skills-hub");

        hubs.forEach(hub => {

            const tabContainer = hub.querySelector(".skills-tabs");

            const tabs = Array.from(
                hub.querySelectorAll(".skills-tab")
            );

            const panels = Array.from(
                hub.querySelectorAll(".skills-panel")
            );

            if (!tabContainer || tabs.length !== 2 || panels.length !== 2) {
                console.warn("Skills Hub: Tabs or panels are missing.");
                return;
            }

            /* =====================================
               ACTIVATE TAB
            ===================================== */

            function activateTab(selectedTab, moveFocus = false) {

                const targetId =
                    selectedTab.getAttribute("aria-controls");

                const targetPanel =
                    hub.querySelector(`#${targetId}`);

                if (!targetPanel || !panels.includes(targetPanel)) {
                    return;
                }

                // Update selected tab
                tabs.forEach(tab => {

                    const active = tab === selectedTab;

                    tab.classList.toggle("active", active);

                    tab.setAttribute(
                        "aria-selected",
                        String(active)
                    );

                    tab.tabIndex = active ? 0 : -1;

                });

                // Move the animated tab indicator
                tabContainer.dataset.active =
                    targetId === "certsPanel" ? "certs" : "skills";

                // Show only the selected panel
                panels.forEach(panel => {
                    panel.hidden = panel !== targetPanel;
                });

                // Restart panel entrance animation
                targetPanel.style.animation = "none";

                void targetPanel.offsetHeight;

                targetPanel.style.animation = "";

                if (moveFocus) {
                    selectedTab.focus();
                }

            }


            /* =====================================
               TAB CLICK
            ===================================== */

            tabs.forEach(tab => {

                tab.addEventListener("click", () => {
                    activateTab(tab);
                });

            });


            /* =====================================
               KEYBOARD NAVIGATION
            ===================================== */

            tabs.forEach((tab, index) => {

                tab.addEventListener("keydown", event => {

                    let nextIndex = index;

                    switch (event.key) {

                        case "ArrowRight":
                            nextIndex = (index + 1) % tabs.length;
                            break;

                        case "ArrowLeft":
                            nextIndex =
                                (index - 1 + tabs.length) % tabs.length;
                            break;

                        case "Home":
                            nextIndex = 0;
                            break;

                        case "End":
                            nextIndex = tabs.length - 1;
                            break;

                        default:
                            return;

                    }

                    event.preventDefault();

                    activateTab(tabs[nextIndex], true);

                });

            });


            /* =====================================
               INITIAL TAB
            ===================================== */

            const initialTab =
                tabs.find(tab =>
                    tab.getAttribute("aria-selected") === "true"
                ) || tabs[0];

            activateTab(initialTab);

        });

    }


    /* =====================================
       INITIALIZE AFTER DOM IS READY
    ===================================== */

    if (document.readyState === "loading") {

        document.addEventListener(
            "DOMContentLoaded",
            initializeSkillsHub,
            { once: true }
        );

    } else {

        initializeSkillsHub();

    }

})();


// --- Projects Carousel Navigation ---

/* =========================================
   PROJECTS - 3D STACKED CARD CAROUSEL
========================================= */

(() => {

    const deck = document.getElementById("projectStack");
    const pagination = document.getElementById("projectStackPagination");

    if (!deck || !pagination) return;

    const cards = Array.from(
        deck.querySelectorAll(".stack-card")
    );

    const total = cards.length;

    if (!total) return;

    const prefersReducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    let activeIndex = 0;
    let isAnimating = false;

    // Pointer / swipe state
    let pointerDown = false;
    let dragging = false;

    let startX = 0;
    let startY = 0;
    let currentX = 0;
    let startTime = 0;

    const SWIPE_THRESHOLD = 75;
    const ANIMATION_DURATION = prefersReducedMotion ? 0 : 480;

    /* =====================================
       CREATE PAGINATION DOTS
    ===================================== */

    const dots = cards.map((card, index) => {

        const dot = document.createElement("button");

        dot.type = "button";
        dot.className = "project-stack-dot";

        dot.setAttribute(
            "aria-label",
            `Show project ${index + 1}`
        );

        dot.setAttribute(
            "aria-current",
            index === 0 ? "true" : "false"
        );

        dot.addEventListener("click", () => {
            goToProject(index);
        });

        pagination.appendChild(dot);

        return dot;

    });

    /* =====================================
       UPDATE CARDS AND DOTS
    ===================================== */

    function renderStack() {

        cards.forEach((card, index) => {

            const position =
                (index - activeIndex + total) % total;

            let state = "hidden";

            if (position === 0) {
                state = "active";
            } else if (position === 1) {
                state = "next";
            } else if (position === 2) {
                state = "third";
            }

            card.dataset.position = state;

            const isActive = position === 0;

            card.setAttribute(
                "aria-hidden",
                String(!isActive)
            );

            card.inert = !isActive;

            // Reset previous drag styles.
            card.classList.remove(
                "is-dragging",
                "is-exiting"
            );

            card.style.removeProperty("--drag-x");
            card.style.removeProperty("--drag-y");
            card.style.removeProperty("--drag-rotate");
            card.style.removeProperty("--exit-x");
            card.style.removeProperty("--exit-rotate");

        });

        dots.forEach((dot, index) => {

            const isActive = index === activeIndex;

            dot.classList.toggle("active", isActive);

            dot.setAttribute(
                "aria-current",
                String(isActive)
            );

        });

    }

    /* =====================================
       NEXT / PREVIOUS PROJECT
    ===================================== */

    function changeProject(direction) {

        if (isAnimating || total < 2) return;

        isAnimating = true;

        const activeCard = cards[activeIndex];

        const exitDistance =
            Math.max(window.innerWidth, deck.clientWidth) * 1.2;

        activeCard.style.setProperty(
            "--exit-x",
            `${direction * exitDistance}px`
        );

        activeCard.style.setProperty(
            "--exit-rotate",
            `${direction * 18}deg`
        );

        activeCard.classList.add("is-exiting");

        window.setTimeout(() => {

            activeIndex =
                (activeIndex + direction + total) % total;

            renderStack();

            isAnimating = false;

        }, ANIMATION_DURATION);

    }

    /* =====================================
       GO TO SELECTED PROJECT
    ===================================== */

    function goToProject(index) {

        if (isAnimating || index === activeIndex) return;

        isAnimating = true;

        const activeCard = cards[activeIndex];

        const direction = index > activeIndex ? 1 : -1;

        activeCard.style.setProperty(
            "--exit-x",
            `${direction * 180}px`
        );

        activeCard.style.setProperty(
            "--exit-rotate",
            `${direction * 12}deg`
        );

        activeCard.classList.add("is-exiting");

        window.setTimeout(() => {

            activeIndex = index;

            renderStack();

            isAnimating = false;

        }, ANIMATION_DURATION);

    }

    /* =====================================
       POINTER DOWN
    ===================================== */

    deck.addEventListener("pointerdown", event => {

        if (isAnimating) return;

        // Allow GitHub links to work normally.
        if (event.target.closest("a, button")) return;

        pointerDown = true;
        dragging = false;

        startX = event.clientX;
        startY = event.clientY;
        currentX = event.clientX;

        startTime = performance.now();

        try {
            deck.setPointerCapture(event.pointerId);
        } catch (error) {
            // Continue without pointer capture if unavailable.
        }

    });

    /* =====================================
       POINTER MOVE
    ===================================== */

    deck.addEventListener("pointermove", event => {

        if (!pointerDown || isAnimating) return;

        const deltaX = event.clientX - startX;
        const deltaY = event.clientY - startY;

        currentX = event.clientX;

        // Don't interfere with vertical page scrolling.
        if (
            !dragging &&
            Math.abs(deltaY) > 12 &&
            Math.abs(deltaY) > Math.abs(deltaX)
        ) {
            pointerDown = false;
            return;
        }

        if (Math.abs(deltaX) < 4) return;

        dragging = true;

        const activeCard = cards[activeIndex];

        activeCard.classList.add("is-dragging");

        const limitedX = Math.max(
            -180,
            Math.min(180, deltaX)
        );

        activeCard.style.setProperty(
            "--drag-x",
            `${limitedX}px`
        );

        activeCard.style.setProperty(
            "--drag-y",
            `${Math.abs(limitedX) * 0.025}px`
        );

        activeCard.style.setProperty(
            "--drag-rotate",
            `${limitedX * 0.055}deg`
        );

    });

    /* =====================================
       POINTER UP / SWIPE RELEASE
    ===================================== */

    function finishSwipe() {

        if (!pointerDown) return;

        pointerDown = false;

        if (!dragging) return;

        dragging = false;

        const deltaX = currentX - startX;

        const elapsed = Math.max(
            1,
            performance.now() - startTime
        );

        const velocity = Math.abs(deltaX) / elapsed;

        const activeCard = cards[activeIndex];

        activeCard.classList.remove("is-dragging");

        const shouldChange =
            Math.abs(deltaX) > SWIPE_THRESHOLD ||
            (
                Math.abs(deltaX) > 40 &&
                velocity > 0.6
            );

        if (shouldChange) {

            // Left swipe = next, right swipe = previous.
            changeProject(deltaX < 0 ? 1 : -1);

        } else {

            // Return the card to the original position.
            activeCard.style.removeProperty("--drag-x");
            activeCard.style.removeProperty("--drag-y");
            activeCard.style.removeProperty("--drag-rotate");

        }

    }

    deck.addEventListener("pointerup", finishSwipe);
    deck.addEventListener("pointercancel", finishSwipe);

    /* =====================================
       KEYBOARD NAVIGATION
    ===================================== */

    deck.addEventListener("keydown", event => {

        if (event.key === "ArrowRight") {

            event.preventDefault();
            changeProject(1);

        } else if (event.key === "ArrowLeft") {

            event.preventDefault();
            changeProject(-1);

        }

    });

    /* =====================================
       INITIALIZE
    ===================================== */

    renderStack();

})();


// --- Particle Network Animation (Canvas) ---
const canvas = document.getElementById("particle-canvas");
const ctx = canvas.getContext("2d");
const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const MAX_PARTICLES = 90;
const LINK_DISTANCE = 120;
let particles = [];
let particleColor = "rgba(255, 255, 255, 0.5)";
let lineColor = "rgba(255, 255, 255, 0.05)";
let lastWidth = window.innerWidth;
let rafId = null;
let resizeTimer = null;

function resizeCanvas() {
  canvas.width = window.innerWidth;
  canvas.height = window.innerHeight;
}

function updateParticlesTheme(theme) {
  const rgb = getComputedStyle(root).getPropertyValue("--particle").trim() || "255, 255, 255";
  const light = theme === "light";
  particleColor = `rgba(${rgb}, ${light ? 0.32 : 0.55})`;
  lineColor = `rgba(${rgb}, ${light ? 0.09 : 0.09})`;
  if (prefersReducedMotion && particles.length) drawFrame(false); // static mode: repaint with new colours
}
updateParticlesTheme(root.getAttribute("data-theme"));

class Particle {
  constructor() {
    this.x = Math.random() * canvas.width;
    this.y = Math.random() * canvas.height;
    this.size = Math.random() * 2 + 1;
    this.speedX = Math.random() * 1.5 - 0.75;
    this.speedY = Math.random() * 1.5 - 0.75;
  }
  update() {
    this.x += this.speedX;
    this.y += this.speedY;
    if (this.x > canvas.width || this.x < 0) this.speedX *= -1;
    if (this.y > canvas.height || this.y < 0) this.speedY *= -1;
  }
  draw() {
    ctx.fillStyle = particleColor;
    ctx.beginPath();
    ctx.arc(this.x, this.y, this.size, 0, Math.PI * 2);
    ctx.fill();
  }
}

function initParticles() {
  particles = [];
  const count = Math.min(MAX_PARTICLES, Math.floor((canvas.width * canvas.height) / 15000));
  for (let i = 0; i < count; i++) particles.push(new Particle());
}

function drawFrame(move) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  for (let i = 0; i < particles.length; i++) {
    if (move) particles[i].update();
    particles[i].draw();
    for (let j = i + 1; j < particles.length; j++) { // j = i + 1: never compare a particle with itself
      const dx = particles[i].x - particles[j].x;
      const dy = particles[i].y - particles[j].y;
      if (dx * dx + dy * dy < LINK_DISTANCE * LINK_DISTANCE) { // squared distance: no Math.sqrt needed
        ctx.beginPath();
        ctx.strokeStyle = lineColor;
        ctx.lineWidth = 1;
        ctx.moveTo(particles[i].x, particles[i].y);
        ctx.lineTo(particles[j].x, particles[j].y);
        ctx.stroke();
      }
    }
  }
}

function animateParticles() {
  drawFrame(true);
  rafId = requestAnimationFrame(animateParticles);
}

resizeCanvas();
initParticles();
if (prefersReducedMotion) {
  drawFrame(false);
} else {
  animateParticles();
  // Save battery: stop drawing while the tab is hidden
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) { cancelAnimationFrame(rafId); rafId = null; }
    else if (!rafId) animateParticles();
  });
}

window.addEventListener("resize", () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(() => {
    resizeCanvas();
    if (window.innerWidth !== lastWidth) { // ignore height-only changes (mobile address bar)
      lastWidth = window.innerWidth;
      initParticles();
    }
    if (prefersReducedMotion) drawFrame(false);
  }, 150);
});



// --- Footer year ---
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

// --- Typing effect (hero) ---
(function () {
  const el = document.getElementById('typing-text');
  if (!el || prefersReducedMotion) return; // keep the static text
  const phrases = ['Learn and Build/Code', 'Contribute to Open Source', 'Build Scalable Backends', 'Create AI Agents'];
  let p = 0, c = phrases[0].length, deleting = true;
  function tick() {
    const text = phrases[p];
    c += deleting ? -1 : 1;
    el.textContent = text.slice(0, c);
    let delay = deleting ? 40 : 80;
    if (!deleting && c === text.length) { deleting = true; delay = 1600; }
    else if (deleting && c === 0) { deleting = false; p = (p + 1) % phrases.length; delay = 400; }
    setTimeout(tick, delay);
  }
  setTimeout(tick, 1800);
})();

// --- Scroll effects: progress bar, navbar shrink, back-to-top (one throttled listener) ---
(function () {
  const progress = document.querySelector('.scroll-progress');
  const navbar = document.querySelector('.navbar');
  const toTop = document.querySelector('.back-to-top');
  let ticking = false;
  function onScroll() {
    const y = window.scrollY;
    const max = document.documentElement.scrollHeight - window.innerHeight;
    if (progress) progress.style.transform = 'scaleX(' + (max > 0 ? Math.min(y / max, 1) : 0) + ')';
    navbar.classList.toggle('scrolled', y > 20);
    if (toTop) toTop.classList.toggle('visible', y > 600);
    ticking = false;
  }
  window.addEventListener('scroll', () => {
    if (!ticking) { ticking = true; requestAnimationFrame(onScroll); }
  }, { passive: true });
  onScroll();
})();

// --- Highlight the menu link of the section being viewed ---
(function () {
  const sections = [...navLinks]
    .map(l => document.querySelector(l.getAttribute('href')))
    .filter(Boolean);
  const spy = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      navLinks.forEach(l => l.classList.toggle('active', l.getAttribute('href') === '#' + entry.target.id));
    });
  }, { rootMargin: '-45% 0px -50% 0px' });
  sections.forEach(s => spy.observe(s));
})();

// --- Count-up numbers in the hero stats ---
document.querySelectorAll('.stat-num').forEach((el) => {
  if (prefersReducedMotion) return;
  const target = Number(el.dataset.count);
  const suffix = el.dataset.suffix || '';
  const io = new IntersectionObserver(([entry], obs) => {
    if (!entry.isIntersecting) return;
    obs.disconnect();
    const start = performance.now(), duration = 1200;
    (function step(now) {
      const t = Math.min((now - start) / duration, 1);
      el.textContent = Math.round(target * (1 - Math.pow(1 - t, 3))) + suffix; // ease-out
      if (t < 1) requestAnimationFrame(step);
    })(start);
  }, { threshold: 0.6 });
  io.observe(el);
});

// --- GitHub "more" dropdown: tap/click support (hover does not exist on phones) ---


/* =========================================
   GITHUB CONTRIBUTION DASHBOARD
========================================= */

document.addEventListener("DOMContentLoaded", () => {

    /* =====================================
       CONFIGURATION
    ===================================== */

    const GITHUB_USERNAME = "anukalp2804";

    const API_URL =
        `https://github-contributions-api.jogruber.de/v4/${encodeURIComponent(GITHUB_USERNAME)}?y=last`;

    const container =
        document.querySelector(".github-container");

    const svg =
        document.getElementById("ghRadial");

    const totalElement =
        document.getElementById("totalContributions");

    const radialTotal =
        document.getElementById("radialTotal");

    const updatedElement =
        document.getElementById("ghLastUpdated");

    if (
        !container ||
        !svg ||
        !totalElement ||
        !radialTotal ||
        !updatedElement
    ) {
        console.warn("GitHub dashboard elements are missing.");
        return;
    }

    const NS = "http://www.w3.org/2000/svg";

    const CENTER = 200;

    let contributionData = [];

    /* =====================================
       FETCH GITHUB CONTRIBUTIONS
    ===================================== */

    async function fetchGitHubContributions() {

        try {

            totalElement.textContent = "...";
            radialTotal.textContent = "...";

            updatedElement.textContent =
                "Loading GitHub contributions...";

            const response = await fetch(API_URL, {
                headers: {
                    Accept: "application/json"
                }
            });

            if (!response.ok) {
                throw new Error(
                    `GitHub API returned ${response.status}`
                );
            }

            const data = await response.json();

            // Validate API response
            if (
                !data ||
                !Array.isArray(data.contributions) ||
                !data.total
            ) {
                throw new Error(
                    "Invalid GitHub contribution response."
                );
            }

            /*
             * IMPORTANT:
             * Use lastYear only.
             * Do not add all calendar-year totals.
             */

            const apiTotal = Number(data.total.lastYear);

            /*
             * Fallback:
             * Calculate the total from the daily data
             * if lastYear is unavailable.
             */

            const calculatedTotal =
                data.contributions.reduce((sum, day) => {

                    return sum + Number(day.count || 0);

                }, 0);

            const total =
                Number.isFinite(apiTotal) && apiTotal >= 0
                    ? apiTotal
                    : calculatedTotal;

            // Keep the actual returned daily contribution history
            contributionData = [...data.contributions].sort(
                (a, b) => a.date.localeCompare(b.date)
            );

            // Update both contribution numbers
            const formattedTotal =
                total.toLocaleString("en-US");

            totalElement.textContent = formattedTotal;

            radialTotal.textContent = formattedTotal;

            // Draw initial radial graph
            drawRadial("rays");

            updatedElement.textContent =
                "Showing my GitHub contributions for the last 12 months.";

        } catch (error) {

            console.error(
                "GitHub contribution error:",
                error
            );

            totalElement.textContent = "N/A";

            radialTotal.textContent = "N/A";

            updatedElement.textContent =
                "Unable to load GitHub activity. Please try again later.";

        }

    }

    /* =====================================
       SVG ELEMENT CREATOR
    ===================================== */

    function createSVGElement(tag, attributes = {}) {

        const element =
            document.createElementNS(NS, tag);

        Object.entries(attributes).forEach(([key, value]) => {

            element.setAttribute(key, value);

        });

        return element;

    }

    /* =====================================
       GET MAIN THEME COLOR
    ===================================== */

    function getAccentColor() {

        const color = getComputedStyle(container)
            .getPropertyValue("--gh-accent")
            .trim();

        return color || "#ffc21c";

    }

    /* =====================================
       DRAW RADIAL CONTRIBUTION GRAPH
    ===================================== */

    function drawRadial(mode = "rays") {

        svg.innerHTML = "";

        if (!contributionData.length) {
            return;
        }

        const accent = getAccentColor();

        const days = contributionData;

        const totalDays = days.length;

        const maxCount = Math.max(
            ...days.map(day => Number(day.count) || 0),
            1
        );

        // Background glow
        svg.appendChild(
            createSVGElement("circle", {
                cx: CENTER,
                cy: CENTER,
                r: 155,
                fill: accent,
                opacity: "0.025"
            })
        );

        // Guide circles
        [75, 105, 135].forEach(radius => {

            svg.appendChild(
                createSVGElement("circle", {
                    cx: CENTER,
                    cy: CENTER,
                    r: radius,
                    fill: "none",
                    stroke: accent,
                    "stroke-opacity": "0.15",
                    "stroke-dasharray": "2 7"
                })
            );

        });

        // Draw each day
        days.forEach((day, index) => {

            const count = Number(day.count) || 0;

            const angle =
                (Math.PI * 2 * index / totalDays)
                - Math.PI / 2;

            /*
             * Calculate intensity using logarithmic scaling.
             * This keeps high contribution days from
             * dominating the entire visualization.
             */

            const intensity =
                Math.log1p(count) / Math.log1p(maxCount);

            const innerRadius = 83;

            const outerRadius =
                100 + intensity * 75;

            const x1 =
                CENTER + Math.cos(angle) * innerRadius;

            const y1 =
                CENTER + Math.sin(angle) * innerRadius;

            const x2 =
                CENTER + Math.cos(angle) * outerRadius;

            const y2 =
                CENTER + Math.sin(angle) * outerRadius;

            const opacity =
                count === 0
                    ? 0.12
                    : 0.4 + intensity * 0.6;

            /* =================================
               RAYS MODE
            ================================= */

            if (mode === "rays") {

                const line = createSVGElement("line", {

                    x1,
                    y1,

                    x2: count === 0 ? x1 + 1 : x2,

                    y2: count === 0 ? y1 : y2,

                    stroke: accent,

                    "stroke-width":
                        count > 0
                            ? 1 + intensity * 2
                            : 1,

                    "stroke-linecap": "round",

                    opacity

                });

                line.classList.add("gh-radial-mark");

                const title =
                    createSVGElement("title");

                title.textContent =
                    `${day.date}: ${count} contributions`;

                line.appendChild(title);

                svg.appendChild(line);

            }

            /* =================================
               RING MODE
            ================================= */

            else if (mode === "ring") {

                const radius =
                    110 + intensity * 55;

                const x =
                    CENTER + Math.cos(angle) * radius;

                const y =
                    CENTER + Math.sin(angle) * radius;

                const dot = createSVGElement("circle", {

                    cx: x,
                    cy: y,

                    r: count > 0
                        ? 1.5 + intensity * 3
                        : 1,

                    fill: accent,

                    opacity

                });

                dot.classList.add("gh-radial-mark");

                const title =
                    createSVGElement("title");

                title.textContent =
                    `${day.date}: ${count} contributions`;

                dot.appendChild(title);

                svg.appendChild(dot);

            }

            /* =================================
               ORBIT MODE
            ================================= */

            else if (mode === "orbit") {

                const radius =
                    95 + intensity * 65;

                const x =
                    CENTER + Math.cos(angle) * radius;

                const y =
                    CENTER + Math.sin(angle) * radius;

                const dot = createSVGElement("circle", {

                    cx: x,
                    cy: y,

                    r: count > 0
                        ? 2 + intensity * 2
                        : 1,

                    fill: accent,

                    opacity

                });

                dot.classList.add("gh-radial-mark");

                const title =
                    createSVGElement("title");

                title.textContent =
                    `${day.date}: ${count} contributions`;

                dot.appendChild(title);

                svg.appendChild(dot);

            }

        });

        /* =====================================
           MONTH LABELS
        ===================================== */

        const months = [
            "Jan", "Feb", "Mar", "Apr",
            "May", "Jun", "Jul", "Aug",
            "Sep", "Oct", "Nov", "Dec"
        ];

        months.forEach((month, index) => {

            const angle =
                (Math.PI * 2 * index / 12)
                - Math.PI / 2;

            const x =
                CENTER + Math.cos(angle) * 185;

            const y =
                CENTER + Math.sin(angle) * 185;

            const label = createSVGElement("text", {

                x,
                y,

                fill: "var(--text-muted)",

                "font-size": "10",

                "text-anchor": "middle",

                "dominant-baseline": "middle"

            });

            label.textContent = month;

            svg.appendChild(label);

        });

    }

    /* =====================================
       ORBIT / RING / RAYS BUTTONS
    ===================================== */

    const modeButtons =
        container.querySelectorAll(".gh-mode-btn");

    modeButtons.forEach(button => {

        button.addEventListener("click", () => {

            const mode = button.dataset.mode;

            modeButtons.forEach(btn => {

                btn.classList.remove("active");

            });

            button.classList.add("active");

            drawRadial(mode);

        });

    });

    /* =====================================
       MORE OPTIONS DROPDOWN
    ===================================== */

    const moreButton =
        container.querySelector(".gh-more-btn");

    const dropdown =
        container.querySelector(".gh-dropdown-content");

    if (moreButton && dropdown) {

        function closeDropdown() {

            dropdown.classList.remove("show-menu");

            moreButton.setAttribute(
                "aria-expanded",
                "false"
            );

        }

        moreButton.addEventListener("click", event => {

            event.stopPropagation();

            const isOpen =
                dropdown.classList.toggle("show-menu");

            moreButton.setAttribute(
                "aria-expanded",
                String(isOpen)
            );

        });

        document.addEventListener("click", event => {

            if (!container.contains(event.target)) {

                closeDropdown();

            }

        });

        document.addEventListener("keydown", event => {

            if (event.key === "Escape") {

                closeDropdown();

            }

        });

    }

    /* =====================================
       INITIALIZE DASHBOARD
    ===================================== */

    fetchGitHubContributions();

});



// =====================================================================
// SECURITY HARDENING (no inline code in the HTML any more)
// =====================================================================

// --- Open / close dialogs from data attributes (replaces inline onclick) ---
document.addEventListener('click', (e) => {
  const opener = e.target.closest('[data-modal-open]');
  if (opener) { openModal(opener.getAttribute('data-modal-open')); return; }
  const closer = e.target.closest('[data-modal-close]');
  if (closer) closeModal(closer.getAttribute('data-modal-close'));
});

// --- Image fallbacks (replaces inline onerror) ---
// An image can fail BEFORE this script runs, so check for that as well as listening for the error event.
(function () {
  function onFail(img, fn) {
    img.addEventListener('error', fn);
    if (img.complete && img.naturalWidth === 0 && img.getAttribute('src')) fn();
  }
  const avatar = document.querySelector('.hv-avatar img');
  if (avatar) onFail(avatar, () => avatar.remove());                       // initials "AP" stay visible

  const chart = document.querySelector('.gh-chart');
  if (chart) {
    const wrap = chart.closest('.graph-wrapper');
    if (wrap) onFail(chart, () => wrap.classList.add('is-empty'));         // friendly message instead of a broken icon
  }
})();

// --- E-mail link: the address is joined only when someone clicks ---
// Keeps the address out of the page source so simple spam bots cannot harvest it.
(function () {
  const link = document.querySelector('.email-link[data-email-user]');
  if (!link) return;
  const user = link.getAttribute('data-email-user');
  const domain = link.getAttribute('data-email-domain');
  if (!user || !domain || /^YOUR-/i.test(user) || /^YOUR-/i.test(domain)) return; // not set up yet: link jumps to the form
  link.addEventListener('click', (e) => {
    e.preventDefault();
    window.location.href = 'mailto:' + user + '@' + domain;
  });
})();
