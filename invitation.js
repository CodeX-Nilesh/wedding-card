'use strict';

const settings = invitationConfig;
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const motionIsOff = () => document.documentElement.classList.contains('motion-paused');
const find = selector => document.querySelector(selector);
const couple = settings.hashtag || '#ViShComeTrue';
const zone = settings.timeZone;
const fullDate = new Intl.DateTimeFormat('en-IN', {
    timeZone: zone,
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
});
const weekday = new Intl.DateTimeFormat('en-IN', {
    timeZone: zone,
    weekday: 'long'
});
const eventDate = new Intl.DateTimeFormat('en-IN', {
    timeZone: zone,
    day: 'numeric',
    month: 'long',
    year: 'numeric'
});
const year = new Intl.DateTimeFormat('en-IN', {
    timeZone: zone,
    year: 'numeric'
});
const calendarDay = new Intl.DateTimeFormat('en-CA', {
    timeZone: zone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
});
const monthOnly = new Intl.DateTimeFormat('en-IN', {
    timeZone: zone,
    month: 'long'
});
const time = new Intl.DateTimeFormat('en-IN', {
    timeZone: zone,
    hour: 'numeric',
    minute: '2-digit'
});
const day = new Intl.DateTimeFormat('en-IN', {
    timeZone: zone,
    day: 'numeric'
});
const wedding = settings.events.find(event => event.id === settings.weddingEvent);
const weddingTime = Date.parse(wedding?.start);
const invitationDate = Date.parse(settings.invitationDate || wedding?.start);

// Google Calendar "add event" link. A start at local midnight with no hours becomes an all-day entry.
function googleCalendar({
    title,
    start,
    hours,
    location,
    details
}) {
    const at = Date.parse(start);
    const stamp = ms => new Date(ms).toISOString().replace(/[-:]/g, '').split('.')[0] + 'Z';
    const day = ms => calendarDay.format(ms).replace(/-/g, '');
    const allDay = !hours && /T00:00(:00)?/.test(start);
    const dates = allDay ? day(at) + '/' + day(at + 86400000) : stamp(at) + '/' + stamp(at + (hours || 3) * 3600000);
    const q = new URLSearchParams({
        action: 'TEMPLATE',
        text: title,
        dates,
        details: details || '',
        location: location || '',
        ctz: zone
    });
    return 'https://calendar.google.com/calendar/render?' + q.toString();
}

function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
}

document.title = couple + ' · Wedding Invitation';
document.querySelectorAll('[data-couple]').forEach(node => {
    node.textContent = couple;
});
find('#first-name').textContent = settings.firstName;
find('#second-name').textContent = settings.secondName;
find('#first-family').textContent = settings.firstFamily;
find('#second-family').textContent = settings.secondFamily;
find('#cover-first').textContent = settings.firstName;
find('#cover-second').textContent = settings.secondName;
find('#cover-names').setAttribute('aria-label', couple);
const hashtagNode = find('#hashtag');
if (hashtagNode) hashtagNode.textContent = settings.farewellFamily;
const replyByNode = find('#reply-by');
if (replyByNode) replyByNode.textContent = settings.rsvpBy ? 'Kindly reply by ' + settings.rsvpBy : '';

for (const selector of ['#invitation-venue']) {
    find(selector).textContent = settings.invitationVenue || [wedding?.venue, wedding?.address].filter(Boolean).join(' · ');
}
if (Number.isFinite(invitationDate)) {
    const displayStart = settings.invitationDate || wedding.start;
    for (const selector of ['#invitation-date']) {
        const dateNode = find(selector);
        dateNode.dateTime = displayStart;
        dateNode.textContent = fullDate.format(invitationDate);
    }
    const cardDate = find('#scratch-date');
    cardDate.dateTime = displayStart;
    cardDate.setAttribute('aria-label', fullDate.format(invitationDate));
    cardDate.append(
        element('span', weekday.format(invitationDate), 'card-weekday'),
        element('b', day.format(invitationDate)),
        element('span', monthOnly.format(invitationDate), 'card-month'),
        element('span', year.format(invitationDate), 'card-year')
    );
    find('#save-calendar').href = googleCalendar({
        title: couple + ' · Wedding',
        start: settings.invitationDate || wedding.start,
        hours: settings.calendarHours,
        location: settings.invitationVenue || [wedding?.venue, wedding?.address].filter(Boolean).join(', '),
        details: 'The wedding of ' + couple + '.' + (settings.inviteUrl ? '\nInvitation: ' + settings.inviteUrl : '')
    });
} else {
    for (const selector of ['#invitation-date', '#scratch-date']) find(selector).textContent = 'Date to be announced';
}

