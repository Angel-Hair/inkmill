// inkmill site search — Fuse.js-powered fuzzy search with Chinese support
(function () {
    var FUSE_URL = 'https://cdn.jsdelivr.net/npm/fuse.js@7.5.0/dist/fuse.min.mjs';
    var overlay, panel, input, resultsList;
    var fuse = null;
    var fusePromise = null;
    var debounceTimer = null;

    function init() {
        overlay = document.querySelector('.search-overlay');
        panel = document.querySelector('.search-panel');
        input = document.getElementById('search-input');
        resultsList = document.querySelector('.search-results');
        if (!overlay || !input) return;

        // Init Fuse on first interaction
        input.addEventListener('focus', initFuse, { once: true });

        // Debounced search on input
        input.addEventListener('input', function () {
            clearTimeout(debounceTimer);
            var query = this.value.trim();
            if (!query) {
                resultsList.innerHTML = '';
                return;
            }
            debounceTimer = setTimeout(function () { doSearch(query); }, 200);
        });

        // Close: click overlay background
        overlay.addEventListener('click', function (e) {
            if (e.target === overlay) closePanel();
        });

        // Close: Escape key
        document.addEventListener('keydown', function (e) {
            if (e.key === 'Escape' && overlay.classList.contains('active')) closePanel();
        });

        // Search toggle buttons (desktop + mobile)
        var searchBtns = document.querySelectorAll('.search-toggle');
        for (var i = 0; i < searchBtns.length; i++) {
            searchBtns[i].addEventListener('click', openPanel);
        }

        // Close button in panel header
        var closeBtn = document.querySelector('.search-close');
        if (closeBtn) {
            closeBtn.addEventListener('click', closePanel);
        }
    }

    function loadFuse() {
        if (fuse) return Promise.resolve(fuse);
        if (!fusePromise) {
            fusePromise = import(FUSE_URL).then(function (module) {
                if (!window.searchIndex) {
                    throw new Error('Search index unavailable');
                }
                fuse = new module.default(window.searchIndex, {
                    keys: [
                        { name: 'title', weight: 2 },
                        { name: 'body', weight: 1 }
                    ],
                    threshold: 0.4,
                    ignoreLocation: true,
                    includeMatches: true,
                    minMatchCharLength: 1
                });
                return fuse;
            }).catch(function (error) {
                fusePromise = null;
                console.error('Search initialization failed:', error);
                throw error;
            });
        }
        return fusePromise;
    }

    function initFuse() {
        return loadFuse().catch(function () {});
    }

    function openPanel() {
        initFuse();
        overlay.style.display = 'flex';
        // Force reflow so CSS transition fires
        overlay.offsetHeight;
        overlay.classList.add('active');
        document.body.style.overflow = 'hidden';
        setTimeout(function () { input.focus(); }, 150);
    }

    function closePanel() {
        overlay.classList.remove('active');
        document.body.style.overflow = '';
        setTimeout(function () {
            overlay.style.display = 'none';
            input.value = '';
            resultsList.innerHTML = '';
        }, 200);
    }

    function doSearch(query) {
        loadFuse().then(function () {
            if (input.value.trim() !== query) return;
            renderResults(query);
        }).catch(function () {
            if (input.value.trim() !== query) return;
            resultsList.innerHTML = '<div class="search-empty">Search unavailable</div>';
        });
    }

    function renderResults(query) {
        var results = fuse.search(query, { limit: 8 });
        if (results.length === 0) {
            resultsList.innerHTML = '<div class="search-empty">No results found</div>';
            return;
        }
        var html = '';
        for (var i = 0; i < results.length; i++) {
            var r = results[i];
            var item = r.item;
            var titleHtml = highlightText(item.title, getIndices(r.matches, 'title'));
            var snippet = getSnippet(item.body, r.matches, query);
            html += '<a class="search-result-item" href="' + esc(item.url) + '">' +
                '<div class="search-result-title">' + titleHtml + '</div>' +
                '<div class="search-result-snippet">' + snippet + '</div>' +
                '</a>';
        }
        resultsList.innerHTML = html;
    }

    // ── Helpers ────────────────────────────────────────────────

    function getIndices(matches, key) {
        if (!matches) return null;
        for (var i = 0; i < matches.length; i++) {
            if (matches[i].key === key) return matches[i].indices;
        }
        return null;
    }

    function highlightText(text, indices) {
        if (!indices || indices.length === 0) return esc(text);
        var out = '';
        var last = 0;
        for (var i = 0; i < indices.length; i++) {
            var s = indices[i][0];
            var e = indices[i][1];
            if (s > last) out += esc(text.slice(last, s));
            out += '<mark>' + esc(text.slice(s, e + 1)) + '</mark>';
            last = e + 1;
        }
        out += esc(text.slice(last));
        return out;
    }

    function getSnippet(body, matches, fallbackQuery) {
        var idx = -1;
        if (matches) {
            for (var i = 0; i < matches.length; i++) {
                if (matches[i].key === 'body' && matches[i].indices.length > 0) {
                    idx = matches[i].indices[0][0];
                    break;
                }
            }
        }
        if (idx === -1) {
            var pos = body.toLowerCase().indexOf(fallbackQuery.toLowerCase());
            idx = pos === -1 ? 0 : pos;
        }
        var start = Math.max(0, idx - 40);
        var end = Math.min(body.length, idx + 80);
        var snip = body.slice(start, end);
        if (start > 0) snip = '\u2026' + snip;
        if (end < body.length) snip += '\u2026';
        return esc(snip);
    }

    function esc(s) {
        var d = document.createElement('div');
        d.appendChild(document.createTextNode(s));
        return d.innerHTML;
    }

    // ── Boot ───────────────────────────────────────────────────
    if (document.readyState === 'complete' || document.readyState === 'interactive') {
        init();
    } else {
        document.addEventListener('DOMContentLoaded', init);
    }
})();
