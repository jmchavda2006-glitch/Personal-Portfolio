// ==========================================================================
// SECTION 5: FEATURED PROJECTS, CUSTOM CATEGORY FILTERS & CASE STUDY MODAL
// File: sections/projects.js
// ==========================================================================

window.renderProjectsSection = function renderProjectsSection() {
    const mount = document.getElementById('projects-mount');
    const store = window.PORTFOLIO_STORE;
    if (!mount || !store) return;

    const esc = store.escapeHtml;
    const data = store.getData();
    const projects = data.projects || [];
    const categories = Array.isArray(data.projectCategories) && data.projectCategories.length
        ? data.projectCategories
        : [
            { id: "uiux", label: "UI/UX & Figma", icon: "fab fa-figma" },
            { id: "web", label: "Web Dev", icon: "fas fa-code" },
            { id: "ai", label: "AI & Android", icon: "fas fa-microchip" }
        ];

    const filterTabsHtml = categories.map((cat) => {
        const count = projects.filter((p) => p.category === cat.id).length;
        return `
                <button type="button" class="filter-tab-btn" data-filter="${esc(cat.id)}">
                    <i class="${esc(cat.icon || 'fas fa-folder')}"></i> ${esc(cat.label)} <span class="filter-count">${count}</span>
                </button>`;
    }).join("");

    const styleMap = {
        git: { cls: "p-btn-git", inline: "" },
        emerald: { cls: "p-btn-ppt", inline: "background: var(--primary-glow);" },
        figma: { cls: "p-btn-ppt", inline: "background: #f24e1e;" },
        ppt: { cls: "p-btn-ppt", inline: "" },
        slate: { cls: "p-btn-git", inline: "background: #1f2937;" }
    };

    function buildButtonsHtml(buttons) {
        if (!Array.isArray(buttons) || !buttons.length) return "";
        const rendered = buttons.map((btn) => {
            const theme = styleMap[btn.style] || styleMap.git;
            const styleAttr = theme.inline ? ` style="${theme.inline}"` : "";
            const iconHtml = `<i class="${esc(btn.icon || 'fas fa-external-link-alt')}"></i>`;

            if (btn.actionType === "cert") {
                return `<button type="button" class="p-link-btn ${theme.cls} cert-trigger" data-cert="${esc(btn.url)}"${styleAttr}>${iconHtml} ${esc(btn.label)}</button>`;
            }
            if (btn.actionType === "download") {
                return `<a href="${esc(btn.url)}" download class="p-link-btn ${theme.cls}"${styleAttr}>${iconHtml} ${esc(btn.label)}</a>`;
            }
            return `<a href="${esc(btn.url)}" target="_blank" rel="noopener noreferrer" class="p-link-btn ${theme.cls}"${styleAttr}>${iconHtml} ${esc(btn.label)}</a>`;
        }).join("\n                    ");

        return `<div class="p-links-flex">\n                    ${rendered}\n                </div>`;
    }

    const projectMap = {};
    projects.forEach((p) => {
        projectMap[p.id] = {
            title: esc(p.title),
            category: esc(p.categoryLabel || 'Featured Engineering Project'),
            icon: esc(p.icon || 'fas fa-cube'),
            desc: esc(p.desc || p.shortDesc || ''),
            highlights: Array.isArray(p.highlights) ? p.highlights.map((h) => esc(h)) : [],
            links: buildButtonsHtml(p.buttons)
        };
    });
    window.PORTFOLIO_PROJECT_DATA = projectMap;

    const cardsHtml = projects.map((p) => {
        const tagsHtml = (p.tags || []).map((t) => `<span>${esc(t)}</span>`).join("");
        return `
            <div class="glass-card project-card reveal-on-scroll" data-project="${esc(p.id)}" data-category="${esc(p.category || 'web')}">
                <div class="project-card-top">
                    <div class="project-icon"><i class="${esc(p.icon || 'fas fa-cube')}"></i></div>
                    <span class="project-badge">${esc(p.badge || 'Project')}</span>
                </div>
                <h3>${esc(p.cardTitle || p.title)}</h3>
                <p>${esc(p.shortDesc || p.desc || '')}</p>
                <div class="project-tags">${tagsHtml}</div>
                <span class="view-more-lbl">Click to explore <i class="fas fa-arrow-right"></i></span>
            </div>
        `;
    }).join("\n");

    mount.innerHTML = `
        <section id="projects" class="projects-section">
            <h2 class="section-title reveal-on-scroll">Featured <span class="gradient-text">Projects</span></h2>

            <!-- Dynamic Category Filter Bar (Supports Custom Categories!) -->
            <div class="projects-filter-bar reveal-on-scroll" role="tablist" aria-label="Filter Projects by Category">
                <button type="button" class="filter-tab-btn active" data-filter="all">
                    All Projects <span class="filter-count">${projects.length}</span>
                </button>
                ${filterTabsHtml}
            </div>

            <div class="projects-grid" id="projects-grid">
                ${cardsHtml}
            </div>
        </section>

        <!-- Project Details Modal -->
        <div id="project-modal" class="p-modal" aria-hidden="true">
            <div class="p-modal-overlay" id="p-modal-close-overlay"></div>
            <div class="p-modal-content glass-card">
                <button type="button" class="p-close-btn" id="p-modal-close-btn" aria-label="Close project details">
                    <i class="fas fa-times"></i>
                </button>
                <div id="p-modal-body"></div>
            </div>
        </div>
    `;
};

window.renderProjectsSection();