const film = find('.film');
const open = find('#open');
const skip = find('#skip');
const autoScrollBtn = find('#auto-scroll-toggle');
const sound = find('#sound');
const coverTitle = find('#cover-title');
const inviteBody = find('#invitation-body');
const music = find('#score');
const sfx = find('#sfx');
let songWanted = true,
    songStarted = false,
    resumeOnShow = false;

function fadeVolume(audio, to, ms, done) {
    clearInterval(audio._fade);
    const from = audio.volume,
        t0 = performance.now();
    audio._fade = setInterval(() => {
        const k = Math.min(1, (performance.now() - t0) / ms);
        try {
            audio.volume = from + (to - from) * k;
        } catch {}
        if (k >= 1) {
            clearInterval(audio._fade);
            done?.();
        }
    }, 40);
}
// Runs inside the tap itself, so phones allow both sounds: the effect plays, the song is unlocked silently.
function startOpeningSound() {
    songStarted = false;
    clearInterval(sfx._fade);
    try {
        sfx.currentTime = 0;
        sfx.volume = 1;
    } catch {}
    sfx.play().catch(() => {});
    if (!songWanted) return;
    music.muted = true;
    const primed = music.play();
    primed?.then(() => {
            if (!songStarted) {
                music.pause();
                try {
                    music.currentTime = 0;
                } catch {}
            }
            music.muted = false;
        })
        .catch(() => {
            music.muted = false;
        });
}

function startSong() {
    songStarted = true;
    if (!sfx.paused) fadeVolume(sfx, 0, 900, () => sfx.pause());
    if (!songWanted) return;
    music.muted = false;
    try {
        music.currentTime = 0;
        music.volume = 0;
    } catch {}
    music.play().then(() => fadeVolume(music, .85, 700)).catch(() => {
        try {
            music.volume = .85;
        } catch {}
        sound.classList.add('nudge');
    });
}
const entrance = createEntrance(film);
let entranceRun = 0;

function finishIntro() {
    if (film.dataset.state !== 'playing') return;
    entranceRun++;
    entrance.stop();
    film.dataset.state = 'open';
    open.hidden = skip.hidden = true;
    sound.hidden = inviteBody.hidden = coverTitle.inert = false;
    if (autoScrollBtn) autoScrollBtn.hidden = false;
    startSong();
    find('h1').focus({
        preventScroll: true
    });
    film.dispatchEvent(new Event('invitation:opened'));
}

