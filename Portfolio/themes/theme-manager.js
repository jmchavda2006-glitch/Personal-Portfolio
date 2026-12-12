// ==========================================================================
// MULTI-THEME, SPECIAL THEME & MAIN THEME MANAGER (POPUP + LOCALSTORAGE)
// File: themes/theme-manager.js
// Tier Hierarchy: Color Themes < Special Themes < Main Themes
// ==========================================================================

(function initThemeManager() {
    const THEMES = {
        // Tier 1 (Top): Main Themes
        "jc-cyber":       { label: "Jigar Chavda Signature", special: true, tier: "main" },
        "jc-doomsday":    { label: "Jigar Chavda Doomsday",  special: true, tier: "main" },

        // Tier 2: Special Themes
        "iron-man":       { label: "Iron Man",       special: true, tier: "special" },
        "jarvis":         { label: "J.A.R.V.I.S.",   special: true, tier: "special" },
        "spider-man":     { label: "Spider-Man",     special: true, tier: "special" },
        "doctor-strange": { label: "Doctor Strange", special: true, tier: "special" },
        "thor":           { label: "Thor",           special: true, tier: "special" },
        "loki":           { label: "Loki",           special: true, tier: "special" },

        // Tier 3: Color Themes (Light & Dark modes)
        "lime-green":     { label: "Lime Green",     special: false, tier: "color" },
        "sky-blue":       { label: "Sky Blue",       special: false, tier: "color" },
        "lavender":       { label: "Lavender",       special: false, tier: "color" },
        "gold":           { label: "Gold",           special: false, tier: "color" },
        "silver":         { label: "Silver",         special: false, tier: "color" }
    };

    const STORAGE_THEME_KEY = "portfolio-visual-theme";
    const STORAGE_MODE_KEY = "portfolio-theme";

    const pickerBtn = document.getElementById("theme-picker-btn");
    const pickerPopup = document.getElementById("theme-picker-popup");
    const modeToggleBtn = document.getElementById("theme-toggle-btn");
    const modeIcon = modeToggleBtn ? modeToggleBtn.querySelector("i") : null;
    const optionButtons = document.querySelectorAll(".theme-option-btn");

    let currentTheme = "lime-green";
    let preferredDark = false;

    function safeGet(key) {
        try { return localStorage.getItem(key); } catch { return null; }
    }

    function safeSet(key, val) {
        try { localStorage.setItem(key, val); } catch { /* ignore */ }
    }

    function notify(msg, ok = true) {
        if (typeof window.showNotification === "function") {
            window.showNotification(msg, ok);
        }
    }

    // Restore saved preferences
    const savedTheme = safeGet(STORAGE_THEME_KEY);
    if (savedTheme && THEMES[savedTheme]) {
        currentTheme = savedTheme;
    }
    preferredDark = safeGet(STORAGE_MODE_KEY) === "dark";

    const THEME_LOGOS = {
        "jc-cyber": "J1.png",
        "jc-doomsday": "J2.png"
    };

    function getThemeLogoSrc(fallbackSrc) {
        const defaultLogo = fallbackSrc
            || (window.PORTFOLIO_STORE && window.PORTFOLIO_STORE.getData().home && window.PORTFOLIO_STORE.getData().home.logoSrc)
            || "J.png";
        return THEME_LOGOS[currentTheme] || defaultLogo;
    }

    function applyLogoToImg(imgEl, targetSrc, fallbackSrc) {
        if (!imgEl) return;
        imgEl.dataset.fallbackLogo = fallbackSrc || "J.png";
        imgEl.onerror = function () {
            if (!this.src.endsWith(this.dataset.fallbackLogo)) {
                this.onerror = function () {
                    this.style.display = "none";
                    if (this.nextElementSibling) this.nextElementSibling.style.display = "flex";
                };
                this.src = this.dataset.fallbackLogo;
            } else {
                this.style.display = "none";
                if (this.nextElementSibling) this.nextElementSibling.style.display = "flex";
            }
        };
        imgEl.style.display = "";
        if (imgEl.nextElementSibling) imgEl.nextElementSibling.style.display = "none";
        if (imgEl.getAttribute("src") !== targetSrc) {
            imgEl.setAttribute("src", targetSrc);
        }
    }

    function syncThemeLogos() {
        const defaultLogo = (window.PORTFOLIO_STORE && window.PORTFOLIO_STORE.getData().home && window.PORTFOLIO_STORE.getData().home.logoSrc) || "J.png";
        const targetSrc = getThemeLogoSrc(defaultLogo);
        document.querySelectorAll(".site-logo, .footer-logo-img").forEach((img) => {
            applyLogoToImg(img, targetSrc, defaultLogo);
        });
    }

    function getTierName(meta) {
        return meta.tier === "main" ? "Main Theme" : "Special Theme";
    }

    function applyThemeState(showToast = false) {
        const meta = THEMES[currentTheme] || THEMES["lime-green"];
        document.body.setAttribute("data-theme", currentTheme);
        if (window.PORTFOLIO_SPECIAL_FX) window.PORTFOLIO_SPECIAL_FX.setTheme(currentTheme);
        syncThemeLogos();

        if (meta.special) {
            document.body.classList.remove("dark-theme");
            if (modeToggleBtn) {
                modeToggleBtn.classList.add("special-locked");
                modeToggleBtn.title = `${meta.label} is a ${getTierName(meta)} (switch to a Color Theme for Light/Dark mode)`;
            }
            if (modeIcon) modeIcon.className = meta.tier === "main" ? "fas fa-crown" : "fas fa-wand-magic-sparkles";
        } else {
            document.body.classList.toggle("dark-theme", preferredDark);
            if (modeToggleBtn) {
                modeToggleBtn.classList.remove("special-locked");
                modeToggleBtn.title = "Toggle Light / Dark Mode (Shortcut: T)";
            }
            if (modeIcon) modeIcon.className = preferredDark ? "fas fa-sun" : "fas fa-moon";
        }

        optionButtons.forEach((btn) => {
            const isMatch = btn.getAttribute("data-theme-choice") === currentTheme;
            btn.classList.toggle("active", isMatch);
            btn.setAttribute("aria-checked", isMatch ? "true" : "false");
        });

        safeSet(STORAGE_THEME_KEY, currentTheme);
        safeSet(STORAGE_MODE_KEY, preferredDark ? "dark" : "light");

        if (showToast) {
            if (meta.special) {
                notify(`${meta.label} ${getTierName(meta)} activated.`, true);
            } else {
                notify(`${meta.label} (${preferredDark ? "Dark" : "Light"} Mode) activated.`, true);
            }
        }
    }

    function toggleDarkMode() {
        const meta = THEMES[currentTheme] || THEMES["lime-green"];
        if (meta.special) {
            notify(`${meta.label} has its own signature style. Pick a Color Theme to toggle Light/Dark mode.`, true);
            return;
        }
        preferredDark = !preferredDark;
        applyThemeState(true);
    }

    function closePopup() {
        if (!pickerPopup) return;
        pickerPopup.classList.remove("open");
        if (pickerBtn) pickerBtn.setAttribute("aria-expanded", "false");
    }

    function togglePopup(e) {
        if (e) e.stopPropagation();
        if (!pickerPopup) return;
        const willOpen = !pickerPopup.classList.contains("open");
        pickerPopup.classList.toggle("open", willOpen);
        if (pickerBtn) pickerBtn.setAttribute("aria-expanded", willOpen ? "true" : "false");
    }

    // Bind Theme Picker Button & Options
    if (pickerBtn && pickerPopup) {
        pickerBtn.addEventListener("click", togglePopup);

        optionButtons.forEach((btn) => {
            btn.addEventListener("click", () => {
                const choice = btn.getAttribute("data-theme-choice");
                if (choice && THEMES[choice]) {
                    currentTheme = choice;
                    applyThemeState(true);
                    closePopup();
                }
            });
        });

        document.addEventListener("click", (e) => {
            if (!e.target.closest(".theme-picker-wrapper") && pickerPopup.classList.contains("open")) {
                closePopup();
            }
        });

        window.addEventListener("keydown", (e) => {
            if (e.key === "Escape") closePopup();
        });
    }

    // Override Light/Dark toggle so it coordinates cleanly with Main, Special & Color Themes
    if (modeToggleBtn) {
        const freshBtn = modeToggleBtn.cloneNode(true);
        modeToggleBtn.parentNode.replaceChild(freshBtn, modeToggleBtn);
        freshBtn.addEventListener("click", toggleDarkMode);
    }

    // Re-bind references after button replacement
    const liveModeBtn = document.getElementById("theme-toggle-btn");
    const liveModeIcon = liveModeBtn ? liveModeBtn.querySelector("i") : null;

    function syncLiveModeButton() {
        const meta = THEMES[currentTheme] || THEMES["lime-green"];
        if (!liveModeBtn) return;
        if (meta.special) {
            liveModeBtn.classList.add("special-locked");
            liveModeBtn.title = `${meta.label} is a ${getTierName(meta)} (switch to a Color Theme for Light/Dark mode)`;
            if (liveModeIcon) liveModeIcon.className = meta.tier === "main" ? "fas fa-crown" : "fas fa-wand-magic-sparkles";
        } else {
            liveModeBtn.classList.remove("special-locked");
            liveModeBtn.title = "Toggle Light / Dark Mode (Shortcut: T)";
            if (liveModeIcon) liveModeIcon.className = preferredDark ? "fas fa-sun" : "fas fa-moon";
        }
    }

    const origApply = applyThemeState;
    applyThemeState = function (showToast = false) {
        origApply(showToast);
        syncLiveModeButton();
    };

    window._togglePortfolioTheme = toggleDarkMode;
    window.PORTFOLIO_THEME_MANAGER = {
        setTheme: (id) => {
            if (THEMES[id]) {
                currentTheme = id;
                applyThemeState(true);
            }
        },
        toggleDarkMode,
        getCurrentTheme: () => currentTheme,
        getThemeLogoSrc,
        syncThemeLogos
    };

    // Initial sync on page load
    applyThemeState(false);
})();
