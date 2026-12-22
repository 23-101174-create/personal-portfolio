import * as THREE from "three";
import logo from "../../data/logo";

export const colors = {
  bg: "#2b1717",
  milkshake: "#f6bad6",
  sorbet: "#f1d3df",
  cream: "#f1edc9",
  smoothie: "#741e31",
};

export const display = "Anton, sans-serif";
export const body = "Archivo, sans-serif";

export const loadFonts = () =>
  Promise.all(
    ["400 60px Anton", "400 30px Archivo", "600 30px Archivo", "800 30px Archivo"].map((font) =>
      document.fonts.load(font),
    ),
  ).catch(() => {});

export const toTexture = (canvas) => {
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return texture;
};

export const makeCanvas = (width, height) => {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  return canvas;
};

export const paint = (width, height, draw) => {
  const canvas = makeCanvas(width, height);
  draw(canvas.getContext("2d"), width, height);
  return toTexture(canvas);
};

export const rounded = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, Math.min(r, h / 2, w / 2));
};

export const wrap = (ctx, text, x, y, width, line, most = 99) => {
  const words = text.split(" ");
  let row = "";
  let rows = 0;
  for (let i = 0; i < words.length; i++) {
    const next = row ? `${row} ${words[i]}` : words[i];
    if (ctx.measureText(next).width > width && row) {
      if (rows === most - 1) {
        ctx.fillText(`${row}…`, x, y + rows * line);
        return y + (rows + 1) * line;
      }
      ctx.fillText(row, x, y + rows * line);
      rows += 1;
      row = words[i];
    } else {
      row = next;
    }
  }
  if (row) {
    ctx.fillText(row, x, y + rows * line);
    rows += 1;
  }
  return y + rows * line;
};

export const fit = (box, image) => {
  const scale = Math.min(box.w / image.width, box.h / image.height);
  const w = image.width * scale;
  const h = image.height * scale;
  return { x: box.x + (box.w - w) / 2, y: box.y + (box.h - h) / 2, w, h };
};

const cache = new Map();

export const loadImage = (src, max) => {
  const key = `${src}|${max}`;
  if (!cache.has(key)) {
    cache.set(
      key,
      new Promise((done) => {
        const img = new Image();
        img.decoding = "async";
        img.onerror = () => done(null);
        img.onload = () => {
          const scale = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
          const canvas = makeCanvas(
            Math.max(1, Math.round(img.naturalWidth * scale)),
            Math.max(1, Math.round(img.naturalHeight * scale)),
          );
          canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
          done(canvas);
        };
        img.src = src;
      }),
    );
  }
  return cache.get(key);
};

export const clearImages = () => cache.clear();

const top = 84;

export const logoTexture = (fill = "#ffffff") =>
  paint(2048, 440, (ctx) => {
    ctx.scale(2048 / logo.width, 440 / (logo.height - top));
    ctx.translate(0, -top);
    ctx.fillStyle = fill;
    logo.parts.slice(0, -1).forEach((part) => ctx.fill(new Path2D(part), "evenodd"));
  });

export const logoRatio = logo.width / (logo.height - top);

const spot = (stops) =>
  paint(256, 256, (ctx) => {
    const g = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
    stops.forEach(([at, color]) => g.addColorStop(at, color));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, 256, 256);
  });

export const glowTexture = spot([
  [0, "rgba(255,255,255,0.55)"],
  [0.5, "rgba(255,255,255,0.14)"],
  [1, "rgba(255,255,255,0)"],
]);

export const shadowTexture = spot([
  [0, "rgba(8,4,4,0.75)"],
  [0.45, "rgba(8,4,4,0.5)"],
  [0.75, "rgba(8,4,4,0.16)"],
  [1, "rgba(8,4,4,0)"],
]);

const grain = (size, low, strokes) => {
  const texture = paint(size, size, (ctx) => {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, size, size);
    for (let i = 0; i < strokes; i++) {
      const tone = Math.round(low + Math.random() * (255 - low));
      ctx.fillStyle = `rgba(${tone},${tone},${tone},0.05)`;
      const r = 1 + Math.random() * Math.random() * size * 0.05;
      const x = Math.random() * size;
      const y = Math.random() * size;
      [-size, 0, size].forEach((dx) =>
        [-size, 0, size].forEach((dy) => {
          ctx.beginPath();
          ctx.ellipse(x + dx, y + dy, r * 1.6, r, i, 0, Math.PI * 2);
          ctx.fill();
        }),
      );
    }
  });
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  return texture;
};

export const plasterTexture = grain(512, 224, 2200);

export const ringTexture = paint(512, 512, (ctx) => {
  const g = ctx.createRadialGradient(256, 256, 150, 256, 256, 256);
  g.addColorStop(0, "rgba(246,186,214,0)");
  g.addColorStop(0.7, "rgba(246,186,214,0.7)");
  g.addColorStop(0.78, "rgba(241,237,201,0.95)");
  g.addColorStop(0.86, "rgba(246,186,214,0.5)");
  g.addColorStop(1, "rgba(246,186,214,0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
});

export const vignetteTexture = paint(512, 512, (ctx) => {
  const g = ctx.createRadialGradient(256, 256, 90, 256, 256, 256);
  g.addColorStop(0, "rgba(20,10,10,0)");
  g.addColorStop(0.55, "rgba(20,10,10,0.35)");
  g.addColorStop(1, "rgba(20,10,10,1)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 512, 512);
});

export const studioTexture = paint(1024, 512, (ctx, w, h) => {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, "#2a1f22");
  g.addColorStop(0.3, "#2c1f22");
  g.addColorStop(0.49, "#66545a");
  g.addColorStop(0.52, "#1a1011");
  g.addColorStop(1, "#0b0707");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, w, h);
  ctx.filter = "blur(4px)";
  ctx.fillStyle = "#ffffff";
  [
    [0, 84, 340, 22, 0.8],
    [512, 84, 340, 22, 0.8],
    [60, 150, 150, 46, 1],
    [316, 150, 150, 46, 0.7],
    [572, 150, 150, 46, 1],
    [828, 150, 150, 46, 0.7],
    [150, 214, 230, 22, 0.55],
    [660, 214, 230, 22, 0.55],
  ].forEach(([x, y, width, height, alpha]) => {
    ctx.globalAlpha = alpha;
    ctx.fillRect(x, y, width, height);
  });
});
studioTexture.mapping = THREE.EquirectangularReflectionMapping;