function closeIntro() {
    entranceRun++;
    entrance.stop();
    film.dataset.state = 'closed';
    coverTitle.inert = inviteBody.hidden = true;
    open.hidden = open.disabled = false;
    skip.hidden = sound.hidden = true;
    if (autoScrollBtn) autoScrollBtn.hidden = true;
    film.dispatchEvent(new Event('invitation:closed'));
}
async function playIntro() {
    if (film.dataset.state !== 'closed' || open.disabled) return;
    const run = ++entranceRun;
    open.disabled = true;
    startOpeningSound();
    try {
        if (!motionIsOff()) await entrance.ready;
        if (run !== entranceRun) return;
        film.dataset.state = 'playing';
        skip.hidden = false;
        if (motionIsOff()) {
            finishIntro();
            return;
        }
        setTimeout(() => {
            if (run === entranceRun) open.hidden = true;
        }, 460);
        skip.focus({
            preventScroll: true
        });
        entrance.start(finishIntro);
    } catch {
        open.disabled = false;
    }
}
closeIntro();
open.addEventListener('click', playIntro);
skip.addEventListener('click', finishIntro);
music.volume = .85;
sound.addEventListener('click', async () => {
    sound.classList.remove('nudge');
    if (music.paused) {
        songWanted = true;
        try {
            music.muted = false;
            music.volume = .85;
        } catch {}
        try {
            await music.play();
        } catch {
            return;
        }
    } else {
        songWanted = false;
        music.pause();
    }
});
// Pause while the guest is in another app or tab; carry on when they come back.
document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
        resumeOnShow = !music.paused;
        music.pause();
        sfx.pause();
    } else if (resumeOnShow && songWanted) {
        resumeOnShow = false;
        music.play().catch(() => sound.classList.add('nudge'));
    }
});
for (const eventName of ['play', 'pause']) music.addEventListener(eventName, () => {
    sound.setAttribute('aria-pressed', String(!music.paused));
    sound.title = music.paused ? 'Play music' : 'Pause music';
    sound.setAttribute('aria-label', sound.title);
});

for (const event of settings.events) {
    const card = element('article', undefined, 'event');
    if (event.image) {
        const stage = element('div', undefined, 'art-stage');
        stage.setAttribute('aria-hidden', 'true');
        const src = event.image;
        stage.style.setProperty('--art', 'url("' + src + '")');
        const art = element('img', undefined, 'event-art');
        art.src = src;
        art.alt = '';
        art.width = art.height = 640;
        art.decoding = 'async';
        art.onerror = () => stage.remove();
        const sparks = element('span', undefined, 'art-sparks');
        for (let k = 0; k < 7; k++) sparks.append(element('i'));
        stage.append(element('span', undefined, 'art-halo'), element('span', undefined, 'art-rays'), art, element('span', undefined, 'art-sheen'), sparks);
        stage.addEventListener('pointerdown', () => {
            stage.classList.remove('tapped');
            void stage.offsetWidth;
            stage.classList.add('tapped');
        });
        stage.addEventListener('animationend', e => {
            if (e.target === art) stage.classList.remove('tapped');
        });
        card.append(stage);
    } else {
        card.style.gridTemplateColumns = '1fr';
    }
    const details = element('div', undefined, 'event-info');
    const dateNode = element('time');
    const start = Date.parse(event.start);
    if (Number.isFinite(start)) {
        dateNode.dateTime = event.start;
        dateNode.append(
            element('span', weekday.format(start), 'event-weekday'),
            element('span', eventDate.format(start), 'event-date')
        );
        if (event.showTime !== false) {
            const formattedTime = event.timeText !== undefined ? event.timeText : time.format(start) + ' onwards';
            if (formattedTime) dateNode.append(element('span', formattedTime, 'event-time'));
        }
    } else {
        dateNode.textContent = 'Date to be announced';
    }
    details.append(element('h3', event.name));
    if (event.subtitle) details.append(element('p', event.subtitle, 'event-subtitle'));
    details.append(dateNode);
    if (event.venue) details.append(element('p', event.venue, 'event-venue'));
    if (event.address) details.append(element('p', event.address, 'event-address'));
    const address = event.mapQuery || [event.venue, event.address].filter(Boolean).join(', ');
    if (address) {
        const map = element('a', 'View on map', 'map');
        map.href = 'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(address);
        map.target = '_blank';
        map.rel = 'noopener noreferrer';
        map.setAttribute('aria-label', 'View ' + event.name + ' venue on Maps');
        details.append(map);
    }
    card.append(details);
    find('#event-list').append(card);
}

