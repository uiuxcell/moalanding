/* MOA confetti — 외부 사이트 없이 동작하는 로컬 confetti (canvas-confetti 옵션 호환: particleCount, angle, spread, startVelocity, origin, colors, ticks, gravity, decay, scalar, zIndex) */
(function () {
  var canvas = null, ctx = null, parts = [], raf = 0, dpr = 1;
  function setup(z) {
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.style.cssText = 'position:fixed;inset:0;width:100%;height:100%;pointer-events:none';
      ctx = canvas.getContext('2d');
    }
    canvas.style.zIndex = String(z == null ? 100 : z);
    if (!canvas.parentNode) document.body.appendChild(canvas);
    dpr = 1;
    var w = document.documentElement.clientWidth, h = document.documentElement.clientHeight;
    if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  }
  function hex(c) {
    c = String(c).replace('#', '');
    if (c.length === 3) c = c[0] + c[0] + c[1] + c[1] + c[2] + c[2];
    return { r: parseInt(c.slice(0, 2), 16), g: parseInt(c.slice(2, 4), 16), b: parseInt(c.slice(4, 6), 16) };
  }
  var last = 0, STEP = 1000 / 60;
  function loop(t) {
    // 원본처럼 60fps 고정 (120Hz 화면에서 두 배 빨라지는 현상 방지)
    if (last && t - last < STEP - 1) { raf = requestAnimationFrame(loop); return; }
    last = t; tick();
  }
  function tick() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    parts = parts.filter(function (p) {
      p.x += Math.cos(p.angle2D) * p.velocity + p.drift;
      p.y += Math.sin(p.angle2D) * p.velocity + p.gravity;
      p.velocity *= p.decay;
      p.wobble += p.wobbleSpeed;
      p.wobbleX = p.x + 10 * p.scalar * Math.cos(p.wobble);
      p.wobbleY = p.y + 10 * p.scalar * Math.sin(p.wobble);
      p.tiltAngle += 0.1;
      p.tiltSin = Math.sin(p.tiltAngle); p.tiltCos = Math.cos(p.tiltAngle);
      p.random = Math.random() + 2;
      var prog = p.tick++ / p.totalTicks;
      var x1 = p.x + p.random * p.tiltCos, y1 = p.y + p.random * p.tiltSin;
      var x2 = p.wobbleX + p.random * p.tiltCos, y2 = p.wobbleY + p.random * p.tiltSin;
      ctx.fillStyle = 'rgba(' + p.c.r + ',' + p.c.g + ',' + p.c.b + ',' + (1 - prog) + ')';
      ctx.beginPath();
      if (p.shape === 'circle') {
        ctx.ellipse(p.x, p.y, Math.abs(x2 - x1) * p.ovalScalar, Math.abs(y2 - y1) * p.ovalScalar, Math.PI / 10 * p.wobble, 0, 2 * Math.PI);
      } else {
        ctx.moveTo(Math.floor(p.x), Math.floor(p.y));
        ctx.lineTo(Math.floor(p.wobbleX), Math.floor(y1));
        ctx.lineTo(Math.floor(x2), Math.floor(y2));
        ctx.lineTo(Math.floor(x1), Math.floor(p.wobbleY));
      }
      ctx.closePath(); ctx.fill();
      return p.tick < p.totalTicks;
    });
    if (parts.length) raf = requestAnimationFrame(loop);
    else { raf = 0; last = 0; ctx.clearRect(0, 0, canvas.width, canvas.height); if (canvas.parentNode) canvas.parentNode.removeChild(canvas); }
  }
  window.confetti = function (o) {
    o = o || {};
    setup(o.zIndex);
    var n = o.particleCount == null ? 50 : o.particleCount, angle = (o.angle == null ? 90 : o.angle) * Math.PI / 180,
      spread = (o.spread == null ? 45 : o.spread) * Math.PI / 180, vel = o.startVelocity == null ? 45 : o.startVelocity,
      org = o.origin || {}, ox = (org.x == null ? 0.5 : org.x) * canvas.width, oy = (org.y == null ? 0.5 : org.y) * canvas.height,
      colors = (o.colors || ['#26ccff', '#a25afd', '#ff5e7e', '#88ff5a', '#fcff42', '#ffa62d', '#ff36ff']).map(hex),
      scalar = (o.scalar == null ? 1 : o.scalar) * dpr, ticks = o.ticks == null ? 200 : o.ticks;
    for (var i = 0; i < n; i++) {
      parts.push({
        x: ox, y: oy, wobble: Math.random() * 10, wobbleSpeed: Math.min(0.11, Math.random() * 0.1 + 0.05),
        velocity: (vel * 0.5 + Math.random() * vel) * dpr, angle2D: -angle + (0.5 * spread - Math.random() * spread),
        tiltAngle: (Math.random() * 0.5 + 0.25) * Math.PI, c: colors[i % colors.length],
        shape: Math.random() < 0.5 ? 'square' : 'circle', tick: 0, totalTicks: ticks,
        decay: o.decay == null ? 0.9 : o.decay, drift: o.drift || 0, random: Math.random() + 2,
        tiltSin: 0, tiltCos: 0, wobbleX: 0, wobbleY: 0, gravity: (o.gravity == null ? 1 : o.gravity) * 3 * dpr,
        ovalScalar: 0.6, scalar: scalar
      });
    }
    if (!raf) raf = requestAnimationFrame(loop);
  };
})();
