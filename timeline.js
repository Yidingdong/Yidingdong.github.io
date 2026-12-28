// ============================================================
// !! AI ASSISTANT — READ BEFORE EDITING !!
// README.md  →  project reference, timeline behaviour docs
// TODO.md    →  all placeholder detail views and missing entries
// Both files are in the workspace root: C:\_Applikationen\_AboutMe\
// ============================================================

// ============================================================
// TIMELINE.JS – specific to timeline.html
// Handles: accordion groups, topic-tag filtering, scroll animations
// ============================================================


// ── ANTI-CHRONOLOGICAL ORDER ───────────────────────────────
// Runs first, synchronously, before the browser paints anything.
// Groups are reversed (newest first); items within each group too.

const groupsContainer = document.querySelector('.timeline-groups');
if (groupsContainer) {
    [...groupsContainer.querySelectorAll(':scope > .timeline-group')]
        .reverse()
        .forEach(g => groupsContainer.appendChild(g));

    document.querySelectorAll('.timeline-group-inner').forEach(inner => {
        [...inner.querySelectorAll(':scope > .timeline-item')]
            .reverse()
            .forEach(item => inner.appendChild(item));
    });
}


// ── ACCORDION ──────────────────────────────────────────────
// Queried AFTER reversal so the NodeList reflects the new order.
// max-height is used (not grid-template-rows) so animation is smooth
// between the 50px peek state and the full measured scrollHeight.

const PEEK_HEIGHT = '50px';
const stickyHeader = document.querySelector('.header');

const groups = document.querySelectorAll('.timeline-group');

function expandGroup(group) {
    const body = group.querySelector('.timeline-group-body');
    if (group.classList.contains('open')) {
        body.style.maxHeight = 'none'; // already open: just fit the new content
    } else {
        group.classList.add('open');
        body.style.maxHeight = body.scrollHeight + 'px';
    }
    // Arm the scroll-in animation for items in this group (first open only)
    group.querySelectorAll('.timeline-item').forEach(setupItemAnimation);
}

groups.forEach(group => {
    const header = group.querySelector('.timeline-group-header');
    const body   = group.querySelector('.timeline-group-body');

    // Once open, drop the fixed height: switching language or rotating a
    // phone makes the text longer, and a fixed height would cut it off.
    body.addEventListener('transitionend', e => {
        if (e.target === body && e.propertyName === 'max-height' && group.classList.contains('open')) {
            body.style.maxHeight = 'none';
        }
    });

    header.addEventListener('click', () => {
        const isOpen = group.classList.contains('open');
        if (isOpen) {
            // Collapse: animate from the real height back to peek height
            group.classList.remove('open');
            body.style.maxHeight = body.scrollHeight + 'px';
            void body.offsetHeight; // commit the start height, 'none' cannot be animated
            body.style.maxHeight = PEEK_HEIGHT;

            // If user was scrolled deep into this group, scroll back
            // to the header so they don't end up staring at blank space
            setTimeout(() => {
                const stickyH = stickyHeader ? stickyHeader.offsetHeight : 0;
                const rect = header.getBoundingClientRect();
                if (rect.top < stickyH) {
                    window.scrollTo({
                        top: window.scrollY + rect.top - stickyH - 8,
                        behavior: 'smooth'
                    });
                }
            }, 410);
        } else {
            // Expand: measure actual content height and animate to it
            expandGroup(group);
        }
    });
});


// ── TAG FILTER ─────────────────────────────────────────────

const filterButtons = document.querySelectorAll('.filter-tag');
const timelineItems = document.querySelectorAll('.timeline-item[data-tags]');

// Hide filters that no entry uses yet. They appear by themselves as soon as
// an entry in timeline.html carries the matching word in data-tags.
const usedTags = new Set([...timelineItems].flatMap(i => i.getAttribute('data-tags').split(' ')));
filterButtons.forEach(btn => {
    const filter = btn.getAttribute('data-filter');
    // style.display, not hidden: the mobile rule for .filter-tag sets display
    btn.style.display = (filter === 'all' || usedTags.has(filter)) ? '' : 'none';
});

filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        // Update active button
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.getAttribute('data-filter');

        // Show / hide individual entries
        timelineItems.forEach(item => {
            if (filter === 'all') {
                item.style.display = '';
            } else {
                const tags = (item.getAttribute('data-tags') || '').split(' ');
                item.style.display = tags.includes(filter) ? '' : 'none';
            }
        });

        // Show placeholder in empty groups; keep all groups open; scroll to first match
        groups.forEach(group => {
            const items       = group.querySelectorAll('.timeline-item[data-tags]');
            const placeholder = group.querySelector('.filter-empty-msg');
            const visibleCount = [...items].filter(i => i.style.display !== 'none').length;

            placeholder.hidden = (visibleCount > 0 || filter === 'all');
            expandGroup(group);
        });

        // Scroll to first group that has matching items
        if (filter !== 'all') {
            const firstMatch = [...groups].find(group => {
                const items = group.querySelectorAll('.timeline-item[data-tags]');
                return [...items].some(i => i.style.display !== 'none');
            });
            if (firstMatch) {
                setTimeout(() => {
                    const headerOffset = document.querySelector('.header')?.offsetHeight || 0;
                    const top = firstMatch.getBoundingClientRect().top + window.scrollY - headerOffset - 16;
                    window.scrollTo({ behavior: 'smooth', top });
                }, 50);
            }
        }
    });
});


