'use strict';

const astroIllustration = (() => {
  const width = 620;
  const height = 360;
  const ink = '#241524';
  const paper = '#fff2d6';
  const fullTurn = Math.PI * 2;
  const girl = { skin: '#a85234', hair: '#331a3f', shirt: '#a7eb9f', sleeve: '#71bf79', pants: '#9b79ed', farLeg: '#6040a5', girl: true };
  const boy = { skin: '#f4ab76', hair: '#272333', shirt: '#6cc9fb', sleeve: '#3789ca', pants: '#fa675c', farLeg: '#be3e45', girl: false };

  function fill(ctx, path, color, outline = false) {
    const shape = new Path2D(path);
    ctx.fillStyle = color;
    ctx.fill(shape);
    if (outline) {
      ctx.strokeStyle = ink;
      ctx.lineWidth = 2;
      ctx.stroke(shape);
    }
  }

  function ellipse(ctx, x, y, rx, ry, color) {
    ctx.beginPath();
    ctx.ellipse(x, y, rx, ry, 0, 0, fullTurn);
    ctx.fillStyle = color;
    ctx.fill();
  }

  function line(ctx, points, color, thickness) {
    ctx.beginPath();
    ctx.moveTo(...points[0]);
    for (const point of points.slice(1)) ctx.lineTo(...point);
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.stroke();
  }

  function stage(canvas) {
    const ratio = Math.min(window.devicePixelRatio || 1, 2.5);
    if (canvas.width !== Math.round(width * ratio)) {
      canvas.width = Math.round(width * ratio);
      canvas.height = Math.round(height * ratio);
    }
    const ctx = canvas.getContext('2d');
    ctx.setTransform(canvas.width / width, 0, 0, canvas.height / height, 0, 0);
    ctx.clearRect(0, 0, width, height);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    return ctx;
  }

  function sparkle(ctx, x, y, size, color) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(size, size);
    fill(ctx, 'M 0 -1 Q .12 -.13 1 0 Q .12 .13 0 1 Q -.12 .13 -1 0 Q -.12 -.13 0 -1 Z', color);
    ctx.restore();
  }

  function sun(ctx, x, y, scale, rotation) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(rotation);
    ctx.scale(scale, scale);
    const rays = [110, 92, 107, 83, 112, 92, 111, 87, 105, 91, 99];
    const rayShape = (length) => `M -15 7 C -21 -29 -17 -${length - 4} -5 -${length}
      C 8 -${length + 5} 14 -${length - 11} 14 -${length - 22} L 16 3 Z`;

    for (const length of rays) {
      fill(ctx, rayShape(length), paper);
      ctx.rotate(fullTurn / rays.length);
    }
    ellipse(ctx, 0, 0, 14, 14, '#ffda91');
    ctx.restore();
  }

  function sphere(ctx, x, y, radius, colors) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(radius, radius);

    const volume = ctx.createRadialGradient(-.39, -.43, .05, 0, .02, 1.17);
    [0, .53, 1].forEach((position, index) => volume.addColorStop(position, colors[index]));
    ellipse(ctx, 0, 0, 1, 1, volume);
    ellipse(ctx, -.53, -.42, .083, .085, '#fff3e1b5');
    ctx.restore();
  }

  function limb(ctx, points, color, thickness) {
    line(ctx, points, ink, thickness + 3.4);
    line(ctx, points, color, thickness);
  }

  function shoe(ctx, x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    fill(ctx, 'M -6 -6 Q 0 -7 5 -4 L 13 -2 Q 21 0 18 5 Q 15 9 -6 7 Q -10 6 -9 1 Z', paper, true);
    line(ctx, [[-7, 4], [16, 5]], ink, 1);
    ctx.restore();
  }

  function legs(ctx, person, step) {
    if (step === null) {
      limb(ctx, [[-4, 60], [24, 67], [40, 89], [43, 107]], person.farLeg, 13);
      shoe(ctx, 43, 106, .18);
      limb(ctx, [[-7, 63], [30, 72], [47, 87], [57, 114]], person.pants, 15);
      shoe(ctx, 57, 112, .18);
      return;
    }

    for (const [offset, color] of [[Math.PI, person.farLeg], [0, person.pants]]) {
      const phase = step + offset;
      const swing = Math.sin(phase);
      const lift = Math.max(0, Math.cos(phase));
      const ankle = [4 + 29 * swing, 115 - lift * 15];
      limb(ctx, [[-5, 61], [7 + 17 * swing + 9 * lift, 88 - lift * 6], ankle], color, 13);
      shoe(ctx, ankle[0], ankle[1] - 1, swing * .17 - lift * .18);
    }
  }

  function head(ctx, person) {
    fill(ctx, 'M -8 12 L 8 11 L 9 28 Q 1 35 -10 27 Z', person.skin, true);
    if (person.girl) {
      fill(ctx, 'M -20 -15 Q -35 -13 -38 0 Q -45 6 -42 22 Q -40 33 -22 34 Q -11 30 -11 16 L -10 -13 Z', person.hair, true);
      ellipse(ctx, -29, -9, 6, 6, '#fed472');
    }

    fill(ctx, 'M -14 -19 Q 6 -28 15 -14 Q 21 -8 20 1 L 24 6 Q 24 8 20 9 Q 19 22 8 23 Q -10 23 -16 9 Q -23 0 -14 -19 Z', person.skin, true);
    const fringe = person.girl
      ? 'M -17 10 Q -26 3 -23 -12 Q -18 -32 3 -27 Q 19 -25 21 -12 Q 10 -11 1 -18 Q -4 -5 -13 -3 L -13 10 Z'
      : 'M -16 10 Q -24 6 -23 -8 Q -29 -20 -18 -20 Q -13 -35 -1 -27 Q 9 -34 15 -24 Q 27 -22 22 -13 Q 17 -7 6 -13 Q 1 -7 -10 -7 L -11 10 Z';
    fill(ctx, fringe, person.hair, true);
    ellipse(ctx, -12, 6, 4.5, 5, person.skin);
    ellipse(ctx, 14, 2, 1.6, 2.15, ink);
    line(ctx, [[15, 13], [17, 13.4], [19, 12.2]], ink, 1.15);
    if (person.girl) ellipse(ctx, -11, 12, 2.35, 2.35, '#ffd26e');
    const streak = new Path2D('M -16 -9 Q -16 -19 -6 -21');
    ctx.strokeStyle = person.girl ? '#71466d' : '#51465a';
    ctx.lineWidth = 1.7;
    ctx.stroke(streak);
  }

  function character(ctx, x, y, scale, facing, person, step = null) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(facing * scale, scale);

    const walking = step !== null;
    const armSwing = walking ? Math.sin(step) : 0;
    const farHand = walking ? [14 + armSwing * 20, 57 - Math.max(armSwing, 0) * 17] : [31, 63];
    const nearHand = walking ? [1 - armSwing * 23, 61 - Math.max(-armSwing, 0) * 24] : [22, 69];
    limb(ctx, [[6, 33], [22 + armSwing * 8, 48], farHand], person.sleeve, 10);
    ellipse(ctx, farHand[0], farHand[1], 5, 5, person.skin);
    legs(ctx, person, step);

    fill(ctx, 'M -12 22 Q -20 25 -20 39 L -21 61 Q -8 71 12 64 Q 7 46 14 34 Q 12 25 6 24 Q -1 32 -12 22 Z', person.shirt, true);
    line(ctx, [[-16, 58], [-6, 61], [7, 61]], person.sleeve, 2);
    line(ctx, [[1, 38], [7, 38]], ink, 1.5);
    limb(ctx, [[-13, 34], [-14 - armSwing * 10, 48], nearHand], person.shirt, 11);
    ellipse(ctx, nearHand[0], nearHand[1], 5.5, 5.1, ink);
    ellipse(ctx, nearHand[0], nearHand[1] - .4, 4.1, 3.9, person.skin);
    head(ctx, person);
    ctx.restore();
  }

  function orbit(ctx) {
    ctx.save();
    ctx.translate(309, 187);
    ctx.rotate(-.22);
    ctx.strokeStyle = '#a340266d';
    ctx.lineWidth = 1.2;
    ctx.beginPath();
    ctx.ellipse(0, 0, 237, 88, 0, 0, fullTurn);
    ctx.stroke();
    ctx.setLineDash([1, 8]);
    ctx.strokeStyle = '#fff2d6a5';
    ctx.beginPath();
    ctx.ellipse(0, 0, 222, 104, 0, .3, 3.44);
    ctx.stroke();
    ctx.restore();
  }

  function drawLogo(canvas) {
    const ctx = stage(canvas);
    orbit(ctx);
    sparkle(ctx, 125, 104, 15, paper);
    sparkle(ctx, 495, 92, 17, paper);
    sparkle(ctx, 528, 187, 8, ink);
    sparkle(ctx, 103, 233, 8, '#ffe6ad');
    sparkle(ctx, 464, 301, 10, paper);
    ellipse(ctx, 146, 83, 3, 3, ink);
    ellipse(ctx, 488, 282, 2.4, 2.4, ink);
    ellipse(ctx, 525, 131, 3.4, 3.4, paper);
    sun(ctx, 309, 141, 1.10, -.13);

    ellipse(ctx, 304, 300, 163, 10, '#aa3a2659');
    sphere(ctx, 212, 225, 72, ['#e4ccff', '#a779f1', '#6536a9']);
    sphere(ctx, 397, 224, 82, ['#fff1a7', '#ffd54d', '#e27a12']);
    sphere(ctx, 302, 280, 37, ['#ffd4d9', '#ff92a7', '#ce4b77']);
    character(ctx, 201, 96, 1.05, 1, girl);
    character(ctx, 408, 85, 1.05, -1, boy);
  }

  function roadY(x) {
    return 278 + 20 * Math.sin((x - 32) / 74) + 8 * Math.cos(x / 44);
  }

  function road(ctx, start, finish) {
    if (finish <= start) return;
    const points = [[start, roadY(start)]];
    for (let x = start + 4; x < finish; x += 4) points.push([x, roadY(x)]);
    points.push([finish, roadY(finish)]);

    const paint = ctx.createLinearGradient(start, 0, finish, 0);
    paint.addColorStop(0, '#44223800');
    paint.addColorStop(.12, '#442238');
    paint.addColorStop(.9, '#442238');
    paint.addColorStop(1, '#44223800');
    line(ctx, points, paint, 34);

    const stripes = ctx.createLinearGradient(start, 0, finish, 0);
    stripes.addColorStop(0, '#fff2d600');
    stripes.addColorStop(.17, '#fff2d6');
    stripes.addColorStop(.85, '#fff2d6');
    stripes.addColorStop(1, '#fff2d600');
    ctx.setLineDash([9, 9]);
    ctx.lineDashOffset = -start;
    line(ctx, points, stripes, 1.6);
    ctx.setLineDash([]);
  }

  function drawJourney(canvas, progress, moving) {
    const ctx = stage(canvas);
    sun(ctx, 315, 144, 1.12, -.24 + .14 * Math.sin(progress * fullTurn));
    sparkle(ctx, 147, 113, 12, paper);
    sparkle(ctx, 479, 110, 18, paper);
    sparkle(ctx, 502, 180, 8, '#ffe0a1');
    sparkle(ctx, 111, 176, 8, '#ffe0a1');

    const lead = 82 + progress * 446;
    const visibility = moving ? Math.min(1, progress * 12, (1 - progress) * 12) : 1;
    ctx.globalAlpha = visibility;
    road(ctx, Math.max(22, lead - 212), Math.min(599, lead + 155));
    const step = moving ? progress * fullTurn * 10 : 0;
    character(ctx, lead - 51, roadY(lead - 51) - 111 - 4 * Math.abs(Math.sin(step)), 1, 1, girl, step);
    character(ctx, lead + 19, roadY(lead + 19) - 114 - 4 * Math.abs(Math.sin(step + 1.3)), 1.03, 1, boy, step + 1.3);
    ctx.globalAlpha = 1;
  }

  return { drawLogo, drawJourney };
})();
