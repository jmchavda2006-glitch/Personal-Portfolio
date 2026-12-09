// ==========================================================================
// CENTRAL DATA STORE & FIRESTORE SYNC ENGINE (FULL PORTFOLIO CMS)
// File: js/portfolio-store.js
// Stores built-in defaults for Home, About, Skills, Professional Journey,
// Certificates, Projects (+ custom categories), and Resume (Built-in + File).
// ==========================================================================

(function initPortfolioStore() {
    const DEFAULT_DATA = {
        home: {
            logoSrc: "J.png",
            availability: "Seeking for 4–6 Month Internship (Frontend / UI-UX) • Starting Jan 2027",
            tagline: "Bridging Code & Aesthetics",
            typingWords: [
                "Computer Engineer.",
                "UI/UX Designer.",
                "Frontend Developer.",
                "AI Agent Builder."
            ],
            description: "Computer Science & Design undergraduate specializing in Frontend Engineering and User-Centric Architecture. I turn complex logic into fluid digital reality."
        },
        about: {
            bio: "I specialize in bridging the gap between technical system constraints and intuitive UI/UX design. My core focus lies in building secure, responsive web environments with a strong emphasis on client-side state management, interactive animation logic, and seamless front-end integration."
        },
        skills: [
            { id: "sk-html", name: "HTML5 / CSS3", group: "code", icon: "fab fa-html5", level: "Core" },
            { id: "sk-js", name: "JavaScript", group: "code", icon: "fab fa-js", level: "ES6+" },
            { id: "sk-node", name: "Node.js", group: "code", icon: "fab fa-node-js", level: "" },
            { id: "sk-java", name: "Java", group: "code", icon: "fab fa-java", level: "" },
            { id: "sk-python", name: "Python", group: "code", icon: "fab fa-python", level: "" },
            { id: "sk-c", name: "C Language", group: "code", icon: "fas fa-code", level: "" },
            { id: "sk-figma", name: "Figma UI/UX", group: "design", icon: "fab fa-figma", level: "Pro" },
            { id: "sk-canva", name: "Canva Design", group: "design", icon: "fas fa-wand-magic-sparkles", level: "" },
            { id: "sk-video", name: "Video Editing", group: "design", icon: "fas fa-video", level: "" },
            { id: "sk-git", name: "Git & GitHub", group: "tools", icon: "fab fa-git-alt", level: "" },
            { id: "sk-office", name: "MS Office (Word/Excel/PPT)", group: "tools", icon: "fab fa-microsoft", level: "" },
            { id: "sk-android", name: "Android Studio", group: "tools", icon: "fas fa-mobile-alt", level: "" },
            { id: "sk-ai", name: "Google AI Studio", group: "tools", icon: "fab fa-google", level: "Agents" }
        ],
        journey: [
            {
                id: "jr-btech",
                date: "2023 - Present",
                title: "B.Tech in Computer Science & Design",
                org: "G H Patel College of Engineering & Technology",
                details: "Balancing formal undergraduate systems logic with hands-on client-side engineering tasks. Maintaining a stable 7.68 CGPA track across ongoing semesters.",
                icon: "fas fa-graduation-cap",
                buttons: []
            },
            {
                id: "jr-codealpha",
                date: "May 20, 2026 - June 20, 2026",
                title: "UI/UX Design Intern (1 Month)",
                org: "CodeAlpha",
                details: "Architected high-fidelity dynamic interface wireframes, custom behavioral clicking paths, and responsive typography tokens mapping seamless user navigation features for mobile applications.",
                icon: "fas fa-briefcase",
                buttons: [
                    { label: "View Certificate", certSrc: "JCCodeAlpha.png", icon: "fas fa-certificate" },
                    { label: "View LOR", certSrc: "JCCodeAlphaLOR.png", icon: "fas fa-award" }
                ]
            },
            {
                id: "jr-internpe",
                date: "May 11, 2026 - May 25, 2026",
                title: "Web Development Intern (2 Weeks)",
                org: "InternPE",
                details: "Engineered responsive layout storefront patterns and functional mathematical calculation tools using pure client-side Vanilla JavaScript structures and grid design principles.",
                icon: "fas fa-laptop-code",
                buttons: [
                    { label: "View Certificate", certSrc: "JCInternPe.png", icon: "fas fa-certificate" }
                ]
            }
        ],
        projectCategories: [
            { id: "uiux", label: "UI/UX & Figma", icon: "fab fa-figma" },
            { id: "web", label: "Web Dev", icon: "fas fa-code" },
            { id: "ai", label: "AI & Android", icon: "fas fa-microchip" }
        ],
        projects: [
            {
                id: "tagkart",
                title: "Tag Kart E-Commerce Platform",
                cardTitle: "Tag Kart",
                category: "uiux",
                categoryLabel: "UI/UX & Brand Prototype • 2025",
                badge: "UI/UX",
                icon: "fas fa-shopping-cart",
                shortDesc: "An intuitive multi-vendor e-commerce application prototype engineered to minimize user friction during transactional workflows.",
                desc: "A highly meticulous, comprehensive multi-vendor retail prototype engineered within Figma. Built specifically upon rigorous user interaction matrices, transaction flows, and modular token scaling systems that minimize workflow conversion drop-offs.",
                tags: ["Figma", "UI/UX", "E-Commerce"],
                highlights: [
                    "Designed end-to-end multi-vendor product discovery, cart management, and low-friction checkout flows.",
                    "Established reusable Figma component tokens and accompanying print/digital marketing brochure assets.",
                    "Optimized visual hierarchy for mobile-first retail shoppers."
                ],
                buttons: [
                    { label: "Repository", url: "https://github.com/jmchavda2006-glitch/Figma-and-UI-UX-Projects/tree/main/Tag%20Kart", icon: "fab fa-github", style: "git", actionType: "link" },
                    { label: "Figma File", url: "https://figma.com", icon: "fab fa-figma", style: "figma", actionType: "link" }
                ]
            },
            {
                id: "smartattendance",
                title: "SmartAttendance Verification System",
                cardTitle: "SmartAttendance",
                category: "ai",
                categoryLabel: "Android & On-Device ML • 2026",
                badge: "Android ML",
                icon: "fas fa-user-check",
                shortDesc: "An advanced facial recognition logging Android app utilizing local camera hardware pipelines for automated user check-ins.",
                desc: "An advanced automated logging application written natively for Android operating systems using Java. Leverages on-device hardware manipulation via CameraX APIs alongside client-side embedded TensorFlow Lite face-inference models for seamless local data capture.",
                tags: ["Java", "TensorFlow Lite", "CameraX"],
                highlights: [
                    "Real-time camera frame pipeline built with Android CameraX for low-latency face detection.",
                    "Embedded TensorFlow Lite inference runs 100% on-device for privacy-safe, offline-capable check-ins.",
                    "Automated attendance logging with timestamp verification."
                ],
                buttons: [
                    { label: "Project PPT", url: "SA.pptx", icon: "fas fa-file-powerpoint", style: "ppt", actionType: "download" }
                ]
            },
            {
                id: "ambientexpense",
                title: "Ambient Expense Tracker",
                cardTitle: "Ambient Expense Tracker",
                category: "ai",
                categoryLabel: "Autonomous AI Agents • 2026",
                badge: "AI Agent",
                icon: "fas fa-robot",
                shortDesc: "An autonomous financial tracking agent built with Google AI Studio utilizing structured prompt chains and function calling.",
                desc: "An autonomous personal finance and expense tracking assistant engineered with Google AI Studio during the Google AI Agents Track. Uses structured prompt chains and function-calling trees to categorize transactions and surface spending insights automatically.",
                tags: ["Google AI Studio", "AI Agents", "Prompt Chains"],
                highlights: [
                    "Built multi-step agentic workflows using Google AI Studio with deterministic function calling.",
                    "Automated natural-language expense parsing into structured budget categories.",
                    "Engineered guardrails and system instructions to prevent hallucinated financial totals."
                ],
                buttons: [
                    { label: "GitHub Profile", url: "https://github.com/jmchavda2006-glitch", icon: "fab fa-github", style: "git", actionType: "link" }
                ]
            },
            {
                id: "thoughtoftheday",
                title: "Web-based 'Thought of the Day' Platform",
                cardTitle: "Thought of the Day",
                category: "web",
                categoryLabel: "Vanilla JS & Data Automation • 2026",
                badge: "Web App",
                icon: "fas fa-quote-left",
                shortDesc: "Built a dynamic tool that automates daily inspirational content display from integrated CSV databases using Vanilla JavaScript layout logic.",
                desc: "Built a highly responsive automated delivery structure that mounts, decodes, and maps fresh daily content arrays directly sourced from localized CSV database fields using pure Vanilla JavaScript state architectures without any external frame weight.",
                tags: ["JavaScript", "CSV Parsing", "Automation"],
                highlights: [
                    "Zero-dependency client-side CSV parser that dynamically maps daily wisdom quotes.",
                    "Lightweight, fast-rendering glassmorphic typography layout.",
                    "Automated daily rotation logic with instant share/readability focus."
                ],
                buttons: [
                    { label: "Source Code", url: "https://github.com/radhekrishna08jc-design/Gita-Thoughs-08", icon: "fab fa-github", style: "git", actionType: "link" },
                    { label: "Live Demo", url: "https://radhekrishna08jc-design.github.io/Gita-Thoughs-08/", icon: "fas fa-external-link-alt", style: "emerald", actionType: "link" }
                ]
            },
            {
                id: "calculator",
                title: "Simple Calculator | InternPE Project",
                cardTitle: "Simple Calculator",
                category: "web",
                categoryLabel: "Frontend Web Application • 2026",
                badge: "Web App",
                icon: "fas fa-calculator",
                shortDesc: "A sleek, responsive mathematical calculator application developed during my InternPE web development internship using grid architectures.",
                desc: "A beautifully styled, high-graphics calculator app created during my 2-week web development internship at InternPE. Features a modern glassmorphic interface tracking multi-step calculation input histories, clear error handling, and fluid responsive layouts utilizing clean CSS Grid blueprints.",
                tags: ["HTML5", "CSS3", "JavaScript", "InternPE Task"],
                highlights: [
                    "Responsive CSS Grid keypad engineered for both desktop keyboard and mobile touch input.",
                    "Tracks multi-operation expressions with division-by-zero and syntax error protection.",
                    "Completed as Task 1 of the InternPE Web Development Internship."
                ],
                buttons: [
                    { label: "Source Code", url: "https://github.com/jmchavda2006-glitch/Web-Development-Internship-Tasks-of-InternPe/tree/main/Task%201%20Simple%20Calculator", icon: "fab fa-github", style: "git", actionType: "link" },
                    { label: "Live Demo", url: "https://jmchavda2006-glitch.github.io/Web-Development-Internship-Tasks-of-InternPe/Task%201%20Simple%20Calculator/", icon: "fas fa-external-link-alt", style: "emerald", actionType: "link" }
                ]
            },
            {
                id: "internpe-ecommerce",
                title: "E-Commerce LimeCart | InternPE Project",
                cardTitle: "E-Commerce Storefront",
                category: "web",
                categoryLabel: "Frontend Storefront Architecture • 2026",
                badge: "Storefront",
                icon: "fas fa-store",
                shortDesc: "A lightweight, functional client-side retail storefront built during my InternPE tenure, tracking user product lists dynamically.",
                desc: "Developed as a core graduation requirement for my InternPE internship module. This platform focuses entirely on fluid frontend catalog rendering, crisp interaction loops, responsive shopping cart arrays, and pricing accumulation states using pure Vanilla JavaScript logic.",
                tags: ["JavaScript", "UI Design", "InternPE Task"],
                highlights: [
                    "Dynamic product catalog cards with real-time cart state and subtotal calculation.",
                    "Signature LimeCart organic emerald-mint visual theme that inspired this portfolio.",
                    "Responsive storefront grid adapting cleanly across mobile and desktop viewports."
                ],
                buttons: [
                    { label: "Code Repository", url: "https://github.com/jmchavda2006-glitch/Web-Development-Internship-Tasks-of-InternPe/tree/main/Task%202%20E-Commerce%20Website", icon: "fab fa-github", style: "git", actionType: "link" },
                    { label: "Live Demo", url: "https://jmchavda2006-glitch.github.io/Web-Development-Internship-Tasks-of-InternPe/Task%202%20E-Commerce%20Website/", icon: "fas fa-external-link-alt", style: "emerald", actionType: "link" }
                ]
            },
            {
                id: "ca-lowfi",
                title: "Low-Fidelity Wireframe (Education Platform) | CodeAlpha Task",
                cardTitle: "Low-Fidelity Wireframes",
                category: "uiux",
                categoryLabel: "UX Information Architecture • 2026",
                badge: "Wireframes",
                icon: "fas fa-pencil-ruler",
                shortDesc: "Initial structural blueprint mapping and core asset positioning layout for an Education Platform application.",
                desc: "The primary structural foundation mapping out screen information architectures, workspace boundaries, and functional hierarchies for a comprehensive Education Platform app. Engineered entirely in Figma during my UI/UX internship to test workflow logic with zero asset distractions.",
                tags: ["Figma", "Wireframing", "UX Mapping", "CodeAlpha Task"],
                highlights: [
                    "Mapped core student onboarding, course discovery, and lesson progress screen blueprints.",
                    "Validated navigation hierarchy and tap-target placement prior to visual styling.",
                    "Completed as Task 1 during the CodeAlpha UI/UX Design Internship."
                ],
                buttons: [
                    { label: "Repository", url: "https://github.com/jmchavda2006-glitch/codealpha_tasks/tree/main/Task%201", icon: "fab fa-github", style: "git", actionType: "link" },
                    { label: "Figma File", url: "https://www.figma.com/design/FEbHtBLmlm9jhKd3rxnlwu/CodeAlpha-UI-UX-Design-Task-1?node-id=0-1&t=1aEod0BVISlebbrh-1", icon: "fab fa-figma", style: "figma", actionType: "link" }
                ]
            },
            {
                id: "ca-hifi",
                title: "High-Fidelity UI Design (Education Platform) | CodeAlpha Task",
                cardTitle: "High-Fidelity Interface",
                category: "uiux",
                categoryLabel: "Design System & Visual Tokens • 2026",
                badge: "Design System",
                icon: "fas fa-palette",
                shortDesc: "Complete design translation of the Education app with comprehensive typography tokens, asset styling, and brand design patterns.",
                desc: "Translated structural low-fidelity assets into a high-end, responsive visual screen matrix. Implemented a tailored color array, precise geometry variables, component variants, and strict atomic design system frameworks inside Figma to optimize mobile app clarity.",
                tags: ["Figma", "UI Design", "Visual Tokens", "CodeAlpha Task"],
                highlights: [
                    "Created a complete typography scale, WCAG-compliant color tokens, and reusable Figma component variants.",
                    "Designed polished course cards, progress dashboards, and interactive quiz screens.",
                    "Completed as Task 2 during the CodeAlpha UI/UX Design Internship."
                ],
                buttons: [
                    { label: "Repository", url: "https://github.com/jmchavda2006-glitch/codealpha_tasks/tree/main/Task%202", icon: "fab fa-github", style: "git", actionType: "link" },
                    { label: "Figma File", url: "https://www.figma.com/design/gvGRhkz6WjKG3tRKuse30q/CodeAlpha-UI-UX-Design-Task-2?node-id=0-1&t=2TVNkVKs6YxOeRp4-1", icon: "fab fa-figma", style: "figma", actionType: "link" }
                ]
            },
            {
                id: "ca-prototype",
                title: "Interactive UX Prototype (Education Platform) | CodeAlpha Task",
                cardTitle: "Interactive UX Prototype",
                category: "uiux",
                categoryLabel: "Behavioral Flow & Smart Animate • 2026",
                badge: "Prototype",
                icon: "fas fa-route",
                shortDesc: "A fully functional behavioral flow mapping user click paths, transitions, and component state changes for the Education application.",
                desc: "An advanced, functional design flow demonstrating end-to-end user navigation pathways, micro-interactions, modal behaviors, and click configurations. Built inside Figma using smart animations to validate core behavioral paths before development handoff.",
                tags: ["Figma", "Prototyping", "Interaction Logic", "CodeAlpha Task"],
                highlights: [
                    "Connected multi-screen click pathways with Figma Smart Animate transitions and overlays.",
                    "Simulated real-world user state transitions from login through course completion.",
                    "Completed as Task 4 during the CodeAlpha UI/UX Design Internship."
                ],
                buttons: [
                    { label: "Repository", url: "https://github.com/jmchavda2006-glitch/codealpha_tasks/tree/main/Task%204", icon: "fab fa-github", style: "git", actionType: "link" },
                    { label: "Figma File", url: "https://www.figma.com/proto/d9NAsN7vxr5NoDXwOAmg2l/CodeAlpha-UI-UX-Design-Task-4?page-id=0%3A1&node-id=2-154&p=f&viewport=709%2C244%2C0.29&t=qelrgv923OOg7n3J-1&scaling=contain&content-scaling=fixed&starting-point-node-id=2%3A127&show-proto-sidebar=1", icon: "fab fa-figma", style: "figma", actionType: "link" }
                ]
            }
        ],
        certificates: [
            {
                id: "cert-nptel-cc",
                date: "SWAYAM NPTEL Academic Track | 2025",
                title: "Cloud Computing",
                icon: "fas fa-cloud",
                org: "Ministry of Education, India",
                desc: "Earned a formal academic credential mapping enterprise virtualization architectures, distributed microservice infrastructures, and cloud load-balancing logic systems.",
                buttonLabel: "View Certificate",
                certSrc: "NPTELCC.png"
            },
            {
                id: "cert-nptel-iot",
                date: "SWAYAM NPTEL Academic Track | 2026",
                title: "Introduction to IoT",
                icon: "fas fa-network-wired",
                org: "Ministry of Education, India",
                desc: "Certified integration mapping physical sensor networks, controller telemetry arrays, protocol handling layers, and real-time data ingestion pipelines.",
                buttonLabel: "View Certificate",
                certSrc: "NPTELIoT.jpeg"
            },
            {
                id: "cert-isb-pe",
                date: "Infosys Springboard Hub | June 2026",
                title: "Prompt Engineering",
                icon: "fas fa-terminal",
                org: "Infosys Professional Ecosystem",
                desc: "Mastered structured contextual prompting methods, advanced few-shot chain-of-thought logic frameworks, and system role engineering to safely minimize LLM hallucination limits.",
                buttonLabel: "View Certificate",
                certSrc: "ISBPE.png"
            },
            {
                id: "cert-kaggle-ai",
                date: "Kaggle AI Continuum | June 2026",
                title: "5-Day AI Agents",
                icon: "fab fa-google",
                org: "Intensive Vibe Coding Course With Google",
                desc: "Executed active cloud-inference agents utilizing Google ecosystem frameworks. Specialized in prompt design logic, functional calling trees, and autonomous workflow chains.",
                buttonLabel: "View Certificate",
                certSrc: "KWG.png"
            }
        ],
        resume: {
            useFileResume: false,
            fileResumeName: "",
            fileResumeType: "",
            fileResumeDataUrl: "",
            fullName: "Jigar Chavda",
            subtitle: "Aspiring Frontend Engineer & UI/UX Designer",
            location: "Gujarat, India",
            website: "jmchavda2006-glitch.github.io",
            github: "github.com/jmchavda2006-glitch",
            linkedin: "linkedin.com/in/jigar-chavda-6b8322281",
            summary: "Computer Science & Design undergraduate specializing in Frontend Engineering and User-Centric Architecture. I bridge the gap between technical system constraints and intuitive UI/UX design, focusing on building secure responsive environments with a primary emphasis on interaction logic and state management.",
            educationTitle: "B.Tech in Computer Science and Design",
            educationDate: "2023 - Present",
            educationOrg: "G H Patel College of Engineering & Technology",
            educationGrade: "Academic Performance: 7.68 CGPA (Up to Semester 6)",
            internships: [
                { title: "UI/UX Design Intern", date: "1 Month", org: "CodeAlpha", desc: "Developed interactive wireframes, custom digital system components, and user flows optimized for core accessibility requirements." },
                { title: "Web Development Intern", date: "2 Weeks", org: "InternPE", desc: "Assembled responsive interface features using client-side vanilla scripting frameworks and performance auditing procedures." }
            ],
            projects: [
                { title: "SmartAttendance Platform", date: "2026", stack: "Java / Android Studio / TensorFlow Lite", desc: "Engineered facial recognition check-ins using CameraX local pipelines." },
                { title: "Ambient Expense Tracker", date: "2026", stack: "Google AI Studio / Google AI Agents Track", desc: "Built an autonomous financial tracker utilizing prompt chains and functional calling." },
                { title: "Tag Kart E-Commerce Concept", date: "2025", stack: "Figma / Brand Design / Manual Brochure Design", desc: "Designed a multi-vendor prototype concept layout along with marketing brochures." },
                { title: "Lime Cart E-Commerce Layout", date: "2026", stack: "HTML5 / CSS3 / Vanilla JavaScript", desc: "Developed a responsive layout online storefront during my InternPE tenure." }
            ],
            languages: "C, Java, Python",
            frontend: "HTML5, CSS3, Node.js, JavaScript",
            tools: "Git, GitHub, Android Studio, VS Code, Figma, Canva Design",
            softSkills: [
                "Critical Thinking & Logic",
                "Team Collaboration",
                "Interpersonal Communication",
                "Resilience & Adaptability",
                "Time Management"
            ],
            certifications: [
                "Cloud Computing (SWAYAM NPTEL)",
                "Introduction to IoT (SWAYAM NPTEL)",
                "Prompt Engineering (Infosys Springboard)",
                "5-Day AI Agents Track (Google / Kaggle)"
            ]
        }
    };

    function deepClone(obj) {
        return JSON.parse(JSON.stringify(obj));
    }

    function escapeHtml(str) {
        return String(str ?? "")
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;")
            .replace(/'/g, "&#39;");
    }

    let currentData = deepClone(DEFAULT_DATA);
    let firebaseReady = false;
    let db = null;
    let auth = null;

    function isConfigValid() {
        const cfg = window.PORTFOLIO_FIREBASE_CONFIG;
        if (!cfg || !cfg.enabled || !cfg.firebaseConfig) return false;
        const apiKey = cfg.firebaseConfig.apiKey || "";
        const projectId = cfg.firebaseConfig.projectId || "";
        return apiKey.length > 10 && !apiKey.includes("PASTE_YOUR") && projectId.length > 2 && !projectId.includes("PASTE_YOUR");
    }

    function initFirebaseIfConfigured() {
        if (!isConfigValid()) return false;
        if (typeof firebase === "undefined") return false;
        try {
            if (!firebase.apps || !firebase.apps.length) {
                firebase.initializeApp(window.PORTFOLIO_FIREBASE_CONFIG.firebaseConfig);
            }
            db = firebase.firestore();
            auth = firebase.auth();
            firebaseReady = true;
            return true;
        } catch (err) {
            console.error("Firebase initialization failed:", err);
            return false;
        }
    }

    function mergeRemoteData(remote) {
        if (!remote || typeof remote !== "object") return;
        if (remote.home && typeof remote.home === "object") {
            currentData.home = { ...DEFAULT_DATA.home, ...remote.home };
        }
        if (remote.about && typeof remote.about === "object") {
            currentData.about = { ...DEFAULT_DATA.about, ...remote.about };
        }
        if (Array.isArray(remote.skills)) currentData.skills = remote.skills;
        if (Array.isArray(remote.journey)) currentData.journey = remote.journey;
        if (Array.isArray(remote.projectCategories)) currentData.projectCategories = remote.projectCategories;
        if (Array.isArray(remote.projects)) currentData.projects = remote.projects;
        if (Array.isArray(remote.certificates)) currentData.certificates = remote.certificates;
        if (remote.resume && typeof remote.resume === "object") {
            currentData.resume = { ...DEFAULT_DATA.resume, ...remote.resume };
        }
    }

    function renderAllDynamicSections() {
        if (typeof window.renderHomeSection === "function") window.renderHomeSection();
        if (typeof window.renderAboutSection === "function") window.renderAboutSection();
        if (typeof window.renderJourneySection === "function") window.renderJourneySection();
        if (typeof window.renderCertificatesSection === "function") window.renderCertificatesSection();
        if (typeof window.renderProjectsSection === "function") window.renderProjectsSection();
        if (typeof window.renderResumeSection === "function") window.renderResumeSection();
        if (typeof window.refreshPortfolioInteractions === "function") window.refreshPortfolioInteractions();
    }

    async function loadFromFirestore() {
        if (!firebaseReady || !db) return false;
        const cfg = window.PORTFOLIO_FIREBASE_CONFIG;
        try {
            const docSnap = await db.collection(cfg.collection || "portfolio").doc(cfg.document || "content").get();
            if (docSnap.exists) {
                mergeRemoteData(docSnap.data());
                renderAllDynamicSections();
                return true;
            }
        } catch (err) {
            console.warn("Could not load remote portfolio data from Firestore (using built-in defaults):", err.message || err);
        }
        return false;
    }

    async function saveToFirestore(updatedData) {
        if (!firebaseReady || !db || !auth) {
            throw new Error("Firebase is not configured yet. Update js/firebase-config.js first.");
        }
        if (!auth.currentUser) {
            throw new Error("You must be signed in as admin to publish changes.");
        }
        const cfg = window.PORTFOLIO_FIREBASE_CONFIG;
        const payload = {
            home: updatedData.home || DEFAULT_DATA.home,
            about: updatedData.about || DEFAULT_DATA.about,
            skills: updatedData.skills || [],
            journey: updatedData.journey || [],
            projectCategories: updatedData.projectCategories || DEFAULT_DATA.projectCategories,
            projects: updatedData.projects || [],
            certificates: updatedData.certificates || [],
            resume: updatedData.resume || DEFAULT_DATA.resume,
            updatedAt: new Date().toISOString()
        };

        // Guard against Firestore 1 MB single-document limit
        const approxBytes = new Blob([JSON.stringify(payload)]).size;
        if (approxBytes > 980000) {
            throw new Error(`Total data is ${(approxBytes / 1024).toFixed(0)} KB (Firestore limit is ~1000 KB). Use a smaller/compressed PDF or image, or link an external URL.`);
        }

        await db.collection(cfg.collection || "portfolio").doc(cfg.document || "content").set(payload);
        currentData = deepClone(payload);
        renderAllDynamicSections();
        return true;
    }

    initFirebaseIfConfigured();

    window.PORTFOLIO_STORE = {
        escapeHtml,
        deepClone,
        getDefaultData: () => deepClone(DEFAULT_DATA),
        getData: () => deepClone(currentData),
        setLocalData: (newData) => {
            mergeRemoteData(newData);
            renderAllDynamicSections();
        },
        isFirebaseReady: () => firebaseReady,
        getAuth: () => auth,
        getDb: () => db,
        loadFromFirestore,
        saveToFirestore,
        renderAllDynamicSections
    };
})();
