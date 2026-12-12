// ==========================================================================
// SECTION 1: HOME (HERO, LOGO, AVAILABILITY & TYPING ROLES — DATA-DRIVEN)
// File: sections/home.js
// ==========================================================================

window.renderHomeSection = function renderHomeSection() {
    const mount = document.getElementById('home-mount');
    const store = window.PORTFOLIO_STORE;
    if (!mount || !store) return;

    const esc = store.escapeHtml;
    const home = store.getData().home || {};
    const defaultLogoSrc = home.logoSrc || "J.png";
    const logoSrc = (window.PORTFOLIO_THEME_MANAGER && typeof window.PORTFOLIO_THEME_MANAGER.getThemeLogoSrc === "function")
        ? window.PORTFOLIO_THEME_MANAGER.getThemeLogoSrc(defaultLogoSrc)
        : defaultLogoSrc;

    window.PORTFOLIO_TYPING_WORDS = Array.isArray(home.typingWords) && home.typingWords.length
        ? home.typingWords
        : ["Computer Engineer.", "UI/UX Designer.", "Frontend Developer.", "AI Agent Builder."];

    // Also sync footer J.png logo if custom logo was uploaded
    const footerLogo = document.querySelector('.footer-logo-img');
    if (footerLogo) {
        footerLogo.src = logoSrc;
        footerLogo.style.display = 'block';
        if (footerLogo.nextElementSibling) footerLogo.nextElementSibling.style.display = 'none';
    }

    mount.innerHTML = `
        <header id="hero" class="hero-section">
            <div class="hero-content reveal-on-scroll">
                <a href="#hero" class="logo-link" title="Jigar Chavda">
                    <img src="${esc(logoSrc)}" alt="Jigar Chavda Logo" class="site-logo" onerror="if(!this.dataset.triedDefault){this.dataset.triedDefault='1';this.src='${esc(defaultLogoSrc)}';}else{this.style.display='none';this.nextElementSibling.style.display='flex';}">
                    <div class="hero-logo-fallback" style="display: none;"><span class="gradient-text">J</span></div>
                </a>

                <div class="availability-pill">
                    <span class="status-pulse-dot"></span>
                    <span>${esc(home.availability || '')}</span>
                </div>

                <h3>${esc(home.tagline || 'Bridging Code & Aesthetics')}</h3>
                <h1>Hi, I'm <span class="gradient-text">Jigar Chavda</span></h1>
                <h2>I am a <span class="typing-text"></span></h2>
                <p>${esc(home.description || '')}</p>
                <div class="hero-btns">
                    <div class="magnetic-wrap"><a href="#projects" class="btn btn-primary magnetic-btn">View My Work</a></div>
                    <div class="magnetic-wrap"><a href="#contact" class="btn btn-secondary magnetic-btn">Let's Talk</a></div>
                </div>
            </div>
        </header>
    `;

    if (typeof window.restartTypingEffect === "function") {
        window.restartTypingEffect();
    }
};

window.renderHomeSection();
