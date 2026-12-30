// Matières dessinées au chargement, en coordonnées locales. Aucun panorama ou décor pré-rendu.
function palaceMaterials() {
  let seed = 2174;
  const rand = () => (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
  const all = [],
    index = {},
    size = 256;
  let c;
  const line = (color, w, ...xy) => {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.beginPath();
    for (let i = 0; i < xy.length; i += 2) c.lineTo(xy[i], xy[i + 1]);
    c.stroke();
  };
  const block = (color, x = 0, y = 0, w = 256, h = 256) => {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  };
  const rim = (color, w, x, y, width, height) => {
    c.strokeStyle = color;
    c.lineWidth = w;
    c.strokeRect(x, y, width, height);
  };
  const dot = (color, x, y, r) => {
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = color;
    c.fill();
  };
  const fade = (vertical, ...colors) => {
    const g = c.createLinearGradient(0, 0, vertical ? 0 : 256, vertical ? 256 : 0);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  };
  const beam = (x, y, r, a, b) => {
    const g = c.createRadialGradient(x, y, 0, x, y, r);
    g.addColorStop(0, a);
    g.addColorStop(1, b);
    block(g);
  };
  function make(name, fn, grain = 0) {
    const t = document.createElement("canvas");
    t.width = t.height = size;
    c = t.getContext("2d", { willReadFrequently: true });
    fn();
    if (grain) {
      const pixels = c.getImageData(0, 0, 256, 256),
        data = pixels.data;
      for (let j = 0; j < data.length; j += 4) {
        const delta = (rand() + rand() - 1) * grain;
        data[j] += delta;
        data[j + 1] += delta;
        data[j + 2] += delta;
      }
      c.putImageData(pixels, 0, 0);
    }
    index[name] = all.length;
    all.push(t);
  }
  function ornament(x, y, r = 8) {
    c.save();
    c.translate(x, y);
    for (let i = 0; i < 4; i++) {
      c.rotate(Math.PI / 2);
      c.fillStyle = "#ffde89";
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(r * 0.25, r * 0.35);
      c.lineTo(0, r);
      c.lineTo(-r * 0.25, r * 0.35);
      c.fill();
    }
    dot("#fffbbe", 0, 0, r * 0.18);
    c.restore();
  }
  function star(x, y, r, col) {
    c.fillStyle = col;
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      let d = i % 2 ? r * 0.42 : r;
      c.lineTo(x + Math.sin((i * Math.PI) / 5) * d, y - Math.cos((i * Math.PI) / 5) * d);
    }
    c.fill();
  }
  const gold = () => fade(false, "#8e5716", "#efc677", "#fff2bc", "#b6742e", "#fff4ba", "#b58b3e", "#875723");
  function border(inset = 0) {
    rim("#261709", 8, inset, inset, 256 - 2 * inset, 256 - 2 * inset);
    rim(gold(), 5, inset, inset, 256 - 2 * inset, 256 - 2 * inset);
    rim("#e9b65f", 1, inset + 6, inset + 6, 244 - 2 * inset, 244 - 2 * inset);
  }
  make("ivory", () => block("#fff8e9"));
  make("gold", () => block(gold()), 6);
  make(
    "gilt",
    () => {
      block(fade(true, "#492608", "#a77b32", "#f3d37e", "#fff7cd", "#bb7930", "#ffd283", "#59360e"));
      for (let i = 0; i < 16; i++) {
        dot("#4f2e0d88", 8 + i * 16, 136, 6);
        dot("#fff4ab", 8 + i * 16, 127, 5);
      }
    },
    8,
  );
  make(
    "stone",
    () => {
      block("#807066");
      for (let y = -32; y <= 256; y += 32)
        for (let x = y % 64 ? -64 : -9; x < 256; x += 85) {
          block("hsl(35 21% " + (68 + rand() * 12) + "%)", x, y, 84.6, 31.5);
          block("#fffade66", x, y, 84, 1.3);
          block("#fffbee55", x, y, 1, 31);
          for (let k = 0; k < 6; k++) dot("#4f3a2920", x + rand() * 80, y + rand() * 30, rand() * 1.7);
        }
      for (let n = 0; n < 100; n++) dot("#5444320a", rand() * 256, rand() * 256, rand() * 23);
    },
    19,
  );
  make(
    "slate",
    () => {
      block("#0c1421");
      for (let j = 0; j < 20; j++)
        for (let i = -1; i < 13; i++) {
          const x = ((i + (j % 2) * 0.5) * 256) / 12,
            y = j * 12.8;
          block("hsl(217 39% " + (26 + rand() * 14) + "%)", x, y, 20.8, 11.8);
          block("#abd4ff52", x, y, 21, 1.2);
          block("#0004", x, y + 9.3, 21, 2.4);
          block("#f6f7ff44", x, y + 11, 21, 0.6);
        }
    },
    10,
  );
  make(
    "paving",
    () => {
      block("#41372f");
      for (let j = 0; j < 12; j++)
        for (let i = -1; i < 7; i++) {
          const x = ((i + (j % 2) * 0.5) * 256) / 6,
            y = (j * 256) / 12;
          block("hsl(31 9% " + (42 + rand() * 19) + "%)", x, y, 42, 20.8);
          block("#21171244", x, y, 42, 2);
          block("#f1dbc466", x, y + 19.6, 42, 0.8);
        }
    },
    23,
  );
  make(
    "grass",
    () => {
      block("#536b36");
      for (let i = 0; i < 8000; i++) {
        const x = rand() * 256,
          y = rand() * 256;
        line(i % 2 ? "#101b1399" : "#96935366", 1, x, y, x + 2, y - rand() * 6);
      }
    },
    25,
  );
  make(
    "ornament",
    () => {
      block("#1e345e");
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          let x = i * 64 + 32,
            y = j * 64 + 32;
          line("#bd963c66", 1, x - 32, y, x, y - 32, x + 32, y, x, y + 32, x - 32, y);
          ornament(x, y, 7);
          dot("#fbd385", x - 31, y, 2);
        }
    },
    12,
  );
  make(
    "marble",
    () => {
      block("#dcd6c7");
      for (let i = 0; i < 12; i++) {
        let x = rand() * 340 - 80;
        for (let j = 0; j < 256; j += 4) {
          const x1 = x + (rand() - 0.38) * 12;
          line("#423d3a13", rand() * 3, x, j, x1, j + 4);
          line("#fff9eb77", 0.6, x, j + 1, x1, j + 5);
          x = x1;
        }
      }
      rim("#645440", 1, 0, 0, 256, 256);
    },
    7,
  );
  make(
    "floor",
    () => {
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < 4; i++) {
          c.drawImage(all[index.marble], i * 64, j * 64, 64, 64);
          if ((j + i) % 2) block("#11233bda", i * 64, j * 64, 64, 64);
          rim("#44371e88", 1, i * 64, j * 64, 64, 64);
        }
    },
    4,
  );
  make(
    "carpet",
    () => {
      c.drawImage(all[index.ornament], 0, 0);
      block("#071e6699");
      for (let x of [0, 256]) {
        c.save();
        c.translate(x, 0);
        if (x) c.scale(-1, 1);
        block("#0b1c34", 0, 0, 38);
        for (const n of [1, 6, 30, 35]) block("#f1c766", n, 0, 2);
        for (let j = 0; j < 8; j++) {
          const v = j * 32;
          line("#c79f5b", 2, 18, v, 29, v + 16, 18, v + 32, 8, v + 16, 18, v);
          ornament(18, v + 16, 7);
        }
        c.restore();
      }
      block(fade(false, "#0006", "#0000", "#ffffff0d", "#0000", "#0006"));
    },
    19,
  );
  make(
    "rose",
    () => {
      dot("#aa7f36", 128, 128, 127);
      dot("#162442", 128, 128, 121);
      dot("#b2904a", 128, 128, 105);
      dot("#102847", 128, 128, 100);
      c.translate(128, 128);
      for (let j = 0; j < 16; j++) {
        c.rotate(Math.PI / 8);
        ornament(0, -113, 6);
        c.fillStyle = "#c19a55";
        c.beginPath();
        c.moveTo(0, -98);
        c.lineTo(14, -46);
        c.lineTo(0, 0);
        c.lineTo(-14, -46);
        c.fill();
        line("#fff3bf", 2, 0, -94, 0, 0);
      }
      dot("#12294d", 0, 0, 25);
      star(0, 0, 20, "#fee19d");
    },
    7,
  );
  make(
    "damask",
    () => {
      c.drawImage(all[index.ornament], 0, 0);
      block("#07153255");
      for (let i = 0; i < 256; i += 4) block("rgba(1,5,20," + (0.18 - 0.15 * Math.sin(i / 15)) + ")", i, 0, 4);
    },
    7,
  );
  make(
    "wood",
    () => {
      block("#694026");
      for (let i = 0; i < 256; i++) block(i % 2 ? "#0002" : "#e8965e33", i, rand() * -200, 1, 300 + rand() * 150);
      border(4);
      border(19);
      block(fade(false, "#0008", "#0000", "#0000", "#0009"));
    },
    8,
  );
  make(
    "panel",
    () => {
      c.drawImage(all[index.damask], 0, 0);
      border(4);
      border(15);
      for (const i of [25, 231]) for (const j of [25, 231]) ornament(i, j, 20);
      c.translate(128, 128);
      c.scale(1, 0.75);
      c.rotate(Math.PI / 4);
      borderCentered(72);
      ornament(0, 0, 51);
    },
    6,
  );
  function borderCentered(r) {
    rim(gold(), 4, -r, -r, r * 2, r * 2);
    rim("#b58545", 1, -r + 6, -r + 6, r * 2 - 12, r * 2 - 12);
  }
  make(
    "door",
    () => {
      block("#0d1d39");
      for (let x = 0; x < 256; x += 16) {
        block("#02071144", x, 0, 1.8);
        block("#34558b66", x + 2, 0, 1);
      }
      border(5);
      for (let y of [26, 143]) {
        rim("#0008", 11, 25, y, 206, 88);
        rim(gold(), 4, 25, y, 206, 88);
        rim("#c09047", 1.8, 33, y + 6, 190, 76);
        ornament(128, y + 44, 27);
      }
      for (let y of [14, 128, 242]) for (let x = 12; x < 256; x += 19) dot(gold(), x, y, 3);
    },
    8,
  );
  make(
    "shield",
    () => {
      c.beginPath();
      c.moveTo(17, 7);
      c.lineTo(239, 7);
      c.lineTo(239, 113);
      c.quadraticCurveTo(232, 208, 128, 251);
      c.quadraticCurveTo(24, 208, 17, 113);
      c.closePath();
      c.fillStyle = "#12367b";
      c.fill();
      c.strokeStyle = gold();
      c.lineWidth = 11;
      c.stroke();
      star(128, 79, 56, "#ffde81");
      for (let j = 0; j <= 8; j++)
        line("#ffde81", 5, 128, 189, 128 - 68 * Math.cos((j * Math.PI) / 8), 189 - 68 * Math.sin((j * Math.PI) / 8));
      c.beginPath();
      c.arc(128, 189, 68, Math.PI, 2 * Math.PI);
      c.strokeStyle = gold();
      c.lineWidth = 9;
      c.stroke();
    },
    6,
  );
  make("name", () => {
    block("#0c1e39");
    border(6);
    c.textAlign = "center";
    c.font = 'bold 161px Georgia, "Times New Roman", "DejaVu Serif", serif';
    c.fillStyle = "#ffdd8e";
    c.save();
    c.translate(128, 192);
    c.scale(232 / c.measureText("ДАСТЕОРГЎАСКА").width, 1);
    c.fillText("ДАСТЕОРГЎАСКА", 0, 0);
    c.restore();
  });
  make(
    "window",
    () => {
      c.beginPath();
      c.moveTo(0, 256);
      c.lineTo(0, 68);
      c.ellipse(128, 68, 128, 66, 0, Math.PI, 2 * Math.PI);
      c.lineTo(256, 256);
      c.closePath();
      c.clip();
      block(fade(true, "#2c3643", "#ffd68a", "#ffc577", "#b57137", "#371908"));
      beam(139, 160, 119, "#fffed4", "#ffcb6b00");
      for (let x = 16; x < 256; x += 9) block("#95521421", x, 0, rand() * 6);
      for (let y = 70; y <= 254; y += 59) block("#2c1f1b", 0, y, 256, 7);
      for (let x = 62; x < 256; x += 62) block("#241d1c", x, 70, 6);
      for (let i = 1; i < 8; i++)
        line("#281a12", 5, 128, 70, 128 + 127 * Math.cos((i * Math.PI) / 8), 70 - 68 * Math.sin((i * Math.PI) / 8));
      c.beginPath();
      c.moveTo(6, 256);
      c.lineTo(6, 68);
      c.ellipse(128, 68, 122, 64, 0, Math.PI, 2 * Math.PI);
      c.lineTo(250, 256);
      c.strokeStyle = "#271806";
      c.lineWidth = 16;
      c.stroke();
    },
    8,
  );
  make(
    "glass",
    () => {
      block(fade(true, "#79aedc", "#dae6ee", "#ffedc5", "#efb874"));
      for (let i = -256; i < 512; i += 56) {
        line("#4b382d", 3, i, 0, i + 222, 256);
        line("#4b382d", 3, i, 0, i - 222, 256);
      }
      for (let x = 0; x < 256; x += 64) block("#281d1a", x, 0, 7);
      border(5);
    },
    5,
  );
  make(
    "hedge",
    () => {
      block("#2e371b");
      for (let i = 0; i < 6500; i++)
        dot("hsl(" + (64 + rand() * 40) + " 28% " + (7 + rand() * 33) + "%)", rand() * 256, rand() * 256, rand() * 3.8);
      block(fade(true, "#fff2ad12", "#0000", "#07141888"));
    },
    12,
  );
  // Couronnes des arbres en coupes croisées, issues d'un réseau ramifié.
  function tree(fir) {
    function branch(x, y, a, l, w, n) {
      const xx = x + Math.sin(a) * l,
        yy = y - Math.cos(a) * l;
      line("#2b211b", w, x, y, xx, yy);
      if (n > 0) {
        for (let k = -1; k <= 1; k++)
          branch(
            xx,
            yy,
            a + k * (0.35 + rand() * 0.45) + rand() * 0.32 - 0.16,
            l * (0.58 + rand() * 0.25),
            w * 0.63,
            n - 1,
          );
      } else leaves(xx, yy, 17);
    }
    function leaves(x, y, s) {
      for (let i = 0; i < 14; i++) {
        let a = rand() * 6.283,
          d = rand() * s;
        let xx = x + Math.cos(a) * d,
          yy = y + Math.sin(a) * d * 0.67;
        dot(
          "hsl(" + (58 + rand() * 52) + " 26% " + (7 + rand() * 17 + (230 - yy) * 0.04) + "%)",
          xx,
          yy,
          rand() * 2.9 + 0.5,
        );
      }
    }
    if (fir) {
      block("#281d13", 124, 30, 8, 226);
      for (let y = 219; y > 12; y -= 3) {
        let spread = (y * 0.41 + 4) * (0.55 + rand() * 0.45);
        for (let s of [-1, 1]) {
          for (let k = 0; k < 6; k++) {
            let x = (s * spread * k) / 5;
            leaves(128 + x, y + Math.abs(x) * (0.17 + rand() * 0.21), 7 + spread * 0.09);
          }
        }
      }
    } else {
      branch(128, 256, 0, 62, 12, 5);
      branch(129, 212, -0.75, 41, 7, 4);
      branch(127, 196, 0.85, 42, 7, 4);
    }
  }
  make("pine", () => tree(true));
  make("oak", () => tree(false));
  for (let i = 0; i < 8; i++)
    make("flag" + i, () => {
      block(["#0b0c11", "#f3f1ea", "#aa1322", "#15559d", "#bb1625", "#fff", "#821f1e", "#174835"][i]);
      if (i === 1) {
        for (let j = 0; j < 9; j += 2) block("#111", 0, j * 28.45, 256, 28.5);
        block("#fff", 0, 0, 108, 140);
        for (let k = 0; k < 12; k++) star(16 + (k % 4) * 25, 20 + Math.floor(k / 4) * 45, 11, "#141414");
      } else if (i >= 2 && i <= 5) {
        const col = i === 3 ? "#ffc82b" : i === 5 ? "#224396" : "#eee";
        block(col, 71, 0, 41);
        block(col, 0, 98, 256, 60);
        if (i === 4) {
          block("#1b305c", 80, 0, 23);
          block("#1b305c", 0, 111, 256, 34);
        }
      } else if (!i) {
        c.save();
        c.translate(49, 4);
        c.scale(0.185, 0.24);
        c.strokeStyle = "#fff";
        c.lineWidth = 37;
        c.stroke(
          new Path2D(
            "M101 289 L213 336 C165 457 107 568 85 700 L266 740 Q322 536 376 353 L414 207 L321 113 M85 700 Q248 401 414 207 M308 333 L230 232 M207 727 L236 629 M376 353 Q459 251 578 220 Q607 295 611 367 M376 353 L523 391 Q503 522 437 795 L606 809 C648 649 685 529 676 414 L754 405 C742 568 730 800 684 956 M455 374 L424 504 M437 795 C542 632 571 568 590 482 Q623 258 676 190 M712 410 Q712 306 733 187 M60 791 Q339 860 699 873",
          ),
        );
        c.restore();
      } else ornament(128, 128, 90);
    });

  make(
    "flute",
    () => {
      c.drawImage(all[index.marble], 0, 0);
      for (let i = 0; i < 12; i++) {
        const x = (256 * i) / 12;
        const fluted = c.createLinearGradient(x, 0, x + 256 / 12, 0);
        ["#57391c08", "#46291170", "#29140a35", "#77512a09", "#ffe9b835", "#fff8e88a", "#b48d620e"].forEach((col, j) =>
          fluted.addColorStop(j / 6, col),
        );
        block(fluted, x, 1, 256 / 12, 254);
      }
      block(fade(true, "#281206aa", "#43241405", "#b7986c00", "#22150d12", "#23160988"));
    },
    6,
  );
  // Rose à huit branches du parvis et du vestibule.
  make(
    "compass",
    () => {
      dot(gold(), 128, 128, 127);
      dot("#103570", 128, 128, 120);
      dot("#efe6ce", 128, 128, 115);
      c.save();
      c.translate(128, 128);
      c.rotate(0.17);
      for (let i = 0; i < 8; i++) {
        c.rotate(Math.PI / 4);
        line("#b7954e", 1, 0, 0, -13, -39, 0, -112, 13, -39, 0, 0);
        for (const s of [-1, 1]) {
          c.fillStyle = s === 1 ? "#12358a" : "#5572bf";
          c.beginPath();
          c.moveTo(0, 0);
          c.lineTo(s * 11, -38);
          c.lineTo(0, -110);
          c.closePath();
          c.fill();
        }
      }
      c.restore();
      dot(gold(), 128, 128, 7);
      for (let i = 0; i < 4000; i++) dot("#5232150c", rand() * 256, rand() * 256, rand() * 1.25);
    },
    12,
  );
  make(
    "parterre",
    () => {
      block("#31512b");
      rim("#8eaf58", 5, 7, 9, 242, 237);
      for (const s of [-1, 1]) {
        c.save();
        c.translate(128, 128);
        c.scale(s, 1);
        for (const d of [-1, 1]) {
          c.save();
          c.scale(1, d);
          line("#bea46c", 9, 0, 0, 105, 104);
          line("#f6d696", 3, 0, 0, 105, 104);
          line("#557f42", 24, 20, 7, 71, 7, 96, 26);
          for (let j = 0; j < 800; j++) {
            const a = j * 0.034,
              u = a / 27;
            const x = 67 + Math.cos(a) * u * 44;
            const y = 43 + Math.sin(a) * u * 25;
            dot(["#829fff", "#3659b2", "#f8efbe", "#82a646"][j % 4], x + rand() * 3, y + rand() * 4, rand() * 3);
          }
          for (let i = 0; i < 65; i++) dot(i % 2 ? "#fbe396" : "#68883c", 12 + rand() * 22, 44 + rand() * 57, 4);
          c.restore();
        }
        c.restore();
      }
      dot(gold(), 128, 128, 29);
      dot("#133d55", 128, 128, 21);
      dot("#79bdc8", 128, 128, 12);
    },
    38,
  );
  make(
    "scrollbed",
    () => {
      for (const [w, h, color] of [
        [126, 126, "#c6af7e"],
        [124, 122, "#274619"],
        [121, 118, "#42752e"],
      ]) {
        c.beginPath();
        c.ellipse(128, 128, w, h, 0, 0, Math.PI * 2);
        c.fillStyle = color;
        c.fill();
      }
      for (const s of [-1, 1])
        for (const j of [-1, 1]) {
          let px, py;
          for (let i = 0; i <= 180; i++) {
            const a = i / 15,
              rad = i / 4.5;
            const x = 128 + s * (72 + rad * Math.sin(a)),
              y = 128 + j * (42 + rad * 1.55 * Math.cos(a));
            if (i > 0) line(i < 90 ? "#accfff" : "#ece8b6", 6, px, py, x, y);
            px = x;
            py = y;
            for (let k = 0; k < 5; k++)
              dot(i < 90 ? "#466ac1" : "#b9bf5b", x + rand() * 6, y + rand() * 7, rand() * 3.5);
          }
        }
    },
    34,
  );
  make(
    "pool",
    () => {
      block(fade(true, "#27629b", "#4696ad", "#295584"));
      for (let i = 0; i < 3800; i++) {
        const x = rand() * 256,
          y = rand() * 256;
        line(i % 2 ? "#b6efff49" : "#00244c49", 0.45 + rand(), x, y, x + 12 * rand(), y + rand() * 1.5);
      }
    },
    7,
  );
  return { all, index };
}
