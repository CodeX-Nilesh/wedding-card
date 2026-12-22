'use strict';

// Each strip spans a different width. The tieback moves first; the hem and
// heading gather after it. Drawing image strips also works from a local file URL.
function createEntrance(film) {
    const layer = film.querySelector('.stage-curtains');
    const canvas = layer.querySelector('canvas');
    const fabric = [...layer.querySelectorAll('img')];
    const courtyard = film.querySelector('.film-still');
    const ctx = canvas.getContext('2d', {
        alpha: true
    });
    const ready = Promise.allSettled([...film.querySelectorAll('.scene-art img')].map(image => image.decode()));
    const closedHold = 1550,
        gathering = 3250,
        duration = 5050;
    const profile = [
        [0, .47],
        [.10, .43],
        [.20, .36],
        [.26, .26],
        [.32, .105],
        [.37, .105],
        [.44, .122],
        [.53, .15],
        [.57, .085],
        [.62, .01],
        [.66, 0],
        [1, 0]
    ];
    let request = 0,
        origin = 0,
        stoppedAt = 0,
        done;
    const unit = value => Math.min(1, Math.max(0, value));
    const smooth = value => {
        const p = unit(value);
        return p * p * (3 - 2 * p);
    };

    function outerWidth(y) {
        const right = profile.findIndex(point => point[0] >= y);
        if (right < 1) return profile[0][1];
        const [y0, x0] = profile[right - 1], [y1, x1] = profile[right];
        return x0 + (x1 - x0) * (y - y0) / (y1 - y0);
    }

    function draw(progress) {
        const width = Math.max(2, Math.round(canvas.clientWidth * Math.min(devicePixelRatio, 2)));
        const height = Math.max(2, Math.round(canvas.clientHeight * Math.min(devicePixelRatio, 2)));
        if (canvas.width !== width || canvas.height !== height) {
            canvas.width = width;
            canvas.height = height;
        }
        ctx.clearRect(0, 0, width, height);
        const half = width / 2,
            rows = Math.min(260, Math.ceil(height / 2.8));
        const rowHeight = height / rows;
        const endFade = 1 - smooth((progress - .88) / .12);
        for (let side = 0; side < 2; side++) {
            const tex = fabric[side];
            const p = unit((progress - side * .012) / (1 - side * .012));
            for (let row = 0; row < rows; row++) {
                const y = (row + .5) / rows;
                const end = outerWidth(y);
                const delay = .22 * Math.pow(Math.abs(y - .34), .82) + .12 * smooth((y - .72) / .28);
                const pull = smooth((p - delay) / (1 - delay));
                // A small, damped echo moves through the loose fabric after the lateral pull.
                const wave = Math.sin((p * 1.8 - y * .65) * Math.PI * 2) * Math.sin(p * Math.PI) * .012;
                const span = Math.max(0, half * (1 - (1 - end) * pull + wave));
                if (span < .45) continue;
                const left = side ? width - span : 0;
                const sy = row / rows,
                    syNext = (row + 1) / rows;
                const top = Math.floor(row * rowHeight),
                    dh = Math.ceil((row + 1) * rowHeight) - top;
                ctx.globalAlpha = endFade;
                ctx.drawImage(tex, 0, tex.height * sy, tex.width, tex.height * (syNext - sy), left, top, span + .3, dh);
                // The gathered drape's real folds, rope and tassel resolve into place.
                const blend = smooth((pull - .48) / .5) * smooth((y - .10) / .075) * smooth((.66 - y) / .13);
                if (blend > .005 && end > .002 && courtyard.naturalWidth) {
                    ctx.globalAlpha = blend * endFade;
                    const sourceWidth = courtyard.naturalWidth * .5 * end;
                    ctx.drawImage(courtyard, side ? courtyard.naturalWidth - sourceWidth : 0,
                        courtyard.naturalHeight * sy, sourceWidth, courtyard.naturalHeight * (syNext - sy),
                        left, top, span + .3, dh);
                }
            }
        }
        ctx.globalAlpha = 1;
    }

    function step(now) {
        const elapsed = now - origin;
        if (ctx && layer.classList.contains('woven')) {
            if (elapsed > closedHold || !canvas.width || !canvas.dataset.painted) {
                draw(unit((elapsed - closedHold) / gathering));
                canvas.dataset.painted = 'true';
            }
        }
        if (elapsed >= duration) {
            const finish = done;
            stop();
            finish ? .();
            return;
        }
        request = requestAnimationFrame(step);
    }

    function visibility() {
        if (!done) return;
        if (document.hidden) {
            stoppedAt = performance.now();
            cancelAnimationFrame(request);
        } else if (stoppedAt) {
            origin += performance.now() - stoppedAt;
            stoppedAt = 0;
            request = requestAnimationFrame(step);
        }
    }
    document.addEventListener('visibilitychange', visibility);

    function stop() {
        cancelAnimationFrame(request);
        request = 0;
        done = null;
        stoppedAt = 0;
        layer.classList.remove('woven');
        delete canvas.dataset.painted;
    }

    function start(finish) {
        stop();
        done = finish;
        origin = performance.now();
        if (ctx && fabric.every(im => im.naturalWidth)) {
            layer.classList.add('woven');
            draw(0);
            canvas.dataset.painted = 'true';
        }
        request = requestAnimationFrame(step);
    }
    return {
        ready,
        start,
        stop
    };
}