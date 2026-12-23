'use strict';

const motionRoot = document.documentElement;
const motionToggle = find('#motion-toggle');
const petalField = find('.petal-field');

const petalPositions = [8, 90, 13, 84, 20, 78, 10];
petalPositions.forEach((edge, index) => {
    const petal = document.createElement('i');
    const period = 18 + index * 2;
    petal.style.setProperty('--left', edge + '%');
    petal.style.setProperty('--size', (8 + index % 4 * 2) + 'px');
    petal.style.setProperty('--period', period + 's');
    petal.style.setProperty('--phase', (-period * (index + .4) / petalPositions.length) + 's');
    petal.style.setProperty('--drift', (index % 2 ? -1 : 1) * (12 + index % 3 * 4) + 'px');
    petalField.append(petal);
});

/* Scroll reveals. Every element is watched on its own and arrives when it really comes into view,
   each kind with its own entrance (see premium.css): script titles are written, lines come out of a
   soft blur, small capitals track in, dividers unfurl, cards rise, buttons pop, the event art lands.
   Scrolling back up past an element resets it, so it plays again on the way down. */
const revealPlan = [
    ['.blessing .jhumars', 'drop'],
    ['.blessing-card', 'frame'],
    ['.blessing-card .invocation', 'glow'],
    ['.blessing-card .verse > span, .blessing-card .invitation-lines > span', 'blur'],
    ['.blessing-card .divider', 'unfurl'],
    ['.blessing-card .family-name', 'write'],
    ['#first-family, #second-family, #invitation-venue', 'blur'],
    ['.blessing-card .amp', 'bloom'],
    ['#invitation-date', 'rise'],
    ['.blessing-card .wedding-label', 'track'],
    // Save the date stays exactly as it was: plain rises
    ['.save-date > :not(.scratch-card)', 'rise'],
    ['.save-date .scratch-card', 'rise'],
    ['.functions > .eyebrow, .countdown > .eyebrow, .gallery > .eyebrow, .rsvp > .eyebrow, .thanks-copy > .eyebrow, .thanks-path > .eyebrow', 'track'],
    ['.functions > h2, .countdown > h2, .gallery > h2, .rsvp > h2, .thanks-copy > h2', 'write'],
    ['.thanks-copy .small-flourish', 'unfurl'],
    ['.event', 'frame'],
    ['.event .art-stage', 'art'],
    ['.event h3', 'write'],
    ['.event .event-subtitle', 'track'],
    ['.event time > *', 'rise'],
    ['.event .event-venue, .event .event-address', 'blur'],
    ['.event .map', 'pop'],
    ['.countdown .clock', 'zoom'],
    ['.countdown .clock > span', 'flip'],
    ['#count-note', 'blur'],
    ['.gallery .current-photo', 'zoom'],
    ['#photo-caption', 'blur'],
    ['.gallery .thumbs > button', 'pop'],
    ['.rsvp form', 'zoom'],
    ['.rsvp form > p:first-child, .rsvp form > label, .rsvp form > input, .rsvp form > textarea:not([hidden]), .rsvp legend, .rsvp .presence, #guest-count > label, .stepper', 'rise'],
    ['.rsvp .action', 'pop'],
    ['.thanks-lines > span, .thanks-copy .signoff, #hashtag', 'blur'],
    ['.thanks-copy .thanks-names', 'write'],
    ['#wish', 'pop'],
    ['#wish-note', 'blur'],
    ['.garden-panorama', 'dawn']
];

const revealNodes = new Set();

function playReveal(node, delay) {
    node.style.setProperty('--stagger', delay + 'ms');
    node.classList.add('revealing');
}

function resetReveal(node) {
    node.classList.remove('revealing');
}

