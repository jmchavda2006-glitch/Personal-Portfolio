// ==========================================================================
// SECTION 3: PROFESSIONAL JOURNEY (EDUCATION & INTERNSHIPS — DATA-DRIVEN)
// File: sections/professional-journey.js
// ==========================================================================

window.renderJourneySection = function renderJourneySection() {
    const mount = document.getElementById('professional-journey-mount');
    const store = window.PORTFOLIO_STORE;
    if (!mount || !store) return;

    const esc = store.escapeHtml;
    const journey = store.getData().journey || [];

    const itemsHtml = journey.map((item, idx) => {
        const side = idx % 2 === 0 ? "left" : "right";
        const btns = Array.isArray(item.buttons) ? item.buttons : [];
        const actionsHtml = btns.length
            ? `<div class="timeline-actions">
                ${btns.map((b) => `
                    <div class="magnetic-wrap" style="padding: 0;">
                        <button type="button" class="p-link-btn credential-btn cert-trigger" data-cert="${esc(b.certSrc || '')}">
                            <i class="${esc(b.icon || 'fas fa-certificate')}"></i> ${esc(b.label || 'View Certificate')}
                        </button>
                    </div>
                `).join("")}
               </div>`
            : "";

        return `
            <div class="timeline-item ${side}">
                <div class="timeline-dot"><i class="${esc(item.icon || 'fas fa-briefcase')}"></i></div>
                <div class="glass-card timeline-content">
                    <span class="timeline-date">${esc(item.date || '')}</span>
                    <h4>${esc(item.title || '')}</h4>
                    <p class="timeline-org">${esc(item.org || '')}</p>
                    <p class="timeline-details">${esc(item.details || '')}</p>
                    ${actionsHtml}
                </div>
            </div>
        `;
    }).join("\n");

    mount.innerHTML = `
        <section id="timeline" class="timeline-section">
            <h2 class="section-title reveal-on-scroll">Professional <span class="gradient-text">Journey</span></h2>
            <div class="timeline-container">
                <div class="timeline-line"></div>
                ${itemsHtml}
            </div>
        </section>
    `;
};

window.renderJourneySection();
