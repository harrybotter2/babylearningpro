// Generate Feature Graphic: 1024x500px
// White background, red dots pattern

const fs = require('fs');
const path = require('path');
const zlib = require('zlib');

const W = 1024;
const H = 500;

const pixels = Buffer.alloc(W * H * 4, 255); // RGBA all white

function setPixel(x, y, r, g, b, a) {
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  const i = (y * W + x) * 4;
  const aa = a / 255;
  pixels[i]   = Math.round(pixels[i]   * (1 - aa) + r * aa);
  pixels[i+1] = Math.round(pixels[i+1] * (1 - aa) + g * aa);
  pixels[i+2] = Math.round(pixels[i+2] * (1 - aa) + b * aa);
  pixels[i+3] = 255;
}

function drawDot(cx, cy, radius, r, g, b) {
  for (let y = Math.floor(cy - radius - 1); y <= Math.ceil(cy + radius + 1); y++) {
    for (let x = Math.floor(cx - radius - 1); x <= Math.ceil(cx + radius + 1); x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist <= radius + 1) {
        const alpha = dist <= radius - 1 ? 255 : Math.round(255 * Math.max(0, radius + 1 - dist));
        setPixel(x, y, r, g, b, alpha);
      }
    }
  }
}

// Light background tint
for (let y = 0; y < H; y++) {
  for (let x = 0; x < W; x++) {
    const i = (y * W + x) * 4;
    // Very subtle warm white
    pixels[i]   = 255;
    pixels[i+1] = 252;
    pixels[i+2] = 250;
    pixels[i+3] = 255;
  }
}

// Main dots - large, centered composition
// Show "5" dots on left side (like a dice)
const dotR = 44;
const cx = 200; // center x of dot group
const cy = 250; // center y

// 5 dots pattern (dice-like): 2 top, 1 center, 2 bottom
drawDot(cx - 70, cy - 80, dotR, 211, 47, 47);
drawDot(cx + 70, cy - 80, dotR, 211, 47, 47);
drawDot(cx,      cy,      dotR, 211, 47, 47);
drawDot(cx - 70, cy + 80, dotR, 211, 47, 47);
drawDot(cx + 70, cy + 80, dotR, 211, 47, 47);

// Right side: show "3" dots
const cx2 = 450;
drawDot(cx2,      cy - 80, dotR, 211, 47, 47);
drawDot(cx2,      cy,      dotR, 211, 47, 47);
drawDot(cx2,      cy + 80, dotR, 211, 47, 47);

// Far right: decorative smaller dots
const smallR = 22;
const cx3 = 650;
drawDot(cx3 - 55, cy - 100, smallR, 211, 47, 47);
drawDot(cx3 + 55, cy - 100, smallR, 211, 47, 47);
drawDot(cx3 - 55, cy,       smallR, 211, 47, 47);
drawDot(cx3 + 55, cy,       smallR, 211, 47, 47);

// Even smaller decorative dots far right
const tinyR = 14;
const cx4 = 820;
drawDot(cx4 - 40, cy - 80, tinyR, 211, 47, 47);
drawDot(cx4 + 40, cy - 80, tinyR, 211, 47, 47);
drawDot(cx4,      cy - 30, tinyR, 211, 47, 47);
drawDot(cx4 - 40, cy + 20, tinyR, 211, 47, 47);
drawDot(cx4 + 40, cy + 20, tinyR, 211, 47, 47);
drawDot(cx4 - 40, cy + 80, tinyR, 211, 47, 47);
drawDot(cx4 + 40, cy + 80, tinyR, 211, 47, 47);

// Write PNG
function writePNG(pixels, width, height, filename) {
  const crc32 = (buf) => {
    let crc = 0xFFFFFFFF;
    const table = new Uint32Array(256);
    for (let i = 0; i < 256; i++) {
      let c = i;
      for (let j = 0; j < 8; j++) c = (c & 1) ? (0xEDB88320 ^ (c >>> 1)) : (c >>> 1);
      table[i] = c;
    }
    for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xFF] ^ (crc >>> 8);
    return (crc ^ 0xFFFFFFFF) >>> 0;
  };

  const writeUint32BE = (val) => { const b = Buffer.alloc(4); b.writeUInt32BE(val); return b; };
  const chunk = (type, data) => {
    const len = writeUint32BE(data.length);
    const t = Buffer.from(type, 'ascii');
    const crc = writeUint32BE(crc32(Buffer.concat([t, data])));
    return Buffer.concat([len, t, data, crc]);
  };

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8; ihdr[9] = 2; ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  const raw = Buffer.alloc(height * (1 + width * 3));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 3)] = 0;
    for (let x = 0; x < width; x++) {
      const src = (y * width + x) * 4;
      const dst = y * (1 + width * 3) + 1 + x * 3;
      raw[dst]   = pixels[src];
      raw[dst+1] = pixels[src+1];
      raw[dst+2] = pixels[src+2];
    }
  }

  const compressed = zlib.deflateSync(raw, { level: 6 });
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ]);

  fs.writeFileSync(filename, png);
  console.log(`Saved: ${filename} (${width}x${height}, ${png.length} bytes)`);
}

const outPath = path.join(__dirname, '..', 'assets', 'feature-graphic-1024x500.png');
writePNG(pixels, W, H, outPath);
