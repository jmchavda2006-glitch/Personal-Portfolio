// ==========================================================================
// SECTION 2: ABOUT ME & CATEGORIZED TECHNICAL STACK (DATA-DRIVEN)
// File: sections/about.js
// Renders skills dynamically from PORTFOLIO_STORE (Firestore + built-in defaults).
// ==========================================================================

window.renderAboutSection = function renderAboutSection() {
    const mount = document.getElementById('about-mount');
    const store = window.PORTFOLIO_STORE;
    if (!mount || !store) return;

    const esc = store.escapeHtml;
    const skills = (store.getData().skills) || [];

    const skillsHtml = skills.map((skill) => {
        const levelBadge = skill.level
            ? ` <span class="skill-level-dot">${esc(skill.level)}</span>`
            : "";
        return `<div class="skill-tag" data-skill-group="${esc(skill.group || 'code')}"><i class="${esc(skill.icon || 'fas fa-code')}"></i> ${esc(skill.name)}${levelBadge}</div>`;
    }).join("\n                    ");

    mount.innerHTML = `
        <section id="about" class="about-section">
            <h2 class="section-title reveal-on-scroll">About <span class="gradient-text">Me</span></h2>
            <div class="glass-card about-container reveal-on-scroll">
                <div class="about-text">
                    <p>I specialize in bridging the gap between technical system constraints and intuitive UI/UX design. My core focus lies in building secure, responsive web environments with a strong emphasis on client-side state management, interactive animation logic, and seamless front-end integration.</p>
                    
                    <h3 class="skills-heading">Technical Stack</h3>

                    <div class="skill-category-tabs" role="tablist" aria-label="Filter Technical Skills">
                        <button type="button" class="skill-cat-btn active" data-skill-cat="all">All Skills (${skills.length})</button>
                        <button type="button" class="skill-cat-btn" data-skill-cat="code">Frontend &amp; Languages</button>
                        <button type="button" class="skill-cat-btn" data-skill-cat="design">UI/UX &amp; Creative</button>
                        <button type="button" class="skill-cat-btn" data-skill-cat="tools">AI, Mobile &amp; Tools</button>
                    </div>

                    <div class="skills-grid" id="skills-grid">
                        ${skillsHtml}
                    </div>
                </div>
            </div>
        </section>
    `;
};

window.renderAboutSection();
