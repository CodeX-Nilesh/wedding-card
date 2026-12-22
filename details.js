'use strict';

// The reference has distinctive hand-lettering. Keep the underlying text for
// assistive technology and use the bundled font for any customized name.
function lettering(node, expected, asset, width, ratio) {
    if (!node || node.textContent.trim() !== expected) return;
    node.classList.add('ink-mark');
    node.style.setProperty('--ink-url', 'url("assets/lettering/' + asset + '.png?v=4")');
    node.style.setProperty('--ink-width', width);
    node.style.setProperty('--ink-ratio', ratio);
}
for (const [selector, name, asset, width, ratio] of [
        ['#cover-first', 'Vihaan', 'vihaan', '52cqw', '299/106'],
        ['#cover-second', 'Anaya', 'anaya', '42.5cqw', '243/122'],
        ['#first-name', 'Vihaan', 'vihaan', '39cqw', '299/106'],
        ['#second-name', 'Anaya', 'anaya', '32cqw', '243/122'],
        ['#save-title', 'Scratch to Reveal', 'scratch', '79cqw', '243/40'],
        ['#count-title', 'Our Forever', 'forever', '55cqw', '161/36'],
        ['#gallery-title', 'Our Moments', 'moments', '60cqw', '185/38'],
        ['#rsvp-title', 'Will You Join Us?', 'join', '77cqw', '237/44'],
        ['.thanks-copy h2', 'Thank You', 'thanks', '52cqw', '168/46']
    ]) lettering(find(selector), name, asset, width, ratio);
find('#cover-first').style.setProperty('--sprite', 'url("assets/lettering/vihaan-writing.png")');
find('#cover-second').style.setProperty('--sprite', 'url("assets/lettering/anaya-writing.png")');

const ceremonyLetters = {
    haldi: ['Haldi', '30cqw', '88/37'],
    mehendi: ['Mehendi', '36cqw', '107/33'],
    sangeet: ['Sangeet', '32cqw', '93/42'],
    wedding: ['Wedding', '39cqw', '114/39']
};
const lineSymbols = {
    '.event-date': 'M3 5h18v16H3z M3 9h18 M7 3v4 M17 3v4',
    '.event-time': 'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0 M12 6v6l4 3',
    '.event-venue': 'M12 22s7-8 7-13a7 7 0 1 0-14 0c0 5 7 13 7 13z M15 9a3 3 0 1 1-6 0 3 3 0 1 1 6 0',
    '.dress-label': 'M8 3 3 6 1 10l4 2 2-2v11h10V10l2 2 4-2-2-4-5-3c0 4-8 4-8 0z',
    '.map': 'M2 5l6-3 8 3 6-3v17l-6 3-8-3-6 3z M8 2v17 M16 5v17'
};

function addIcon(target, path) {
    if (!target) return;
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg'),
        shape = document.createElementNS(ns, 'path');
    svg.setAttribute('class', 'line-icon');
    svg.setAttribute('aria-hidden', 'true');
    svg.setAttribute('viewBox', '0 0 24 24');
    shape.setAttribute('d', path);
    svg.append(shape);
    target.prepend(svg);
}

function makeWings(parent) {
    for (const part of ['wing-left', 'wing-right', 'body']) {
        const img = document.createElement('img');
        img.src = 'assets/butterfly/butterfly-pink-' + part + '.png';
        img.alt = '';
        img.className = part === 'body' ? 'butterfly-body' : part;
        parent.append(img);
    }
}
const perches = [];
const cardPetalColors = [
    'radial-gradient(circle at 30% 30%,#fff3db,#e6b85c)',
    'radial-gradient(circle at 30% 30%,#eef4e2,#9cb078)',
    'radial-gradient(circle at 30% 30%,#ffece8,#d998a3)',
    'radial-gradient(circle at 30% 30%,#fff7e8,#d6b37e)'
];
[...document.querySelectorAll('.event')].forEach((card, index) => {
    const event = settings.events[index],
        letter = ceremonyLetters[event.id];
    if (letter) lettering(card.querySelector('h3'), letter[0], event.id, letter[1], letter[2]);
    for (const [selector, path] of Object.entries(lineSymbols)) addIcon(card.querySelector(selector), path);
    const petals = element('div', undefined, 'card-petals');
    petals.setAttribute('aria-hidden', 'true');
    for (let p = 0; p < 7; p++) {
        const petal = document.createElement('i');
        petal.style.setProperty('--x', (10 + ((p * 13 + index * 7) % 80)) + '%');
        petal.style.setProperty('--s', (7 + (p % 3) * 2) + 'px');
        petal.style.setProperty('--d', (8.5 + (p % 4) * 1.4) + 's');
        petal.style.setProperty('--dl', (-p * 1.4) + 's');
        petal.style.setProperty('--dx', ((p % 2 ? 1 : -1) * (10 + p * 3)) + 'px');
        petal.style.setProperty('--c', cardPetalColors[index % cardPetalColors.length]);
        petals.append(petal);
    }
    card.prepend(petals);
    const perch = element('span', undefined, 'percher'),
        insect = element('span', undefined, 'insect');
    perch.setAttribute('aria-hidden', 'true');
    makeWings(insect);
    perch.append(insect);
    card.append(perch);
    perches.push(perch);
});
const garden = find('.garden-panorama');
for (let i = 0; i < 2; i++) {
    const insect = element('span', undefined, 'garden-insect');
    makeWings(insect);
    garden.append(insect);
    if (insect.animate) {
        const frames = [];
        const ax = i ? 9 : 13,
            ay = i ? 6 : 8,
            fx = i ? 1 : 2,
            fy = i ? 2 : 1,
            phase = i ? 1.4 : 0;
        for (let s = 0; s <= 96; s++) {
            const t = (s / 96) * Math.PI * 2;
            const x = Math.sin(t * fx + phase) * ax,
                y = Math.sin(t * fy) * ay;
            const dx = Math.cos(t * fx + phase) * ax * fx,
                dy = Math.cos(t * fy) * ay * fy;
            const deg = (Math.atan2(dy, dx) * 180 / Math.PI) * 0.22;
            frames.push({
                transform: `translate(${x.toFixed(2)}cqw, ${y.toFixed(2)}cqw) rotate(${deg.toFixed(1)}deg)`
            });
        }
        insect.animate(frames, {
            duration: i ? 26000 : 19000,
            iterations: Infinity,
            easing: 'linear'
        });
    }
}
const wishIcon = find('.wish-symbol');
wishIcon.textContent = '';
makeWings(wishIcon);
const handler = entries => {
    for (const entry of entries) {
        if (entry.target === garden) garden.classList.toggle('in-view', entry.isIntersecting);
        else if (entry.isIntersecting) entry.target.classList.add('landing');
        else if (entry.boundingClientRect.top > innerHeight) entry.target.classList.remove('landing');
    }
};
if ('IntersectionObserver' in window) {
    // Observe the landing spot. This keeps a butterfly from finishing its flight
    // while its tall ceremony card is still approaching the bottom of the phone.
    const watcher = new IntersectionObserver(handler, {
        threshold: 0,
        rootMargin: '0px 0px -17% 0px'
    });
    [...perches, garden].forEach(node => watcher.observe(node));
} else perches.forEach(node => node.classList.add('landing'));