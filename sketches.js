// Small interactive concept drawings for builds still in the planning stage.
(() => {
  const figure = document.querySelector("[data-demo]");
  const canvas = figure.querySelector("canvas");
  const ctx = canvas.getContext("2d");
  const inputs = Array.from(figure.querySelectorAll('input[type="range"]'));
  const blue = "#173a5a";
  const white = "#ffffff";
  const black = "#080b11";
  const lineBlue = "#9bccf1";
  ctx.scale(2, 2);
  ctx.lineCap = "round";
  ctx.lineJoin = "round";

  function line(points, width = 2, stroke = white) {
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.strokeStyle = stroke;
    ctx.lineWidth = width;
    ctx.stroke();
  }

  function block(x, y, w, h, fill, radius = 0) {
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, radius);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function circle(x, y, radius, fill) {
    ctx.beginPath();
    ctx.arc(x, y, radius, 0, 2 * Math.PI);
    ctx.fillStyle = fill;
    ctx.fill();
  }

  function label(value, x, y) {
    ctx.font = '500 14px "IBM Plex Mono", monospace';
    ctx.fillStyle = white;
    ctx.textAlign = "center";
    ctx.fillText(value, x, y);
  }

  function horizon({ pitch, roll }) {
    const degrees = Math.PI / 180;
    ctx.translate(250, 155);
    circle(0, 0, 129, white);
    circle(0, 0, 127, black);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 113, 0, 2 * Math.PI);
    ctx.clip();
    ctx.rotate(-roll * degrees);
    ctx.translate(0, pitch * 2.3);
    block(-220, -245, 440, 245, "#418ac1");
    line(
      [
        [-175, 0],
        [175, 0],
      ],
      2,
    );
    for (let angle = -50; angle <= 50; angle += 5) {
      if (angle === 0) continue;
      const y = -angle * 2.3;
      const fullMark = angle % 10 === 0;
      const length = fullMark ? 24 : 11;
      line(
        [
          [-length, y],
          [length, y],
        ],
        1.5,
      );
      if (fullMark) label(Math.abs(angle), 40, y + 4);
    }
    ctx.restore();
    for (let angle = -60; angle <= 60; angle += 15) {
      ctx.save();
      ctx.rotate(angle * degrees);
      line(
        [
          [0, -117],
          [0, -123],
        ],
        2,
      );
      ctx.restore();
    }
    line(
      [
        [-75, 0],
        [-27, 0],
        [-14, 12],
      ],
      7,
      black,
    );
    line(
      [
        [75, 0],
        [27, 0],
        [14, 12],
      ],
      7,
      black,
    );
    line(
      [
        [-75, 0],
        [-27, 0],
        [-14, 12],
      ],
      3,
    );
    line(
      [
        [75, 0],
        [27, 0],
        [14, 12],
      ],
      3,
    );
    circle(0, 0, 5, black);
    circle(0, 0, 3, white);
  }

  function suspension({ travel }) {
    // Equal length arms pivot about fixed points on the left.
    const angle = 0.27 - (0.48 * travel) / 100;
    const dx = 201 * Math.cos(angle);
    const dy = 201 * Math.sin(angle);
    const hubX = 125 + dx;
    const hubY = 166 + dy;
    block(36, 52, 86, 171, black, 7);
    block(46, 64, 64, 145, blue, 3);
    line(
      [
        [42, 58],
        [117, 58],
        [117, 217],
        [42, 217],
        [42, 58],
      ],
      2,
    );
    label("FRAME", 79, 139);
    for (const y of [125, 207]) {
      line(
        [
          [125, y],
          [hubX, y + dy],
        ],
        11,
        black,
      );
      line(
        [
          [125, y],
          [hubX, y + dy],
        ],
        3,
        white,
      );
      for (const [x0, y0] of [
        [125, y],
        [hubX, y + dy],
      ]) {
        circle(x0, y0, 9, black);
        circle(x0, y0, 4, white);
      }
    }
    line(
      [
        [hubX, hubY - 41],
        [hubX, hubY + 41],
      ],
      8,
      black,
    );
    line(
      [
        [hubX, hubY],
        [hubX + 44, hubY],
      ],
      12,
      white,
    );
    const springX = 125 + dx * 0.67;
    const springY = 207 + dy * 0.67;
    ctx.save();
    ctx.translate(119, 60);
    ctx.rotate(Math.atan2(springY - 60, springX - 119));
    const length = Math.hypot(springY - 60, springX - 119);
    line(
      [
        [0, 0],
        [length, 0],
      ],
      12,
      black,
    );
    line(
      [
        [0, 0],
        [length, 0],
      ],
      3,
      lineBlue,
    );
    const coil = [[14, 0]];
    for (let k = 1; k < 17; k++)
      coil.push([14 + ((length - 28) * k) / 17, k % 2 ? -11 : 11]);
    coil.push([length - 14, 0]);
    line(coil, 3, white);
    circle(0, 0, 6, white);
    circle(length, 0, 6, white);
    ctx.restore();
    block(hubX + 27, hubY - 77, 79, 154, black, 14);
    for (const offset of [44, 60, 76, 92]) {
      line(
        [
          [hubX + offset, hubY - 71],
          [hubX + offset, hubY + 71],
        ],
        2,
        "#424c60",
      );
    }
    line(
      [
        [hubX + 9, hubY + 79],
        [hubX + 124, hubY + 79],
      ],
      2,
    );
  }

  function tray({ height }) {
    const baseY = 257;
    const topY = baseY - height * 5.8;
    for (const x of [139, 308]) {
      circle(x, baseY - 16, 16, black);
      circle(x, baseY - 16, 8, white);
      circle(x, baseY - 16, 3, black);
    }
    line(
      [
        [49, baseY],
        [439, baseY],
      ],
      1.5,
      lineBlue,
    );
    block(100, baseY - 47, 249, 19, black, 4);
    for (const x of [158, 274]) {
      block(x, topY, 14, baseY - topY - 47, white);
      block(x - 4, baseY - 69, 22, 22, black, 2);
    }
    block(88, topY, 273, 11, white, 3);
    block(180, topY - 33, 87, 33, black, 4);
    label("LOAD", 223, topY - 12);
    line(
      [
        [401, topY],
        [401, baseY],
      ],
      2,
    );
    for (const y of [topY, baseY])
      line([
        [392, y],
        [410, y],
      ]);
    label(height + " in", 402, topY - 13);
  }

  const draw = { horizon, suspension, tray }[figure.dataset.demo];
  function redraw() {
    ctx.save();
    block(0, 0, 500, 310, blue);
    for (let x = 0; x <= 500; x += 25)
      line(
        [
          [x, 0],
          [x, 310],
        ],
        1,
        "#ffffff1c",
      );
    for (let y = 5; y <= 310; y += 25)
      line(
        [
          [0, y],
          [500, y],
        ],
        1,
        "#ffffff1c",
      );
    const model = {};
    for (const input of inputs) {
      model[input.id] = input.valueAsNumber;
      const value = input.value + input.dataset.unit;
      input.setAttribute("aria-valuetext", value);
      input.nextElementSibling.value = value;
    }
    draw(model);
    ctx.restore();
  }
  inputs.forEach((input) => input.addEventListener("input", redraw));
  figure.hidden = false;
  redraw();
  document.fonts.ready.then(redraw);
})();