const canvas = find('#scratch');
const ctx = canvas.getContext('2d', {
    willReadFrequently: true
});
const showDate = find('#show-date');
const scratchHelp = find('#scratch-help');
const heartBurst = find('#heart-burst');
if (ctx && Number.isFinite(invitationDate)) {
    canvas.hidden = showDate.hidden = scratchHelp.hidden = false;
    const coat = ctx.createRadialGradient(198, 136, 12, 232, 188, 295);
    coat.addColorStop(0, '#b7c3a1');
    coat.addColorStop(.38, '#8d9b76');
    coat.addColorStop(.72, '#6a7856');
    coat.addColorStop(1, '#4a5938');
    ctx.fillStyle = coat;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    let seed = 78132;

    function random() {
        seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
        return seed / 4294967296;
    }
    for (let speck = 0; speck < 6300; speck++) {
        const x = random() * canvas.width,
            y = random() * canvas.height;
        const size = .5 + random() * 1.65;
        ctx.fillStyle = speck % 5 === 0 ? 'rgba(232,208,148,' + (.2 + random() * .45) + ')' : 'rgba(255,247,205,' + (.17 + random() * .51) + ')';
        ctx.fillRect(x, y, size, size);
    }
    for (let star = 0; star < 26; star++) {
        const x = 35 + random() * (canvas.width - 70),
            y = 35 + random() * (canvas.height - 70);
        const r = 3.5 + random() * 5.5;
        ctx.fillStyle = 'rgba(255,250,224,' + (.42 + random() * .45) + ')';
        ctx.beginPath();
        ctx.moveTo(x, y - r);
        ctx.lineTo(x + r * .22, y - r * .22);
        ctx.lineTo(x + r, y);
        ctx.lineTo(x + r * .22, y + r * .22);
        ctx.lineTo(x, y + r);
        ctx.lineTo(x - r * .22, y + r * .22);
        ctx.lineTo(x - r, y);
        ctx.lineTo(x - r * .22, y - r * .22);
        ctx.closePath();
        ctx.fill();
    }
    ctx.globalCompositeOperation = 'destination-out';
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.lineWidth = 73;
    let activePointer;
    let previousPoint;
    let revealed = false;
    let lastProgressCheck = 0;

    function spawnHeartBurst() {
        if (!heartBurst || motionIsOff()) return;
        heartBurst.innerHTML = '';
        const palette = ['#6d7c54', '#c9a667', '#be747f', '#e2a89c'];
        for (let i = 0; i < 16; i++) {
            const node = document.createElement('i');
            const angle = (i / 16) * Math.PI * 2 + (i % 2 ? .15 : -.15);
            const dist = 92 + (i % 4) * 26;
            node.style.setProperty('--tx', (Math.cos(angle) * dist).toFixed(1) + 'px');
            node.style.setProperty('--ty', (Math.sin(angle) * dist).toFixed(1) + 'px');
            node.style.setProperty('--rot', ((i % 2 ? 1 : -1) * (18 + i * 7)) + 'deg');
            node.style.animationDelay = ((i % 4) * 45) + 'ms';
            node.style.color = palette[i % palette.length];
            node.innerHTML = '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 21.35l-1.45-1.32C5.4 15.36 2 12.28 2 8.5 2 5.42 4.42 3 7.5 3c1.74 0 3.41.81 4.5 2.09C13.09 3.81 14.76 3 16.5 3 19.58 3 22 5.42 22 8.5c0 3.78-3.4 6.86-8.55 11.54L12 21.35z"/></svg>';
            heartBurst.append(node);
        }
    }

    function revealDate() {
        if (revealed) return;
        revealed = true;
        canvas.hidden = scratchHelp.hidden = true;
        showDate.hidden = true;
        find('#date-after').hidden = find('#save-calendar').hidden = false;
        find('#scratch-date').setAttribute('aria-live', 'polite');
        canvas.parentElement.classList.add('date-revealed');
        if (!motionIsOff()) {
            canvas.closest('.scratch-card')?.classList.add('heart-pop');
            spawnHeartBurst();
        }
    }

    function checkCleared() {
        if (revealed) return;
        const pixels = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
        let scratched = 0,
            total = 0;
        for (let y = 6; y < canvas.height; y += 9) {
            for (let x = 6; x < canvas.width; x += 9) {
                if (pixels[(y * canvas.width + x) * 4 + 3] < 12) scratched++;
                total++;
            }
        }
        if (scratched / total >= .35) revealDate();
    }

    function erase(event) {
        const rect = canvas.getBoundingClientRect();
        const events = event.getCoalescedEvents ? event.getCoalescedEvents() : [event];
        for (const pt of (events.length ? events : [event])) {
            const x = (pt.clientX - rect.left) * canvas.width / rect.width;
            const y = (pt.clientY - rect.top) * canvas.height / rect.height;
            ctx.beginPath();
            ctx.moveTo(previousPoint?.x ?? x + .1, previousPoint?.y ?? y);
            ctx.lineTo(x, y);
            ctx.stroke();
            previousPoint = {
                x,
                y
            };
        }
    }

    canvas.addEventListener('pointerdown', event => {
        if (activePointer !== undefined) return;
        canvas.parentElement.classList.add('scratching');
        activePointer = event.pointerId;
        canvas.setPointerCapture(activePointer);
        erase(event);
    });
    canvas.addEventListener('pointermove', event => {
        if (event.pointerId !== activePointer) return;
        erase(event);
        const now = performance.now();
        if (now - lastProgressCheck > 140) {
            lastProgressCheck = now;
            checkCleared();
        }
    });
    canvas.addEventListener('lostpointercapture', () => {
        activePointer = previousPoint = undefined;
        checkCleared();
    });
    showDate.addEventListener('click', revealDate);
}

