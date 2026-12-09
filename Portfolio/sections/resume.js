// ==========================================================================
// SECTION 6: RESUME / CV (BUILT-IN A4 VIEWER + UPLOADED FILE RESUME TOGGLE)
// File: sections/resume.js
// ==========================================================================

window.renderResumeSection = function renderResumeSection() {
    const mount = document.getElementById('resume-mount');
    const store = window.PORTFOLIO_STORE;
    if (!mount || !store) return;

    const esc = store.escapeHtml;
    const r = store.getData().resume || {};
    const useFile = Boolean(r.useFileResume && r.fileResumeDataUrl);
    const isImageFile = useFile && (
        (r.fileResumeType || "").startsWith("image/") ||
        /\.(png|jpe?g|webp|gif)$/i.test(r.fileResumeName || "") ||
        (r.fileResumeDataUrl || "").startsWith("data:image/")
    );

    const internshipsHtml = (r.internships || []).map((item) => `
        <div class="doc-item">
            <div class="doc-item-header">
                <h4>${esc(item.title || '')}</h4>
                <span class="doc-date">${esc(item.date || '')}</span>
            </div>
            <p class="doc-org">${esc(item.org || '')}</p>
            <p>${esc(item.desc || '')}</p>
        </div>
    `).join("");

    const projectsHtml = (r.projects || []).map((item) => `
        <div class="doc-item">
            <div class="doc-item-header">
                <h4>${esc(item.title || '')}</h4>
                <span class="doc-date">${esc(item.date || '')}</span>
            </div>
            <p class="doc-org">${esc(item.stack || '')}</p>
            <p>${esc(item.desc || '')}</p>
        </div>
    `).join("");

    const softHtml = (r.softSkills || []).map((s) => `<li>${esc(s)}</li>`).join("");
    const certsHtml = (r.certifications || []).map((c) => `<li>${esc(c)}</li>`).join("");

    const modalBodyHtml = useFile
        ? (isImageFile
            ? `<div class="file-resume-viewer" style="width:100%; display:flex; flex-direction:column; align-items:center; gap:1rem;">
                   <img src="${esc(r.fileResumeDataUrl)}" alt="${esc(r.fileResumeName || 'Resume')}" style="max-width:100%; border-radius:12px; box-shadow:0 12px 32px rgba(0,0,0,0.22);">
                   <a href="${esc(r.fileResumeDataUrl)}" download="${esc(r.fileResumeName || 'Resume')}" class="btn btn-primary">
                       <i class="fas fa-download"></i> Download ${esc(r.fileResumeName || 'Resume')}
                   </a>
               </div>`
            : `<div class="file-resume-viewer" style="width:100%; display:flex; flex-direction:column; align-items:center; gap:1rem;">
                   <iframe src="${esc(r.fileResumeDataUrl)}" title="${esc(r.fileResumeName || 'Resume Document')}" style="width:100%; height:72vh; border:1px solid var(--card-border); border-radius:12px; background:#ffffff;"></iframe>
                   <a href="${esc(r.fileResumeDataUrl)}" download="${esc(r.fileResumeName || 'Resume.pdf')}" class="btn btn-primary">
                       <i class="fas fa-download"></i> Download ${esc(r.fileResumeName || 'Resume.pdf')}
                   </a>
               </div>`)
        : `
            <div class="resume-document">
                <div class="doc-header">
                    <div class="doc-title">
                        <h1>${esc(r.fullName || 'Jigar Chavda')}</h1>
                        <p class="doc-subtitle">${esc(r.subtitle || '')}</p>
                    </div>
                    <div class="doc-contact">
                        <p><i class="fas fa-map-marker-alt"></i> ${esc(r.location || '')}</p>
                        <p><i class="fas fa-globe"></i> ${esc(r.website || '')}</p>
                        <p><i class="fab fa-github"></i> ${esc(r.github || '')}</p>
                        <p><i class="fab fa-linkedin"></i> ${esc(r.linkedin || '')}</p>
                    </div>
                </div>

                <hr class="doc-divider">

                <div class="doc-body">
                    <div class="doc-col-main">
                        <div class="doc-section">
                            <h3 class="doc-section-title"><i class="fas fa-user"></i> Professional Summary</h3>
                            <p class="doc-summary-text">${esc(r.summary || '')}</p>
                        </div>

                        <div class="doc-section">
                            <h3 class="doc-section-title"><i class="fas fa-graduation-cap"></i> Education</h3>
                            <div class="doc-item">
                                <div class="doc-item-header">
                                    <h4>${esc(r.educationTitle || '')}</h4>
                                    <span class="doc-date">${esc(r.educationDate || '')}</span>
                                </div>
                                <p class="doc-org">${esc(r.educationOrg || '')}</p>
                                <p class="doc-grade">${esc(r.educationGrade || '')}</p>
                            </div>
                        </div>

                        <div class="doc-section">
                            <h3 class="doc-section-title"><i class="fas fa-briefcase"></i> Internships</h3>
                            ${internshipsHtml}
                        </div>

                        <div class="doc-section">
                            <h3 class="doc-section-title"><i class="fas fa-laptop-code"></i> Engineering Projects</h3>
                            ${projectsHtml}
                        </div>
                    </div>

                    <div class="doc-col-side">
                        <div class="doc-section">
                            <h3 class="doc-section-title"><i class="fas fa-tools"></i> Hard Skills</h3>
                            <div class="doc-sub-skill-category">
                                <h5>Languages</h5>
                                <p>${esc(r.languages || '')}</p>
                            </div>
                            <div class="doc-sub-skill-category">
                                <h5>Frontend &amp; Core</h5>
                                <p>${esc(r.frontend || '')}</p>
                            </div>
                            <div class="doc-sub-skill-category">
                                <h5>Tools &amp; IDEs</h5>
                                <p>${esc(r.tools || '')}</p>
                            </div>
                        </div>

                        <div class="doc-section">
                            <h3 class="doc-section-title"><i class="fas fa-brain"></i> Soft Competencies</h3>
                            <ul class="doc-bullet-list">${softHtml}</ul>
                        </div>

                        <div class="doc-section">
                            <h3 class="doc-section-title"><i class="fas fa-award"></i> Certifications</h3>
                            <ul class="doc-bullet-list">${certsHtml}</ul>
                        </div>

                        <div class="doc-section">
                            <h3 class="doc-section-title"><i class="fas fa-external-link-alt"></i> Links</h3>
                            <ul class="doc-bullet-list">
                                <li>${esc(r.linkedin || '')}</li>
                                <li>${esc(r.github || '')}</li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        `;

    mount.innerHTML = `
        <section id="resume" class="resume-section">
            <h2 class="section-title reveal-on-scroll">Curriculum <span class="gradient-text">Vitae</span></h2>
            <div class="resume-cta-container">
                <div class="glass-card resume-cta-card reveal-on-scroll">
                    <i class="fas fa-file-invoice resume-cta-icon"></i>
                    <h3>${useFile ? 'Uploaded Resume Document' : 'Interactive Document Viewer'}</h3>
                    <p>${useFile
                        ? `Inspect or download my attached official resume (${esc(r.fileResumeName || 'Resume File')}) directly in the document viewer.`
                        : 'Click below to inspect my official academic and professional resume formatted into a production-ready A4 document layer, or save it directly as a PDF.'}</p>
                    <div class="resume-cta-actions">
                        <div class="magnetic-wrap">
                            <button type="button" class="btn btn-primary magnetic-btn" id="open-resume-btn">
                                ${useFile ? 'View Attached Resume' : 'Open Interactive Resume'} <i class="fas fa-expand" style="margin-left: 6px;"></i>
                            </button>
                        </div>
                        <div class="magnetic-wrap">
                            ${useFile
                                ? `<a href="${esc(r.fileResumeDataUrl)}" download="${esc(r.fileResumeName || 'Resume.pdf')}" class="btn btn-secondary magnetic-btn">
                                       Download Resume <i class="fas fa-download" style="margin-left: 6px; color: var(--primary-glow);"></i>
                                   </a>`
                                : `<button type="button" class="btn btn-secondary magnetic-btn" id="download-resume-pdf-btn">
                                       Save / Print PDF <i class="fas fa-file-pdf" style="margin-left: 6px; color: var(--primary-glow);"></i>
                                   </button>`}
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <div id="resume-modal" class="modal" aria-hidden="true">
            <div class="modal-overlay" id="modal-overlay-close"></div>
            <div class="modal-content glass-card">
                <div class="modal-header">
                    <h2>${useFile ? 'Attached <span class="gradient-text">Resume</span>' : 'Interactive <span class="gradient-text">Resume</span>'}</h2>
                    <div class="modal-actions">
                        ${useFile
                            ? `<a href="${esc(r.fileResumeDataUrl)}" download="${esc(r.fileResumeName || 'Resume.pdf')}" class="modal-control-btn" title="Download File Resume"><i class="fas fa-download"></i></a>`
                            : `<button type="button" class="modal-control-btn" id="print-resume-btn" title="Print / Save as PDF"><i class="fas fa-print"></i></button>`}
                        <button type="button" class="modal-control-btn close-btn" id="close-resume-btn" title="Close Window">
                            <i class="fas fa-times"></i>
                        </button>
                    </div>
                </div>

                <div class="document-wrapper">
                    ${modalBodyHtml}
                </div>
            </div>
        </div>
    `;
};

window.renderResumeSection();
