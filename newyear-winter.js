
/* =====================================================
   DAKSHYANI TECHNOLOGIES
   CHRISTMAS + NEW YEAR EFFECTS
   ===================================================== */

(() => {
    "use strict";

    if (document.getElementById("ny-winter-overlay")) return;

    const overlay = document.createElement("div");
    overlay.id = "ny-winter-overlay";
    overlay.setAttribute("aria-hidden", "true");

    const canvas = document.createElement("canvas");
    const ctx = canvas.getContext("2d");

    const greeting = document.createElement("div");
    greeting.className = "ny-greeting";
    greeting.textContent = "🎆 Happy New Year 2027! 🎆";

    overlay.append(canvas, greeting);
    document.body.appendChild(overlay);

    if (!ctx) {
        overlay.remove();
        return;
    }

    const reducedMotion = window.matchMedia(
        "(prefers-reduced-motion: reduce)"
    ).matches;

    const random = (min, max) =>
        Math.random() * (max - min) + min;

    let width, height;
    let snowflakes = [];
    let fireworks = [];
    let rockets = [];

    let lastLaunch = 0;
    let lastTime = 0;
    let animationId;


/* =====================================================
   SECTION 1: CHRISTMAS EFFECTS
   ===================================================== */


/* -----------------------------------------------------
   1.1 CHRISTMAS CANVAS SETUP
   ----------------------------------------------------- */

    function resizeCanvas() {

        const dpr = Math.min(
            window.devicePixelRatio || 1,
            1.7
        );

        width = window.innerWidth;
        height = window.innerHeight;

        canvas.width = width * dpr;
        canvas.height = height * dpr;

        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

        createSnowflakes();
    }


/* -----------------------------------------------------
   1.2 CHRISTMAS FALLING SNOW
   ----------------------------------------------------- */

    function createSnowflakes() {

        const count = Math.min(
            110,
            Math.max(35, Math.round(width / 11))
        );

        snowflakes = [];

        for (let i = 0; i < count; i++) {

            snowflakes.push({
                x: random(0, width),
                y: random(0, height),
                radius: random(1, 3.5),
                speed: random(22, 70),
                drift: random(-15, 15),
                opacity: random(.3, .9),
                phase: random(0, Math.PI * 2)
            });

        }
    }

    function drawSnow(dt, time) {

        ctx.save();

        snowflakes.forEach(snow => {

            snow.y += snow.speed * dt;

            snow.x += (
                snow.drift +
                Math.sin(time * .0007 + snow.phase) * 10
            ) * dt;

            if (snow.y > height + 10) {
                snow.y = -10;
                snow.x = random(0, width);
            }

            if (snow.x < -10) snow.x = width + 10;
            if (snow.x > width + 10) snow.x = -10;

            ctx.globalAlpha = snow.opacity;
            ctx.fillStyle = "#fff";
            ctx.shadowColor = "#d8f1ff";
            ctx.shadowBlur = 6;

            ctx.beginPath();
            ctx.arc(
                snow.x,
                snow.y,
                snow.radius,
                0,
                Math.PI * 2
            );
            ctx.fill();

        });

        ctx.restore();
    }


/* -----------------------------------------------------
   1.3 CHRISTMAS ACCUMULATED SNOW PILES
   ----------------------------------------------------- */

    function createSnowPiles() {

        if (document.getElementById("christmas-snow-piles")) {
            return;
        }

        const snowPiles = document.createElement("div");
        snowPiles.id = "christmas-snow-piles";

        document.body.appendChild(snowPiles);

        for (let i = 0; i < 12; i++) {

            const sparkle = document.createElement("span");

            sparkle.className = "snow-sparkle";
            sparkle.textContent = "✦";

            sparkle.style.left = random(0, 100) + "%";
            sparkle.style.animationDelay = random(0, 3) + "s";

            snowPiles.appendChild(sparkle);

        }
    }


/* =====================================================
   SECTION 2: NEW YEAR EFFECTS
   ===================================================== */


/* -----------------------------------------------------
   2.1 NEW YEAR FIREWORK ROCKETS
   ----------------------------------------------------- */

    function launchRocket() {

        if (rockets.length >= 3) return;

        rockets.push({

            x: random(width * .12, width * .88),
            y: height + 10,

            vx: random(-35, 35),
            vy: random(-430, -320),

            targetY: random(height * .12, height * .52),

            hue: random(0, 360),
            trail: []

        });
    }


/* -----------------------------------------------------
   2.2 NEW YEAR FIREWORK EXPLOSIONS
   ----------------------------------------------------- */

    function explode(x, y, hue) {

        const count = Math.round(random(40, 70));

        for (let i = 0; i < count; i++) {

            const angle =
                Math.PI * 2 * i / count +
                random(-.08, .08);

            const speed = random(55, 220);

            fireworks.push({

                x,
                y,

                vx: Math.cos(angle) * speed,
                vy: Math.sin(angle) * speed,

                gravity: random(65, 115),
                drag: random(.975, .989),

                life: random(.75, 1.35),
                maxLife: 1.35,

                hue: hue + random(-22, 22),
                size: random(1, 2.8)

            });
        }
    }


/* -----------------------------------------------------
   2.3 DRAW FIREWORK ROCKETS
   ----------------------------------------------------- */

    function drawRockets(dt) {

        for (let i = rockets.length - 1; i >= 0; i--) {

            const r = rockets[i];

            r.trail.push({ x: r.x, y: r.y });

            if (r.trail.length > 7) {
                r.trail.shift();
            }

            r.x += r.vx * dt;
            r.y += r.vy * dt;
            r.vy += 120 * dt;

            ctx.save();

            ctx.strokeStyle =
                `hsla(${r.hue},100%,75%,.8)`;

            ctx.lineWidth = 2;
            ctx.beginPath();

            r.trail.forEach((point, index) => {

                if (index === 0) {
                    ctx.moveTo(point.x, point.y);
                } else {
                    ctx.lineTo(point.x, point.y);
                }

            });

            ctx.lineTo(r.x, r.y);
            ctx.stroke();
            ctx.restore();

            if (r.y <= r.targetY || r.vy >= 0) {

                explode(r.x, r.y, r.hue);
                rockets.splice(i, 1);

            }
        }
    }


/* -----------------------------------------------------
   2.4 DRAW FIREWORK PARTICLES
   ----------------------------------------------------- */

    function drawFireworks(dt) {

        for (let i = fireworks.length - 1; i >= 0; i--) {

            const p = fireworks[i];

            p.life -= dt;

            p.vx *= p.drag;
            p.vy = p.vy * p.drag + p.gravity * dt;

            p.x += p.vx * dt;
            p.y += p.vy * dt;

            if (p.life <= 0) {
                fireworks.splice(i, 1);
                continue;
            }

            const alpha = Math.max(
                0,
                p.life / p.maxLife
            );

            ctx.save();

            ctx.globalAlpha = alpha;

            ctx.fillStyle =
                `hsl(${p.hue},100%,70%)`;

            ctx.shadowColor =
                `hsl(${p.hue},100%,65%)`;

            ctx.shadowBlur = 10;

            ctx.beginPath();

            ctx.arc(
                p.x,
                p.y,
                p.size,
                0,
                Math.PI * 2
            );

            ctx.fill();
            ctx.restore();
        }
    }


/* =====================================================
   SECTION 3: MAIN ANIMATION
   Shared Christmas + New Year animation loop
   ===================================================== */

    function animate(time) {

        if (!document.body.contains(overlay)) return;

        const dt = Math.min(
            (time - (lastTime || time)) / 1000,
            .035
        );

        lastTime = time;

        ctx.clearRect(0, 0, width, height);

        // CHRISTMAS
        drawSnow(dt, time);

        // NEW YEAR
        if (!reducedMotion) {

            if (time - lastLaunch > 1900) {
                launchRocket();
                lastLaunch = time;
            }

            drawRockets(dt);
            drawFireworks(dt);

        }

        animationId = requestAnimationFrame(animate);
    }


/* =====================================================
   SECTION 4: INITIALIZATION & CLEANUP
   ===================================================== */

    resizeCanvas();
    createSnowPiles();

    window.addEventListener(
        "resize",
        resizeCanvas,
        { passive: true }
    );

    animationId = requestAnimationFrame(animate);


    // Disable both Christmas and New Year effects
    window.removeNewYearWinterEffects = function () {

        cancelAnimationFrame(animationId);

        window.removeEventListener(
            "resize",
            resizeCanvas
        );

        overlay.remove();

        const piles = document.getElementById(
            "christmas-snow-piles"
        );

        if (piles) piles.remove();

        delete window.removeNewYearWinterEffects;
    };

})();