const countdownValues = [...document.querySelectorAll('.clock b')];
let countdownOnscreen = false;
const clockObserver = new IntersectionObserver(([entry]) => {
    countdownOnscreen = entry.isIntersecting;
});
clockObserver.observe(find('.clock'));
let nextTick;

function tick() {
    clearTimeout(nextTick);
    if (!Number.isFinite(weddingTime)) {
        find('#count-note').textContent = 'Wedding time to be announced';
        return;
    }
    const n = Math.max(0, Math.ceil((weddingTime - Date.now()) / 1000));
    const digits = [Math.floor(n / 86400), Math.floor(n / 3600) % 24, Math.floor(n / 60) % 60, n % 60];
    countdownValues.forEach((node, index) => {
        const value = String(digits[index]).padStart(2, '0');
        if (node.textContent === value) return;
        node.textContent = value;
        if (!motionIsOff() && countdownOnscreen && !document.hidden) {
            node.animate([{
                    opacity: .2,
                    transform: 'translateY(-.25em)'
                },
                {
                    opacity: 1,
                    transform: 'translateY(0)'
                }
            ], {
                duration: 500,
                easing: 'cubic-bezier(.2,.7,.2,1)'
            });
        }
    });
    if (n === 0) find('#count-note').textContent = 'The wedding day is here';
    if (n > 0 && !document.hidden) nextTick = setTimeout(tick, 1000 - Date.now() % 1000);
}
tick();
document.addEventListener('visibilitychange', tick);
addEventListener('pageshow', tick);

