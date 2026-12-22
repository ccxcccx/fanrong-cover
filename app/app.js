(function () {
  'use strict';
  var D = window.FanrongDraw;
  function $(id) { return document.getElementById(id); }
  var canvas = $('cover');

  var LEVELS = {
    0: ['素颜版', '原样也好看。往右拖，加一点热闹。'],
    20: ['一点心动', '长出一只蝴蝶结。下一步：试试一双彩袜或一枚胸针。'],
    40: ['层次上身', '蕾丝、珍珠和流苏登场。下一步：软硬材质撞一撞。'],
    60: ['丰盛有戏', '铺上天鹅绒和动物纹。下一步：让一处图案当主角。'],
    80: ['华丽加冕', '吊灯、鲜花和金色雕花。下一步：同色系叠出层次。'],
    100: ['繁荣全盛', '整个世界进入繁荣全盛时期！']
  };
  var COLORS = [['波尔多红', '#6d1a2c'], ['山楂红', '#a8322d'], ['喜悦粉', '#b84d70'], ['榉木绿', '#3f5a3c'], ['拿铁色', '#835e40']];
  var SCENES = [['', '原片'], ['snow', '圣诞飘雪'], ['party', '年末派对']];
  var CLAIMS = ['穿得丰盛，活得生动', '旧衣服，新热闹', '今天，我值得盛装', '多一层，多一点兴致'];
  var TAGS = ['叠穿', '配色', '配饰', '材质', '巧思'];

  var state = {
    img: null, view: { zoom: 1, ox: 0.5, oy: 0.15, rot: 0 },
    level: 40, levelName: LEVELS[40][0], color: COLORS[0][1],
    scene: '', claim: CLAIMS[0], spots: []
  };
  var tab = 'photo', tag = TAGS[0], queued = false, busy = false, hintTimer = 0;

  function hint(text, keep) {
    clearTimeout(hintTimer);
    $('hint').textContent = text;
    if (text && !keep) hintTimer = setTimeout(function () { $('hint').textContent = ''; }, 2600);
  }
  function draw() {
    if (queued || !state.img) return;
    queued = true;
    requestAnimationFrame(function () { queued = false; D.render(canvas, state); });
  }
  function resize() {
    var box = $('stage'), w = box.clientWidth - 24, h = box.clientHeight - 8;
    var s = Math.max(120, Math.min(w, h * 0.75));
    canvas.style.width = s + 'px'; canvas.style.height = s / 0.75 + 'px';
  }

  function chips(box, items, label, isOn, pick, style) {
    items.forEach(function (item) {
      var b = document.createElement('button');
      b.type = 'button'; b.textContent = label(item);
      b.setAttribute('aria-label', label(item) || item[0]);
      if (style) style(b, item);
      if (isOn(item)) b.className = 'on';
      b.addEventListener('click', function () {
        Array.prototype.forEach.call(box.children, function (x) { x.className = ''; });
        b.className = 'on'; pick(item); draw();
      });
      box.appendChild(b);
    });
  }

  function load(src, done) {
    var img = new Image();
    img.onload = function () { done(img); };
    img.onerror = function () { hint('这张图读取失败，换一张试试', true); };
    img.src = src;
  }
  function usePhoto(img) {
    // 大图先缩小，省内存
    var s = Math.min(1, 1600 / Math.max(img.width, img.height)), c = document.createElement('canvas');
    c.width = Math.round(img.width * s); c.height = Math.round(img.height * s);
    c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
    state.img = c; state.sample = false; state.view = { zoom: 1, ox: 0.5, oy: 0.3, rot: 0 }; state.spots = [];
    $('zoom').value = 100;
  }

  $('file').addEventListener('change', function () {
    var file = this.files && this.files[0];
    this.value = '';
    if (!file) return;
    var url = URL.createObjectURL(file);
    load(url, function (img) {
      usePhoto(img); URL.revokeObjectURL(url); draw(); hint('照片已换好，拖动可调整位置');
    });
  });
  $('rotate').addEventListener('click', function () {
    state.view.rot = (state.view.rot + 1) % 4; state.spots = []; draw();
  });
  $('zoom').addEventListener('input', function () { state.view.zoom = this.value / 100; draw(); });
  function setLevel(v) {
    state.level = v; state.levelName = LEVELS[v][0];
    $('levelText').textContent = v + '% · ' + LEVELS[v][0];
    $('levelTip').textContent = LEVELS[v][1];
  }
  $('level').addEventListener('input', function () { setLevel(Number(this.value)); draw(); });
  $('claim').addEventListener('input', function () { state.claim = this.value.trim() || CLAIMS[0]; draw(); });
  $('undo').addEventListener('click', function () { state.spots.pop(); draw(); });

  Array.prototype.forEach.call($('tabs').children, function (b) {
    b.addEventListener('click', function () {
      tab = b.getAttribute('data-tab');
      Array.prototype.forEach.call($('tabs').children, function (x) { x.className = x === b ? 'on' : ''; });
      Array.prototype.forEach.call(document.querySelectorAll('.pane'), function (p) {
        p.className = 'pane' + (p.id === 'pane-' + tab ? ' on' : '');
      });
    });
  });

  // 拖动取景 / 点选亮点
  var drag = null;
  function point(e) {
    var r = canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) * 1080 / r.width, y: (e.clientY - r.top) * 1440 / r.height };
  }
  function clamp01(v) { return Math.max(0, Math.min(1, v)); }
  canvas.addEventListener('pointerdown', function (e) {
    if (!state.img) return;
    var p = point(e), v = state.view;
    drag = { x: p.x, y: p.y, ox: v.ox, oy: v.oy, moved: false };
    if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener('pointermove', function (e) {
    if (!drag) return;
    var p = point(e), dx = p.x - drag.x, dy = p.y - drag.y, q = D.place(state.img, state.view);
    if (Math.abs(dx) + Math.abs(dy) > 14) drag.moved = true;
    if (!drag.moved) return;
    if (q.w > D.FRAME.w + 1) state.view.ox = clamp01(drag.ox - dx / (q.w - D.FRAME.w));
    if (q.h > D.FRAME.h + 1) state.view.oy = clamp01(drag.oy - dy / (q.h - D.FRAME.h));
    draw();
  });
  canvas.addEventListener('pointercancel', function () { drag = null; });
  canvas.addEventListener('pointerup', function (e) {
    var d = drag, p, q, F = D.FRAME;
    drag = null;
    if (!d || d.moved || tab !== 'detail') return;
    p = point(e);
    if (p.x < F.x || p.x > F.x + F.w || p.y < F.y || p.y > F.y + F.h) return;
    if (state.spots.length >= 3) { hint('最多 3 处亮点，先撤销一处'); return; }
    q = D.place(state.img, state.view);
    state.spots.push({ u: (p.x - q.x) / q.w, v: (p.y - q.y) / q.h, tag: tag });
    draw();
  });

  // 导出与端能力
  function api(name) {
    var t = window.xhs && window.xhs.miniTool;
    return t && typeof t[name] === 'function' ? t : null;
  }
  function coverData() { D.render(canvas, state); return canvas.toDataURL('image/jpeg', 0.92); }
  function toFile(data) {
    var t = api('writeTempFile');
    if (!t) return Promise.resolve(data);
    return t.writeTempFile({ data: data }).then(function (r) { return r.filePath; });
  }
  function preview(data, text) {
    $('modalImg').src = data; $('modalText').textContent = text; $('modal').hidden = false;
  }
  function run(task) {
    if (busy) return;
    busy = true; $('save').disabled = true; $('post').disabled = true;
    var data = '';
    function done() { busy = false; $('save').disabled = false; $('post').disabled = false; }
    new Promise(function (resolve) { data = coverData(); resolve(data); })
      .then(task)
      .then(done, function () {
        done(); hint('');
        if (data) preview(data, '没有完成。请检查相册权限后重试，也可以截图保存这张封面。');
        else hint('封面导出失败，请换一张照片试试', true);
      });
  }
  $('save').addEventListener('click', function () {
    run(function (data) {
      var t = api('saveImageToPhotosAlbum');
      if (!t) { preview(data, '当前环境不支持直接保存，请在小红书 App 中打开，或长按 / 截图保存。'); return null; }
      return toFile(data).then(function (path) { return t.saveImageToPhotosAlbum({ filePath: path }); })
        .then(function () { hint('已保存到相册'); });
    });
  });
  $('post').addEventListener('click', function () {
    run(function (data) {
      var t = api('postNote');
      if (!t) { preview(data, '发笔记需要在小红书 App 中打开。这是你的封面预览。'); return null; }
      var ba = document.createElement('canvas'); ba.width = 1080; ba.height = 1440;
      D.compare(ba, state, canvas);
      return Promise.all([toFile(data), toFile(ba.toDataURL('image/jpeg', 0.9))]).then(function (files) {
        return t.postNote({
          title: '我的繁荣封面出刊了',
          content: '我的繁荣主张：' + state.claim + '\n繁荣浓度 ' + state.level + '% · ' + state.levelName + '\n#繁荣主义',
          pageType: 'photo_publish',
          mediaInfo: { image_resources: [{ url: files[0] }, { url: files[1] }] }
        });
      });
    });
  });
  $('modalClose').addEventListener('click', function () { $('modal').hidden = true; $('modalImg').removeAttribute('src'); });

  // 避让容器顶部按钮
  function avoidButtons() {
    var t = api('getWindowInfo');
    if (!t) return;
    t.getWindowInfo().then(function (info) {
      var m = info.menuButtons || {};
      var rects = (m.capsule ? [m.capsule] : [m.back, m.me, m.share]).filter(function (r) { return r && r.height > 0; });
      var top = rects.reduce(function (n, r) { return Math.max(n, r.bottom); }, info.safeArea ? info.safeArea.top : 0);
      document.documentElement.style.setProperty('--content-top', top + 'px');
      resize();
    }, function () {});
  }

  chips($('tags'), TAGS, function (t) { return t; }, function (t) { return t === tag; }, function (t) { tag = t; });
  chips($('scenes'), SCENES, function (s) { return s[1]; }, function (s) { return s[0] === state.scene; }, function (s) { state.scene = s[0]; });
  chips($('colors'), COLORS, function () { return ''; }, function (c) { return c[1] === state.color; },
    function (c) { state.color = c[1]; }, function (b, c) { b.style.backgroundColor = c[1]; b.setAttribute('aria-label', c[0]); });
  chips($('claims'), CLAIMS, function (t) { return t; }, function (t) { return t === state.claim; },
    function (t) { state.claim = t; $('claim').value = ''; });
  setLevel(40);
  window.addEventListener('resize', resize);
  resize(); avoidButtons();

  load('./critical/sample.jpg', function (img) {
    if (state.img) return;
    state.img = img; state.sample = true; D.render(canvas, state);
    $('save').disabled = false; $('post').disabled = false;
    hint('示例照片由 AI 生成，换上你的穿搭试试', true);
    hintTimer = setTimeout(function () { hint(''); }, 3500);
  });
  $('file').addEventListener('change', function () { $('save').disabled = false; $('post').disabled = false; });
}());
