/* 封面绘制：全部装饰由 Canvas 现场绘制，不依赖素材包 */
(function () {
  'use strict';
  var W = 1080, H = 1440;
  var FRAME = { x: 40, y: 260, w: 1000, h: 1140 };
  var SERIF = 'Didot,"Bodoni 72",Georgia,"Songti SC",STSong,"Noto Serif CJK SC",serif';
  var CREAM = '#f7eedd', GOLD = '#cfa85a';

  // 固定伪随机，保证同一状态每次画面一致
  function rng(seed) {
    var s = seed;
    return function () { s = (s * 16807) % 2147483647; return s / 2147483647; };
  }
  function circle(c, x, y, r, fill) {
    c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fillStyle = fill; c.fill();
  }
  function pearl(c, x, y, r) {
    var g = c.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r);
    g.addColorStop(0, '#fff'); g.addColorStop(0.6, '#f1e6d8'); g.addColorStop(1, '#b5a490');
    circle(c, x, y, r, g);
  }
  function bow(c, x, y, s, color, rot) {
    c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s);
    c.fillStyle = color; c.shadowColor = 'rgba(0,0,0,.3)'; c.shadowBlur = 14; c.shadowOffsetY = 7;
    [-1, 1].forEach(function (d) {
      c.beginPath(); c.moveTo(0, 0);
      c.bezierCurveTo(d * 40, -70, d * 120, -55, d * 105, 0);
      c.bezierCurveTo(d * 120, 50, d * 45, 55, 0, 0); c.fill();
      c.beginPath(); c.moveTo(d * 8, 8); c.lineTo(d * 70, 130); c.lineTo(d * 45, 118);
      c.lineTo(d * 30, 142); c.lineTo(0, 14); c.fill();
    });
    c.shadowColor = 'transparent';
    c.strokeStyle = 'rgba(255,255,255,.25)'; c.lineWidth = 4;
    [-1, 1].forEach(function (d) {
      c.beginPath(); c.moveTo(d * 18, -6); c.quadraticCurveTo(d * 60, -34, d * 90, -20); c.stroke();
    });
    circle(c, 0, 2, 22, color); circle(c, -6, -4, 7, 'rgba(255,255,255,.25)');
    c.restore();
  }
  function flower(c, x, y, r, color) {
    var i;
    c.save(); c.translate(x, y); c.shadowColor = 'rgba(0,0,0,.25)'; c.shadowBlur = 10;
    for (i = 0; i < 8; i++) { c.rotate(Math.PI / 4); circle(c, 0, -r * 0.62, r * 0.44, color); }
    c.shadowColor = 'transparent';
    for (i = 0; i < 6; i++) { c.rotate(Math.PI / 3); circle(c, 0, -r * 0.3, r * 0.27, 'rgba(255,255,255,.28)'); }
    circle(c, 0, 0, r * 0.24, GOLD); c.restore();
  }
  function star(c, x, y, r, color) {
    c.beginPath(); c.moveTo(x, y - r);
    c.quadraticCurveTo(x, y, x + r, y); c.quadraticCurveTo(x, y, x, y + r);
    c.quadraticCurveTo(x, y, x - r, y); c.quadraticCurveTo(x, y, x, y - r);
    c.fillStyle = color; c.fill();
  }
  function lace(c, y, dir) {
    var x;
    c.save(); c.fillStyle = 'rgba(255,250,240,.93)';
    c.fillRect(FRAME.x, dir > 0 ? y : y - 16, FRAME.w, 16);
    for (x = FRAME.x + 25; x < FRAME.x + FRAME.w; x += 50) {
      c.beginPath(); c.arc(x, y + dir * 16, 25, 0, Math.PI, dir < 0); c.fill();
      circle(c, x, y + dir * 25, 6, 'rgba(90,40,40,.45)');
      circle(c, x, y + dir * 8, 3, 'rgba(90,40,40,.4)');
    }
    c.restore();
  }
  function tassel(c, x, y, len, color) {
    var i;
    c.strokeStyle = GOLD; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + len); c.stroke();
    circle(c, x, y + len, 15, GOLD);
    c.strokeStyle = color; c.lineWidth = 3;
    for (i = -9; i <= 9; i++) {
      c.beginPath(); c.moveTo(x + i, y + len + 10);
      c.quadraticCurveTo(x + i * 2, y + len + 55, x + i * 2.6, y + len + 100 + (i % 3) * 5); c.stroke();
    }
  }
  function leopard(c, x, y, w, h) {
    var r = rng(77), i, px, py, s;
    c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    c.fillStyle = '#c3975c'; c.fillRect(x, y, w, h);
    for (i = 0; i < Math.floor(w * h / 1100); i++) {
      px = x + r() * w; py = y + r() * h; s = 7 + r() * 9;
      circle(c, px, py, s * 0.55, '#8a5a2b');
      c.strokeStyle = '#2b1a10'; c.lineWidth = 5;
      c.beginPath(); c.arc(px, py, s, r() * 3, r() * 3 + 4); c.stroke();
    }
    c.restore();
  }
  function chandelier(c, x, y) {
    var i, k, px;
    c.save(); c.strokeStyle = GOLD; c.lineWidth = 5;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + 60); c.stroke();
    for (i = -3; i <= 3; i++) {
      px = x + i * 38;
      c.beginPath(); c.moveTo(x, y + 45); c.quadraticCurveTo(px, y + 110, px, y + 65); c.stroke();
      star(c, px, y + 52, 15, '#fff3b0');
      for (k = 0; k < 4 - Math.abs(i) % 2; k++) pearl(c, px, y + 98 + k * 17 - Math.abs(i) * 4, 6);
    }
    c.restore();
  }

  function decorate(c, level, color) {
    var i, r, x, y;
    if (level >= 60) { // 天鹅绒与动物纹
      c.save();
      c.strokeStyle = color; c.lineWidth = 34;
      c.strokeRect(FRAME.x + 17, FRAME.y + 17, FRAME.w - 34, FRAME.h - 34);
      leopard(c, FRAME.x, FRAME.y, 34, FRAME.h);
      leopard(c, FRAME.x + FRAME.w - 34, FRAME.y, 34, FRAME.h);
      c.restore();
    }
    if (level >= 40) { // 蕾丝、珍珠、流苏
      lace(c, FRAME.y, 1);
      for (i = 0; i <= 22; i++) {
        x = 70 + i * 16; y = FRAME.y + 60 + Math.sin(i / 22 * Math.PI) * 120; pearl(c, x, y, 10);
      }
      tassel(c, 970, FRAME.y + 10, 190, color);
      tassel(c, 920, FRAME.y + 10, 110, color);
    }
    if (level >= 20) {
      bow(c, 140, FRAME.y + 40, 0.95, color, -0.22);
    }
    if (level >= 80) { // 水晶吊灯、鲜花、金色雕花
      c.strokeStyle = GOLD; c.lineWidth = 8;
      c.strokeRect(FRAME.x + 48, FRAME.y + 48, FRAME.w - 96, FRAME.h - 96);
      c.lineWidth = 3;
      c.strokeRect(FRAME.x + 62, FRAME.y + 62, FRAME.w - 124, FRAME.h - 124);
      chandelier(c, 830, FRAME.y);
      flower(c, 95, 1030, 72, color); flower(c, 165, 1100, 48, '#d9728f');
      flower(c, 80, 1130, 40, CREAM); flower(c, 990, 960, 62, '#d9728f');
      flower(c, 945, 1035, 40, color);
    }
    if (level >= 100) { // 全盛时期
      r = rng(2026);
      for (i = 0; i < 70; i++) {
        x = i % 2 ? 50 + r() * 250 : 780 + r() * 250; y = FRAME.y + r() * FRAME.h;
        if (i % 3 === 0) star(c, x, y, 10 + r() * 26, '#fff6cf');
        else circle(c, x, y, 4 + r() * 9, ['#e9a3b5', GOLD, '#fff', '#a8322d'][i % 4]);
      }
      bow(c, 930, 1085, 0.7, CREAM, 0.3);
    }
  }

  function sceneLayer(c, scene) {
    var r, i, x, y, g;
    if (scene === 'snow') {
      g = c.createLinearGradient(0, FRAME.y, 0, FRAME.y + FRAME.h);
      g.addColorStop(0, 'rgba(14,30,64,.52)'); g.addColorStop(0.55, 'rgba(14,30,64,.08)'); g.addColorStop(1, 'rgba(14,30,64,.35)');
      c.fillStyle = g; c.fillRect(FRAME.x, FRAME.y, FRAME.w, FRAME.h);
      r = rng(1225);
      for (i = 0; i < 230; i++) {
        x = FRAME.x + r() * FRAME.w; y = FRAME.y + r() * FRAME.h;
        circle(c, x, y, 2 + r() * r() * 11, 'rgba(255,255,255,' + (0.45 + r() * 0.5) + ')');
      }
    } else if (scene === 'party') {
      c.fillStyle = 'rgba(70,6,30,.26)'; c.fillRect(FRAME.x, FRAME.y, FRAME.w, FRAME.h);
      r = rng(31);
      for (i = 0; i < 46; i++) {
        x = FRAME.x + r() * FRAME.w; y = FRAME.y + r() * FRAME.h * (i % 2 ? 0.3 : 1);
        g = c.createRadialGradient(x, y, 0, x, y, 24 + r() * 38);
        g.addColorStop(0, 'rgba(255,214,130,.75)'); g.addColorStop(1, 'rgba(255,190,90,0)');
        circle(c, x, y, 62, g);
      }
      for (i = 0; i < 90; i++) {
        c.save(); c.translate(FRAME.x + r() * FRAME.w, FRAME.y + r() * FRAME.h); c.rotate(r() * 6);
        c.fillStyle = ['#e9c46a', '#e9a3b5', '#fff', '#b83b4b'][i % 4]; c.fillRect(-9, -4, 18, 8); c.restore();
      }
    }
  }

  // 照片按“铺满画框”摆放；ox/oy 为 0..1 的取景位置
  function place(img, view) {
    var turned = view.rot % 2 === 1;
    var iw = turned ? img.height : img.width, ih = turned ? img.width : img.height;
    var s = Math.max(FRAME.w / iw, FRAME.h / ih) * view.zoom;
    var w = iw * s, h = ih * s;
    return { x: FRAME.x - (w - FRAME.w) * view.ox, y: FRAME.y - (h - FRAME.h) * view.oy, w: w, h: h };
  }
  function photo(c, img, view) {
    var p = place(img, view), turned = view.rot % 2 === 1;
    var dw = turned ? p.h : p.w, dh = turned ? p.w : p.h;
    c.save(); c.beginPath(); c.rect(FRAME.x, FRAME.y, FRAME.w, FRAME.h); c.clip();
    c.translate(p.x + p.w / 2, p.y + p.h / 2); c.rotate(view.rot * Math.PI / 2);
    c.drawImage(img, -dw / 2, -dh / 2, dw, dh); c.restore();
  }

  function fit(c, text, size, max, weight) {
    do { c.font = weight + ' ' + size + 'px ' + SERIF; size -= 2; } while (c.measureText(text).width > max && size > 20);
  }

  var INSETS = [{ x: 215, y: 660 }, { x: 870, y: 640 }, { x: 865, y: 915 }];

  function render(canvas, state) {
    var c = canvas.getContext('2d');
    c.clearRect(0, 0, W, H);
    c.fillStyle = CREAM; c.fillRect(0, 0, W, H);
    c.textBaseline = 'alphabetic';

    // 刊头
    c.fillStyle = state.color; c.textAlign = 'left';
    fit(c, '繁荣', 178, 420, 'bold'); c.fillText('繁荣', 40, 210);
    c.textAlign = 'right';
    fit(c, 'PROSPERITY', 76, 540, 'normal'); c.fillText('PROSPERITY', 1040, 130);
    c.font = '28px ' + SERIF; c.fillText('WINTER ISSUE · 2026', 1040, 178);
    c.fillText('穿得丰盛，活得生动', 1040, 220);
    c.fillRect(40, 236, 1000, 4); c.fillRect(40, 246, 1000, 1);

    photo(c, state.img, state.view);
    sceneLayer(c, state.scene);
    decorate(c, state.level, state.color);

    // 亮点放大框
    var p = place(state.img, state.view);
    state.spots.forEach(function (s, i) {
      var x = p.x + s.u * p.w, y = p.y + s.v * p.h, at = INSETS[i], R = 122;
      c.strokeStyle = '#ffe6a6'; c.lineWidth = 4;
      c.beginPath(); c.moveTo(x, y); c.lineTo(at.x, at.y); c.stroke();
      c.beginPath(); c.arc(x, y, 48, 0, Math.PI * 2); c.stroke();
      c.save(); c.beginPath(); c.arc(at.x, at.y, R, 0, Math.PI * 2); c.clip();
      // 以所点位置为中心放大 2.6 倍
      c.fillStyle = CREAM; c.fillRect(at.x - R, at.y - R, R * 2, R * 2);
      c.translate(at.x, at.y); c.scale(2.6, 2.6); c.translate(-x, -y);
      photo(c, state.img, state.view);
      c.restore();
      c.lineWidth = 8; c.strokeStyle = '#ffe6a6';
      c.beginPath(); c.arc(at.x, at.y, R, 0, Math.PI * 2); c.stroke();
      c.font = 'bold 32px ' + SERIF; c.textAlign = 'center';
      var tw = c.measureText(s.tag).width + 36;
      c.fillStyle = state.color; c.fillRect(at.x - tw / 2, at.y + R - 24, tw, 48);
      c.fillStyle = CREAM; c.fillText(s.tag, at.x, at.y + R + 12);
    });

    // 示例人像须显著标注
    if (state.sample) {
      c.fillStyle = 'rgba(25,8,12,.78)'; c.fillRect(375, 1092, 330, 50);
      c.font = 'bold 30px ' + SERIF; c.textAlign = 'center'; c.fillStyle = '#fff';
      c.fillText('示例人像 · AI 生成', 540, 1128);
    }

    // 底部主张
    var g = c.createLinearGradient(0, 1080, 0, 1400);
    g.addColorStop(0, 'rgba(25,8,12,0)'); g.addColorStop(1, 'rgba(25,8,12,.86)');
    c.fillStyle = g; c.fillRect(FRAME.x, 1080, FRAME.w, 320);
    c.textAlign = 'center'; c.fillStyle = CREAM;
    c.shadowColor = 'rgba(0,0,0,.6)'; c.shadowBlur = 12;
    c.font = '30px ' + SERIF; c.fillText('— 我的繁荣主张 —', 540, 1180);
    fit(c, state.claim, 84, 880, 'bold'); c.fillText(state.claim, 540, 1262);
    c.shadowColor = 'transparent';

    c.font = 'bold 30px ' + SERIF; c.fillStyle = '#f3d794';
    c.fillText('繁荣浓度 ' + state.level + '%　·　' + state.levelName, 540, 1318);
    c.fillStyle = state.color; c.font = '24px ' + SERIF;
    c.fillText('# 繁 荣 主 义', 540, 1430);
  }

  // Before & After 对比图
  function compare(canvas, state, cover) {
    var c = canvas.getContext('2d'), plain = document.createElement('canvas'), pc;
    plain.width = W; plain.height = H; pc = plain.getContext('2d');
    pc.fillStyle = CREAM; pc.fillRect(0, 0, W, H); photo(pc, state.img, state.view);
    c.fillStyle = CREAM; c.fillRect(0, 0, W, H);
    c.drawImage(plain, FRAME.x, FRAME.y, FRAME.w, FRAME.h, 30, 330, 498, 568);
    c.drawImage(cover, 552, 330, 498, 664);
    c.textAlign = 'center'; c.fillStyle = state.color;
    c.font = 'bold 82px ' + SERIF; c.fillText('多一点，更像自己', 540, 200);
    c.font = '36px ' + SERIF; c.fillText('BEFORE', 279, 1070); c.fillText('AFTER · ' + state.level + '%', 801, 1070);
    c.fillText('# 繁 荣 主 义', 540, 1280);
    if (state.sample) c.fillText('示例人像 · AI 生成', 540, 1350);
  }

  window.FanrongDraw = { render: render, compare: compare, place: place, FRAME: FRAME };
}());