const photo = find('#photo');
const thumbnails = find('#thumbs');
const photoDialog = find('#photo-dialog');
const gallerySection = find('.gallery');
let current = 0;
let shown = -1;
let swapToken = 0;
let swipeStart;
let lastSwipe = -Infinity;
let autoTimer = 0;
let pauseUntil = 0;
if (settings.photos.length) {
    settings.photos.forEach(({
        src,
        alt,
        caption
    }, index) => {
        const thumb = element('button');
        thumb.type = 'button';
        thumb.setAttribute('aria-label', 'Show photo ' + (index + 1) + ': ' + caption);
        const img = element('img');
        img.src = src;
        img.alt = '';
        img.loading = 'lazy';
        thumb.append(img);
        thumb.addEventListener('click', () => {
            pauseUntil = performance.now() + 8000;
            updatePhoto(index);
        });
        thumbnails.append(thumb);
        find('#photo-dots').append(element('i'));
    });
    const decoded = new Map();
    const ready = src => {
        if (!decoded.has(src)) {
            const im = new Image();
            im.src = src;
            decoded.set(src, (im.decode ? im.decode() : Promise.resolve()).catch(() => {}));
        }
        return decoded.get(src);
    };
    let overlay = null;
    async function showPhoto(index) {
        const token = ++swapToken;
        const {
            src,
            alt
        } = settings.photos[index];
        if (shown < 0 || motionIsOff()) {
            shown = index;
            photo.src = src;
            photo.alt = alt;
            return;
        }
        await ready(src);
        if (token !== swapToken || shown === index) return;
        if (overlay) {
            overlay.getAnimations().forEach(a => a.finish());
        }
        shown = index;
        const layer = document.createElement('img');
        layer.src = src;
        layer.alt = '';
        layer.className = 'photo-bleed';
        photo.parentElement.insertBefore(layer, find('.photo-frame'));
        overlay = layer;
        const anim = layer.animate([{
                clipPath: 'circle(0% at 50% 48%)',
                opacity: .7,
                transform: 'scale(1.06)'
            },
            {
                opacity: 1,
                offset: .6
            },
            {
                clipPath: 'circle(85% at 50% 48%)',
                opacity: 1,
                transform: 'scale(1)'
            }
        ], {
            duration: 1050,
            easing: 'cubic-bezier(.42,0,.22,1)',
            fill: 'both'
        });
        let done = false;
        // The picture underneath takes the new photo, and the overlay leaves only once that is painted.
        const finish = () => {
            if (done) return;
            done = true;
            photo.src = src;
            photo.alt = alt;
            (photo.decode ? photo.decode() : Promise.resolve()).catch(() => {}).then(() => {
                if (overlay === layer) overlay = null;
                layer.remove();
            });
        };
        anim.finished.then(finish, finish);
        setTimeout(finish, 1600);
    }

    function updatePhoto(index) {
        const total = settings.photos.length;
        const next = (index + total) % total;
        const {
            src,
            alt,
            caption
        } = settings.photos[next];
        if (next !== current) find('#photo-caption').animate([{
            opacity: .15
        }, {
            opacity: 1
        }], {
            duration: 550,
            easing: 'ease-out'
        });
        showPhoto(next);
        current = next;
        if (photoDialog.open) {
            const enlarged = find('#enlarged');
            enlarged.src = src;
            enlarged.alt = alt;
            enlarged.classList.remove('is-zoomed');
        }
        find('#photo-caption').textContent = caption;
        find('#photo-number').textContent = (current + 1) + ' / ' + total;
        [...thumbnails.children].forEach((thumb, i) => thumb.setAttribute('aria-current', String(i === current)));
        restartProgress();
        scheduleGallery();
    }
    // One timer: the next photo comes exactly when the little progress bar fills.
    const SLIDE = 5000,
        HOLD = 8000;

    function restartProgress(ms = SLIDE) {
        const dots = [...find('#photo-dots').children];
        dots.forEach((dot, i) => {
            dot.classList.remove('selected');
            if (i === current) {
                dot.style.setProperty('--slide', ms + 'ms');
                void dot.offsetWidth;
                dot.classList.add('selected');
            }
        });
    }

    function galleryPaused() {
        return motionIsOff() || document.hidden || photoDialog.open || !gallerySection.classList.contains('in-view');
    }

    function scheduleGallery() {
        clearTimeout(autoTimer);
        const wait = Math.max(SLIDE, pauseUntil - performance.now());
        if (wait > SLIDE) restartProgress(wait);
        autoTimer = setTimeout(() => {
            if (galleryPaused()) {
                gallerySection.classList.add('is-paused');
                return;
            }
            updatePhoto(current + 1);
        }, wait);
    }

    function resumeGallery() {
        if (!gallerySection.classList.contains('is-paused') || galleryPaused()) return;
        gallerySection.classList.remove('is-paused');
        restartProgress();
        scheduleGallery();
    }
    new MutationObserver(resumeGallery).observe(gallerySection, {
        attributes: true,
        attributeFilter: ['class']
    });
    document.addEventListener('visibilitychange', resumeGallery);
    photoDialog.addEventListener('close', resumeGallery);
    settings.photos.forEach(({
        src
    }) => {
        if ('requestIdleCallback' in window) requestIdleCallback(() => ready(src));
        else setTimeout(() => ready(src), 1500);
    });
    find('#previous').addEventListener('click', () => {
        pauseUntil = performance.now() + HOLD;
        updatePhoto(current - 1);
    });
    find('#next').addEventListener('click', () => {
        pauseUntil = performance.now() + HOLD;
        updatePhoto(current + 1);
    });
    const zoom = find('#zoom-photo');
    zoom.addEventListener('touchstart', event => {
        swipeStart = event.changedTouches[0].clientX;
    }, {
        passive: true
    });
    zoom.addEventListener('touchend', event => {
        const distance = event.changedTouches[0].clientX - swipeStart;
        if (Math.abs(distance) > 45) {
            lastSwipe = performance.now();
            pauseUntil = performance.now() + 8000;
            updatePhoto(current + (distance > 0 ? -1 : 1));
        }
    }, {
        passive: true
    });
    const enlarged = find('#enlarged');
    zoom.addEventListener('click', () => {
        if (performance.now() - lastSwipe < 550) return;
        enlarged.src = settings.photos[current].src;
        enlarged.alt = settings.photos[current].alt;
        enlarged.classList.remove('is-zoomed');
        photoDialog.showModal();
    });
    enlarged.addEventListener('click', () => enlarged.classList.toggle('is-zoomed'));
    find('#dialog-prev')?.addEventListener('click', () => updatePhoto(current - 1));
    find('#dialog-next')?.addEventListener('click', () => updatePhoto(current + 1));
    photoDialog.addEventListener('keydown', e => {
        if (e.key === 'ArrowLeft') updatePhoto(current - 1);
        else if (e.key === 'ArrowRight') updatePhoto(current + 1);
    });
    find('#close-photo').addEventListener('click', () => photoDialog.close());
    updatePhoto(0);
} else {
    find('.gallery').hidden = true;
}

