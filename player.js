'use strict';
(() => {
  const node = (id) => document.getElementById(id);
  const stage = node('stage'),
    video = node('movie'),
    play = node('play'),
    mute = node('mute'),
    repeat = node('repeat');
  const full = node('fullscreen'),
    status = node('videoStatus'),
    progress = node('elapsed');
  const lessMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
  // 跳转目标只读取站点配置。空值或不安全的链接会隐藏对应入口。
  for (const id of ['customize', 'sample']) {
    const href = window.PINE_LINKS?.[id];
    if (!href) continue;
    try {
      const url = new URL(href);
      if (url.protocol !== 'https:' || url.username || url.password) continue;
      node(id).href = url.href;
      node(id).hidden = false;
    } catch {
      console.warn('请检查 config.js 中的 ' + id + ' 链接');
    }
  }

  document.querySelector('.controls').hidden = false;
  progress.hidden = false;
  let timer,
    hinted = false,
    soundChosen = false,
    keyboard = false,
    finished = false,
    firstPlay = true,
    resume = false;
  // 自动有声播放受阻时，允许轻触画面开声。用户主动静音后不再触发。
  let needsSoundTap = false;
  const canTapForSound = () => needsSoundTap && video.muted && (!video.paused || firstPlay);
  const quiet = () => document.body.classList.contains('quiet');
  function show(visible, manual = false) {
    clearTimeout(timer);
    if (visible) node('hint').classList.remove('once');
    // 自动收起播放栏时保留定制入口。手动隐藏时让出整幅画面。
    document.body.classList.toggle('quiet', !visible);
    document.body.classList.toggle('immersive', !visible && manual);
    stage.setAttribute('aria-expanded', String(visible));
    const offer = canTapForSound();
    node('hint').textContent = offer ? '轻点画面，开启声音' : '轻点画面，显示操作';
    stage.setAttribute(
      'aria-label',
      offer ? '轻点画面开启声音' : visible ? '轻点画面隐藏操作' : '轻点画面显示操作',
    );
    if (visible && !video.paused && !video.ended && !keyboard && !status.textContent) {
      timer = setTimeout(
        () => {
          if (!hinted) {
            hinted = true;
            node('hint').classList.add('once');
          }
          show(false);
        },
        !soundChosen && !hinted && video.muted ? 6500 : 4000,
      );
    }
  }
  function label(button, text) {
    button.setAttribute('aria-label', text);
    button.title = text;
  }
  function refresh() {
    const running = !video.paused && !video.ended;
    const text = running ? '暂停' : finished ? '再看一次' : '播放';
    play.dataset.mode = running ? 'playing' : finished ? 'replay' : 'paused';
    label(play, text);
    play.querySelector('span').textContent = text;
    mute.setAttribute('aria-pressed', String(video.muted));
    mute.querySelector('span').textContent = video.muted ? '开启声音' : '静音';
    label(mute, mute.querySelector('span').textContent);
    repeat.setAttribute('aria-pressed', String(video.loop));
    repeat.title = video.loop ? '关闭循环' : '开启循环';
    show(true);
  }
  function fail() {
    status.textContent = '暂时无法播放，点播放重试。';
    refresh();
  }
  let attempt = 0;
  function setMuted(value) {
    video.defaultMuted = value;
    video.muted = value;
  }
  function chooseSound(muted) {
    needsSoundTap = false;
    soundChosen = true;
    setMuted(muted);
  }
  async function start({ auto = false, rewind = false } = {}) {
    const request = ++attempt,
      audible = !video.muted;
    if (video.error) video.load();
    if (finished || rewind) {
      video.currentTime = 0;
      progress.value = 0;
    }
    finished = false;
    status.textContent = '';
    try {
      await video.play();
      if (request === attempt && rewind) refresh();
    } catch (e) {
      if (request !== attempt || e.name === 'AbortError' || document.hidden) return;
      // 浏览器限制有声播放时，在同一视频上重试一次静音播放。
      if (audible && !video.muted && (e.name === 'NotAllowedError' || e.name === 'SecurityError')) {
        needsSoundTap = !soundChosen;
        soundChosen = false;
        hinted = false;
        setMuted(true);
        refresh();
        return start({ auto: true });
      }
      if (auto || e.name === 'NotAllowedError') {
        status.textContent = '轻点播放，欣赏松林初雪';
        refresh();
      } else fail();
    }
  }
  video.onplaying = () => {
    firstPlay = false;
    status.textContent = '';
    if (!quiet()) refresh();
  };
  video.onpause = refresh;
  video.onvolumechange = refresh;
  video.onloadedmetadata = () => {
    progress.max = video.duration;
  };
  video.ontimeupdate = () => {
    progress.value = video.currentTime;
  };
  video.onended = () => {
    finished = true;
    refresh();
  };
  video.onerror = fail;
  play.onclick = () => {
    if (video.paused) return start();
    attempt++;
    video.pause();
  };
  node('restart').onclick = () => start({ rewind: true });
  function toggleSound() {
    attempt++;
    chooseSound(!video.muted);
    if (!video.muted && video.paused) start();
    refresh();
  }
  mute.onclick = toggleSound;
  repeat.onclick = () => {
    video.loop = !video.loop;
    refresh();
  };
  // 在点击事件中直接切换声音，保持当前进度。
  stage.onclick = () => {
    if (canTapForSound()) return toggleSound();
    if (video.paused && firstPlay) return start();
    show(quiet(), true);
  };
  stage.onkeydown = (e) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      if (!e.repeat) stage.click();
    }
  };
  document.addEventListener('pointerdown', () => {
    keyboard = false;
  });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Tab') {
      keyboard = true;
      show(true);
    }
    if (e.key === 'Escape' && !document.fullscreenElement) show(true);
  });
  document.addEventListener('focusin', () => {
    if (keyboard) show(true);
  });
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) {
      attempt++;
      resume = video.muted && !video.paused && !video.ended;
      video.pause();
    } else if (resume) {
      resume = false;
      start({ auto: true });
    }
  });
  // 让整个页面进入全屏，保留播放和定制入口。
  const page = document.documentElement;
  if (document.fullscreenEnabled && page.requestFullscreen && document.exitFullscreen) {
    function syncFull() {
      const on = !!document.fullscreenElement;
      const text = on ? '退出全屏' : '全屏';
      full.setAttribute('aria-pressed', String(on));
      full.querySelector('span').textContent = text;
      label(full, text);
    }
    syncFull();
    full.hidden = false;
    document.addEventListener('fullscreenchange', () => {
      syncFull();
      show(true);
    });
    full.onclick = async () => {
      try {
        if (document.fullscreenElement) await document.exitFullscreen();
        else await page.requestFullscreen();
      } catch {
        full.hidden = true;
        status.textContent = '此浏览器不支持系统全屏，已铺满页面。';
        show(true);
        setTimeout(() => {
          if (status.textContent.startsWith('此浏览器')) {
            status.textContent = '';
            show(true);
          }
        }, 2300);
      }
    };
  }
  const auto = !lessMotion.matches && !(navigator.connection && navigator.connection.saveData);
  setMuted(!auto);
  refresh();
  if (auto) {
    if (document.hidden) resume = true;
    else start({ auto: true });
  }
  // 用飘雪填充视频外的区域，保持树的原始比例。
  const sky = node('sky'),
    g = sky.getContext('2d');
  if (!g) return;
  let frame = 0,
    previous = 0,
    flakes = [];
  function fit() {
    const w = stage.clientWidth,
      h = stage.clientHeight;
    if (!w || !h) return;
    const scale = Math.min(1.5, window.devicePixelRatio || 1, 2048 / Math.max(w, h));
    sky.width = Math.round(w * scale);
    sky.height = Math.round(h * scale);
    let seed = 1225;
    const random = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
    const count = Math.min(670, Math.ceil((w * h) / 2350) + 65);
    flakes = Array.from({ length: count }, () => {
      const depth = random() ** 3;
      return {
        x: random(),
        y: random(),
        phase: random() * 6.283,
        r: (0.42 + depth * 1.6) * scale,
        drift: scale * (6 + depth * 16),
        turns: depth > 0.6 ? 2 : 1,
        tint: random() < 0.86 ? '#ceffea' : '#ffe1a0',
        a: 0.21 + 0.47 * random(),
      };
    });
    draw();
  }
  function draw() {
    const { width: w, height: h } = sky,
      phase = video.currentTime / progress.max,
      angle = phase * 2 * Math.PI;
    g.clearRect(0, 0, w, h);
    for (const flake of flakes) {
      const x = flake.x * w + Math.sin(angle + flake.phase) * flake.drift;
      const y = ((flake.y + phase * flake.turns) % 1) * h;
      const a = flake.a * (0.75 + 0.25 * Math.cos(angle * 2 + flake.phase));
      g.fillStyle = flake.tint;
      if (flake.r > 1.6) {
        g.globalAlpha = a * 0.084;
        g.beginPath();
        g.arc(x, y, flake.r * 3, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = a;
      g.beginPath();
      g.arc(x, y, flake.r, 0, Math.PI * 2);
      g.fill();
    }
  }
  function animate(now) {
    frame = 0;
    if (document.hidden || video.paused || video.ended || lessMotion.matches) return;
    if (now - previous >= 40) {
      previous = now;
      draw();
    }
    frame = requestAnimationFrame(animate);
  }
  video.addEventListener('playing', () => {
    if (!frame) frame = requestAnimationFrame(animate);
  });
  window.addEventListener('resize', fit);
  fit();
})();
