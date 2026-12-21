// Theme toggle for inkmill Zola theme

(function() {
    // Detect saved theme or system preference
    function getPreferredTheme() {
        const saved = localStorage.getItem('theme');
        if (saved === 'dark' || saved === 'light') {
            return saved;
        }
        return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    }

    function updateThemeToggles(theme) {
        document.querySelectorAll('.theme-toggle').forEach(function(toggle) {
            toggle.textContent = theme === 'dark' ? '☾' : '☀';
        });
    }

    function applyTheme(theme) {
        document.documentElement.setAttribute('data-theme', theme);
        updateThemeToggles(theme);
        localStorage.setItem('theme', theme);

        // Update Giallo syntax highlighting CSS
        const gialloLink = document.querySelector('link[href*="giallo-"]');
        if (gialloLink) {
            gialloLink.href = gialloLink.href.replace(/giallo-(?:light|dark)\.css/, 'giallo-' + theme + '.css');
        }

        // Update Giscus theme
        const giscusFrame = document.querySelector('iframe.giscus-frame');
        if (giscusFrame) {
            const giscusTheme = theme === 'dark' ? 'dark' : 'light';
            giscusFrame.contentWindow.postMessage(
                { giscus: { setConfig: { theme: giscusTheme } } },
                'https://giscus.app'
            );
        }

        // Update ECharts theme (v6 setTheme API)
        if (window.__echartsInstances && window.__echartsInstances.length) {
            const echartsTheme = theme === 'dark' ? 'dark' : 'default';
            const bgColor = theme === 'dark'
                ? getComputedStyle(document.documentElement).getPropertyValue('--bg-color').trim()
                : 'transparent';
            window.__echartsInstances.forEach(function(chart) {
                try { chart.setTheme(echartsTheme); } catch (e) {}
                try { chart.setOption({ backgroundColor: bgColor }, false); } catch (e) {}
            });
        }

        // Update Mermaid diagrams theme
        if (window.__mermaidRerender) {
            try { window.__mermaidRerender(theme); } catch (e) {}
        }
    }

    // Apply on load — head inline script already set it, but ensure toggle sync
    const theme = document.documentElement.getAttribute('data-theme') || getPreferredTheme();
    updateThemeToggles(theme);

    // Toggle on click
    function bindThemeToggles() {
        document.querySelectorAll('.theme-toggle').forEach(function(toggle) {
            toggle.addEventListener('click', function() {
                const current = document.documentElement.getAttribute('data-theme');
                const next = current === 'dark' ? 'light' : 'dark';
                applyTheme(next);
            });
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', bindThemeToggles);
    } else {
        bindThemeToggles();
    }

    // Listen for system preference changes
    window.matchMedia('(prefers-color-scheme: dark)').addEventListener('change', function(e) {
        if (!localStorage.getItem('theme')) {
            applyTheme(e.matches ? 'dark' : 'light');
        }
    });
})();