const host = /^\d{8,15}$/.test(settings.whatsapp) ? settings.whatsapp : '';

function goToWhatsApp(message) {
    location.href = 'https://wa.me/' + host + '?text=' + encodeURIComponent(message);
}

const form = find('#rsvp-form');
const party = find('#party');
const guestCount = find('#guest-count');
const fewer = find('#fewer');
const more = find('#more');
const formStatus = find('#form-status');
const copyBox = find('#rsvp-copy');
if (form && party && guestCount && fewer && more && formStatus && copyBox) {
    party.max = settings.maxGuests;

    function updateRsvp() {
        const declining = form.elements.response.value === 'decline';
        guestCount.hidden = party.disabled = declining;
        fewer.disabled = Number(party.value) <= 1;
        more.disabled = Number(party.value) >= Number(party.max);
        formStatus.textContent = '';
        copyBox.hidden = true;
        form.elements.guest.setCustomValidity('');
    }
    fewer.addEventListener('click', () => {
        party.stepDown();
        updateRsvp();
    });
    more.addEventListener('click', () => {
        party.stepUp();
        updateRsvp();
    });
    form.addEventListener('input', updateRsvp);
    updateRsvp();

    form.addEventListener('submit', async event => {
        event.preventDefault();
        const data = new FormData(form);
        const name = data.get('guest').trim();
        if (!name) {
            form.elements.guest.setCustomValidity('Please enter your name.');
            form.elements.guest.reportValidity();
            return;
        }
        const accepted = data.get('response') === 'accept';
        const lines = [couple + ' · Wedding RSVP', name + (accepted ? ' joyfully accepts.' : ' regrets they cannot attend.')];
        if (accepted) lines.push('Guests: ' + data.get('party'));
        if (data.get('phone').trim()) lines.push('Phone: ' + data.get('phone').trim());
        if (data.get('message').trim()) lines.push(data.get('message').trim());
        const message = lines.join('\n');
        if (host) {
            goToWhatsApp(message);
            return;
        }
        if (navigator.share && !host) {
            try {
                await navigator.share({
                    title: couple + ' · RSVP',
                    text: message
                });
                formStatus.textContent = 'RSVP shared using your chosen app.';
                return;
            } catch (error) {
                if (error.name === 'AbortError') return;
            }
        }
        try {
            await navigator.clipboard.writeText(message);
            formStatus.textContent = 'RSVP copied. Paste it into a message to the couple.';
        } catch {
            copyBox.hidden = false;
            copyBox.value = message;
            copyBox.select();
            formStatus.textContent = 'Select and copy your RSVP below, then send it to the couple.';
        }
    });
}

