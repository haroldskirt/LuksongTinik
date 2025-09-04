document.addEventListener('DOMContentLoaded', () => {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const btnStart = document.getElementById("btnStart");
  const btnReset = document.getElementById("btnReset");
  const debugEl = document.getElementById("debug");

  function dbg(msg) {
    if (debugEl) debugEl.textContent = msg;
    console.log("[LuksongTinik]", msg);
  }

  // Game state
  let gameRunning = false;
  let rafId = null;
  let level = 1;
  let score = 0;

  const groundY = canvas.height - 50;

  // Player
  const player = { x: 100, y: groundY - 40, w: 30, h: 40, vy: 0, onGround: true };
  // Thorn
  const thorn = { x: 420, y: groundY - 20, w: 60, h: 20 };

  const keys = { left: false, right: false };

  function clamp(v, a, b) {
    return Math.max(a, Math.min(b, v));
  }

  function resetGame() {
    level = 1;
    score = 0;
    player.x = 100;
    player.y = groundY - player.h;
    player.vy = 0;
    player.onGround = true;
    thorn.x = canvas.width * 0.55;
    thorn.y = groundY - 20;
    stopLoop();
    draw();
    dbg("Ready — click Start (use ← → to run, Space to jump)");
  }

  function startLoop() {
    if (gameRunning) return;
    gameRunning = true;
    dbg("Game started");
    rafId = requestAnimationFrame(loop);
  }

  function stopLoop() {
    if (!gameRunning) return;
    gameRunning = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = null;
    dbg("Game stopped");
  }

  function loop() {
    update();
    draw();
    if (gameRunning) rafId = requestAnimationFrame(loop);
  }

  function update() {
    const speed = 4;
    if (keys.left) player.x -= speed;
    if (keys.right) player.x += speed;

    player.x = clamp(player.x, 0, canvas.width - player.w);

    if (!player.onGround) {
      player.vy += 0.6;
      player.y += player.vy;
    }
    if (player.y + player.h >= groundY) {
      player.y = groundY - player.h;
      player.vy = 0;
      player.onGround = true;
    }

    // Collision with thorn
    const hit = player.x < thorn.x + thorn.w &&
                player.x + player.w > thorn.x &&
                player.y + player.h > thorn.y;

    if (hit) {
      stopLoop();
      dbg("Game Over — you hit the tinik. Final score: " + score);
      setTimeout(() => alert("Game Over! Final Score: " + score), 50);
      return;
    }

    // Passing the thorn
    if (player.x > thorn.x + thorn.w) {
      level++;
      score += 100;
      player.x = 100;
      player.y = groundY - player.h;
      player.vy = 0;
      player.onGround = true;
      thorn.y = groundY - 20 - (level - 1) * 10;
      if (thorn.y < 100) thorn.y = 100;
      dbg("Level " + level + " — thorn raised. Score: " + score);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    // background
    ctx.fillStyle = "#0b1224";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // ground
    ctx.fillStyle = "#0c4a6e";
    ctx.fillRect(0, groundY, canvas.width, canvas.height - groundY);

    // thorn
    ctx.fillStyle = "#8b5cf6";
    ctx.fillRect(thorn.x, thorn.y, thorn.w, thorn.h);

    // player
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(player.x, player.y, player.w, player.h);

    // HUD
    ctx.fillStyle = "#e6eef2";
    ctx.font = "16px Arial";
    ctx.fillText("Level: " + level, 10, 22);
    ctx.fillText("Score: " + score, 10, 44);
  }

  // Controls
  window.addEventListener("keydown", (e) => {
    if (["ArrowLeft", "ArrowRight", " "].includes(e.key)) e.preventDefault();

    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = true;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = true;

    if ((e.code === "Space" || e.key === " ") && player.onGround) {
      player.vy = -12;
      player.onGround = false;
    }
  });

  window.addEventListener("keyup", (e) => {
    if (e.key === "ArrowLeft" || e.key === "a" || e.key === "A") keys.left = false;
    if (e.key === "ArrowRight" || e.key === "d" || e.key === "D") keys.right = false;
  });

  // Buttons
  btnStart.addEventListener("click", () => {
    startLoop();
  });
  btnReset.addEventListener("click", () => {
    resetGame();
  });

  // Start
  resetGame();
});
