// js/projectStorage.js

function loadProjects() {
    try {
        const raw = localStorage.getItem('portfolio_projects');
        if (!raw) return initializeDefaultProjects();
        const data = JSON.parse(raw);
        if (!data.version) return migrateProjectData(data);
        return data;
    } catch (err) {
        console.error('[Projects] Load failed:', err);
        return initializeDefaultProjects();
    }
}

function saveProjects(data) {
    try {
        data.lastUpdated = Date.now();
        localStorage.setItem('portfolio_projects', JSON.stringify(data));
        return true;
    } catch (err) {
        if (err.name === 'QuotaExceededError') {
            if (window.showToast) {
                window.showToast({
                    icon: '⚠️',
                    title: 'Storage full',
                    message: 'Remove some project thumbnails to free space.'
                });
            }
        }
        return false;
    }
}

function generateId(prefix) {
    return prefix + '_' + Date.now() + '_' + Math.random().toString(36).slice(2, 7);
}

function initializeDefaultProjects() {
    // If portfolioData doesn't exist, provide a fallback empty state
    const defaultProjects = window.portfolioData ? window.portfolioData.projects : [];
    
    const data = {
        folders: [
            {
                id: 'folder_default',
                name: 'All Projects',
                icon: '📁',
                color: '#0078D4',
                createdAt: Date.now(),
                projectIds: []
            }
        ],
        projects: defaultProjects.map(p => ({
            ...p,
            id: p.id || generateId('proj'),
            folderId: 'folder_default',
            createdAt: Date.now(),
            updatedAt: Date.now()
        })),
        version: 1,
        lastUpdated: Date.now()
    };
    
    data.folders[0].projectIds = data.projects.map(p => p.id);
    saveProjects(data);
    return data;
}

function migrateProjectData(data) {
    // Basic migration if needed in the future
    data.version = 1;
    saveProjects(data);
    return data;
}

window.projectStorage = {
    loadProjects, saveProjects, generateId, initializeDefaultProjects, migrateProjectData
};
