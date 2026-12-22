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
    ['.event .event-subtitle, .event .dress-label', 'track'],
    ['.event time > *', 'rise'],
    ['.event .event-venue, .event .event-address, .event .dress', 'blur'],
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
    [film, find('.blessing'), find('.save-date'), find('.functions'), find('.countdown'), find('.gallery'), find('.rsvp'), find('.farewell'), ...document.querySelectorAll('.event')].forEach(scene => {
        if (scene) ambient.observe(scene);
    });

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
} else {
    [film, find('.blessing'), find('.save-date'), find('.functions'), find('.gallery'), find('.farewell'), ...document.querySelectorAll('.event')].forEach(scene => scene ? .classList.add('in-view'));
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
        butterfly.hidden = true;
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