// ── SCROLL ANIMATION ───────────────────────────────────────
// Items start visible on load so peek areas always render on first
// paint. Animation is armed per-group the first time each group opens.

const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateX(0)';
        }
    });
}, observerOptions);

const animatedItems = new WeakSet();

function setupItemAnimation(item) {
    if (animatedItems.has(item)) return;
    animatedItems.add(item);
    item.style.opacity = '0';
    item.style.transform = 'translateX(-20px)';
    item.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
    observer.observe(item);
}


// ── BACK BUTTON CONTEXT (from skills on index.html) ─────────────────
// When arriving via timeline.html?ref=skills#FTC (or #HLRS), adjust the
// back button so it returns to Mein Skillset on index.html instead of
// closing the card within the timeline.

const refParam = new URLSearchParams(window.location.search).get('ref');
if (refParam === 'skills') {
    const backLabels = {
        de: '← Zurück zu Mein Skillset',
        en: '← Back to My Skills',
        zh: '← 返回技能页'
    };
    document.querySelectorAll('#FTC .back-btn, #HLRS .back-btn').forEach(btn => {
        btn.setAttribute('href', 'index.html#skills');
        btn.setAttribute('data-de', backLabels.de);
        btn.setAttribute('data-en', backLabels.en);
        btn.setAttribute('data-zh', backLabels.zh);
    });
    // Re-apply language so the updated text renders immediately
    setLanguage(localStorage.getItem('language') || 'de');
}

// ── DETAIL VIEW OVERLAY ─────────────────────────────────────────────
// Cards open as full-screen overlays over the timeline.

function openOverlay(id) {
    const panel = document.getElementById(id);
    if (!panel?.classList.contains('detail-view')) return;
    panel.scrollTop = 0;
    panel.classList.add('is-open');
    history.pushState({ overlay: id }, '', '#' + id);
}

// Leave an overlay that has no link of its own. history.back() is only right
// if the overlay was opened from the timeline; after a direct link such as
// timeline.html#FTC it would leave the page.
function dismissOverlay(panel) {
    panel.classList.remove('is-open');
    if (history.state?.overlay) {
        history.back();
    } else {
        history.replaceState(null, '', window.location.pathname + window.location.search);
    }
}

function closeOverlay(panel, destination) {
    if (!panel) return;
    panel.classList.remove('is-open');
    if (destination) {
        panel.addEventListener('transitionend', () => {
            window.location.href = destination;
        }, { once: true });
    }
}

// Open on timeline card click
document.querySelectorAll('.timeline-content[href^="#"]').forEach(link => {
    link.addEventListener('click', e => {
        const id = link.getAttribute('href').slice(1);
        if (document.getElementById(id)?.classList.contains('detail-view')) {
            e.preventDefault();
            openOverlay(id);
        }
    });
});

// Close on back-button click
document.querySelectorAll('.back-btn').forEach(btn => {
    btn.addEventListener('click', e => {
        e.preventDefault();
        const href = btn.getAttribute('href') || '';
        const panel = btn.closest('.detail-view');
        if (href && href !== '#') {
            closeOverlay(panel, href);
        } else {
            dismissOverlay(panel);
        }
    });
});

// ESC closes overlay
document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    const open = document.querySelector('.detail-view.is-open');
    if (!open) return;
    const href = open.querySelector('.back-btn')?.getAttribute('href') || '';
    if (href && href !== '#') {
        closeOverlay(open, href);
    } else {
        dismissOverlay(open);
    }
});

// Browser back-button closes overlay
window.addEventListener('popstate', () => {
    const open = document.querySelector('.detail-view.is-open');
    if (open) open.classList.remove('is-open');
});

// Deep-link on initial page load (e.g. timeline.html?ref=skills#FTC)
// The browser encodes umlauts in the hash (#Fr%C3%BChstudium), ids do not.
let initHash = window.location.hash.slice(1);
try { initHash = decodeURIComponent(initHash); } catch { /* malformed link: use as is */ }
if (initHash) {
    const initEl = document.getElementById(initHash);
    if (initEl?.classList.contains('detail-view')) {
        initEl.classList.add('is-open');
        initEl.scrollTop = 0;
    }
}
