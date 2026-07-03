const portfolioData = {
    name: "Odeiran Blosson T.",
    title: "Frontend Developer",
    bio: "I build pixel-perfect, engaging, and accessible digital experiences. I am passionate about modern web technologies and building products that users love.",
    avatar: "https://ui-avatars.com/api/?name=Odeiran+Blosson+T.&background=0078D4&color=fff&size=150",
    skills: [
        { category: "Frontend", items: [ { name: "HTML5", level: 95 }, { name: "CSS", level: 85 }, { name: "JavaScript", level: 80 } ] },
        { category: "Tools", items: [ { name: "Git", level: 90 } ] }
    ],
    experience: [
        { company: "Tech Solutions Inc.", role: "Frontend Engineer", period: "2023 - Present", description: "Lead developer for the core SaaS platform frontend, increasing performance by 40% and ensuring cross-browser compatibility.", techUsed: ["HTML5", "CSS3", "JavaScript"] },
        { company: "Creative Agency", role: "Web Developer", period: "2020 - 2023", description: "Built custom interactive websites for diverse clients, focusing on animations and responsive design.", techUsed: ["JavaScript", "CSS3", "GSAP"] }
    ],
    education: [
        { school: "Ladoke Akintola University of Technology (LAUTECH)", degree: "B.S. Computer Science", year: "Present", honors: "" },
        { school: "SQI College of ICT", degree: "Software Engineering", year: "Present", honors: "" }
    ],
    projects: [
        { id: "proj-1", name: "E-Commerce Dashboard", description: "A comprehensive admin dashboard frontend for managing online stores, featuring live sales charts and inventory management UI.", tech: ["HTML5", "CSS3", "Chart.js"], thumbnail: "https://images.unsplash.com/photo-1551288049-bebda4e38f71?auto=format&fit=crop&w=400&q=80", github: "#", demo: "#", category: "Web" },
        { id: "proj-2", name: "Weather App", description: "A minimal, highly accurate weather forecast application utilizing a global weather API.", tech: ["JavaScript", "API", "CSS"], thumbnail: "https://images.unsplash.com/photo-1561484930-998b6a7b22e8?auto=format&fit=crop&w=400&q=80", github: "#", demo: "#", category: "Mobile" },
        { id: "proj-3", name: "Dev Portfolio Shell", description: "An interactive Windows 11-themed web portfolio built entirely with vanilla technologies.", tech: ["HTML", "CSS", "Vanilla JS"], thumbnail: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=400&q=80", github: "#", demo: "#", category: "Open Source" }
    ],
    gallery: [
        { src: "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=800&q=80", caption: "Workspace Setup" },
        { src: "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=800&q=80", caption: "Code Structure" },
        { src: "https://images.unsplash.com/photo-1522199755839-a2bacb67c546?auto=format&fit=crop&w=800&q=80", caption: "Brainstorming Session" }
    ],
    blog: [
        { title: "Why Vanilla JS Still Matters in 2026", date: "May 10, 2026", content: "# Why Vanilla JS Still Matters\n\nFrameworks come and go, but the core language remains. Understanding the DOM, native events, and modern Javascript APIs (like fetch, modules, and custom elements) is crucial for any developer.\n\n### Performance\nWithout the overhead of a framework, your code can run incredibly fast.\n\n### Stability\nYour code won't break when a library updates to a new major version." },
        { title: "Building a Window Manager from Scratch", date: "April 22, 2026", content: "# Building a Window Manager\n\nCreating a custom window manager for a web application involves careful handling of *mousedown*, *mousemove*, and *mouseup* events to simulate dragging and resizing. Snap features require calculating the window's position relative to the viewport boundaries." }
    ],
    contact: {
        email: "john.doe@example.com",
        github: "https://github.com/flourishfaith26",
        linkedin: "https://linkedin.com/",
        twitter: "https://twitter.com/"
    }
};

window.portfolioData = portfolioData;

// Profile persistence: load saved profile from localStorage and expose save API
(function() {
    const STORAGE_KEY = 'portfolio_profile';

    function loadProfile() {
        try {
            const raw = localStorage.getItem(STORAGE_KEY);
            if (!raw) {
                window.portfolioData = portfolioData;
                return portfolioData;
            }
            const saved = JSON.parse(raw);
            // Shallow merge top-level, but merge contact specifically
            const merged = { ...portfolioData, ...saved };
            merged.contact = { ...portfolioData.contact, ...(saved.contact || {}) };
            // For arrays/objects like skills, experience, projects, prefer saved if provided
            ['skills','experience','education','projects','gallery','blog'].forEach(k => {
                if (saved[k]) merged[k] = saved[k];
            });
            window.portfolioData = merged;
            return merged;
        } catch (e) {
            console.error('[Profile] Failed to load saved profile', e);
            window.portfolioData = portfolioData;
            return portfolioData;
        }
    }

    function saveProfile(data) {
        try {
            // store all overrides including blog so notes survive page reloads
            const toSave = {
                name: data.name,
                title: data.title,
                bio: data.bio,
                avatar: data.avatar,
                contact: data.contact,
                skills: data.skills,
                experience: data.experience,
                education: data.education,
                projects: data.projects,
                gallery: data.gallery,
                blog: data.blog
            };
            localStorage.setItem(STORAGE_KEY, JSON.stringify(toSave));
            window.portfolioData = { ...window.portfolioData, ...data };
            return true;
        } catch (e) {
            console.error('[Profile] Failed to save profile', e);
            return false;
        }
    }

    window.portfolioStorage = { loadProfile, saveProfile };

    // Auto-load saved profile on script load
    loadProfile();
})();
