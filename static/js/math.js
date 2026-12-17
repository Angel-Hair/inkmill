// Render only formulas explicitly wrapped by the inkmill.math component.
(function () {
    function renderMath() {
        if (!window.katex) return;

        document.querySelectorAll('.inkmill-math').forEach(function (el) {
            if (el.getAttribute('data-rendered') === 'true') return;

            var tex = el.textContent;
            if (!tex || !tex.trim()) return;

            try {
                window.katex.render(tex, el, {
                    displayMode: el.getAttribute('data-display') === 'true',
                    throwOnError: false
                });
                el.setAttribute('data-rendered', 'true');
            } catch (error) {
                console.error('KaTeX render error:', error);
            }
        });
    }

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', renderMath);
    } else {
        renderMath();
    }

    window.__inkmillRenderMath = renderMath;
})();
