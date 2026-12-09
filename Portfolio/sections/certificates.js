// ==========================================================================
// SECTION 4: CERTIFICATES & CONTINUOUS UPSKILLING (DATA-DRIVEN)
// File: sections/certificates.js
// Renders certificates dynamically from PORTFOLIO_STORE (Firestore + defaults).
// ==========================================================================

window.renderCertificatesSection = function renderCertificatesSection() {
    const mount = document.getElementById('certificates-mount');
    const store = window.PORTFOLIO_STORE;
    if (!mount || !store) return;

    const esc = store.escapeHtml;
    const certs = (store.getData().certificates) || [];

    const certsHtml = certs.map((cert) => `
                <div class="glass-card timeline-content credential-card reveal-on-scroll">
                    <div>
                        <span class="timeline-date">${esc(cert.date || '')}</span>
                        <h4><i class="${esc(cert.icon || 'fas fa-certificate')}"></i> ${esc(cert.title || '')}</h4>
                        <p class="timeline-org" style="font-size: 0.88rem; margin-bottom: 0.8rem;">${esc(cert.org || '')}</p>
                        <p class="timeline-details" style="font-size: 0.86rem; margin-bottom: 1.5rem;">${esc(cert.desc || '')}</p>
                    </div>
                    <div class="magnetic-wrap" style="padding: 0; margin-top: auto; align-self: flex-start;">
                        <button type="button" class="p-link-btn credential-btn cert-trigger" data-cert="${esc(cert.certSrc || '')}">
                            <i class="fas fa-certificate"></i> ${esc(cert.buttonLabel || 'View Certificate')}
                        </button>
                    </div>
                </div>
    `).join("\n");

    mount.innerHTML = `
        <section id="credentials" class="credentials-section">
            <div class="timeline-container">
                <h3 class="skills-heading reveal-on-scroll" style="text-align: center; margin-bottom: 2rem;">Continuous Upskilling &amp; Certifications</h3>
                
                <div class="credentials-grid">
                    ${certsHtml}
                </div>
            </div>
        </section>

        <!-- Certificate Verification Lightbox Modal -->
        <div id="cert-modal" class="p-modal" aria-hidden="true">
            <div class="p-modal-overlay" id="cert-modal-overlay"></div>
            <div class="p-modal-content glass-card">
                <button type="button" class="p-close-btn" id="cert-modal-close-btn" aria-label="Close certificate preview">
                    <i class="fas fa-times"></i>
                </button>
                <div class="cert-img-wrapper">
                    <img id="cert-modal-img" src="data:image/gif;base64,R0lGODlhAQABAIAAAAAAAP///yH5BAEAAAAALAAAAAABAAEAAAIBRAA7" alt="Jigar Chavda Verification Credential" onerror="this.style.display='none'; document.getElementById('cert-fallback-msg').style.display='block';">
                    <div id="cert-fallback-msg" class="cert-fallback-box" style="display: none;">
                        <i class="fas fa-certificate" style="font-size: 2.5rem; color: var(--primary-glow); margin-bottom: 0.75rem;"></i>
                        <h4 id="cert-fallback-title" style="color: var(--text-primary); margin-bottom: 0.35rem;">Credential Preview</h4>
                        <p style="font-size: 0.9rem;">Place the credential image file in the portfolio root folder or provide a valid image URL.</p>
                    </div>
                </div>
            </div>
        </div>
    `;
};

window.renderCertificatesSection();