if ('IntersectionObserver' in window) {
    // Arrive a little above the bottom edge, so the effect is seen, not finished off-screen.
    const arrive = new IntersectionObserver(entries => {
        if (motionIsOff()) return;
        const incoming = entries.filter(e => e.isIntersecting && !e.target.classList.contains('revealing'))
            .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top || a.boundingClientRect.left - b.boundingClientRect.left);
        incoming.forEach((entry, index) => playReveal(entry.target, Math.min(index, 6) * 110));
    }, {
        rootMargin: '0px 0px -9% 0px',
        threshold: 0
    });
    // Reset only once the element has gone fully below the screen again.
    const depart = new IntersectionObserver(entries => {
        for (const {
                target,
                isIntersecting,
                boundingClientRect
            } of entries) {
            if (!isIntersecting && boundingClientRect.top > innerHeight) resetReveal(target);
        }
    }, {
        threshold: 0
    });
    for (const [selector, mode] of revealPlan) {
        document.querySelectorAll(selector).forEach(node => {
            if (revealNodes.has(node)) return;
            revealNodes.add(node);
            node.dataset.reveal = mode;
            arrive.observe(node);
            depart.observe(node);
        });
    }
    const ambient = new IntersectionObserver(entries => {
        for (const {
                target,
                isIntersecting
            } of entries) target.classList.toggle('in-view', isIntersecting);
    }, {
        rootMargin: '60px'
    });
    const ambientScenes = [film, find('.blessing'), find('.save-date'), find('.functions'), find('.countdown'), find('.gallery'), find('.rsvp'), find('.farewell'), ...document.querySelectorAll('.event')].filter(Boolean);
    ambientScenes.forEach(scene => ambient.observe(scene));

    // A gentle parallax: the chandeliers hang back a little as the invitation scrolls past them.
    const jhumars = find('.blessing .jhumars');
    let parallaxFrame = 0;
    const parallax = () => {
        parallaxFrame = 0;
        if (!jhumars || motionIsOff()) return;
        const box = find('.blessing').getBoundingClientRect();
        if (box.bottom < 0 || box.top > innerHeight) return;
        jhumars.style.translate = '0 ' + Math.max(-40, Math.min(60, -box.top * .12)).toFixed(1) + 'px';
    };
    addEventListener('scroll', () => {
        if (!parallaxFrame) parallaxFrame = requestAnimationFrame(parallax);
    }, {
        passive: true
    });

    window.__syncScrollEffects = () => {
        if (jhumars && !motionIsOff()) parallax();
        const vh = window.innerHeight || document.documentElement.clientHeight;
        for (const scene of ambientScenes) {
            const r = scene.getBoundingClientRect();
            const inView = r.bottom >= -60 && r.top <= vh + 60;
            scene.classList.toggle('in-view', inView);
        }
        if (motionIsOff()) return;
        const incoming = [];
        revealNodes.forEach(node => {
            const r = node.getBoundingClientRect();
            if (r.top > vh + 40) {
                if (node.classList.contains('revealing')) resetReveal(node);
            } else if (r.bottom > 0 && r.top <= vh * 0.94 && !node.classList.contains('revealing')) {
                incoming.push({ node, top: r.top, left: r.left });
            }
        });
        if (incoming.length) {
            incoming.sort((a, b) => a.top - b.top || a.left - b.left);
            incoming.forEach((item, index) => playReveal(item.node, Math.min(index, 6) * 110));
        }
    };
} else {
    [film, find('.blessing'), find('.save-date'), find('.functions'), find('.gallery'), find('.farewell'), ...document.querySelectorAll('.event')].forEach(scene => scene?.classList.add('in-view'));
}

function refreshMotionControls() {
    const paused = motionIsOff();
    const opened = film.dataset.state === 'open';
    motionRoot.classList.toggle('invitation-open', opened);
    motionRoot.classList.toggle('reveal-ready', !paused && 'IntersectionObserver' in window);
    motionToggle.hidden = !opened;
    motionToggle.setAttribute('aria-label', paused ? 'Resume animations' : 'Pause animations');
    motionToggle.title = paused ? 'Resume animations' : 'Pause animations';
    motionToggle.firstElementChild.textContent = paused ? '▶' : '❚❚';
}

function refreshMotion() {
    if (motionIsOff()) {
        document.querySelectorAll('.revealing').forEach(node => node.classList.remove('revealing'));
        if (butterfly) butterfly.hidden = true;
        [...countdownValues, photo].forEach(node => node.getAnimations().forEach(animation => animation.cancel()));
    }
    refreshMotionControls();
}

motionToggle.addEventListener('click', () => {
    motionRoot.classList.toggle('motion-paused');
    refreshMotion();
});
document.addEventListener('visibilitychange', () => {
    motionRoot.classList.toggle('backgrounded', document.hidden);
});
film.addEventListener('invitation:opened', refreshMotionControls);
film.addEventListener('invitation:closed', refreshMotionControls);
refreshMotion();

