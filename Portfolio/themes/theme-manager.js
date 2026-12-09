// ==========================================================================
// MULTI-THEME & SPECIAL THEME MANAGER (POPUP SWITCHER + LOCALSTORAGE SYNC)
// File: themes/theme-manager.js
// ==========================================================================

(function initThemeManager() {
    const THEMES = {
        "iron-man":   { label: "Iron Man",    special: true },
        "jarvis":         { label: "J.A.R.V.I.S.",   special: true },
        "spider-man":     { label: "Spider-Man",     special: true },
        "doctor-strange": { label: "Doctor Strange", special: true },
        "thor":           { label: "Thor",           special: true },
        "loki":           { label: "Loki",           special: true },
        "lime-green": { label: "Lime Green",  special: false },
        "sky-blue":   { label: "Sky Blue",    special: false },
        "lavender":   { label: "Lavender",    special: false },
        "gold":       { label: "Gold",        special: false },
        "silver":     { label: "Silver",      special: false }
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

    function applyThemeState(showToast = false) {
        const meta = THEMES[currentTheme] || THEMES["lime-green"];
        document.body.setAttribute("data-theme", currentTheme);
        if (window.PORTFOLIO_SPECIAL_FX) window.PORTFOLIO_SPECIAL_FX.setTheme(currentTheme);

        if (meta.special) {
            document.body.classList.remove("dark-theme");
            if (modeToggleBtn) {
                modeToggleBtn.classList.add("special-locked");
                modeToggleBtn.title = `${meta.label} is a Special Theme (switch to a Color Theme for Light/Dark mode)`;
            }
            if (modeIcon) modeIcon.className = "fas fa-wand-magic-sparkles";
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
                notify(`${meta.label} Special Theme activated.`, true);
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

    // Override Light/Dark toggle so it coordinates cleanly with Special & Color Themes
    if (modeToggleBtn) {
        // Clone node to replace any earlier direct listener from main.js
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
            liveModeBtn.title = `${meta.label} is a Special Theme (switch to a Color Theme for Light/Dark mode)`;
            if (liveModeIcon) liveModeIcon.className = "fas fa-wand-magic-sparkles";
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
        getCurrentTheme: () => currentTheme
    };

    // Initial sync on page load
    applyThemeState(false);
})();
