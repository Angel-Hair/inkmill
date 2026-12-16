// Image lightbox — click to zoom, scroll to scale, ESC/click to close
(function() {
    var overlay = null;
    var img = null;
    var scale = 1;
    var isDragging = false;
    var startX, startY, scrollX, scrollY;

    function createOverlay() {
        if (overlay) return;
        overlay = document.createElement('div');
        overlay.className = 'lightbox-overlay';
        overlay.innerHTML = '<div class="lightbox-close">&times;</div>';
        overlay.addEventListener('click', function(e) {
            if (e.target === overlay || e.target.classList.contains('lightbox-close')) {
                closeLightbox();
            }
        });
        // Keyboard
        overlay.tabIndex = 0;
        overlay.addEventListener('keydown', function(e) {
            if (e.key === 'Escape') closeLightbox();
        });
        document.body.appendChild(overlay);
    }

    function openLightbox(src) {
        createOverlay();
        if (img) {
            overlay.removeChild(img);
        }
        img = document.createElement('img');
        img.src = src;
        img.className = 'lightbox-image';
        scale = 1;
        img.style.transform = 'scale(1)';
        img.style.cursor = 'zoom-in';
        overlay.appendChild(img);
        overlay.style.display = 'flex';
        overlay.focus();
        document.body.style.overflow = 'hidden';

        // Scroll to zoom
        img.addEventListener('wheel', function(e) {
            e.preventDefault();
            var delta = e.deltaY > 0 ? -0.1 : 0.1;
            scale = Math.max(0.3, Math.min(5, scale + delta));
            img.style.transform = 'scale(' + scale + ')';
            img.style.cursor = scale > 1.2 ? 'grab' : 'zoom-in';
        }, { passive: false });
    }

    function closeLightbox() {
        if (overlay) {
            overlay.style.display = 'none';
            document.body.style.overflow = '';
        }
    }

    // Delegate click on all content images
    document.addEventListener('click', function(e) {
        var target = e.target;
        if (target.tagName === 'IMG' && !target.closest('.lightbox-overlay') && !target.closest('header') && !target.closest('nav')) {
            openLightbox(target.src);
        }
    });

    // Also listen for dynamically added content
    document.addEventListener('DOMContentLoaded', function() {
        // lightbox ready
    });
})();