/* Slow-motion Auto-Scroll (ON / OFF) */
const autoScrollToggle = find('#auto-scroll-toggle');
if (autoScrollToggle) {
    const AUTO_SCROLL_PX_PER_SEC = 42;
    const AUTO_SCROLL_OPEN_DELAY_MS = 1500;
    let autoScrollEnabled = true;
    let autoScrolling = false;
    let autoScrollRaf = 0;
    let autoScrollDelayTimer = 0;
    let lastTick = 0;
    let virtualY = 0;

    function updateAutoScrollUI() {
        const active = autoScrollEnabled || autoScrolling;
        autoScrollToggle.setAttribute('aria-pressed', String(active));
        autoScrollToggle.setAttribute('aria-label', active ? 'Auto-scroll ON' : 'Auto-scroll OFF');
        autoScrollToggle.classList.toggle('is-on', active);
        const stateNode = autoScrollToggle.querySelector('b');
        if (stateNode) stateNode.textContent = active ? 'ON' : 'OFF';
    }

    function cancelAutoScrollLoop() {
        if (autoScrollDelayTimer) {
            clearTimeout(autoScrollDelayTimer);
            autoScrollDelayTimer = 0;
        }
        if (autoScrollRaf) {
            cancelAnimationFrame(autoScrollRaf);
            autoScrollRaf = 0;
        }
        autoScrolling = false;
        lastTick = 0;
    }

    function stopAutoScroll() {
        if (!autoScrollEnabled && !autoScrolling && !autoScrollRaf && !autoScrollDelayTimer) return;
        autoScrollEnabled = false;
        cancelAutoScrollLoop();
        updateAutoScrollUI();
    }

    function stepAutoScroll(now) {
        if (!autoScrolling) return;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        if (maxScroll <= 0 || window.scrollY >= maxScroll - 2) {
            stopAutoScroll();
            return;
        }
        if (!lastTick) {
            lastTick = now;
            virtualY = window.scrollY;
        }
        const dt = Math.min(now - lastTick, 64);
        lastTick = now;
        virtualY = Math.min(maxScroll, virtualY + (AUTO_SCROLL_PX_PER_SEC * dt) / 1000);
        window.scrollTo({
            top: virtualY,
            behavior: 'instant'
        });
        if (window.__syncScrollEffects) window.__syncScrollEffects();
        if (virtualY >= maxScroll - 1) {
            stopAutoScroll();
            return;
        }
        autoScrollRaf = requestAnimationFrame(stepAutoScroll);
    }

    function beginAutoScrollLoop() {
        if (!autoScrollEnabled || film.dataset.state !== 'open' || document.hidden) return;
        const maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
        if (maxScroll <= 0) return;
        if (window.scrollY >= maxScroll - 2) {
            window.scrollTo({
                top: 0,
                behavior: 'instant'
            });
        }
        autoScrolling = true;
        lastTick = 0;
        virtualY = window.scrollY;
        updateAutoScrollUI();
        if (window.__syncScrollEffects) window.__syncScrollEffects();
        autoScrollRaf = requestAnimationFrame(stepAutoScroll);
    }

    function startAutoScroll(delayMs = 0) {
        cancelAutoScrollLoop();
        autoScrollEnabled = true;
        updateAutoScrollUI();
        if (delayMs > 0) {
            autoScrollDelayTimer = setTimeout(() => {
                autoScrollDelayTimer = 0;
                beginAutoScrollLoop();
            }, delayMs);
        } else {
            beginAutoScrollLoop();
        }
    }

    autoScrollToggle.addEventListener('click', () => {
        if (autoScrollEnabled || autoScrolling) stopAutoScroll();
        else startAutoScroll(0);
    });

    const interruptEvents = ['wheel', 'touchstart'];
    interruptEvents.forEach(type => {
        window.addEventListener(type, event => {
            if (event.target && autoScrollToggle.contains(event.target)) return;
            if (autoScrollEnabled || autoScrolling || autoScrollDelayTimer) stopAutoScroll();
        }, {
            passive: true
        });
    });

    window.addEventListener('keydown', event => {
        if (!autoScrollEnabled && !autoScrolling && !autoScrollDelayTimer) return;
        const tag = event.target && event.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT' || tag === 'BUTTON') return;
        if (['ArrowUp', 'ArrowDown', 'PageUp', 'PageDown', 'Home', 'End', ' '].includes(event.key)) {
            stopAutoScroll();
        }
    });

    document.addEventListener('visibilitychange', () => {
        if (document.hidden) {
            cancelAutoScrollLoop();
        } else if (autoScrollEnabled && film.dataset.state === 'open') {
            beginAutoScrollLoop();
        }
    });
    film.addEventListener('invitation:opened', () => {
        if (autoScrollEnabled) startAutoScroll(AUTO_SCROLL_OPEN_DELAY_MS);
    });
    film.addEventListener('invitation:closed', cancelAutoScrollLoop);
    updateAutoScrollUI();
    if (film.dataset.state === 'open' && autoScrollEnabled) {
        startAutoScroll(AUTO_SCROLL_OPEN_DELAY_MS);
    }
}