const wishDialog = find('#wish-dialog');
const wishText = find('#wish-text');
const wishStatus = find('#wish-status');
const butterfly = find('#butterfly');
const wishNote = find('#wish-note');
const wishPuff = find('#wish-puff');
const wishButton = find('#wish');
const wishForm = find('#wish-form');
const blessingQuotes = [
    '“May you keep choosing each other, every single day.”',
    '“Two souls, one garden, endless seasons of joy.”',
    '“Your love and blessings mean the world to us.”'
];
let quoteIndex = 0;

function celebrateBlessing() {
    if (wishNote) {
        wishNote.textContent = blessingQuotes[quoteIndex++ % blessingQuotes.length];
        if (!motionIsOff()) wishNote.animate([{
            opacity: 0,
            transform: 'translateY(6px)'
        }, {
            opacity: 1,
            transform: 'translateY(0)'
        }], {
            duration: 550,
            easing: 'ease-out'
        });
    }
    if (wishPuff && !motionIsOff()) {
        wishPuff.innerHTML = '';
        for (let i = 0; i < 8; i++) {
            const p = document.createElement('i');
            const a = (i / 8) * Math.PI * 2;
            const d = 46 + (i % 2) * 22;
            p.style.setProperty('--px', (Math.cos(a) * d).toFixed(1) + 'px');
            p.style.setProperty('--py', (Math.sin(a) * d).toFixed(1) + 'px');
            p.style.setProperty('--pr', ((i % 2 ? 1 : -1) * (40 + i * 18)) + 'deg');
            wishPuff.append(p);
        }
    }
    if (butterfly && !motionIsOff()) {
        butterfly.hidden = true;
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                if (!motionIsOff()) butterfly.hidden = false;
            });
        });
    }
}
if (wishDialog && wishText && wishStatus && wishButton && wishForm) {
    if (host) find('#wish-action').textContent = 'Continue to WhatsApp';
    wishButton.addEventListener('click', () => wishDialog.showModal());
    find('#close-wish').addEventListener('click', () => wishDialog.close());
    wishText.addEventListener('input', () => {
        wishText.setCustomValidity('');
        wishStatus.textContent = '';
    });
    if (butterfly) {
        butterfly.addEventListener('animationend', event => {
            if (event.target === butterfly) butterfly.hidden = true;
        });
    }
    wishForm.addEventListener('submit', async event => {
        event.preventDefault();
        const message = wishText.value.trim();
        if (!message) {
            wishText.setCustomValidity('Please write a blessing.');
            wishText.reportValidity();
            return;
        }
        if (host) {
            celebrateBlessing();
            setTimeout(() => goToWhatsApp(message), 600);
            return;
        }
        try {
            await navigator.clipboard.writeText(message);
            wishDialog.close();
            wishButton.childNodes[1].textContent = ' Blessing sent';
            celebrateBlessing();
        } catch {
            wishText.select();
            wishStatus.textContent = 'Your blessing is selected. Copy it to share with the couple.';
        }
    });
}