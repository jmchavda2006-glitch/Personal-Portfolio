// ==========================================================================
// SPECIAL THEMES AMBIENT FX ENGINE
// File: themes/special-fx.js
// Runs ONLY for the currently active Special Theme (0% CPU on Color Themes):
//  - jarvis:         Swirling cyan-teal nanoparticle wave ring + neural core
//  - iron-man:       Centered Mark-85 inspired SVG Arc Reactor (shrinking/glowing)
//  - spider-man:     Autonomous tiny crawling SVG spider roaming anywhere on screen
//  - doctor-strange: Floating mystic Time Stone runes, glowing orbs & Eldritch sparks
// ==========================================================================

(function initSpecialThemeFX() {
    let activeMode = null;
    let rafId = null;

    // Background layer (behind cards, above body gradient)
    const bgLayer = document.createElement("div");
    bgLayer.id = "special-theme-bg-fx";
    bgLayer.setAttribute("aria-hidden", "true");
    bgLayer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:-1;overflow:hidden;";
    document.body.appendChild(bgLayer);

    // Foreground layer (only used for Spider-Man's tiny crawling spider)
    const fgLayer = document.createElement("div");
    fgLayer.id = "special-theme-fg-fx";
    fgLayer.setAttribute("aria-hidden", "true");
    fgLayer.style.cssText = "position:fixed;inset:0;pointer-events:none;z-index:4500;overflow:hidden;";
    document.body.appendChild(fgLayer);

    function stopCurrentFX() {
        if (rafId) {
            cancelAnimationFrame(rafId);
            rafId = null;
        }
        bgLayer.innerHTML = "";
        fgLayer.innerHTML = "";
        activeMode = null;
    }

    // ----------------------------------------------------------------------
    // 1. J.A.R.V.I.S. — Swirling Cyan-Teal Nanoparticle Wave Ring Canvas
    // ----------------------------------------------------------------------
    function startJarvisNanoparticles() {
        const canvas = document.createElement("canvas");
        canvas.style.cssText = "width:100%;height:100%;display:block;opacity:0.85;";
        bgLayer.appendChild(canvas);
        const ctx = canvas.getContext("2d");

        let w = 0, h = 0, cx = 0, cy = 0, baseRadius = 180;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        function resize() {
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            cx = w * 0.5;
            cy = h * 0.5;
            baseRadius = Math.min(w, h) * 0.32;
        }
        resize();

        // Build concentric wavy nanoparticle ribbons + floating ambient dust
        const ringParticles = [];
        const ribbonCount = 5;
        const perRibbon = 150;
        for (let r = 0; r < ribbonCount; r++) {
            for (let i = 0; i < perRibbon; i++) {
                ringParticles.push({
                    angle: (i / perRibbon) * Math.PI * 2,
                    ribbon: r,
                    speed: (0.0018 + r * 0.00045) * (r % 2 === 0 ? 1 : -1),
                    phase: Math.random() * Math.PI * 2,
                    radialJitter: (Math.random() - 0.5) * 18,
                    size: 0.9 + Math.random() * 1.45,
                    alpha: 0.25 + Math.random() * 0.65
                });
            }
        }

        const coreParticles = [];
        for (let i = 0; i < 95; i++) {
            const a = Math.random() * Math.PI * 2;
            const dist = Math.sqrt(Math.random());
            coreParticles.push({
                angle: a,
                dist,
                speed: 0.004 + Math.random() * 0.006,
                size: 0.8 + Math.random() * 1.3,
                alpha: 0.2 + Math.random() * 0.55
            });
        }

        const dust = [];
        for (let i = 0; i < 45; i++) {
            dust.push({
                x: Math.random() * w,
                y: Math.random() * h,
                vx: (Math.random() - 0.5) * 0.25,
                vy: (Math.random() - 0.5) * 0.25,
                size: 0.8 + Math.random() * 1.5,
                alpha: 0.12 + Math.random() * 0.35
            });
        }

        let t = 0;
        function render() {
            if (activeMode !== "jarvis") return;
            t += 0.014;
            ctx.clearRect(0, 0, w, h);

            // Soft central aura
            const aura = ctx.createRadialGradient(cx, cy, baseRadius * 0.05, cx, cy, baseRadius * 1.35);
            aura.addColorStop(0, "rgba(0, 229, 255, 0.14)");
            aura.addColorStop(0.55, "rgba(2, 132, 199, 0.06)");
            aura.addColorStop(1, "rgba(0, 0, 0, 0)");
            ctx.fillStyle = aura;
            ctx.fillRect(0, 0, w, h);

            // Inner glowing neural core sphere
            const coreR = baseRadius * (0.21 + Math.sin(t * 1.6) * 0.012);
            const coreGrad = ctx.createRadialGradient(cx, cy, 2, cx, cy, coreR);
            coreGrad.addColorStop(0, "rgba(165, 243, 252, 0.28)");
            coreGrad.addColorStop(0.7, "rgba(0, 229, 255, 0.12)");
            coreGrad.addColorStop(1, "rgba(0, 229, 255, 0)");
            ctx.beginPath();
            ctx.arc(cx, cy, coreR, 0, Math.PI * 2);
            ctx.fillStyle = coreGrad;
            ctx.fill();

            ctx.beginPath();
            ctx.arc(cx, cy, coreR * 0.92, 0, Math.PI * 2);
            ctx.strokeStyle = "rgba(0, 229, 255, 0.28)";
            ctx.lineWidth = 1.2;
            ctx.stroke();

            // Core nanoparticles
            for (let i = 0; i < coreParticles.length; i++) {
                const p = coreParticles[i];
                p.angle += p.speed;
                const r = p.dist * coreR * 0.88;
                const px = cx + Math.cos(p.angle) * r;
                const py = cy + Math.sin(p.angle) * r;
                ctx.fillStyle = `rgba(125, 249, 255, ${p.alpha})`;
                ctx.fillRect(px, py, p.size, p.size);
            }

            // Undulating nanoparticle wave rings (inspired by swirling cyan particle torus)
            for (let i = 0; i < ringParticles.length; i++) {
                const p = ringParticles[i];
                p.angle += p.speed;
                const wave1 = Math.sin(p.angle * (3 + (p.ribbon % 3)) + t * (1.2 + p.ribbon * 0.25) + p.phase) * (16 + p.ribbon * 5);
                const wave2 = Math.cos(p.angle * 5 - t * 1.1 + p.ribbon) * 9;
                const radius = baseRadius * (0.86 + p.ribbon * 0.055) + wave1 + wave2 + p.radialJitter;
                const px = cx + Math.cos(p.angle) * radius;
                const py = cy + Math.sin(p.angle) * radius;
                const shimmer = 0.55 + 0.45 * Math.sin(t * 2.5 + p.phase);
                ctx.fillStyle = p.ribbon % 2 === 0
                    ? `rgba(0, 229, 255, ${(p.alpha * shimmer).toFixed(2)})`
                    : `rgba(45, 212, 191, ${(p.alpha * shimmer).toFixed(2)})`;
                ctx.beginPath();
                ctx.arc(px, py, p.size, 0, Math.PI * 2);
                ctx.fill();
            }

            // Floating ambient nano-dust
            for (let i = 0; i < dust.length; i++) {
                const d = dust[i];
                d.x += d.vx;
                d.y += d.vy;
                if (d.x < 0) d.x = w;
                if (d.x > w) d.x = 0;
                if (d.y < 0) d.y = h;
                if (d.y > h) d.y = 0;
                ctx.fillStyle = `rgba(56, 189, 248, ${d.alpha})`;
                ctx.fillRect(d.x, d.y, d.size, d.size);
            }

            rafId = requestAnimationFrame(render);
        }

        window.addEventListener("resize", resize);
        rafId = requestAnimationFrame(render);
    }

    // ----------------------------------------------------------------------
    // 2. IRON MAN — Centered Shrinking & Glowing Mark-85 Inspired Arc Reactor
    // ----------------------------------------------------------------------
    function startIronManArcReactor() {
        bgLayer.innerHTML = `
            <div class="ironman-arc-backdrop">
                <div class="ironman-arc-halo"></div>
                <svg class="ironman-arc-svg" viewBox="0 0 320 300" xmlns="http://www.w3.org/2000/svg" fill="none">
                    <defs>
                        <radialGradient id="arcCoreGrad" cx="50%" cy="45%" r="55%">
                            <stop offset="0%" stop-color="#ffffff" />
                            <stop offset="45%" stop-color="#a5f3fc" />
                            <stop offset="85%" stop-color="#06b6d4" />
                            <stop offset="100%" stop-color="#0891b2" stop-opacity="0.2" />
                        </radialGradient>
                        <linearGradient id="arcFrameGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stop-color="#38bdf8" />
                            <stop offset="50%" stop-color="#0284c7" />
                            <stop offset="100%" stop-color="#0ea5e9" />
                        </linearGradient>
                        <filter id="arcGlow" x="-30%" y="-30%" width="160%" height="160%">
                            <feGaussianBlur stdDeviation="7" result="blur" />
                            <feMerge>
                                <feMergeNode in="blur" />
                                <feMergeNode in="SourceGraphic" />
                            </feMerge>
                        </filter>
                    </defs>

                    <!-- Armored Outer Pentagonal Housing -->
                    <polygon points="56,36 264,36 294,88 228,262 92,262 26,88"
                             fill="rgba(6, 18, 28, 0.55)"
                             stroke="url(#arcFrameGrad)"
                             stroke-width="4" />
                    <polygon points="72,52 248,52 274,94 216,246 104,246 46,94"
                             fill="rgba(8, 30, 46, 0.5)"
                             stroke="#38bdf8"
                             stroke-width="2"
                             stroke-opacity="0.7" />

                    <!-- Top Armored Tech Nodes -->
                    <polygon points="134,36 186,36 176,54 144,54" fill="rgba(165, 243, 252, 0.45)" stroke="#38bdf8" stroke-width="2" />
                    <circle cx="52" cy="86" r="6" fill="#a5f3fc" opacity="0.75" />
                    <circle cx="268" cy="86" r="6" fill="#a5f3fc" opacity="0.75" />

                    <!-- Glowing Energy Coils (Shrinking & Glowing Pulse Group) -->
                    <g class="arc-pulse-ring" filter="url(#arcGlow)">
                        <!-- Top Glowing Bar -->
                        <polygon points="94,76 226,76 206,104 114,104" fill="url(#arcCoreGrad)" opacity="0.92" />
                        <!-- Left Glowing Segment -->
                        <polygon points="74,98 102,112 146,216 116,228" fill="url(#arcCoreGrad)" opacity="0.9" />
                        <!-- Right Glowing Segment -->
                        <polygon points="246,98 218,112 174,216 204,228" fill="url(#arcCoreGrad)" opacity="0.9" />
                    </g>

                    <!-- Inner Dark Armor Frame Separating Core -->
                    <polygon points="104,112 216,112 160,218"
                             fill="rgba(4, 14, 24, 0.72)"
                             stroke="#0ea5e9"
                             stroke-width="2.5" />

                    <!-- Center Inverted Triangle Core (Shrinking & Glowing) -->
                    <g class="arc-pulse-core" filter="url(#arcGlow)">
                        <polygon points="118,122 202,122 160,202" fill="url(#arcCoreGrad)" />
                        <polygon points="134,132 186,132 160,182" fill="#ffffff" opacity="0.92" />
                    </g>
                </svg>
            </div>
        `;
    }

    // ----------------------------------------------------------------------
    // 3. SPIDER-MAN — Tiny Autonomous Crawling Spider Anywhere on Screen
    // ----------------------------------------------------------------------
    function startSpiderManWalker() {
        // Subtle silk trail canvas
        const trailCanvas = document.createElement("canvas");
        trailCanvas.style.cssText = "width:100%;height:100%;display:block;";
        bgLayer.appendChild(trailCanvas);
        const tctx = trailCanvas.getContext("2d");

        let w = window.innerWidth, h = window.innerHeight;
        function resize() {
            w = window.innerWidth;
            h = window.innerHeight;
            trailCanvas.width = w;
            trailCanvas.height = h;
        }
        resize();
        window.addEventListener("resize", resize);

        // Tiny Spider SVG Element
        const spider = document.createElement("div");
        spider.id = "spidey-walker";
        spider.innerHTML = `
            <svg viewBox="0 0 32 32" width="30" height="30" xmlns="http://www.w3.org/2000/svg">
                <!-- Legs Set A -->
                <g class="spidey-legs-a" stroke="#f8fafc" stroke-width="1.5" stroke-linecap="round" fill="none">
                    <path d="M13 13 L6 7 L3 10" />
                    <path d="M19 13 L26 7 L29 10" />
                    <path d="M13 18 L5 21 L2 25" />
                    <path d="M19 18 L27 21 L30 25" />
                </g>
                <!-- Legs Set B -->
                <g class="spidey-legs-b" stroke="#93c5fd" stroke-width="1.4" stroke-linecap="round" fill="none">
                    <path d="M12 15 L4 13 L2 16" />
                    <path d="M20 15 L28 13 L30 16" />
                    <path d="M14 20 L8 26 L6 30" />
                    <path d="M18 20 L24 26 L26 30" />
                </g>
                <!-- Spider Abdomen & Thorax (Red & Blue Suit Colors) -->
                <ellipse cx="16" cy="20" rx="4.2" ry="5.5" fill="#dc2626" stroke="#0f172a" stroke-width="1" />
                <path d="M14 19 L16 17 L18 19 L16 23 Z" fill="#1d4ed8" />
                <circle cx="16" cy="12" r="3.1" fill="#1e3a8a" stroke="#ef4444" stroke-width="0.9" />
                <!-- Tiny White Spider Eyes -->
                <circle cx="14.9" cy="10.8" r="0.85" fill="#ffffff" />
                <circle cx="17.1" cy="10.8" r="0.85" fill="#ffffff" />
            </svg>
        `;
        fgLayer.appendChild(spider);

        let x = Math.random() * (w - 80) + 40;
        let y = Math.random() * (h - 80) + 40;
        let targetX = Math.random() * (w - 80) + 40;
        let targetY = Math.random() * (h - 80) + 40;
        let angle = 0;
        let pauseUntil = 0;
        const speed = 1.45;
        const trail = [];

        function pickNextTarget() {
            const pad = 36;
            targetX = pad + Math.random() * Math.max(80, w - pad * 2);
            targetY = pad + Math.random() * Math.max(80, h - pad * 2);
        }

        function step(now) {
            if (activeMode !== "spider-man") return;

            if (now >= pauseUntil) {
                spider.classList.remove("paused");
                const dx = targetX - x;
                const dy = targetY - y;
                const dist = Math.hypot(dx, dy);

                if (dist < 10) {
                    pauseUntil = now + 900 + Math.random() * 1800;
                    spider.classList.add("paused");
                    pickNextTarget();
                } else {
                    const desiredAngle = Math.atan2(dy, dx) + Math.PI / 2;
                    let diff = desiredAngle - angle;
                    while (diff > Math.PI) diff -= Math.PI * 2;
                    while (diff < -Math.PI) diff += Math.PI * 2;
                    angle += diff * 0.12;

                    x += (dx / dist) * speed;
                    y += (dy / dist) * speed;

                    trail.push({ x, y, life: 1 });
                    if (trail.length > 55) trail.shift();
                }
            }

            spider.style.transform = `translate3d(${(x - 15).toFixed(1)}px, ${(y - 15).toFixed(1)}px, 0) rotate(${angle.toFixed(3)}rad)`;

            // Render fading thin silk thread behind spider
            tctx.clearRect(0, 0, w, h);
            for (let i = 1; i < trail.length; i++) {
                const p0 = trail[i - 1];
                const p1 = trail[i];
                p1.life -= 0.008;
                if (p1.life > 0) {
                    tctx.strokeStyle = `rgba(255, 255, 255, ${(p1.life * 0.22).toFixed(2)})`;
                    tctx.lineWidth = 0.85;
                    tctx.beginPath();
                    tctx.moveTo(p0.x, p0.y);
                    tctx.lineTo(p1.x, p1.y);
                    tctx.stroke();
                }
            }

            rafId = requestAnimationFrame(step);
        }

        rafId = requestAnimationFrame(step);
    }

    // ----------------------------------------------------------------------
    // 4. DOCTOR STRANGE — Floating Time Stone Runes & Mystic Flying Sparks
    // ----------------------------------------------------------------------
    function startDoctorStrangeMysticFX() {
        const canvas = document.createElement("canvas");
        canvas.style.cssText = "width:100%;height:100%;display:block;";
        bgLayer.appendChild(canvas);
        const ctx = canvas.getContext("2d");

        let w = 0, h = 0;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        function resize() {
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        resize();
        window.addEventListener("resize", resize);

        // Localized floating mystic rings / Time Stone sigils in corners & mid zones
        const sigils = [
            { rx: 0.14, ry: 0.28, radius: 52, rot: 0, speed: 0.006, driftPhase: 0.2, color: "green" },
            { rx: 0.86, ry: 0.24, radius: 64, rot: 1.2, speed: -0.005, driftPhase: 2.1, color: "gold" },
            { rx: 0.82, ry: 0.78, radius: 48, rot: 2.4, speed: 0.007, driftPhase: 4.0, color: "green" },
            { rx: 0.16, ry: 0.82, radius: 44, rot: 0.7, speed: -0.0065, driftPhase: 5.2, color: "gold" }
        ];

        // Flying mystic embers & green Time Stone motes
        const flyers = [];
        for (let i = 0; i < 42; i++) {
            const isGreen = i % 2 === 0;
            flyers.push({
                x: Math.random() * w,
                y: Math.random() * h,
                vx: (Math.random() - 0.5) * 0.7,
                vy: -0.35 - Math.random() * 0.75,
                size: 1.8 + Math.random() * 3.2,
                phase: Math.random() * Math.PI * 2,
                isGreen
            });
        }

        function drawMysticSigil(cx, cy, r, rot, isGreen) {
            ctx.save();
            ctx.translate(cx, cy);
            ctx.rotate(rot);

            const stroke = isGreen ? "rgba(74, 222, 128, 0.36)" : "rgba(251, 191, 36, 0.3)";
            const glow = isGreen ? "rgba(34, 197, 94, 0.16)" : "rgba(245, 158, 11, 0.14)";

            // Outer aura
            const g = ctx.createRadialGradient(0, 0, r * 0.1, 0, 0, r * 1.4);
            g.addColorStop(0, glow);
            g.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = g;
            ctx.beginPath();
            ctx.arc(0, 0, r * 1.4, 0, Math.PI * 2);
            ctx.fill();

            // Concentric rune rings
            ctx.strokeStyle = stroke;
            ctx.lineWidth = 1.25;
            ctx.beginPath();
            ctx.arc(0, 0, r, 0, Math.PI * 2);
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(0, 0, r * 0.76, 0, Math.PI * 2);
            ctx.stroke();

            // Two overlapping rotated squares (Eldritch Mandala Geometry)
            for (let k = 0; k < 2; k++) {
                ctx.save();
                ctx.rotate((k * Math.PI) / 4);
                const s = r * 0.54;
                ctx.strokeRect(-s, -s, s * 2, s * 2);
                ctx.restore();
            }

            // Center Time Stone diamond glint
            if (isGreen) {
                ctx.fillStyle = "rgba(134, 239, 172, 0.65)";
                ctx.beginPath();
                ctx.moveTo(0, -8);
                ctx.lineTo(5, 0);
                ctx.lineTo(0, 8);
                ctx.lineTo(-5, 0);
                ctx.closePath();
                ctx.fill();
            }

            ctx.restore();
        }

        let t = 0;
        function render() {
            if (activeMode !== "doctor-strange") return;
            t += 0.016;
            ctx.clearRect(0, 0, w, h);

            // Floating mystic sigils
            for (let i = 0; i < sigils.length; i++) {
                const s = sigils[i];
                s.rot += s.speed;
                const sx = s.rx * w + Math.sin(t * 0.7 + s.driftPhase) * 18;
                const sy = s.ry * h + Math.cos(t * 0.9 + s.driftPhase) * 16;
                drawMysticSigil(sx, sy, s.radius, s.rot, s.color === "green");
            }

            // Flying mystic embers & green Time Stone wisps
            for (let i = 0; i < flyers.length; i++) {
                const f = flyers[i];
                f.x += f.vx + Math.sin(t * 1.4 + f.phase) * 0.35;
                f.y += f.vy;

                if (f.y < -20) {
                    f.y = h + 20;
                    f.x = Math.random() * w;
                }
                if (f.x < -20) f.x = w + 20;
                if (f.x > w + 20) f.x = -20;

                const pulse = 0.45 + 0.55 * Math.sin(t * 3 + f.phase);
                ctx.save();
                ctx.translate(f.x, f.y);
                ctx.rotate(t + f.phase);
                ctx.fillStyle = f.isGreen
                    ? `rgba(74, 222, 128, ${(0.55 * pulse).toFixed(2)})`
                    : `rgba(251, 191, 36, ${(0.5 * pulse).toFixed(2)})`;

                // Draw tiny glowing diamond shard / mystic ember
                const sz = f.size;
                ctx.beginPath();
                ctx.moveTo(0, -sz);
                ctx.lineTo(sz * 0.65, 0);
                ctx.lineTo(0, sz);
                ctx.lineTo(-sz * 0.65, 0);
                ctx.closePath();
                ctx.fill();
                ctx.restore();
            }

            rafId = requestAnimationFrame(render);
        }

        rafId = requestAnimationFrame(render);
    }


    // ----------------------------------------------------------------------
    // 5. THOR — Stormbreaker & Mjolnir Emblem + Crackling Blue Lightning Canvas
    // ----------------------------------------------------------------------
    function startThorLightningFX() {
        bgLayer.innerHTML = `
            <div class="thor-emblem-backdrop">
                <svg class="thor-emblem-svg" viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg" fill="none">
                    <defs>
                        <linearGradient id="thorSteel" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stop-color="#e0f2fe" />
                            <stop offset="50%" stop-color="#38bdf8" />
                            <stop offset="100%" stop-color="#64748b" />
                        </linearGradient>
                    </defs>
                    <!-- Mjolnir (Left-tilted Hammer) -->
                    <g transform="rotate(-32 160 160)">
                        <rect x="116" y="76" width="88" height="54" rx="8" fill="rgba(15, 23, 42, 0.72)" stroke="url(#thorSteel)" stroke-width="3.5" />
                        <path d="M128 88 L192 88 M128 118 L192 118 M160 78 L160 128" stroke="#7dd3fc" stroke-width="1.6" opacity="0.7" />
                        <rect x="151" y="130" width="18" height="122" rx="5" fill="rgba(30, 41, 59, 0.8)" stroke="#94a3b8" stroke-width="2.5" />
                        <circle cx="160" cy="256" r="10" stroke="#7dd3fc" stroke-width="2.5" />
                    </g>
                    <!-- Stormbreaker (Right-tilted Axe/Hammer) -->
                    <g transform="rotate(32 160 160)">
                        <!-- Curved Axe Blade -->
                        <path d="M168 62 C214 68 230 98 222 138 C206 130 186 126 168 126 Z" fill="rgba(15, 23, 42, 0.75)" stroke="url(#thorSteel)" stroke-width="3.5" />
                        <!-- Hammer Back -->
                        <path d="M152 78 L114 84 L110 122 L152 124 Z" fill="rgba(15, 23, 42, 0.75)" stroke="url(#thorSteel)" stroke-width="3.2" />
                        <!-- Groot-wood Handle -->
                        <path d="M154 66 L166 66 L169 258 L151 258 Z" fill="rgba(30, 41, 59, 0.85)" stroke="#7dd3fc" stroke-width="2.2" />
                    </g>
                </svg>
            </div>
        `;

        const canvas = document.createElement("canvas");
        canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;";
        bgLayer.appendChild(canvas);
        const ctx = canvas.getContext("2d");

        let w = 0, h = 0;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        function resize() {
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        resize();
        window.addEventListener("resize", resize);

        let bolts = [];
        let nextBoltAt = 0;
        let flashAlpha = 0;

        function createBolt() {
            const startX = w * (0.12 + Math.random() * 0.76);
            const startY = 0;
            const segments = [];
            let cx = startX, cy = startY;
            const steps = 11 + Math.floor(Math.random() * 6);
            const stepY = (h * (0.55 + Math.random() * 0.4)) / steps;
            for (let i = 0; i < steps; i++) {
                const nx = cx + (Math.random() - 0.5) * 95;
                const ny = cy + stepY;
                segments.push([cx, cy, nx, ny]);
                // Occasional forked branch
                if (Math.random() < 0.35) {
                    const bx = nx + (Math.random() - 0.5) * 90;
                    const by = ny + stepY * 0.85;
                    segments.push([nx, ny, bx, by]);
                }
                cx = nx;
                cy = ny;
            }
            bolts.push({ segments, life: 1.0 });
            flashAlpha = 0.14;
        }

        const sparks = Array.from({ length: 34 }, () => ({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            vx: (Math.random() - 0.5) * 0.9,
            vy: (Math.random() - 0.5) * 0.9,
            r: 1.1 + Math.random() * 1.8,
            p: Math.random() * Math.PI * 2
        }));

        function render(now) {
            if (activeMode !== "thor") return;
            ctx.clearRect(0, 0, w, h);

            if (now >= nextBoltAt) {
                createBolt();
                nextBoltAt = now + 1500 + Math.random() * 2400;
            }

            if (flashAlpha > 0.005) {
                ctx.fillStyle = `rgba(125, 211, 252, ${flashAlpha.toFixed(3)})`;
                ctx.fillRect(0, 0, w, h);
                flashAlpha *= 0.86;
            }

            // Ambient electric storm sparks
            for (let i = 0; i < sparks.length; i++) {
                const s = sparks[i];
                s.x += s.vx;
                s.y += s.vy;
                if (s.x < 0) s.x = w;
                if (s.x > w) s.x = 0;
                if (s.y < 0) s.y = h;
                if (s.y > h) s.y = 0;
                const glow = 0.35 + 0.5 * Math.sin(now * 0.006 + s.p);
                ctx.fillStyle = `rgba(186, 230, 253, ${glow.toFixed(2)})`;
                ctx.beginPath();
                ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
                ctx.fill();
            }

            // Draw crackling blue lightning bolts
            for (let i = bolts.length - 1; i >= 0; i--) {
                const b = bolts[i];
                b.life -= 0.055;
                if (b.life <= 0) {
                    bolts.splice(i, 1);
                    continue;
                }
                ctx.save();
                ctx.lineCap = "round";
                ctx.shadowColor = "rgba(56, 189, 248, 0.95)";
                ctx.shadowBlur = 18;
                ctx.strokeStyle = `rgba(56, 189, 248, ${(b.life * 0.7).toFixed(2)})`;
                ctx.lineWidth = 4;
                ctx.beginPath();
                b.segments.forEach(([x1, y1, x2, y2]) => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); });
                ctx.stroke();

                ctx.strokeStyle = `rgba(240, 249, 255, ${(b.life * 0.95).toFixed(2)})`;
                ctx.lineWidth = 1.6;
                ctx.beginPath();
                b.segments.forEach(([x1, y1, x2, y2]) => { ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); });
                ctx.stroke();
                ctx.restore();
            }

            rafId = requestAnimationFrame(render);
        }
        rafId = requestAnimationFrame(render);
    }

    // ----------------------------------------------------------------------
    // 6. LOKI — Golden Crown Horns & Scepter Emblem + Emerald Illusion Wisps
    // ----------------------------------------------------------------------
    function startLokiMagicFX() {
        bgLayer.innerHTML = `
            <div class="loki-emblem-backdrop">
                <svg class="loki-emblem-svg" viewBox="0 0 320 320" xmlns="http://www.w3.org/2000/svg" fill="none">
                    <defs>
                        <linearGradient id="lokiGold" x1="0%" y1="0%" x2="100%" y2="100%">
                            <stop offset="0%" stop-color="#fef08a" />
                            <stop offset="50%" stop-color="#eab308" />
                            <stop offset="100%" stop-color="#a16207" />
                        </linearGradient>
                    </defs>
                    <!-- Sweeping Golden Loki Crown Horns -->
                    <path d="M126 140 C98 118 76 74 96 28 C104 68 122 104 148 124" stroke="url(#lokiGold)" stroke-width="9" stroke-linecap="round" fill="none" />
                    <path d="M194 140 C222 118 244 74 224 28 C216 68 198 104 172 124" stroke="url(#lokiGold)" stroke-width="9" stroke-linecap="round" fill="none" />
                    <!-- Crown Brow Band -->
                    <path d="M116 144 Q160 124 204 144 L196 158 Q160 142 124 158 Z" fill="rgba(234, 179, 8, 0.35)" stroke="url(#lokiGold)" stroke-width="3" />

                    <!-- Loki Scepter Staff & Twin Curved Blades -->
                    <line x1="160" y1="184" x2="160" y2="296" stroke="url(#lokiGold)" stroke-width="6" stroke-linecap="round" />
                    <path d="M160 184 C132 180 124 154 142 134 C136 154 146 168 160 170" stroke="url(#lokiGold)" stroke-width="4" fill="none" />
                    <path d="M160 184 C188 180 196 154 178 134 C184 154 174 168 160 170" stroke="url(#lokiGold)" stroke-width="4" fill="none" />
                    <!-- Glowing Scepter Gem -->
                    <ellipse class="loki-scepter-gem" cx="160" cy="158" rx="10" ry="14" fill="#38bdf8" stroke="#fef08a" stroke-width="2" />
                </svg>
            </div>
        `;

        const canvas = document.createElement("canvas");
        canvas.style.cssText = "position:absolute;inset:0;width:100%;height:100%;display:block;";
        bgLayer.appendChild(canvas);
        const ctx = canvas.getContext("2d");

        let w = 0, h = 0;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);
        function resize() {
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        }
        resize();
        window.addEventListener("resize", resize);

        const wisps = Array.from({ length: 42 }, (_, idx) => ({
            x: Math.random() * window.innerWidth,
            y: Math.random() * window.innerHeight,
            vx: (Math.random() - 0.5) * 0.55,
            vy: -0.25 - Math.random() * 0.65,
            size: 2 + Math.random() * 3.5,
            phase: Math.random() * Math.PI * 2,
            isGold: idx % 3 === 0
        }));

        let t = 0;
        function render() {
            if (activeMode !== "loki") return;
            t += 0.018;
            ctx.clearRect(0, 0, w, h);

            for (let i = 0; i < wisps.length; i++) {
                const p = wisps[i];
                p.x += p.vx + Math.sin(t + p.phase) * 0.4;
                p.y += p.vy;
                if (p.y < -16) { p.y = h + 16; p.x = Math.random() * w; }
                if (p.x < -16) p.x = w + 16;
                if (p.x > w + 16) p.x = -16;

                const alpha = 0.35 + 0.5 * Math.sin(t * 2.2 + p.phase);
                ctx.fillStyle = p.isGold
                    ? `rgba(250, 204, 21, ${(alpha * 0.72).toFixed(2)})`
                    : `rgba(74, 222, 128, ${(alpha * 0.68).toFixed(2)})`;
                ctx.beginPath();
                ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
                ctx.fill();
            }
            rafId = requestAnimationFrame(render);
        }
        rafId = requestAnimationFrame(render);
    }


    // ----------------------------------------------------------------------
    // 7. MAIN THEMES (JC CYBER-MECH & JC DOOMSDAY)
    // Pure geometric mecha HUD inspiration (NO logo image reused):
    //  - Symmetrical angled glowing side chevron rails (>  <)
    //  - Rotating segmented hexagonal tech ring with white/accent arcs
    //  - Diagonal ///// slash accent bars + energy sparks / Doomsday flames
    // ----------------------------------------------------------------------
    function startMainMechaHUDFX(themeId, palette) {
        const canvas = document.createElement("canvas");
        canvas.style.cssText = "width:100%;height:100%;display:block;opacity:0.94;";
        bgLayer.appendChild(canvas);
        const ctx = canvas.getContext("2d");

        let w = 0, h = 0, cx = 0, cy = 0, hexR = 200;
        const dpr = Math.min(window.devicePixelRatio || 1, 2);

        // Smooth scroll tracking (0 = top of page, 1 = bottom of page)
        let targetScroll = 0;
        let smoothScroll = 0;
        let lastScrollY = window.scrollY || 0;
        let scrollVel = 0;

        function updateScroll() {
            const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
            const currY = window.scrollY || 0;
            targetScroll = Math.min(1, Math.max(0, currY / maxScroll));
            const delta = Math.abs(currY - lastScrollY);
            scrollVel = Math.min(1.6, scrollVel + delta * 0.008);
            lastScrollY = currY;
        }

        function resize() {
            w = window.innerWidth;
            h = window.innerHeight;
            canvas.width = Math.floor(w * dpr);
            canvas.height = Math.floor(h * dpr);
            ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
            cx = w * 0.5;
            cy = h * 0.5;
            hexR = Math.min(w, h) * 0.34;
            updateScroll();
        }
        resize();
        window.addEventListener("resize", resize);
        window.addEventListener("scroll", updateScroll, { passive: true });

        // Energy sparks / Doomsday flames
        const sparks = Array.from({ length: palette.flameMode ? 68 : 48 }, (_, idx) => ({
            x: palette.flameMode && idx % 2 === 0
                ? (Math.random() < 0.65 ? Math.random() * (w * 0.36) : w - Math.random() * (w * 0.36))
                : Math.random() * w,
            y: Math.random() * h,
            vx: (Math.random() - 0.5) * (palette.flameMode ? 0.95 : 0.5),
            vy: -(0.5 + Math.random() * (palette.flameMode ? 1.75 : 0.95)),
            size: palette.flameMode ? (2.2 + Math.random() * 4.6) : (1.4 + Math.random() * 2.6),
            phase: Math.random() * Math.PI * 2,
            isSecondary: idx % 3 === 0
        }));

        function drawPolygon(sides, x, y, radius, rot, strokeStyle, lineWidth, dashed) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rot);
            ctx.beginPath();
            for (let i = 0; i < sides; i++) {
                const a = ((Math.PI * 2) / sides) * i - Math.PI / 6;
                const px = Math.cos(a) * radius;
                const py = Math.sin(a) * radius;
                if (i === 0) ctx.moveTo(px, py);
                else ctx.lineTo(px, py);
            }
            ctx.closePath();
            if (dashed) ctx.setLineDash(dashed);
            ctx.strokeStyle = strokeStyle;
            ctx.lineWidth = lineWidth;
            ctx.stroke();
            ctx.restore();
        }

        function drawRadialTicks(x, y, radius, count, rot, strokeStyle, len) {
            ctx.save();
            ctx.translate(x, y);
            ctx.rotate(rot);
            ctx.strokeStyle = strokeStyle;
            ctx.lineWidth = 1.5;
            for (let i = 0; i < count; i++) {
                const a = (Math.PI * 2 * i) / count;
                ctx.beginPath();
                ctx.moveTo(Math.cos(a) * radius, Math.sin(a) * radius);
                ctx.lineTo(Math.cos(a) * (radius + len), Math.sin(a) * (radius + len));
                ctx.stroke();
            }
            ctx.restore();
        }

        function drawSideChevronRail(side, pulse, sProg, energyBoost) {
            // side = -1 (left) or +1 (right)
            const edgeX = side < 0 ? 0 : w;
            const dir = -side;
            // Rails dynamically expand inward and shift vertically with scroll
            const inset = Math.min(w * (0.12 + 0.06 * Math.sin(sProg * Math.PI)), 185);
            const midY = cy + Math.sin(sProg * Math.PI * 2) * (h * 0.14);
            const spanY = Math.min(h * (0.30 + 0.12 * sProg), 310);

            ctx.save();
            ctx.shadowColor = palette.primaryGlow;
            ctx.shadowBlur = (16 + 12 * energyBoost) * pulse;
            ctx.strokeStyle = palette.primaryLine((0.30 + 0.22 * pulse + 0.14 * sProg).toFixed(2));
            ctx.lineWidth = 2.8 + sProg * 1.1;

            // Outer heavy mecha rail
            ctx.beginPath();
            ctx.moveTo(edgeX, midY - spanY);
            ctx.lineTo(edgeX + dir * (inset * 0.62), midY - spanY * 0.56);
            ctx.lineTo(edgeX + dir * inset, midY);
            ctx.lineTo(edgeX + dir * (inset * 0.62), midY + spanY * 0.56);
            ctx.lineTo(edgeX, midY + spanY);
            ctx.stroke();

            // Inner white/chrome highlight rail
            ctx.shadowColor = palette.whiteGlow;
            ctx.shadowBlur = 10;
            ctx.strokeStyle = `rgba(255, 255, 255, ${(0.18 + 0.12 * pulse).toFixed(2)})`;
            ctx.lineWidth = 1.4;
            ctx.beginPath();
            ctx.moveTo(edgeX, midY - spanY * 0.72);
            ctx.lineTo(edgeX + dir * (inset * 0.45), midY - spanY * 0.36);
            ctx.lineTo(edgeX + dir * (inset * 0.74), midY);
            ctx.lineTo(edgeX + dir * (inset * 0.45), midY + spanY * 0.36);
            ctx.lineTo(edgeX, midY + spanY * 0.72);
            ctx.stroke();

            // Stacked scroll-driven chevron echoes (> >> >>>)
            const echoCount = 1 + Math.floor(sProg * 2.5);
            for (let e = 0; e < echoCount; e++) {
                const offset = inset * (1.12 + e * 0.16);
                const tipX = edgeX + dir * offset;
                const alpha = Math.max(0.18, (0.65 - e * 0.18) * pulse);
                ctx.strokeStyle = e % 2 === 0
                    ? palette.primaryLine(alpha.toFixed(2))
                    : `rgba(255, 255, 255, ${(alpha * 0.85).toFixed(2)})`;
                ctx.lineWidth = 2.2 - e * 0.4;
                const chSize = 18 - e * 3;
                ctx.beginPath();
                ctx.moveTo(tipX - dir * chSize, midY - chSize);
                ctx.lineTo(tipX, midY);
                ctx.lineTo(tipX - dir * chSize, midY + chSize);
                ctx.stroke();
            }
            ctx.restore();
        }

        function drawScrollCircuitGrid(sProg, pulse) {
            // Mid-to-bottom scroll zone reveals subtle diagonal mecha circuit beams
            const gridAlpha = Math.sin(sProg * Math.PI) * 0.18 + sProg * 0.12;
            if (gridAlpha <= 0.02) return;
            ctx.save();
            ctx.strokeStyle = palette.primaryLine((gridAlpha * pulse).toFixed(3));
            ctx.lineWidth = 1.1;
            const spacing = 130;
            const shiftY = (sProg * 260) % spacing;
            for (let y = -spacing; y < h + spacing; y += spacing) {
                const yy = y + shiftY;
                ctx.beginPath();
                ctx.moveTo(0, yy);
                ctx.lineTo(w * 0.18, yy);
                ctx.lineTo(w * 0.24, yy - 34);
                ctx.moveTo(w, yy);
                ctx.lineTo(w * 0.82, yy);
                ctx.lineTo(w * 0.76, yy + 34);
                ctx.stroke();
            }
            ctx.restore();
        }

        let t = 0;
        function render() {
            if (activeMode !== themeId) {
                window.removeEventListener("resize", resize);
                window.removeEventListener("scroll", updateScroll);
                return;
            }
            t += 0.015;
            smoothScroll += (targetScroll - smoothScroll) * 0.08;
            scrollVel *= 0.92;

            ctx.clearRect(0, 0, w, h);

            const pulse = 0.68 + 0.32 * Math.sin(t * 2.1 + smoothScroll * 4);
            const energyBoost = Math.min(1, scrollVel);

            // Dynamic focal center shifts gently with scroll depth
            const coreX = cx + Math.sin(smoothScroll * Math.PI * 2) * (w * 0.06);
            const coreY = cy + (smoothScroll - 0.5) * (h * 0.12);
            const scaleMod = 0.92 + Math.sin(smoothScroll * Math.PI) * 0.24 + energyBoost * 0.06;

            // Scroll-evolving ambient energy aura (intensifies toward deeper sections)
            const aura = ctx.createRadialGradient(coreX, coreY, hexR * 0.08, coreX, coreY, hexR * (1.35 + smoothScroll * 0.45));
            aura.addColorStop(0, palette.primaryLine((0.10 + smoothScroll * 0.10 + energyBoost * 0.06) * pulse));
            aura.addColorStop(0.55, palette.secondaryLine(0.05 + smoothScroll * 0.05));
            aura.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = aura;
            ctx.fillRect(0, 0, w, h);

            // Scroll-reactive diagonal mecha circuit grid
            drawScrollCircuitGrid(smoothScroll, pulse);

            // Symmetrical glowing side chevron rails (glide & multiply with scroll)
            drawSideChevronRail(-1, pulse, smoothScroll, energyBoost);
            drawSideChevronRail(1, pulse, smoothScroll, energyBoost);

            // Scroll-driven counter-rotating geometric HUD rings (morphing across sections)
            const scrollAngle = smoothScroll * Math.PI * 1.8;

            // Outer white segmented hexagon
            drawPolygon(
                6, coreX, coreY, hexR * 1.06 * scaleMod,
                t * 0.07 + scrollAngle,
                `rgba(255, 255, 255, ${(0.12 + 0.08 * pulse).toFixed(2)})`,
                1.5, [36, 14, 10, 14]
            );

            // Primary accent hexagon (counter-rotates with scroll)
            drawPolygon(
                6, coreX, coreY, hexR * 0.91 * scaleMod,
                -t * 0.10 - scrollAngle * 1.35,
                palette.primaryLine((0.24 + 0.16 * pulse + 0.10 * smoothScroll).toFixed(2)),
                2.3, [54, 20]
            );

            // Mid-scroll octagonal armor lattice fades in smoothly as you scroll past Hero
            const octAlpha = Math.sin(smoothScroll * Math.PI);
            if (octAlpha > 0.04) {
                drawPolygon(
                    8, coreX, coreY, hexR * (0.76 + 0.14 * octAlpha) * scaleMod,
                    t * 0.09 + scrollAngle * 0.8,
                    palette.secondaryLine((octAlpha * 0.28).toFixed(2)),
                    1.6, [24, 16]
                );
            }

            // Deep-scroll overdrive triangle/diamond reactor core fades in toward lower sections
            if (smoothScroll > 0.35) {
                const deepAlpha = Math.min(1, (smoothScroll - 0.35) / 0.5);
                drawPolygon(
                    3, coreX, coreY, hexR * 0.58 * scaleMod,
                    t * 0.14 + scrollAngle * 1.6,
                    palette.primaryLine((deepAlpha * 0.32 * pulse).toFixed(2)),
                    1.8, null
                );
                drawPolygon(
                    3, coreX, coreY, hexR * 0.58 * scaleMod,
                    t * 0.14 + scrollAngle * 1.6 + Math.PI,
                    `rgba(255, 255, 255, ${(deepAlpha * 0.18).toFixed(2)})`,
                    1.2, [18, 12]
                );
            }

            // Radial HUD calibration ticks rotating directly with scroll
            drawRadialTicks(
                coreX, coreY, hexR * 1.13 * scaleMod, 24,
                scrollAngle * 0.65,
                palette.primaryLine((0.16 + 0.14 * smoothScroll).toFixed(2)),
                8 + smoothScroll * 8
            );

            // Subtle scanning horizontal laser beam (speeds up gently on scroll)
            const scanY = (((t * 42) + smoothScroll * h * 1.5) % (h + 120)) - 60;
            const scanGrad = ctx.createLinearGradient(0, scanY - 22, 0, scanY + 22);
            scanGrad.addColorStop(0, "rgba(0,0,0,0)");
            scanGrad.addColorStop(0.5, palette.primaryLine((0.08 + energyBoost * 0.08).toFixed(2)));
            scanGrad.addColorStop(1, "rgba(0,0,0,0)");
            ctx.fillStyle = scanGrad;
            ctx.fillRect(0, scanY - 22, w, 44);

            // Rising plasma sparks / Doomsday lime-emerald flames (accelerated by scroll)
            const speedMult = 1 + smoothScroll * 0.65 + energyBoost * 1.6;
            for (let i = 0; i < sparks.length; i++) {
                const p = sparks[i];
                p.x += (p.vx + Math.sin(t * 2 + p.phase) * (palette.flameMode ? 0.65 : 0.25)) * (1 + energyBoost * 0.6);
                p.y += p.vy * speedMult;
                if (p.y < -20) {
                    p.y = h + 18;
                    p.x = palette.flameMode && i % 2 === 0
                        ? (Math.random() < 0.65 ? Math.random() * (w * 0.36) : w - Math.random() * (w * 0.36))
                        : Math.random() * w;
                }
                if (p.x < -20) p.x = w + 18;
                if (p.x > w + 20) p.x = -18;

                const alpha = (0.28 + 0.48 * Math.sin(t * 2.6 + p.phase)).toFixed(2);
                if (palette.flameMode) {
                    const flameR = p.size * (2.2 + smoothScroll * 1.0);
                    const grad = ctx.createRadialGradient(p.x, p.y, 0.5, p.x, p.y, flameR);
                    grad.addColorStop(0, p.isSecondary ? `rgba(190, 242, 100, ${alpha})` : `rgba(0, 255, 102, ${alpha})`);
                    grad.addColorStop(1, "rgba(0, 255, 102, 0)");
                    ctx.fillStyle = grad;
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, flameR, 0, Math.PI * 2);
                    ctx.fill();
                } else {
                    ctx.fillStyle = p.isSecondary
                        ? `rgba(255, 255, 255, ${alpha})`
                        : palette.primaryLine(alpha);
                    ctx.beginPath();
                    ctx.arc(p.x, p.y, p.size * (1 + smoothScroll * 0.35), 0, Math.PI * 2);
                    ctx.fill();
                }
            }

            rafId = requestAnimationFrame(render);
        }
        rafId = requestAnimationFrame(render);
    }

    function startJCCyberFX() {
        startMainMechaHUDFX("jc-cyber", {
            primaryGlow: "rgba(255, 30, 45, 0.85)",
            whiteGlow: "rgba(255, 255, 255, 0.7)",
            primaryLine: (a) => `rgba(255, 30, 45, ${a})`,
            secondaryLine: (a) => `rgba(255, 255, 255, ${a})`,
            flameMode: false
        });
    }

    function startJCDoomsdayFX() {
        startMainMechaHUDFX("jc-doomsday", {
            primaryGlow: "rgba(0, 255, 102, 0.9)",
            whiteGlow: "rgba(190, 242, 100, 0.75)",
            primaryLine: (a) => `rgba(0, 255, 102, ${a})`,
            secondaryLine: (a) => `rgba(190, 242, 100, ${a})`,
            flameMode: true
        });
    }

    function setTheme(themeId) {
        if (themeId === activeMode) return;
        stopCurrentFX();
        activeMode = themeId;

        if (themeId === "jarvis") {
            startJarvisNanoparticles();
        } else if (themeId === "iron-man") {
            startIronManArcReactor();
        } else if (themeId === "spider-man") {
            startSpiderManWalker();
        } else if (themeId === "doctor-strange") {
            startDoctorStrangeMysticFX();
        }
        else if (themeId === "thor") {
            startThorLightningFX();
        } else if (themeId === "loki") {
            startLokiMagicFX();
        } else if (themeId === "jc-cyber") {
            startJCCyberFX();
        } else if (themeId === "jc-doomsday") {
            startJCDoomsdayFX();
        }
    }

    window.PORTFOLIO_SPECIAL_FX = { setTheme, stop: stopCurrentFX };

    // Sync immediately with whatever theme is currently active on <body>
    const initial = document.body.getAttribute("data-theme");
    if (initial) setTheme(initial);
})();
