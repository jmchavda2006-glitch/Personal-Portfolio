// ==========================================================================
// SECRET 7-TAP LOGO TRIGGER, FIREBASE LOGIN & FULL PORTFOLIO ADMIN STUDIO
// File: js/admin.js
// Tabs: Home | About & Skills | Journey | Certificates | Projects | Resume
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
    let activeTab = "home"; // "home" | "about" | "journey" | "certificates" | "projects" | "resume"
    let selectedIndex = { skills: 0, journey: 0, certificates: 0, projects: 0 };
    let isDirty = false;
    let currentProjectButtons = [];
    let currentJourneyButtons = [];

    function notify(msg, ok = true) {
        if (typeof window.showNotification === "function") {
            window.showNotification(msg, ok);
        } else {
            console.log(msg);
        }
    }

    // --- Helper: Compress uploaded image into lightweight Data URL for Firestore ---
    function readAndCompressImage(file, maxDim = 1200, quality = 0.82) {
        return new Promise((resolve, reject) => {
            if (!file) return reject(new Error("No file selected."));
            const reader = new FileReader();
            reader.onerror = () => reject(new Error("Could not read selected image."));
            reader.onload = () => {
                const img = new Image();
                img.onerror = () => reject(new Error("Invalid image file."));
                img.onload = () => {
                    let w = img.width;
                    let h = img.height;
                    if (w > maxDim || h > maxDim) {
                        const ratio = Math.min(maxDim / w, maxDim / h);
                        w = Math.round(w * ratio);
                        h = Math.round(h * ratio);
                    }
                    const canvas = document.createElement("canvas");
                    canvas.width = w;
                    canvas.height = h;
                    const ctx = canvas.getContext("2d");
                    ctx.drawImage(img, 0, 0, w, h);
                    const outType = file.type === "image/png" && file.size < 180000 ? "image/png" : "image/webp";
                    let dataUrl = canvas.toDataURL(outType, quality);
                    if (!dataUrl.startsWith("data:image/")) {
                        dataUrl = canvas.toDataURL("image/jpeg", quality);
                    }
                    resolve({ dataUrl, fileName: file.name, mimeType: outType });
                };
                img.src = reader.result;
            };
            reader.readAsDataURL(file);
        });
    }

    // --- Helper: Read PDF or Image file for File Resume ---
    function readResumeFile(file) {
        return new Promise((resolve, reject) => {
            if (!file) return reject(new Error("No file selected."));
            if (file.type.startsWith("image/")) {
                readAndCompressImage(file, 1400, 0.85).then(resolve).catch(reject);
                return;
            }
            if (file.size > 720 * 1024) {
                reject(new Error(`PDF is ${(file.size / 1024).toFixed(0)} KB. Keep PDFs under ~700 KB for Firestore storage, or place the PDF in your Portfolio/ folder and type its filename below.`));
                return;
            }
            const reader = new FileReader();
            reader.onerror = () => reject(new Error("Could not read file."));
            reader.onload = () => resolve({
                dataUrl: reader.result,
                fileName: file.name,
                mimeType: file.type || "application/pdf"
            });
            reader.readAsDataURL(file);
        });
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
                        <i class="fas fa-shield-halved" style="color: var(--primary-glow); font-size: 1.35rem;"></i>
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
                        <i class="fas fa-sliders" style="color: var(--primary-glow); font-size: 1.35rem;"></i>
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
                    <button type="button" class="admin-tab-btn active" data-admin-tab="home">
                        <i class="fas fa-house"></i> Home
                    </button>
                    <button type="button" class="admin-tab-btn" data-admin-tab="about">
                        <i class="fas fa-user-pen"></i> About &amp; Skills (<span id="admin-count-skills">0</span>)
                    </button>
                    <button type="button" class="admin-tab-btn" data-admin-tab="journey">
                        <i class="fas fa-timeline"></i> Journey (<span id="admin-count-journey">0</span>)
                    </button>
                    <button type="button" class="admin-tab-btn" data-admin-tab="certificates">
                        <i class="fas fa-certificate"></i> Certificates (<span id="admin-count-certificates">0</span>)
                    </button>
                    <button type="button" class="admin-tab-btn" data-admin-tab="projects">
                        <i class="fas fa-folder-open"></i> Projects (<span id="admin-count-projects">0</span>)
                    </button>
                    <button type="button" class="admin-tab-btn" data-admin-tab="resume">
                        <i class="fas fa-file-invoice"></i> Resume
                    </button>
                </div>

                <div id="admin-tab-body"></div>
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
    const tabBodyEl = document.getElementById("admin-tab-body");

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

        if (tapCount >= 2) e.preventDefault();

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

    // --- 3. Login & Top Controls ---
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

    publishBtn.addEventListener("click", async () => {
        publishBtn.disabled = true;
        publishBtn.innerHTML = `<i class="fas fa-spinner fa-spin"></i> Publishing...`;
        try {
            await store.saveToFirestore(draftData);
            isDirty = false;
            updateStatusBadge();
            notify("All portfolio changes published live for visitors!", true);
        } catch (err) {
            console.error("Firestore publish error:", err);
            notify(err.message || "Failed to publish. Check Firestore Security Rules & UID.", false);
        } finally {
            publishBtn.disabled = false;
            publishBtn.innerHTML = `<i class="fas fa-cloud-arrow-up"></i> Save &amp; Publish`;
        }
    });

    resetBtn.addEventListener("click", () => {
        if (!window.confirm("Reset all draft sections back to built-in defaults? (Click 'Save & Publish' afterward to overwrite live data.)")) {
            return;
        }
        draftData = store.getDefaultData();
        selectedIndex = { skills: 0, journey: 0, certificates: 0, projects: 0 };
        store.setLocalData(draftData);
        markDirty();
        renderDashboard();
        notify("Defaults restored in preview. Click 'Save & Publish' to push live.", true);
    });

    logoutBtn.addEventListener("click", async () => {
        const auth = store.getAuth();
        try { if (auth) await auth.signOut(); } catch (err) { console.warn(err); }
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

    function renderCounts() {
        document.getElementById("admin-count-skills").textContent = (draftData.skills || []).length;
        document.getElementById("admin-count-journey").textContent = (draftData.journey || []).length;
        document.getElementById("admin-count-certificates").textContent = (draftData.certificates || []).length;
        document.getElementById("admin-count-projects").textContent = (draftData.projects || []).length;
    }

    function renderDashboard() {
        renderCounts();
        if (activeTab === "home") renderHomeTab();
        else if (activeTab === "about") renderAboutSkillsTab();
        else if (activeTab === "journey") renderJourneyTab();
        else if (activeTab === "certificates") renderCertificatesTab();
        else if (activeTab === "projects") renderProjectsTab();
        else if (activeTab === "resume") renderResumeTab();
    }

    // ======================================================================
    // TAB 1: HOME SECTION EDITOR (Logo Upload, Availability, Tagline, Typing, Desc)
    // ======================================================================
    function renderHomeTab() {
        const h = draftData.home || {};
        tabBodyEl.innerHTML = `
            <div class="admin-editor-panel">
                <form id="admin-home-form">
                    <div class="admin-upload-row">
                        <img id="home-logo-preview" src="${esc(h.logoSrc || 'J.png')}" alt="Logo Preview" class="admin-img-thumb">
                        <div style="flex: 1; min-width: 200px;">
                            <div class="admin-field" style="margin-bottom: 0.45rem;">
                                <label>Hero &amp; Footer Logo Image (J.png)</label>
                                <input type="file" id="home-logo-file" accept="image/*">
                            </div>
                            <div style="display:flex; gap:0.5rem; flex-wrap:wrap; align-items:center;">
                                <input type="text" id="home-logo-src" value="${esc(h.logoSrc || 'J.png')}" placeholder="J.png or image URL" style="flex:1; min-width:160px; padding:0.45rem 0.7rem; border-radius:10px; border:1px solid var(--card-border); background:var(--input-bg); color:var(--text-primary); font-size:0.82rem;">
                                <button type="button" id="home-logo-reset" class="admin-btn admin-btn-secondary" style="padding:0.4rem 0.8rem; font-size:0.78rem;">Reset to J.png</button>
                            </div>
                        </div>
                    </div>

                    <div class="admin-grid-2">
                        <div class="admin-field">
                            <label>Availability Pill Line</label>
                            <input type="text" id="hf-availability" value="${esc(h.availability || '')}" required>
                        </div>
                        <div class="admin-field">
                            <label>Top Tagline (e.g. Bridging Code &amp; Aesthetics)</label>
                            <input type="text" id="hf-tagline" value="${esc(h.tagline || '')}" required>
                        </div>
                    </div>

                    <div class="admin-field">
                        <label>Changing Typing Lines ("I am a ..." — one per line)</label>
                        <textarea id="hf-typing" rows="4" required>${esc((h.typingWords || []).join("\n"))}</textarea>
                    </div>

                    <div class="admin-field">
                        <label>Hero Short Description Line</label>
                        <textarea id="hf-desc" rows="3" required>${esc(h.description || '')}</textarea>
                    </div>

                    <div class="admin-form-footer">
                        <span class="admin-hint">Apply updates preview immediately; click <strong>Save &amp; Publish</strong> to save live.</span>
                        <button type="submit" class="admin-btn admin-btn-primary">
                            <i class="fas fa-check"></i> Apply Home Changes
                        </button>
                    </div>
                </form>
            </div>
        `;

        document.getElementById("home-logo-file").addEventListener("change", async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            try {
                const { dataUrl } = await readAndCompressImage(file, 512, 0.88);
                document.getElementById("home-logo-src").value = dataUrl;
                document.getElementById("home-logo-preview").src = dataUrl;
                notify("Logo image loaded! Click 'Apply Home Changes' then 'Save & Publish'.", true);
            } catch (err) {
                notify(err.message, false);
            }
        });

        document.getElementById("home-logo-reset").addEventListener("click", () => {
            document.getElementById("home-logo-src").value = "J.png";
            document.getElementById("home-logo-preview").src = "J.png";
        });

        document.getElementById("admin-home-form").addEventListener("submit", (e) => {
            e.preventDefault();
            draftData.home = {
                logoSrc: document.getElementById("home-logo-src").value.trim() || "J.png",
                availability: document.getElementById("hf-availability").value.trim(),
                tagline: document.getElementById("hf-tagline").value.trim(),
                typingWords: document.getElementById("hf-typing").value.split("\n").map((s) => s.trim()).filter(Boolean),
                description: document.getElementById("hf-desc").value.trim()
            };
            store.setLocalData(draftData);
            markDirty();
            notify("Home section updated in preview!", true);
        });
    }

    // ======================================================================
    // TAB 2: ABOUT ME BIO + TECHNICAL SKILLS EDITOR
    // ======================================================================
    function renderAboutSkillsTab() {
        const bio = (draftData.about && draftData.about.bio) || "";
        const skills = draftData.skills || [];
        if (selectedIndex.skills >= skills.length) selectedIndex.skills = Math.max(0, skills.length - 1);
        const cur = skills[selectedIndex.skills];

        tabBodyEl.innerHTML = `
            <div class="admin-editor-panel" style="margin-bottom: 1rem;">
                <form id="admin-about-bio-form">
                    <div class="admin-field" style="margin-bottom: 0.65rem;">
                        <label>About Me Bio Paragraph</label>
                        <textarea id="af-bio" rows="3" required>${esc(bio)}</textarea>
                    </div>
                    <div style="display:flex; justify-content:flex-end;">
                        <button type="submit" class="admin-btn admin-btn-primary" style="padding:0.45rem 1rem; font-size:0.82rem;">
                            <i class="fas fa-check"></i> Apply About Me Bio
                        </button>
                    </div>
                </form>
            </div>

            <div class="admin-workspace">
                <div class="admin-list-panel">
                    <div class="admin-panel-top">
                        <h3>Technical Skills</h3>
                        <button type="button" id="add-skill-btn" class="admin-btn admin-btn-primary" style="padding:0.4rem 0.85rem; font-size:0.78rem;">
                            <i class="fas fa-plus"></i> Add Skill
                        </button>
                    </div>
                    <div class="admin-item-list" id="skills-admin-list">
                        ${skills.map((s, idx) => `
                            <div class="admin-item-row ${idx === selectedIndex.skills ? 'selected' : ''}" data-sel-skill="${idx}">
                                <div class="admin-item-info">
                                    <div class="admin-item-title">${esc(s.name)}</div>
                                    <div class="admin-item-sub">${esc(s.group)}${s.level ? ' • ' + esc(s.level) : ''}</div>
                                </div>
                                <div class="admin-item-actions">
                                    <button type="button" class="admin-icon-btn" data-up-skill="${idx}" ${idx === 0 ? 'disabled' : ''}><i class="fas fa-arrow-up"></i></button>
                                    <button type="button" class="admin-icon-btn" data-dn-skill="${idx}" ${idx === skills.length - 1 ? 'disabled' : ''}><i class="fas fa-arrow-down"></i></button>
                                    <button type="button" class="admin-icon-btn danger" data-del-skill="${idx}"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                        `).join("")}
                    </div>
                </div>

                <div class="admin-editor-panel">
                    ${cur ? `
                    <form id="admin-skill-form">
                        <div class="admin-grid-2">
                            <div class="admin-field">
                                <label>Skill Name</label>
                                <input type="text" id="sf-name" value="${esc(cur.name)}" required>
                            </div>
                            <div class="admin-field">
                                <label>Category</label>
                                <select id="sf-group">
                                    <option value="code" ${cur.group === 'code' ? 'selected' : ''}>Frontend &amp; Languages</option>
                                    <option value="design" ${cur.group === 'design' ? 'selected' : ''}>UI/UX &amp; Creative</option>
                                    <option value="tools" ${cur.group === 'tools' ? 'selected' : ''}>AI, Mobile &amp; Tools</option>
                                </select>
                            </div>
                        </div>
                        <div class="admin-grid-2">
                            <div class="admin-field">
                                <label>Font Awesome Icon Class</label>
                                <input type="text" id="sf-icon" value="${esc(cur.icon || 'fas fa-code')}">
                            </div>
                            <div class="admin-field">
                                <label>Optional Badge (e.g. Core, Pro)</label>
                                <input type="text" id="sf-level" value="${esc(cur.level || '')}">
                            </div>
                        </div>
                        <div class="admin-form-footer">
                            <span class="admin-hint">Example icons: <code>fab fa-react</code>, <code>fas fa-database</code></span>
                            <button type="submit" class="admin-btn admin-btn-primary"><i class="fas fa-check"></i> Apply Skill</button>
                        </div>
                    </form>` : `<p class="admin-hint">Click Add Skill to create one.</p>`}
                </div>
            </div>
        `;

        document.getElementById("admin-about-bio-form").addEventListener("submit", (e) => {
            e.preventDefault();
            draftData.about = { bio: document.getElementById("af-bio").value.trim() };
            store.setLocalData(draftData);
            markDirty();
            notify("About Me bio updated in preview!", true);
        });

        document.getElementById("add-skill-btn").addEventListener("click", () => {
            draftData.skills.push({ id: `sk-${Date.now()}`, name: "New Skill", group: "code", icon: "fas fa-code", level: "" });
            selectedIndex.skills = draftData.skills.length - 1;
            markDirty();
            renderDashboard();
        });

        bindListCrud("skill", draftData.skills, "skills");

        const sf = document.getElementById("admin-skill-form");
        if (sf && cur) {
            sf.addEventListener("submit", (e) => {
                e.preventDefault();
                draftData.skills[selectedIndex.skills] = {
                    id: cur.id || `sk-${Date.now()}`,
                    name: document.getElementById("sf-name").value.trim(),
                    group: document.getElementById("sf-group").value,
                    icon: document.getElementById("sf-icon").value.trim() || "fas fa-code",
                    level: document.getElementById("sf-level").value.trim()
                };
                store.setLocalData(draftData);
                markDirty();
                renderDashboard();
                notify("Skill updated in preview!", true);
            });
        }
    }

    // ======================================================================
    // TAB 3: PROFESSIONAL JOURNEY EDITOR (Add M.Tech, Edit B.Tech, Cert Uploads)
    // ======================================================================
    function renderJourneyTab() {
        const list = draftData.journey || [];
        if (selectedIndex.journey >= list.length) selectedIndex.journey = Math.max(0, list.length - 1);
        const cur = list[selectedIndex.journey];
        currentJourneyButtons = cur ? store.deepClone(cur.buttons || []) : [];

        tabBodyEl.innerHTML = `
            <div class="admin-workspace">
                <div class="admin-list-panel">
                    <div class="admin-panel-top">
                        <h3>Journey Milestones</h3>
                        <button type="button" id="add-journey-btn" class="admin-btn admin-btn-primary" style="padding:0.4rem 0.85rem; font-size:0.78rem;">
                            <i class="fas fa-plus"></i> Add Milestone
                        </button>
                    </div>
                    <div class="admin-item-list">
                        ${list.map((j, idx) => `
                            <div class="admin-item-row ${idx === selectedIndex.journey ? 'selected' : ''}" data-sel-journey="${idx}">
                                <div class="admin-item-info">
                                    <div class="admin-item-title">${esc(j.title)}</div>
                                    <div class="admin-item-sub">${esc(j.date)} • ${esc(j.org)}</div>
                                </div>
                                <div class="admin-item-actions">
                                    <button type="button" class="admin-icon-btn" data-up-journey="${idx}" ${idx === 0 ? 'disabled' : ''}><i class="fas fa-arrow-up"></i></button>
                                    <button type="button" class="admin-icon-btn" data-dn-journey="${idx}" ${idx === list.length - 1 ? 'disabled' : ''}><i class="fas fa-arrow-down"></i></button>
                                    <button type="button" class="admin-icon-btn danger" data-del-journey="${idx}"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                        `).join("")}
                    </div>
                </div>

                <div class="admin-editor-panel">
                    ${cur ? `
                    <form id="admin-journey-form">
                        <div class="admin-grid-2">
                            <div class="admin-field">
                                <label>Title (e.g. M.Tech / B.Tech / Internship)</label>
                                <input type="text" id="jf-title" value="${esc(cur.title || '')}" required>
                            </div>
                            <div class="admin-field">
                                <label>Duration / Date</label>
                                <input type="text" id="jf-date" value="${esc(cur.date || '')}" placeholder="2023 - 2027" required>
                            </div>
                        </div>
                        <div class="admin-grid-2">
                            <div class="admin-field">
                                <label>College / Company Name</label>
                                <input type="text" id="jf-org" value="${esc(cur.org || '')}" required>
                            </div>
                            <div class="admin-field">
                                <label>Timeline Icon Class</label>
                                <input type="text" id="jf-icon" value="${esc(cur.icon || 'fas fa-graduation-cap')}" placeholder="fas fa-graduation-cap">
                            </div>
                        </div>
                        <div class="admin-field">
                            <label>Description / Details</label>
                            <textarea id="jf-details" rows="3" required>${esc(cur.details || '')}</textarea>
                        </div>

                        <div class="admin-buttons-box">
                            <div class="admin-panel-top" style="margin-bottom:0.65rem;">
                                <h3 style="font-size:0.86rem;"><i class="fas fa-certificate"></i> Attached Certificates / LORs (Direct Upload Supported)</h3>
                                <button type="button" id="jf-add-cert-btn" class="admin-btn admin-btn-secondary" style="padding:0.35rem 0.78rem; font-size:0.76rem;">
                                    <i class="fas fa-plus"></i> Add Certificate Button
                                </button>
                            </div>
                            <div id="jf-buttons-list"></div>
                        </div>

                        <div class="admin-form-footer">
                            <span class="admin-hint">Uploaded images are compressed &amp; stored in Firebase so visitors see them immediately.</span>
                            <button type="submit" class="admin-btn admin-btn-primary"><i class="fas fa-check"></i> Apply Milestone</button>
                        </div>
                    </form>` : `<p class="admin-hint">Click Add Milestone to add M.Tech, B.Tech, or a new internship.</p>`}
                </div>
            </div>
        `;

        document.getElementById("add-journey-btn").addEventListener("click", () => {
            draftData.journey.unshift({
                id: `jr-${Date.now()}`,
                date: "2027 - Present",
                title: "New Milestone (e.g. M.Tech / Internship)",
                org: "Institution / Company",
                details: "Describe your coursework, specialization, or key contributions.",
                icon: "fas fa-graduation-cap",
                buttons: []
            });
            selectedIndex.journey = 0;
            markDirty();
            renderDashboard();
        });

        bindListCrud("journey", draftData.journey, "journey");

        if (cur) {
            renderJourneyButtonsEditor();
            document.getElementById("jf-add-cert-btn").addEventListener("click", () => {
                syncJourneyButtonsFromDom();
                currentJourneyButtons.push({ label: "View Certificate", certSrc: "", icon: "fas fa-certificate" });
                renderJourneyButtonsEditor();
            });

            document.getElementById("admin-journey-form").addEventListener("submit", (e) => {
                e.preventDefault();
                syncJourneyButtonsFromDom();
                draftData.journey[selectedIndex.journey] = {
                    id: cur.id || `jr-${Date.now()}`,
                    title: document.getElementById("jf-title").value.trim(),
                    date: document.getElementById("jf-date").value.trim(),
                    org: document.getElementById("jf-org").value.trim(),
                    icon: document.getElementById("jf-icon").value.trim() || "fas fa-briefcase",
                    details: document.getElementById("jf-details").value.trim(),
                    buttons: currentJourneyButtons.filter((b) => b.label && b.certSrc)
                };
                store.setLocalData(draftData);
                markDirty();
                renderDashboard();
                notify("Journey milestone updated in preview!", true);
            });
        }
    }

    function syncJourneyButtonsFromDom() {
        const rows = document.querySelectorAll(".journey-cert-row");
        currentJourneyButtons = Array.from(rows).map((row) => ({
            label: row.querySelector("[data-jf='label']").value.trim(),
            icon: row.querySelector("[data-jf='icon']").value.trim() || "fas fa-certificate",
            certSrc: row.querySelector("[data-jf='certSrc']").value.trim()
        }));
    }

    function renderJourneyButtonsEditor() {
        const box = document.getElementById("jf-buttons-list");
        if (!box) return;
        if (!currentJourneyButtons.length) {
            box.innerHTML = `<p class="admin-hint">No certificates attached to this milestone yet.</p>`;
            return;
        }
        box.innerHTML = currentJourneyButtons.map((b, i) => `
            <div class="admin-btn-row-card journey-cert-row">
                <div class="admin-btn-row-top">
                    <span>Certificate Button #${i + 1}</span>
                    <button type="button" class="admin-icon-btn danger" data-rm-jbtn="${i}"><i class="fas fa-times"></i></button>
                </div>
                <div class="admin-grid-2">
                    <div class="admin-field" style="margin-bottom:0.45rem;">
                        <label>Button Label</label>
                        <input type="text" data-jf="label" value="${esc(b.label || 'View Certificate')}">
                    </div>
                    <div class="admin-field" style="margin-bottom:0.45rem;">
                        <label>Icon Class</label>
                        <input type="text" data-jf="icon" value="${esc(b.icon || 'fas fa-certificate')}">
                    </div>
                </div>
                <div class="admin-grid-2">
                    <div class="admin-field" style="margin-bottom:0;">
                        <label>Upload Image from PC</label>
                        <input type="file" accept="image/*" data-jf-upload="${i}">
                    </div>
                    <div class="admin-field" style="margin-bottom:0;">
                        <label>Image Path / Data URL</label>
                        <input type="text" data-jf="certSrc" value="${esc(b.certSrc || '')}" placeholder="JCCodeAlpha.png or uploaded">
                    </div>
                </div>
            </div>
        `).join("");

        box.querySelectorAll("[data-rm-jbtn]").forEach((btn) => {
            btn.addEventListener("click", () => {
                syncJourneyButtonsFromDom();
                currentJourneyButtons.splice(Number(btn.getAttribute("data-rm-jbtn")), 1);
                renderJourneyButtonsEditor();
            });
        });

        box.querySelectorAll("[data-jf-upload]").forEach((inp) => {
            inp.addEventListener("change", async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                const row = inp.closest(".journey-cert-row");
                try {
                    const { dataUrl } = await readAndCompressImage(file, 1100, 0.8);
                    row.querySelector("[data-jf='certSrc']").value = dataUrl;
                    notify(`Uploaded "${file.name}"! Click 'Apply Milestone' then 'Save & Publish'.`, true);
                } catch (err) {
                    notify(err.message, false);
                }
            });
        });
    }

    // ======================================================================
    // TAB 4: CERTIFICATES EDITOR (With Direct PC Image Upload)
    // ======================================================================
    function renderCertificatesTab() {
        const list = draftData.certificates || [];
        if (selectedIndex.certificates >= list.length) selectedIndex.certificates = Math.max(0, list.length - 1);
        const cur = list[selectedIndex.certificates];

        tabBodyEl.innerHTML = `
            <div class="admin-workspace">
                <div class="admin-list-panel">
                    <div class="admin-panel-top">
                        <h3>Certificates</h3>
                        <button type="button" id="add-cert-btn" class="admin-btn admin-btn-primary" style="padding:0.4rem 0.85rem; font-size:0.78rem;">
                            <i class="fas fa-plus"></i> Add Cert
                        </button>
                    </div>
                    <div class="admin-item-list">
                        ${list.map((c, idx) => `
                            <div class="admin-item-row ${idx === selectedIndex.certificates ? 'selected' : ''}" data-sel-cert="${idx}">
                                <div class="admin-item-info">
                                    <div class="admin-item-title">${esc(c.title)}</div>
                                    <div class="admin-item-sub">${esc(c.org || c.date)}</div>
                                </div>
                                <div class="admin-item-actions">
                                    <button type="button" class="admin-icon-btn" data-up-cert="${idx}" ${idx === 0 ? 'disabled' : ''}><i class="fas fa-arrow-up"></i></button>
                                    <button type="button" class="admin-icon-btn" data-dn-cert="${idx}" ${idx === list.length - 1 ? 'disabled' : ''}><i class="fas fa-arrow-down"></i></button>
                                    <button type="button" class="admin-icon-btn danger" data-del-cert="${idx}"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                        `).join("")}
                    </div>
                </div>

                <div class="admin-editor-panel">
                    ${cur ? `
                    <form id="admin-cert-form">
                        <div class="admin-grid-2">
                            <div class="admin-field">
                                <label>Certificate Title</label>
                                <input type="text" id="cf-title" value="${esc(cur.title || '')}" required>
                            </div>
                            <div class="admin-field">
                                <label>Track / Date</label>
                                <input type="text" id="cf-date" value="${esc(cur.date || '')}">
                            </div>
                        </div>
                        <div class="admin-grid-2">
                            <div class="admin-field">
                                <label>Issuing Organization</label>
                                <input type="text" id="cf-org" value="${esc(cur.org || '')}" required>
                            </div>
                            <div class="admin-field">
                                <label>Font Awesome Icon</label>
                                <input type="text" id="cf-icon" value="${esc(cur.icon || 'fas fa-certificate')}">
                            </div>
                        </div>
                        <div class="admin-field">
                            <label>Description</label>
                            <textarea id="cf-desc" rows="2" required>${esc(cur.desc || '')}</textarea>
                        </div>

                        <div class="admin-upload-row">
                            <img id="cf-img-preview" src="${esc(cur.certSrc || '')}" alt="Certificate Preview" class="admin-img-thumb" onerror="this.style.opacity='0.25'">
                            <div style="flex:1; min-width:200px;">
                                <div class="admin-field" style="margin-bottom:0.45rem;">
                                    <label>Upload Certificate Image from PC</label>
                                    <input type="file" id="cf-file-upload" accept="image/*">
                                </div>
                                <div class="admin-grid-2">
                                    <div class="admin-field" style="margin-bottom:0;">
                                        <label>Button Label</label>
                                        <input type="text" id="cf-btn-label" value="${esc(cur.buttonLabel || 'View Certificate')}">
                                    </div>
                                    <div class="admin-field" style="margin-bottom:0;">
                                        <label>Image Path / Uploaded Data</label>
                                        <input type="text" id="cf-src" value="${esc(cur.certSrc || '')}" required>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div class="admin-form-footer">
                            <span class="admin-hint">Uploaded certificate images are saved live to Firebase automatically.</span>
                            <button type="submit" class="admin-btn admin-btn-primary"><i class="fas fa-check"></i> Apply Certificate</button>
                        </div>
                    </form>` : `<p class="admin-hint">Click Add Cert to create a certificate card.</p>`}
                </div>
            </div>
        `;

        document.getElementById("add-cert-btn").addEventListener("click", () => {
            draftData.certificates.unshift({
                id: `cert-${Date.now()}`,
                date: "2026",
                title: "New Certification",
                icon: "fas fa-award",
                org: "Issuing Organization",
                desc: "Brief summary of the credential earned.",
                buttonLabel: "View Certificate",
                certSrc: ""
            });
            selectedIndex.certificates = 0;
            markDirty();
            renderDashboard();
        });

        bindListCrud("cert", draftData.certificates, "certificates");

        if (cur) {
            document.getElementById("cf-file-upload").addEventListener("change", async (e) => {
                const file = e.target.files[0];
                if (!file) return;
                try {
                    const { dataUrl } = await readAndCompressImage(file, 1100, 0.8);
                    document.getElementById("cf-src").value = dataUrl;
                    const prev = document.getElementById("cf-img-preview");
                    prev.src = dataUrl;
                    prev.style.opacity = "1";
                    notify(`Uploaded "${file.name}"! Click 'Apply Certificate' then 'Save & Publish'.`, true);
                } catch (err) {
                    notify(err.message, false);
                }
            });

            document.getElementById("admin-cert-form").addEventListener("submit", (e) => {
                e.preventDefault();
                draftData.certificates[selectedIndex.certificates] = {
                    id: cur.id || `cert-${Date.now()}`,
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
                notify("Certificate updated in preview!", true);
            });
        }
    }

    // ======================================================================
    // TAB 5: PROJECTS EDITOR + CUSTOM CATEGORY CREATOR
    // ======================================================================
    function renderProjectsTab() {
        const list = draftData.projects || [];
        const cats = draftData.projectCategories || [
            { id: "uiux", label: "UI/UX & Figma", icon: "fab fa-figma" },
            { id: "web", label: "Web Dev", icon: "fas fa-code" },
            { id: "ai", label: "AI & Android", icon: "fas fa-microchip" }
        ];
        if (selectedIndex.projects >= list.length) selectedIndex.projects = Math.max(0, list.length - 1);
        const cur = list[selectedIndex.projects];
        currentProjectButtons = cur ? store.deepClone(cur.buttons || []) : [];

        tabBodyEl.innerHTML = `
            <!-- Custom Category Manager Bar -->
            <div class="admin-editor-panel" style="margin-bottom: 1rem;">
                <div class="admin-panel-top" style="margin-bottom:0.55rem;">
                    <h3><i class="fas fa-tags"></i> Project Filter Categories (Add Custom Categories)</h3>
                </div>
                <div style="display:flex; flex-wrap:wrap; gap:0.45rem; margin-bottom:0.7rem;">
                    ${cats.map((c, ci) => `
                        <span class="admin-cat-chip">
                            <i class="${esc(c.icon || 'fas fa-folder')}"></i> ${esc(c.label)}
                            ${cats.length > 1 ? `<button type="button" data-del-cat="${ci}" title="Remove category">&times;</button>` : ''}
                        </span>
                    `).join("")}
                </div>
                <div style="display:flex; gap:0.5rem; flex-wrap:wrap;">
                    <input type="text" id="new-cat-label" placeholder="New Category Name (e.g. Flutter Apps)" style="flex:1; min-width:180px; padding:0.5rem 0.8rem; border-radius:10px; border:1.5px solid var(--card-border); background:var(--input-bg); color:var(--text-primary); font-size:0.85rem;">
                    <input type="text" id="new-cat-icon" value="fas fa-folder" placeholder="Icon (e.g. fas fa-mobile-alt)" style="width:185px; padding:0.5rem 0.8rem; border-radius:10px; border:1.5px solid var(--card-border); background:var(--input-bg); color:var(--text-primary); font-size:0.85rem;">
                    <button type="button" id="add-cat-btn" class="admin-btn admin-btn-secondary" style="padding:0.48rem 0.95rem; font-size:0.82rem;">
                        <i class="fas fa-plus"></i> Add Category
                    </button>
                </div>
            </div>

            <div class="admin-workspace">
                <div class="admin-list-panel">
                    <div class="admin-panel-top">
                        <h3>Projects</h3>
                        <button type="button" id="add-proj-btn" class="admin-btn admin-btn-primary" style="padding:0.4rem 0.85rem; font-size:0.78rem;">
                            <i class="fas fa-plus"></i> Add Project
                        </button>
                    </div>
                    <div class="admin-item-list">
                        ${list.map((p, idx) => `
                            <div class="admin-item-row ${idx === selectedIndex.projects ? 'selected' : ''}" data-sel-proj="${idx}">
                                <div class="admin-item-info">
                                    <div class="admin-item-title">${esc(p.cardTitle || p.title)}</div>
                                    <div class="admin-item-sub">${esc((p.category || '').toUpperCase())} • ${(p.buttons || []).length} btn(s)</div>
                                </div>
                                <div class="admin-item-actions">
                                    <button type="button" class="admin-icon-btn" data-up-proj="${idx}" ${idx === 0 ? 'disabled' : ''}><i class="fas fa-arrow-up"></i></button>
                                    <button type="button" class="admin-icon-btn" data-dn-proj="${idx}" ${idx === list.length - 1 ? 'disabled' : ''}><i class="fas fa-arrow-down"></i></button>
                                    <button type="button" class="admin-icon-btn danger" data-del-proj="${idx}"><i class="fas fa-trash"></i></button>
                                </div>
                            </div>
                        `).join("")}
                    </div>
                </div>

                <div class="admin-editor-panel">
                    ${cur ? `
                    <form id="admin-project-form">
                        <div class="admin-grid-2">
                            <div class="admin-field">
                                <label>Card Title</label>
                                <input type="text" id="pf-card-title" value="${esc(cur.cardTitle || cur.title)}" required>
                            </div>
                            <div class="admin-field">
                                <label>Full Modal Title</label>
                                <input type="text" id="pf-title" value="${esc(cur.title)}" required>
                            </div>
                        </div>

                        <div class="admin-grid-3">
                            <div class="admin-field">
                                <label>Filter Category</label>
                                <select id="pf-category">
                                    ${cats.map((c) => `<option value="${esc(c.id)}" ${cur.category === c.id ? 'selected' : ''}>${esc(c.label)}</option>`).join("")}
                                </select>
                            </div>
                            <div class="admin-field">
                                <label>Card Badge</label>
                                <input type="text" id="pf-badge" value="${esc(cur.badge || '')}">
                            </div>
                            <div class="admin-field">
                                <label>Font Awesome Icon</label>
                                <input type="text" id="pf-icon" value="${esc(cur.icon || 'fas fa-cube')}">
                            </div>
                        </div>

                        <div class="admin-grid-2">
                            <div class="admin-field">
                                <label>Modal Subtitle / Year</label>
                                <input type="text" id="pf-cat-label" value="${esc(cur.categoryLabel || '')}">
                            </div>
                            <div class="admin-field">
                                <label>Tech Tags (comma-separated)</label>
                                <input type="text" id="pf-tags" value="${esc((cur.tags || []).join(', '))}">
                            </div>
                        </div>

                        <div class="admin-field">
                            <label>Short Card Description</label>
                            <textarea id="pf-short-desc" rows="2" required>${esc(cur.shortDesc || '')}</textarea>
                        </div>

                        <div class="admin-field">
                            <label>Full Case-Study Description</label>
                            <textarea id="pf-desc" rows="3" required>${esc(cur.desc || '')}</textarea>
                        </div>

                        <div class="admin-field">
                            <label>Key Highlights (one per line)</label>
                            <textarea id="pf-highlights" rows="3">${esc((cur.highlights || []).join('\n'))}</textarea>
                        </div>

                        <div class="admin-buttons-box">
                            <div class="admin-panel-top" style="margin-bottom:0.65rem;">
                                <h3 style="font-size:0.86rem;"><i class="fas fa-link"></i> Custom Action Buttons</h3>
                                <button type="button" id="pf-add-btn" class="admin-btn admin-btn-secondary" style="padding:0.35rem 0.78rem; font-size:0.76rem;">
                                    <i class="fas fa-plus"></i> Add Button
                                </button>
                            </div>
                            <div id="pf-buttons-list"></div>
                        </div>

                        <div class="admin-form-footer">
                            <span class="admin-hint">Apply updates preview; click <strong>Save &amp; Publish</strong> to go live.</span>
                            <button type="submit" class="admin-btn admin-btn-primary"><i class="fas fa-check"></i> Apply Project</button>
                        </div>
                    </form>` : `<p class="admin-hint">Click Add Project to create one.</p>`}
                </div>
            </div>
        `;

        // Category Add / Delete
        document.getElementById("add-cat-btn").addEventListener("click", () => {
            const label = document.getElementById("new-cat-label").value.trim();
            const icon = document.getElementById("new-cat-icon").value.trim() || "fas fa-folder";
            if (!label) { notify("Enter a category name first.", false); return; }
            const slug = label.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || `cat-${Date.now()}`;
            if (!draftData.projectCategories) draftData.projectCategories = cats;
            if (draftData.projectCategories.some((c) => c.id === slug)) {
                notify("That category already exists.", false);
                return;
            }
            draftData.projectCategories.push({ id: slug, label, icon });
            store.setLocalData(draftData);
            markDirty();
            renderDashboard();
            notify(`Added custom category "${label}"!`, true);
        });

        tabBodyEl.querySelectorAll("[data-del-cat]").forEach((btn) => {
            btn.addEventListener("click", () => {
                const ci = Number(btn.getAttribute("data-del-cat"));
                draftData.projectCategories.splice(ci, 1);
                store.setLocalData(draftData);
                markDirty();
                renderDashboard();
            });
        });

        document.getElementById("add-proj-btn").addEventListener("click", () => {
            const defaultCat = (draftData.projectCategories && draftData.projectCategories[0]?.id) || "web";
            draftData.projects.unshift({
                id: `proj-${Date.now()}`,
                title: "New Project Title",
                cardTitle: "New Project",
                category: defaultCat,
                categoryLabel: "Featured Project • 2026",
                badge: "Featured",
                icon: "fas fa-rocket",
                shortDesc: "Short summary shown on the project card.",
                desc: "Full description shown inside the project case-study modal.",
                tags: ["HTML5", "CSS3", "JavaScript"],
                highlights: ["Key highlight or architectural detail."],
                buttons: [
                    { label: "Live Demo", url: "https://", icon: "fas fa-external-link-alt", style: "emerald", actionType: "link" }
                ]
            });
            selectedIndex.projects = 0;
            markDirty();
            renderDashboard();
        });

        bindListCrud("proj", draftData.projects, "projects");

        if (cur) {
            renderProjectButtonsEditor();
            document.getElementById("pf-add-btn").addEventListener("click", () => {
                syncProjectButtonsFromDom();
                currentProjectButtons.push({ label: "Live Demo", url: "https://", icon: "fas fa-external-link-alt", style: "emerald", actionType: "link" });
                renderProjectButtonsEditor();
            });

            document.getElementById("admin-project-form").addEventListener("submit", (e) => {
                e.preventDefault();
                syncProjectButtonsFromDom();
                draftData.projects[selectedIndex.projects] = {
                    id: cur.id || `proj-${Date.now()}`,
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
                store.setLocalData(draftData);
                markDirty();
                renderDashboard();
                notify("Project updated in preview!", true);
            });
        }
    }

    function syncProjectButtonsFromDom() {
        const rows = document.querySelectorAll(".proj-btn-row");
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
            container.innerHTML = `<p class="admin-hint">No action buttons yet. Click <strong>Add Button</strong> above.</p>`;
            return;
        }
        container.innerHTML = currentProjectButtons.map((btn, i) => `
            <div class="admin-btn-row-card proj-btn-row">
                <div class="admin-btn-row-top">
                    <span>Button #${i + 1}</span>
                    <button type="button" class="admin-icon-btn danger" data-remove-btn="${i}"><i class="fas fa-times"></i></button>
                </div>
                <div class="admin-grid-2">
                    <div class="admin-field" style="margin-bottom:0.45rem;">
                        <label>Button Name</label>
                        <input type="text" data-bf="label" value="${esc(btn.label || '')}" placeholder="Live Demo / GitHub / View Certificate">
                    </div>
                    <div class="admin-field" style="margin-bottom:0.45rem;">
                        <label>URL / File / Image Path</label>
                        <input type="text" data-bf="url" value="${esc(btn.url || '')}">
                    </div>
                </div>
                <div class="admin-grid-3">
                    <div class="admin-field" style="margin-bottom:0;">
                        <label>Action Type</label>
                        <select data-bf="actionType">
                            <option value="link" ${btn.actionType === "link" || !btn.actionType ? "selected" : ""}>External Link</option>
                            <option value="download" ${btn.actionType === "download" ? "selected" : ""}>File Download</option>
                            <option value="cert" ${btn.actionType === "cert" ? "selected" : ""}>Certificate Lightbox</option>
                        </select>
                    </div>
                    <div class="admin-field" style="margin-bottom:0;">
                        <label>Color Style</label>
                        <select data-bf="style">
                            <option value="git" ${btn.style === "git" ? "selected" : ""}>Theme Dark</option>
                            <option value="emerald" ${btn.style === "emerald" ? "selected" : ""}>Theme Accent</option>
                            <option value="figma" ${btn.style === "figma" ? "selected" : ""}>Figma Orange</option>
                            <option value="ppt" ${btn.style === "ppt" ? "selected" : ""}>Burnt Orange</option>
                            <option value="slate" ${btn.style === "slate" ? "selected" : ""}>Dark Slate</option>
                        </select>
                    </div>
                    <div class="admin-field" style="margin-bottom:0;">
                        <label>Icon Class</label>
                        <input type="text" data-bf="icon" value="${esc(btn.icon || 'fas fa-external-link-alt')}">
                    </div>
                </div>
            </div>
        `).join("");

        container.querySelectorAll("[data-remove-btn]").forEach((rmBtn) => {
            rmBtn.addEventListener("click", () => {
                syncProjectButtonsFromDom();
                currentProjectButtons.splice(Number(rmBtn.getAttribute("data-remove-btn")), 1);
                renderProjectButtonsEditor();
            });
        });
    }

    // ======================================================================
    // TAB 6: RESUME EDITOR (FILE RESUME TOGGLE + BUILT-IN A4 RESUME EDITOR)
    // ======================================================================
    function renderResumeTab() {
        const r = draftData.resume || {};
        tabBodyEl.innerHTML = `
            <div class="admin-editor-panel">
                <!-- File Resume Toggle & Upload Box -->
                <div class="admin-buttons-box" style="margin-bottom: 1.15rem;">
                    <div style="display:flex; justify-content:space-between; align-items:center; gap:1rem; flex-wrap:wrap; margin-bottom:0.85rem;">
                        <div>
                            <h3 style="font-size:0.95rem; margin-bottom:0.2rem;"><i class="fas fa-file-arrow-up"></i> File Resume Mode</h3>
                            <p class="admin-hint" style="margin:0;">Turn <strong>ON</strong> to show your uploaded PDF/Image resume. Turn <strong>OFF</strong> to show the built-in interactive A4 resume below.</p>
                        </div>
                        <label class="admin-switch">
                            <input type="checkbox" id="rf-use-file" ${r.useFileResume ? 'checked' : ''}>
                            <span class="admin-switch-slider"></span>
                            <span class="admin-switch-label">${r.useFileResume ? 'File Resume: ON' : 'Built-in Resume: ON'}</span>
                        </label>
                    </div>

                    <div class="admin-grid-2">
                        <div class="admin-field" style="margin-bottom:0;">
                            <label>Attach Resume File from Device (PDF / PNG / JPG)</label>
                            <input type="file" id="rf-file-input" accept="application/pdf,image/*">
                        </div>
                        <div class="admin-field" style="margin-bottom:0;">
                            <label>Attached File Name / Repo Path</label>
                            <input type="text" id="rf-file-name" value="${esc(r.fileResumeName || '')}" placeholder="No file attached yet">
                        </div>
                    </div>
                    <div class="admin-field" style="margin-top:0.65rem; margin-bottom:0;">
                        <label>Or Direct Resume File Path / URL (e.g. Resume.pdf or Google Drive Embed Link)</label>
                        <input type="text" id="rf-file-url" value="${esc(r.fileResumeDataUrl || '')}" placeholder="Auto-filled when you upload a file, or paste a PDF path/URL">
                    </div>
                </div>

                <!-- Built-in A4 Resume Fields -->
                <form id="admin-resume-form">
                    <h3 style="font-size:0.95rem; margin-bottom:0.8rem;"><i class="fas fa-pen-to-square"></i> Built-in A4 Resume Content</h3>
                    <div class="admin-grid-2">
                        <div class="admin-field"><label>Full Name</label><input type="text" id="rf-name" value="${esc(r.fullName || '')}"></div>
                        <div class="admin-field"><label>Subtitle / Role</label><input type="text" id="rf-sub" value="${esc(r.subtitle || '')}"></div>
                    </div>
                    <div class="admin-grid-2">
                        <div class="admin-field"><label>Location</label><input type="text" id="rf-loc" value="${esc(r.location || '')}"></div>
                        <div class="admin-field"><label>Website</label><input type="text" id="rf-web" value="${esc(r.website || '')}"></div>
                    </div>
                    <div class="admin-grid-2">
                        <div class="admin-field"><label>GitHub</label><input type="text" id="rf-git" value="${esc(r.github || '')}"></div>
                        <div class="admin-field"><label>LinkedIn</label><input type="text" id="rf-li" value="${esc(r.linkedin || '')}"></div>
                    </div>
                    <div class="admin-field">
                        <label>Professional Summary</label>
                        <textarea id="rf-summary" rows="3">${esc(r.summary || '')}</textarea>
                    </div>
                    <div class="admin-grid-2">
                        <div class="admin-field"><label>Education Title</label><input type="text" id="rf-edu-title" value="${esc(r.educationTitle || '')}"></div>
                        <div class="admin-field"><label>Education Duration</label><input type="text" id="rf-edu-date" value="${esc(r.educationDate || '')}"></div>
                    </div>
                    <div class="admin-grid-2">
                        <div class="admin-field"><label>College / University</label><input type="text" id="rf-edu-org" value="${esc(r.educationOrg || '')}"></div>
                        <div class="admin-field"><label>CGPA / Grade Line</label><input type="text" id="rf-edu-grade" value="${esc(r.educationGrade || '')}"></div>
                    </div>
                    <div class="admin-grid-3">
                        <div class="admin-field"><label>Languages</label><input type="text" id="rf-lang" value="${esc(r.languages || '')}"></div>
                        <div class="admin-field"><label>Frontend &amp; Core</label><input type="text" id="rf-front" value="${esc(r.frontend || '')}"></div>
                        <div class="admin-field"><label>Tools &amp; IDEs</label><input type="text" id="rf-tools" value="${esc(r.tools || '')}"></div>
                    </div>
                    <div class="admin-grid-2">
                        <div class="admin-field">
                            <label>Soft Competencies (one per line)</label>
                            <textarea id="rf-soft" rows="4">${esc((r.softSkills || []).join('\n'))}</textarea>
                        </div>
                        <div class="admin-field">
                            <label>Certifications List (one per line)</label>
                            <textarea id="rf-certs" rows="4">${esc((r.certifications || []).join('\n'))}</textarea>
                        </div>
                    </div>

                    <div class="admin-form-footer">
                        <span class="admin-hint">Apply updates preview immediately; click <strong>Save &amp; Publish</strong> to save live.</span>
                        <button type="submit" class="admin-btn admin-btn-primary"><i class="fas fa-check"></i> Apply Resume Changes</button>
                    </div>
                </form>
            </div>
        `;

        const useFileCheckbox = document.getElementById("rf-use-file");
        const switchLabel = tabBodyEl.querySelector(".admin-switch-label");
        useFileCheckbox.addEventListener("change", () => {
            switchLabel.textContent = useFileCheckbox.checked ? "File Resume: ON" : "Built-in Resume: ON";
        });

        document.getElementById("rf-file-input").addEventListener("change", async (e) => {
            const file = e.target.files[0];
            if (!file) return;
            try {
                const { dataUrl, fileName, mimeType } = await readResumeFile(file);
                document.getElementById("rf-file-name").value = fileName;
                document.getElementById("rf-file-url").value = dataUrl;
                draftData.resume.fileResumeType = mimeType;
                useFileCheckbox.checked = true;
                switchLabel.textContent = "File Resume: ON";
                notify(`Attached "${fileName}"! Click 'Apply Resume Changes' then 'Save & Publish'.`, true);
            } catch (err) {
                notify(err.message, false);
            }
        });

        document.getElementById("admin-resume-form").addEventListener("submit", (e) => {
            e.preventDefault();
            draftData.resume = {
                ...draftData.resume,
                useFileResume: useFileCheckbox.checked,
                fileResumeName: document.getElementById("rf-file-name").value.trim(),
                fileResumeDataUrl: document.getElementById("rf-file-url").value.trim(),
                fullName: document.getElementById("rf-name").value.trim(),
                subtitle: document.getElementById("rf-sub").value.trim(),
                location: document.getElementById("rf-loc").value.trim(),
                website: document.getElementById("rf-web").value.trim(),
                github: document.getElementById("rf-git").value.trim(),
                linkedin: document.getElementById("rf-li").value.trim(),
                summary: document.getElementById("rf-summary").value.trim(),
                educationTitle: document.getElementById("rf-edu-title").value.trim(),
                educationDate: document.getElementById("rf-edu-date").value.trim(),
                educationOrg: document.getElementById("rf-edu-org").value.trim(),
                educationGrade: document.getElementById("rf-edu-grade").value.trim(),
                languages: document.getElementById("rf-lang").value.trim(),
                frontend: document.getElementById("rf-front").value.trim(),
                tools: document.getElementById("rf-tools").value.trim(),
                softSkills: document.getElementById("rf-soft").value.split("\n").map((s) => s.trim()).filter(Boolean),
                certifications: document.getElementById("rf-certs").value.split("\n").map((s) => s.trim()).filter(Boolean)
            };
            store.setLocalData(draftData);
            markDirty();
            notify("Resume updated in preview!", true);
        });
    }

    // --- Shared List Select / Move Up / Move Down / Delete Helper ---
    function bindListCrud(prefix, arr, stateKey) {
        tabBodyEl.querySelectorAll(`[data-sel-${prefix}]`).forEach((row) => {
            row.addEventListener("click", (e) => {
                if (e.target.closest("button")) return;
                selectedIndex[stateKey] = Number(row.getAttribute(`data-sel-${prefix}`));
                renderDashboard();
            });
        });

        tabBodyEl.querySelectorAll(`[data-up-${prefix}]`).forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.getAttribute(`data-up-${prefix}`));
                if (idx <= 0) return;
                [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
                selectedIndex[stateKey] = idx - 1;
                store.setLocalData(draftData);
                markDirty();
                renderDashboard();
            });
        });

        tabBodyEl.querySelectorAll(`[data-dn-${prefix}]`).forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.getAttribute(`data-dn-${prefix}`));
                if (idx >= arr.length - 1) return;
                [arr[idx + 1], arr[idx]] = [arr[idx], arr[idx + 1]];
                selectedIndex[stateKey] = idx + 1;
                store.setLocalData(draftData);
                markDirty();
                renderDashboard();
            });
        });

        tabBodyEl.querySelectorAll(`[data-del-${prefix}]`).forEach((btn) => {
            btn.addEventListener("click", () => {
                const idx = Number(btn.getAttribute(`data-del-${prefix}`));
                arr.splice(idx, 1);
                selectedIndex[stateKey] = Math.max(0, idx - 1);
                store.setLocalData(draftData);
                markDirty();
                renderDashboard();
            });
        });
    }

    // --- Load Live Data from Firestore on Page Load ---
    store.loadFromFirestore();
})();
