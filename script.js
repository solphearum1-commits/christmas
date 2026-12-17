(() => {
  const snowCanvas = document.getElementById("snow-canvas");
  const snowCtx = snowCanvas.getContext("2d");
  const burstCanvas = document.getElementById("burst-canvas");
  const burstCtx = burstCanvas.getContext("2d");

  const giftStage = document.getElementById("gift-stage");
  const revealStage = document.getElementById("reveal-stage");
  const giftBox = document.getElementById("gift-box");
  const loveBtn = document.getElementById("love-btn");
  const replayBtn = document.getElementById("replay-btn");
  const floatingPhotosEl = document.getElementById("floating-photos");

  const music = document.getElementById("bg-music");
  const musicToggle = document.getElementById("music-toggle");
  const musicStateIcon = document.getElementById("music-state-icon");

  let width = 0;
  let height = 0;
  let isOpened = false;

  function resize() {
    width = snowCanvas.width = burstCanvas.width = window.innerWidth;
    height = snowCanvas.height = burstCanvas.height = window.innerHeight;
  }
  window.addEventListener("resize", resize);
  resize();

  /* ---------------- Multi-Depth Snowflakes & Twinkling Stars ---------------- */
  const SNOW_COUNT = 105;
  const flakes = Array.from({ length: SNOW_COUNT }, (_, i) => ({
    x: Math.random() * width,
    y: Math.random() * height,
    r: Math.random() * 2.8 + 1,
    vy: Math.random() * 1.1 + 0.4,
    vx: (Math.random() - 0.5) * 0.45,
    alpha: Math.random() * 0.55 + 0.35,
    swing: Math.random() * Math.PI * 2,
    isCrystal: i % 9 === 0,
    rot: Math.random() * Math.PI * 2,
  }));

  const stars = Array.from({ length: 42 }, () => ({
    x: Math.random() * width,
    y: Math.random() * height * 0.72,
    r: Math.random() * 1.8 + 0.7,
    phase: Math.random() * Math.PI * 2,
    speed: Math.random() * 0.03 + 0.015,
  }));

  function animateSnow() {
    snowCtx.clearRect(0, 0, width, height);

    // Twinkling stars
    for (const s of stars) {
      s.phase += s.speed;
      const a = 0.25 + ((Math.sin(s.phase) + 1) / 2) * 0.75;
      snowCtx.beginPath();
      snowCtx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      snowCtx.fillStyle = `rgba(255, 232, 168, ${a})`;
      snowCtx.fill();
    }

    // Snowflakes
    for (const f of flakes) {
      f.swing += 0.016;
      f.y += f.vy;
      f.x += f.vx + Math.sin(f.swing) * 0.4;
      f.rot += 0.01;

      if (f.y > height + 14) {
        f.y = -14;
        f.x = Math.random() * width;
      }
      if (f.x > width + 14) f.x = -14;
      if (f.x < -14) f.x = width + 14;

      if (f.isCrystal) {
        snowCtx.save();
        snowCtx.translate(f.x, f.y);
        snowCtx.rotate(f.rot);
        snowCtx.fillStyle = `rgba(255, 250, 255, ${f.alpha + 0.15})`;
        snowCtx.font = `${f.r * 4.5}px sans-serif`;
        snowCtx.textAlign = "center";
        snowCtx.textBaseline = "middle";
        snowCtx.fillText("❄", 0, 0);
        snowCtx.restore();
      } else {
        snowCtx.beginPath();
        snowCtx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        snowCtx.fillStyle = `rgba(255, 250, 252, ${f.alpha})`;
        snowCtx.fill();
      }
    }

    requestAnimationFrame(animateSnow);
  }
  animateSnow();

  /* ---------------- Floating Moving Photos ---------------- */
  const floatConfigs = [
    { left: "4%", size: "78px", dur: "13s", delay: "-1s", tilt: "-8deg", sway: "22px", badge: "❤️", circle: false, alpha: 0.8 },
    { left: "14%", size: "64px", dur: "16s", delay: "-7s", tilt: "6deg", sway: "-24px", badge: "✨", circle: true, alpha: 0.72 },
    { left: "82%", size: "82px", dur: "14.5s", delay: "-3s", tilt: "7deg", sway: "-28px", badge: "💖", circle: false, alpha: 0.8 },
    { left: "90%", size: "62px", dur: "17s", delay: "-10s", tilt: "-5deg", sway: "20px", badge: "❄", circle: true, alpha: 0.7 },
    { left: "28%", size: "56px", dur: "19s", delay: "-12s", tilt: "-10deg", sway: "30px", badge: "🎄", circle: true, alpha: 0.55 },
    { left: "70%", size: "60px", dur: "15.5s", delay: "-5s", tilt: "9deg", sway: "-22px", badge: "♥", circle: false, alpha: 0.6 },
  ];

  function buildFloatingPhotos() {
    if (floatingPhotosEl.childElementCount > 0) return;

    floatConfigs.forEach((cfg) => {
      const item = document.createElement("div");
      item.className = "float-photo-item";
      item.style.left = cfg.left;
      item.style.setProperty("--dur", cfg.dur);
      item.style.setProperty("--delay", cfg.delay);
      item.style.setProperty("--sway", cfg.sway);
      item.style.setProperty("--max-alpha", cfg.alpha);

      const card = document.createElement("div");
      card.className = `float-photo-card${cfg.circle ? " circle" : ""}`;
      card.style.setProperty("--size", cfg.size);
      card.style.setProperty("--tilt", cfg.tilt);

      const img = document.createElement("img");
      img.src = "assets/girlfriend.jpg";
      img.alt = "";

      const badge = document.createElement("span");
      badge.className = "float-photo-badge";
      badge.textContent = cfg.badge;

      card.appendChild(img);
      card.appendChild(badge);
      item.appendChild(card);
      floatingPhotosEl.appendChild(item);
    });
  }
  buildFloatingPhotos();

  /* ---------------- Burst Particles (Hearts & Gold Sparkles) ---------------- */
  const particles = [];
  const palette = ["#f7d06b", "#ff4b72", "#ffd1dc", "#ffffff", "#ff85a1", "#7ef7c9"];
  const shapes = ["♥", "✦", "❄", "✧", "●"];

  function spawnBurst(cx, cy, count = 60) {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = Math.random() * 8 + 2.2;
      particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 2.6,
        gravity: 0.14,
        drag: 0.985,
        size: Math.random() * 14 + 10,
        alpha: 1,
        decay: Math.random() * 0.012 + 0.008,
        color: palette[Math.floor(Math.random() * palette.length)],
        shape: shapes[Math.floor(Math.random() * shapes.length)],
        rotation: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 0.14,
      });
    }
  }

  function animateBursts() {
    burstCtx.clearRect(0, 0, width, height);

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.vx *= p.drag;
      p.vy *= p.drag;
      p.vy += p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.rotSpeed;
      p.alpha -= p.decay;

      if (p.alpha <= 0) {
        particles.splice(i, 1);
        continue;
      }

      burstCtx.save();
      burstCtx.globalAlpha = Math.max(0, p.alpha);
      burstCtx.translate(p.x, p.y);
      burstCtx.rotate(p.rotation);
      burstCtx.fillStyle = p.color;
      burstCtx.font = `${p.size}px sans-serif`;
      burstCtx.textAlign = "center";
      burstCtx.textBaseline = "middle";
      burstCtx.fillText(p.shape, 0, 0);
      burstCtx.restore();
    }

    requestAnimationFrame(animateBursts);
  }
  animateBursts();

  /* ---------------- Audio Control ---------------- */
  function startMusic() {
    musicToggle.classList.remove("hidden");
    music.volume = 0;
    const playPromise = music.play();

    if (playPromise !== undefined) {
      playPromise
        .then(() => {
          musicToggle.classList.remove("paused");
          musicStateIcon.textContent = "⏸";
          let vol = 0;
          const fade = setInterval(() => {
            vol = Math.min(0.85, vol + 0.08);
            music.volume = vol;
            if (vol >= 0.85) clearInterval(fade);
          }, 80);
        })
        .catch(() => {
          musicToggle.classList.add("paused");
          musicStateIcon.textContent = "▶";
        });
    }
  }

  musicToggle.addEventListener("click", (e) => {
    e.stopPropagation();
    if (music.paused) {
      music.play();
      musicToggle.classList.remove("paused");
      musicStateIcon.textContent = "⏸";
    } else {
      music.pause();
      musicToggle.classList.add("paused");
      musicStateIcon.textContent = "▶";
    }
  });

  /* ---------------- Gift Open & Replay ---------------- */
  giftBox.addEventListener("click", () => {
    if (isOpened) return;
    isOpened = true;

    const rect = giftBox.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    giftBox.classList.add("opening");
    startMusic();
    spawnBurst(cx, cy, 90);

    setTimeout(() => {
      giftStage.classList.remove("active");
      revealStage.classList.add("active");
      revealStage.setAttribute("aria-hidden", "false");
      floatingPhotosEl.classList.add("active");
      spawnBurst(width * 0.5, height * 0.35, 70);
    }, 520);
  });

  loveBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const rect = loveBtn.getBoundingClientRect();
    spawnBurst(rect.left + rect.width / 2, rect.top, 52);
    setTimeout(() => spawnBurst(width * 0.28, height * 0.35, 36), 160);
    setTimeout(() => spawnBurst(width * 0.72, height * 0.35, 36), 280);
  });

  replayBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    isOpened = false;
    revealStage.classList.remove("active");
    revealStage.setAttribute("aria-hidden", "true");
    floatingPhotosEl.classList.remove("active");
    giftBox.classList.remove("opening");
    giftStage.classList.add("active");
  });

  // Tap anywhere on the reveal screen for extra hearts/sparkles
  revealStage.addEventListener("click", (e) => {
    if (e.target.closest("button")) return;
    spawnBurst(e.clientX, e.clientY, 26);
  });
})();
