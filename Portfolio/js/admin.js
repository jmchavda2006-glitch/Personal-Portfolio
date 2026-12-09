// ==========================================================================
// SECRET 7-TAP LOGO TRIGGER, FIREBASE LOGIN & LIVE ADMIN PORTFOLIO EDITOR
// File: js/admin.js
// Tap J.png (Hero or Footer logo) 7 times rapidly to open the Admin Login.
// ==========================================================================

(function initPortfolioAdmin() {
    const store = window.PORTFOLIO_STORE;
    if (!store) return;
    const esc = store.escapeHtml;

    const TAP_TARGET = 7;
    const TAP_RESET_MS = 2200;

    let tapCount = 0;
    let tapTimer = null;

    let draftData = store.getData();
    let activeTab = "projects"; // "projects" | "skills" | "certificates"
    let selectedIndex = { projects: 0, skills: 0, certificates: 0 };
    let isDirty = false;
    let currentProjectButtons = [];

    function notify(msg, ok = true) {
        if (typeof window.showNotification === "function") {
            window.showNotification(msg, ok);
        } else {
            console.log(msg);
        }
    }

    // --- 1. Mount Hidden Admin Modals into #admin-mount ---
    const mount = document.getElementById("admin-mount");
    if (!mount) return;

    mount.innerHTML = `
        <!-- Secret Admin Login Modal -->
        <div id="admin-login-modal" class="admin-modal" aria-hidden="true">
            <div class="admin-modal-overlay" id="admin-login-overlay"></div>
            <div class="admin-modal-card">
                <div class="admin-header">
                    <div class="admin-header-title">
                        <i class="fas fa-shield-halved" style="color: #10b981; font-size: 1.35rem;"></i>
                        <h2>Admin <span class="gradient-text">Access</span></h2>
                    </div>
                    <button type="button" class="admin-close-btn" id="admin-login-close" aria-label="Close login">
                        <i class="fas fa-times"></i>
                    </button>
                </div>

                <div id="admin-firebase-warning" class="admin-setup-banner" style="display: none;">
                    <strong><i class="fas fa-exclamation-triangle"></i> Firebase not configured yet.</strong><br>
                    Open <code>js/firebase-config.js</code>, paste your Firebase Web App config, and set <code>enabled: true</code>. See <code>FIREBASE_SETUP.md</code> for the 5-minute setup guide.
                </div>

                <form id="admin-login-form">
                    <div class="admin-field">
                        <label for="admin-email">Admin Email</label>
                        <input type="email" id="admin-email" placeholder="your-admin@email.com" autocomplete="username" required>
                    </div>
                    <div class="admin-field">
                        <label for="admin-password">Password</label>
                        <input type="password" id="admin-password" placeholder="Enter your password" autocomplete="current-password" required>
                    </div>
                    <button type="submit" id="admin-login-submit" class="admin-btn admin-btn-primary" style="width: 100%; padding: 0.78rem;">
                        <i class="fas fa-right-to-bracket"></i> Sign In to Editor
                    </button>
                </form>
            </div>
        </div>

        <!-- Live Admin Portfolio Editor Dashboard Modal -->
        <div id="admin-dashboard-modal" class="admin-modal" aria-hidden="true">
            <div class="admin-modal-overlay" id="admin-dashboard-overlay"></div>
            <div class="admin-modal-card admin-dashboard-card">
                <div class="admin-header">
                    <div class="admin-header-title">
                        <i class="fas fa-sliders" style="color: #10b981; font-size: 1.35rem;"></i>
                        <h2>Portfolio <span class="gradient-text">Admin Studio</span></h2>
                        <span id="admin-status-badge" class="admin-badge">
                            <i class="fas fa-circle-check"></i> Synced
                        </span>
                    </div>
                    <div class="admin-header-actions">
                        <button type="button" id="admin-publish-btn" class="admin-btn admin-btn-primary">
                            <i class="fas fa-cloud-arrow-up"></i> Save &amp; Publish
                        </button>
                        <button type="button" id="admin-reset-btn" class="admin-btn admin-btn-secondary" title="Restore built-in default items">
                            <i class="fas fa-rotate-left"></i> Reset Defaults
                        </button>
                        <button type="button" id="admin-logout-btn" class="admin-btn admin-btn-danger">
                            <i class="fas fa-right-from-bracket"></i> Sign Out
                        </button>
                        <button type="button" class="admin-close-btn" id="admin-dashboard-close" aria-label="Close dashboard">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>

                <div class="admin-tabs" role="tablist">
                    <button type="button" class="admin-tab-btn active" data-admin-tab="projects">
                        <i class="fas fa-folder-open"></i> Projects (<span id="admin-count-projects">0</span>)
                    </button>
                    <button type="button" class="admin-tab-btn" data-admin-tab="skills">
                        <i class="fas fa-code"></i> Skills (<span id="admin-count-skills">0</span>)
                    </button>
                    <button type="button" class="admin-tab-btn" data-admin-tab="certificates">
                        <i class="fas fa-certificate"></i> Certificates (<span id="admin-count-certificates">0</span>)
                    </button>
                </div>

                <div class="admin-workspace">
                    <div class="admin-list-panel">
                        <div class="admin-panel-top">
                            <h3 id="admin-list-heading">Projects</h3>
                            <button type="button" id="admin-add-new-btn" class="admin-btn admin-btn-primary" style="padding: 0.42rem 0.9rem; font-size: 0.8rem;">
                                <i class="fas fa-plus"></i> Add New
                            </button>
                        </div>
                        <div id="admin-item-list" class="admin-item-list"></div>
                    </div>

                    <div class="admin-editor-panel" id="admin-editor-panel"></div>
                </div>
            </div>
        </div>
    `;

    const loginModal = document.getElementById("admin-login-modal");
    const dashboardModal = document.getElementById("admin-dashboard-modal");
    const firebaseWarning = document.getElementById("admin-firebase-warning");
    const loginForm = document.getElementById("admin-login-form");
    const loginSubmitBtn = document.getElementById("admin-login-submit");
    const statusBadge = document.getElementById("admin-status-badge");
    const publishBtn = document.getElementById("admin-publish-btn");
    const resetBtn = document.getElementById("admin-reset-btn");
    const logoutBtn = document.getElementById("admin-logout-btn");
    const addNewBtn = document.getElementById("admin-add-new-btn");
    const listHeading = document.getElementById("admin-list-heading");
    const itemListEl = document.getElementById("admin-item-list");
    const editorPanelEl = document.getElementById("admin-editor-panel");

    function syncBodyScroll() {
        const anyAdminOpen = loginModal.classList.contains("active") || dashboardModal.classList.contains("active");
        if (anyAdminOpen) {
            document.body.style.overflow = "hidden";
        } else {
            const anyOtherOpen = document.querySelector(".modal.active, .p-modal.active");
            document.body.style.overflow = anyOtherOpen ? "hidden" : "";
        }
    }

    function openLoginModal() {
        const auth = store.getAuth();
        if (store.isFirebaseReady() && auth && auth.currentUser) {
            openDashboardModal();
            return;
        }
        firebaseWarning.style.display = store.isFirebaseReady() ? "none" : "block";
        loginModal.classList.add("active");
        loginModal.setAttribute("aria-hidden", "false");
        syncBodyScroll();
        setTimeout(() => {
            const emailInput = document.getElementById("admin-email");
            if (emailInput) emailInput.focus();
        }, 120);
    }

    function closeLoginModal() {
        loginModal.classList.remove("active");
        loginModal.setAttribute("aria-hidden", "true");
        syncBodyScroll();
    }

    function openDashboardModal() {
        draftData = store.getData();
        isDirty = false;
        updateStatusBadge();
        renderDashboard();
        dashboardModal.classList.add("active");
        dashboardModal.setAttribute("aria-hidden", "false");
        syncBodyScroll();
    }

    function closeDashboardModal() {
        dashboardModal.classList.remove("active");
        dashboardModal.setAttribute("aria-hidden", "true");
        syncBodyScroll();
    }

    window._closeAdminModals = function () {
        closeLoginModal();
        closeDashboardModal();
    };

    function updateStatusBadge() {
        if (!statusBadge) return;
        if (isDirty) {
            statusBadge.className = "admin-badge warn";
            statusBadge.innerHTML = `<i class="fas fa-pen"></i> Unsaved Changes`;
        } else {
            statusBadge.className = "admin-badge";
            statusBadge.innerHTML = `<i class="fas fa-circle-check"></i> Synced`;
        }
    }

    function markDirty() {
        isDirty = true;
        updateStatusBadge();
    }

    // --- 2. Secret 7-Tap Trigger on J.png (Hero & Footer Logos) ---
    document.addEventListener("click", (e) => {
        const logoTrigger = e.target.closest(".logo-link, .footer-logo-btn");
        if (!logoTrigger) return;

        tapCount += 1;
        if (tapTimer) clearTimeout(tapTimer);

        if (tapCount >= 2) {
            // Prevent page jump on rapid multi-taps so 7 taps stay smooth
            e.preventDefault();
        }

        if (tapCount >= TAP_TARGET) {
            e.preventDefault();
            tapCount = 0;
            clearTimeout(tapTimer);
            openLoginModal();
            return;
        }

        tapTimer = setTimeout(() => {
            tapCount = 0;
        }, TAP_RESET_MS);
    });

    // --- 3. Login Modal Events ---
    document.getElementById("admin-login-close").addEventListener("click", closeLoginModal);
    document.getElementById("admin-login-overlay").addEventListener("click", closeLoginModal);
    document.getElementById("admin-dashboard-close").addEventListener("click", closeDashboardModal);
    document.getElementById("admin-dashboard-overlay").addEventListener("click", closeDashboardModal);

    loginForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        if (!store.isFirebaseReady()) {
            notify("Configure js/firebase-config.js first to enable secure admin login.", false);
            return;
        }

        const email = document.getElementById("admin-email").value.trim();
        const password = document.getElementById("admin-password").value;
        const auth = store.getAuth();

        loginSubmitBtn.disabled = true;
        loginSubmitBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Verifying...`;

        try {
            await auth.signInWithEmailAndPassword(email, password);
            loginForm.reset();
            closeLoginModal();
            notify("Signed in as Admin. Welcome back, Jigar!", true);
            openDashboardModal();
        } catch (err) {
            let message = "Invalid email or password.";
            if (err && err.code === "auth/too-many-requests") {
                message = "Too many failed attempts. Please wait a minute and try again.";
            } else if (err && err.code === "auth/network-request-failed") {
                message = "Network error. Check your internet connection.";
            }
            notify(message, false);
        } finally {
            loginSubmitBtn.disabled = false;
            loginSubmitBtn.innerHTML = `<i class="fas fa-right-to-bracket"></i> Sign In to Editor`;
        }
    });

    // --- 4. Dashboard Top Actions (Publish, Reset, Logout, Tabs, Add New) ---
    publishBtn.addEventListener("click", async () => {
        publishBtn.disabled = true;
        publishBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Publishing...`;
        try {
            await store.saveToFirestore(draftData);
            isDirty = false;
            updateStatusBadge();
            notify("Portfolio updated & published live for all visitors!", true);
        } catch (err) {
            console.error("Firestore publish error:", err);
            notify(err.message || "Failed to publish. Check Firestore Security Rules & UID.", false);
        } finally {
            publishBtn.disabled = false;
            publishBtn.innerHTML = `<i class="fas fa-cloud-arrow-up"></i> Save &amp; Publish`;
        }
    });

    resetBtn.addEventListener("click", () => {
        if (!window.confirm("Reset draft items back to the built-in portfolio defaults? (Click 'Save & Publish' afterward to overwrite live data.)")) {
            return;
        }
        draftData = store.getDefaultData();
        selectedIndex = { projects: 0, skills: 0, certificates: 0 };
        markDirty();
        renderDashboard();
        notify("Defaults loaded into editor. Click 'Save & Publish' to push live.", true);
    });

    logoutBtn.addEventListener("click", async () => {
        const auth = store.getAuth();
        try {
            if (auth) await auth.signOut();
        } catch (err) {
            console.warn(err);
        }
        closeDashboardModal();
        notify("Signed out of Admin Studio.", true);
    });

    document.querySelectorAll("[data-admin-tab]").forEach((btn) => {
        btn.addEventListener("click", () => {
            activeTab = btn.getAttribute("data-admin-tab");
            document.querySelectorAll("[data-admin-tab]").forEach((b) => b.classList.remove("active"));
            btn.classList.add("active");
            renderDashboard();
        });
    });

    addNewBtn.addEventListener("click", () => {
        const ts = Date.now();
        if (activeTab === "projects") {
            draftData.projects.unshift({
                id: `proj-${ts}`,
                title: "New Project Title",
                cardTitle: "New Project",
                category: "web",
                categoryLabel: "Frontend Web Application • 2026",
                badge: "Web App",
                icon: "fas fa-rocket",
                shortDesc: "Short summary displayed on the project card.",
                desc: "Full case-study description displayed inside the project details modal.",
                tags: ["HTML5", "CSS3", "JavaScript"],
                highlights: ["Key architectural highlight or feature."],
                buttons: [
                    { label: "Live Demo", url: "https://", icon: "fas fa-external-link-alt", style: "emerald", actionType: "link" },
                    { label: "Source Code", url: "https://github.com/jmchavda2006-glitch", icon: "fab fa-github", style: "git", actionType: "link" }
                ]
            });
            selectedIndex.projects = 0;
        } else if (activeTab === "skills") {
            draftData.skills.push({
                id: `sk-${ts}`,
                name: "New Skill",
                group: "code",
                icon: "fas fa-code",
                level: ""
            });
            selectedIndex.skills = draftData.skills.length - 1;
        } else if (activeTab === "certificates") {
            draftData.certificates.unshift({
                id: `cert-${ts}`,
                date: "2026",
                title: "New Certification",
                icon: "fas fa-award",
                org: "Issuing Organization",
                desc: "Brief description of what you earned or built.",
                buttonLabel: "View Certificate",
                certSrc: ""
            });
            selectedIndex.certificates = 0;
        }
        markDirty();
        renderDashboard();
    });

    // --- 5. Dashboard Rendering (List + Editor Form) ---
    function renderCounts() {
        document.getElementById("admin-count-projects").textContent = draftData.projects.length;
        document.getElementById("admin-count-skills").textContent = draftData.skills.length;
        document.getElementById("admin-count-certificates").textContent = draftData.certificates.length;
    }

    function renderDashboard() {
        renderCounts();
        const headingMap = { projects: "Projects", skills: "Technical Skills", certificates: "Certificates" };
        listHeading.textContent = headingMap[activeTab];

        const items = draftData[activeTab] || [];
        if (selectedIndex[activeTab] >= items.length) {
            selectedIndex[activeTab] = Math.max(0, items.length - 1);
        }

        if (!items.length) {
            itemListEl.innerHTML = `<p class="admin-hint" style="text-align:center; padding: 1.5rem 0;">No items yet. Click <strong>Add New</strong> above.</p>`;
            editorPanelEl.innerHTML = `<p class="admin-hint" style="text-align:center; padding: 2rem 0;">Select or create an item to edit.</p>`;
            return;
        }

        itemListEl.innerHTML = items.map((item, idx) => {
            const isSel = idx === selectedIndex[activeTab];
            const title = activeTab === "projects" ? (item.cardTitle || item.title) : activeTab === "skills" ? item.name : item.title;
            const sub = activeTab === "projects"
                ? `${(item.category || "").toUpperCase()} • ${(item.buttons || []).length} btn(s)`
                : activeTab === "skills"
                    ? `${item.group}${item.level ? " • " + item.level : ""}`
                    : item.org || item.date;

            return `
                <div class="admin-item-row ${isSel ? "selected" : ""}" data-select-idx="${idx}">
                    <div class="admin-item-info">
                        <div class="admin-item-title">${esc(title)}</div>
                        <div class="admin-item-sub">${esc(sub)}</div>
                    </div>
                    <div class="admin-item-actions">
                        <button type="button" class="admin-icon-btn" data-move-up="${idx}" title="Move Up" ${idx === 0 ? "disabled" : ""}>
                            <i class="fas fa-arrow-up"></i>
                        </button>
                        <button type="button" class="admin-icon-btn" data-move-down="${idx}" title="Move Down" ${idx === items.length - 1 ? "disabled" : ""}>
                            <i class="fas fa-arrow-down"></i>
                        </button>
                        <button type="button" class="admin-icon-btn danger" data-delete-idx="${idx}" title="Delete">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </div>
            `;
        }).join("");

        bindListEvents();
        renderEditorForm(items[selectedIndex[activeTab]], selectedIndex[activeTab]);
    }

    function bindListEvents() {
        itemListEl.querySelectorAll("[data-select-idx]").forEach((row) => {
            row.addEventListener("click", (e) => {
                if (e.target.closest("button")) return;
                selectedIndex[activeTab] = Number(row.getAttribute("data-select-idx"));
                renderDashboard();
            });
        });

        itemListEl.querySelectorAll("[data-move-up]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.getAttribute("data-move-up"));
                const arr = draftData[activeTab];
                if (idx <= 0) return;
                [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                selectedIndex[activeTab] = idx - 1;
                markDirty();
                renderDashboard();
            });
        });

        itemListEl.querySelectorAll("[data-move-down]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.getAttribute("data-move-down"));
                const arr = draftData[activeTab];
                if (idx >= arr.length - 1) return;
                [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
                selectedIndex[activeTab] = idx + 1;
                markDirty();
                renderDashboard();
            });
        });

        itemListEl.querySelectorAll("[data-delete-idx]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.getAttribute("data-delete-idx"));
                draftData[activeTab].splice(idx, 1);
                selectedIndex[activeTab] = Math.max(0, idx - 1);
                markDirty();
                renderDashboard();
            });
        });
    }

    function renderEditorForm(item, idx) {
        if (!item) return;

        if (activeTab === "projects") {
            currentProjectButtons = store.deepClone(item.buttons || []);
            editorPanelEl.innerHTML = `
                <form id="admin-project-form">
                    <div class="admin-grid-2">
                        <div class="admin-field">
                            <label>Card Title</label>
                            <input type="text" id="pf-card-title" value="${esc(item.cardTitle || item.title)}" required>
                        </div>
                        <div class="admin-field">
                            <label>Full Modal Title</label>
                            <input type="text" id="pf-title" value="${esc(item.title)}" required>
                        </div>
                    </div>

                    <div class="admin-grid-3">
                        <div class="admin-field">
                            <label>Filter Category</label>
                            <select id="pf-category">
                                <option value="uiux" ${item.category === "uiux" ? "selected" : ""}>UI/UX &amp; Figma</option>
                                <option value="web" ${item.category === "web" ? "selected" : ""}>Web Dev</option>
                                <option value="ai" ${item.category === "ai" ? "selected" : ""}>AI &amp; Android</option>
                            </select>
                        </div>
                        <div class="admin-field">
                            <label>Card Badge</label>
                            <input type="text" id="pf-badge" value="${esc(item.badge || "")}" placeholder="e.g. Web App, UI/UX">
                        </div>
                        <div class="admin-field">
                            <label>Font Awesome Icon</label>
                            <input type="text" id="pf-icon" value="${esc(item.icon || "fas fa-cube")}" placeholder="fas fa-rocket">
                        </div>
                    </div>

                    <div class="admin-grid-2">
                        <div class="admin-field">
                            <label>Modal Subtitle / Year</label>
                            <input type="text" id="pf-cat-label" value="${esc(item.categoryLabel || "")}" placeholder="Frontend Web Application • 2026">
                        </div>
                        <div class="admin-field">
                            <label>Tech Tags (comma-separated)</label>
                            <input type="text" id="pf-tags" value="${esc((item.tags || []).join(", "))}" placeholder="HTML5, CSS3, JavaScript">
                        </div>
                    </div>

                    <div class="admin-field">
                        <label>Short Card Description</label>
                        <textarea id="pf-short-desc" rows="2" required>${esc(item.shortDesc || "")}</textarea>
                    </div>

                    <div class="admin-field">
                        <label>Full Case-Study Description (Modal)</label>
                        <textarea id="pf-desc" rows="3" required>${esc(item.desc || "")}</textarea>
                    </div>

                    <div class="admin-field">
                        <label>Key Architecture Highlights (one per line)</label>
                        <textarea id="pf-highlights" rows="3">${esc((item.highlights || []).join("\n"))}</textarea>
                    </div>

                    <div class="admin-buttons-box">
                        <div class="admin-panel-top" style="margin-bottom: 0.7rem;">
                            <h3 style="font-size: 0.88rem;"><i class="fas fa-link"></i> Custom Action Buttons (Live Demo, GitHub, View Certificate, etc.)</h3>
                            <button type="button" id="pf-add-btn" class="admin-btn admin-btn-secondary" style="padding: 0.35rem 0.8rem; font-size: 0.78rem;">
                                <i class="fas fa-plus"></i> Add Button
                            </button>
                        </div>
                        <div id="pf-buttons-list"></div>
                    </div>

                    <div class="admin-form-footer">
                        <span class="admin-hint">Apply updates the draft, then click <strong>Save &amp; Publish</strong> to go live.</span>
                        <button type="submit" class="admin-btn admin-btn-primary">
                            <i class="fas fa-check"></i> Apply Project Changes
                        </button>
                    </div>
                </form>
            `;
            renderProjectButtonsEditor();

            document.getElementById("pf-add-btn").addEventListener("click", () => {
                syncProjectButtonsFromDom();
                currentProjectButtons.push({
                    label: "Live Demo",
                    url: "https://",
                    icon: "fas fa-external-link-alt",
                    style: "emerald",
                    actionType: "link"
                });
                renderProjectButtonsEditor();
            });

            document.getElementById("admin-project-form").addEventListener("submit", (e) => {
                e.preventDefault();
                syncProjectButtonsFromDom();
                const updated = {
                    id: item.id || `proj-${Date.now()}`,
                    cardTitle: document.getElementById("pf-card-title").value.trim(),
                    title: document.getElementById("pf-title").value.trim(),
                    category: document.getElementById("pf-category").value,
                    badge: document.getElementById("pf-badge").value.trim() || "Project",
                    icon: document.getElementById("pf-icon").value.trim() || "fas fa-cube",
                    categoryLabel: document.getElementById("pf-cat-label").value.trim(),
                    tags: document.getElementById("pf-tags").value.split(",").map((t) => t.trim()).filter(Boolean),
                    shortDesc: document.getElementById("pf-short-desc").value.trim(),
                    desc: document.getElementById("pf-desc").value.trim(),
                    highlights: document.getElementById("pf-highlights").value.split("\n").map((h) => h.trim()).filter(Boolean),
                    buttons: currentProjectButtons.filter((b) => b.label && b.url)
                };
                draftData.projects[idx] = updated;
                store.setLocalData(draftData);
                markDirty();
                renderDashboard();
                notify("Project updated in preview. Click 'Save & Publish' to save to Firebase.", true);
            });
            return;
        }

        if (activeTab === "skills") {
            editorPanelEl.innerHTML = `
                <form id="admin-skill-form">
                    <div class="admin-grid-2">
                        <div class="admin-field">
                            <label>Skill Name</label>
                            <input type="text" id="sf-name" value="${esc(item.name)}" required>
                        </div>
                        <div class="admin-field">
                            <label>Category</label>
                            <select id="sf-group">
                                <option value="code" ${item.group === "code" ? "selected" : ""}>Frontend &amp; Languages</option>
                                <option value="design" ${item.group === "design" ? "selected" : ""}>UI/UX &amp; Creative</option>
                                <option value="tools" ${item.group === "tools" ? "selected" : ""}>AI, Mobile &amp; Tools</option>
                            </select>
                        </div>
                    </div>
                    <div class="admin-grid-2">
                        <div class="admin-field">
                            <label>Font Awesome Icon Class</label>
                            <input type="text" id="sf-icon" value="${esc(item.icon || "fas fa-code")}" placeholder="fab fa-react">
                        </div>
                        <div class="admin-field">
                            <label>Optional Level Badge</label>
                            <input type="text" id="sf-level" value="${esc(item.level || "")}" placeholder="e.g. Core, Pro, ES6+ (leave blank for none)">
                        </div>
                    </div>
                    <div class="admin-form-footer">
                        <span class="admin-hint">Example icons: <code>fab fa-react</code>, <code>fab fa-figma</code>, <code>fas fa-database</code></span>
                        <button type="submit" class="admin-btn admin-btn-primary">
                            <i class="fas fa-check"></i> Apply Skill Changes
                        </button>
                    </div>
                </form>
            `;

            document.getElementById("admin-skill-form").addEventListener("submit", (e) => {
                e.preventDefault();
                draftData.skills[idx] = {
                    id: item.id || `sk-${Date.now()}`,
                    name: document.getElementById("sf-name").value.trim(),
                    group: document.getElementById("sf-group").value,
                    icon: document.getElementById("sf-icon").value.trim() || "fas fa-code",
                    level: document.getElementById("sf-level").value.trim()
                };
                store.setLocalData(draftData);
                markDirty();
                renderDashboard();
                notify("Skill updated in preview. Click 'Save & Publish' to save to Firebase.", true);
            });
            return;
        }

        if (activeTab === "certificates") {
            editorPanelEl.innerHTML = `
                <form id="admin-cert-form">
                    <div class="admin-grid-2">
                        <div class="admin-field">
                            <label>Certificate Title</label>
                            <input type="text" id="cf-title" value="${esc(item.title)}" required>
                        </div>
                        <div class="admin-field">
                            <label>Track / Date Label</label>
                            <input type="text" id="cf-date" value="${esc(item.date || "")}" placeholder="SWAYAM NPTEL | 2026">
                        </div>
                    </div>
                    <div class="admin-grid-2">
                        <div class="admin-field">
                            <label>Issuing Organization</label>
                            <input type="text" id="cf-org" value="${esc(item.org || "")}" required>
                        </div>
                        <div class="admin-field">
                            <label>Font Awesome Icon</label>
                            <input type="text" id="cf-icon" value="${esc(item.icon || "fas fa-certificate")}">
                        </div>
                    </div>
                    <div class="admin-field">
                        <label>Description</label>
                        <textarea id="cf-desc" rows="3" required>${esc(item.desc || "")}</textarea>
                    </div>
                    <div class="admin-grid-2">
                        <div class="admin-field">
                            <label>Button Label</label>
                            <input type="text" id="cf-btn-label" value="${esc(item.buttonLabel || "View Certificate")}" placeholder="View Certificate">
                        </div>
                        <div class="admin-field">
                            <label>Certificate Image File or URL</label>
                            <input type="text" id="cf-src" value="${esc(item.certSrc || "")}" placeholder="KWG.png or https://.../cert.png" required>
                        </div>
                    </div>
                    <div class="admin-form-footer">
                        <span class="admin-hint">Use a repo filename (e.g. <code>KWG.png</code>) or any public image URL.</span>
                        <button type="submit" class="admin-btn admin-btn-primary">
                            <i class="fas fa-check"></i> Apply Certificate Changes
                        </button>
                    </div>
                </form>
            `;

            document.getElementById("admin-cert-form").addEventListener("submit", (e) => {
                e.preventDefault();
                draftData.certificates[idx] = {
                    id: item.id || `cert-${Date.now()}`,
                    title: document.getElementById("cf-title").value.trim(),
                    date: document.getElementById("cf-date").value.trim(),
                    org: document.getElementById("cf-org").value.trim(),
                    icon: document.getElementById("cf-icon").value.trim() || "fas fa-certificate",
                    desc: document.getElementById("cf-desc").value.trim(),
                    buttonLabel: document.getElementById("cf-btn-label").value.trim() || "View Certificate",
                    certSrc: document.getElementById("cf-src").value.trim()
                };
                store.setLocalData(draftData);
                markDirty();
                renderDashboard();
                notify("Certificate updated in preview. Click 'Save & Publish' to save to Firebase.", true);
            });
        }
    }

    function syncProjectButtonsFromDom() {
        const rows = document.querySelectorAll(".admin-btn-row-card");
        currentProjectButtons = Array.from(rows).map((row) => ({
            label: row.querySelector("[data-bf='label']").value.trim(),
            url: row.querySelector("[data-bf='url']").value.trim(),
            actionType: row.querySelector("[data-bf='actionType']").value,
            style: row.querySelector("[data-bf='style']").value,
            icon: row.querySelector("[data-bf='icon']").value.trim() || "fas fa-external-link-alt"
        }));
    }

    function renderProjectButtonsEditor() {
        const container = document.getElementById("pf-buttons-list");
        if (!container) return;

        if (!currentProjectButtons.length) {
            container.innerHTML = `<p class="admin-hint">No action buttons yet. Click <strong>Add Button</strong> to add Live Demo, GitHub, Figma, or View Certificate buttons.</p>`;
            return;
        }

        container.innerHTML = currentProjectButtons.map((btn, i) => `
            <div class="admin-btn-row-card">
                <div class="admin-btn-row-top">
                    <span>Button #${i + 1}</span>
                    <button type="button" class="admin-icon-btn danger" data-remove-btn="${i}" title="Remove Button">
                        <i class="fas fa-times"></i>
                    </button>
                </div>
                <div class="admin-grid-2">
                    <div class="admin-field" style="margin-bottom: 0.55rem;">
                        <label>Button Name</label>
                        <input type="text" data-bf="label" value="${esc(btn.label || "")}" placeholder="Live Demo / View Certificate / GitHub">
                    </div>
                    <div class="admin-field" style="margin-bottom: 0.55rem;">
                        <label>Link URL / File / Image Path</label>
                        <input type="text" data-bf="url" value="${esc(btn.url || "")}" placeholder="https://... or KWG.png or SA.pptx">
                    </div>
                </div>
                <div class="admin-grid-3">
                    <div class="admin-field" style="margin-bottom: 0;">
                        <label>Action Type</label>
                        <select data-bf="actionType">
                            <option value="link" ${btn.actionType === "link" || !btn.actionType ? "selected" : ""}>External Link (New Tab)</option>
                            <option value="download" ${btn.actionType === "download" ? "selected" : ""}>File Download</option>
                            <option value="cert" ${btn.actionType === "cert" ? "selected" : ""}>Open Certificate Lightbox</option>
                        </select>
                    </div>
                    <div class="admin-field" style="margin-bottom: 0;">
                        <label>Color Style</label>
                        <select data-bf="style">
                            <option value="git" ${btn.style === "git" ? "selected" : ""}>Forest Green (GitHub)</option>
                            <option value="emerald" ${btn.style === "emerald" ? "selected" : ""}>Emerald (Live Demo)</option>
                            <option value="figma" ${btn.style === "figma" ? "selected" : ""}>Figma Orange</option>
                            <option value="ppt" ${btn.style === "ppt" ? "selected" : ""}>Burnt Orange (PPT)</option>
                            <option value="slate" ${btn.style === "slate" ? "selected" : ""}>Dark Slate</option>
                        </select>
                    </div>
                    <div class="admin-field" style="margin-bottom: 0;">
                        <label>Icon Class</label>
                        <input type="text" data-bf="icon" value="${esc(btn.icon || "fas fa-external-link-alt")}" placeholder="fab fa-github">
                    </div>
                </div>
            </div>
        `).join("");

        container.querySelectorAll("[data-remove-btn]").forEach((rmBtn) => {
            rmBtn.addEventListener("click", () => {
                syncProjectButtonsFromDom();
                const removeIdx = Number(rmBtn.getAttribute("data-remove-btn"));
                currentProjectButtons.splice(removeIdx, 1);
                renderProjectButtonsEditor();
            });
        });
    }

    // --- 6. Load Live Data from Firestore on Page Load ---
    store.loadFromFirestore();
})();
