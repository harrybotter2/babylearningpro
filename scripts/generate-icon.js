// Pure PNG generation without canvas dependency
// Generates a 512x512 white background with red dots

const fs = require('fs');
const path = require('path');

const SIZE = 512;

// Create pixel buffer (RGBA)
const pixels = Buffer.alloc(SIZE * SIZE * 4, 255); // all white + full alpha

function setPixel(x, y, r, g, b, a) {
  if (x < 0 || x >= SIZE || y < 0 || y >= SIZE) return;
  const i = (y * SIZE + x) * 4;
  pixels[i] = r;
  pixels[i+1] = g;
  pixels[i+2] = b;
  pixels[i+3] = a;
}

function drawDot(cx, cy, radius) {
  for (let y = cy - radius; y <= cy + radius; y++) {
    for (let x = cx - radius; x <= cx + radius; x++) {
      const dx = x - cx;
      const dy = y - cy;
      const dist = Math.sqrt(dx*dx + dy*dy);
      if (dist <= radius) {
        const alpha = dist <= radius - 1 ? 255 : Math.round(255 * (radius - dist));
        setPixel(Math.round(x), Math.round(y), 211, 47, 47, alpha);
      }
    }
  }
}

// Dot positions (scaled to 512)
const scale = 512 / 1024;
const dotRadius = Math.round(85 * scale); // ~42px

// Row 1: 3 dots
drawDot(Math.round(280*scale), Math.round(340*scale), dotRadius);
drawDot(Math.round(512*scale), Math.round(340*scale), dotRadius);
drawDot(Math.round(744*scale), Math.round(340*scale), dotRadius);

// Row 2: 2 dots (offset)
drawDot(Math.round(396*scale), Math.round(520*scale), dotRadius);
drawDot(Math.round(628*scale), Math.round(520*scale), dotRadius);

// Row 3: 3 dots
drawDot(Math.round(280*scale), Math.round(700*scale), dotRadius);
drawDot(Math.round(512*scale), Math.round(700*scale), dotRadius);
drawDot(Math.round(744*scale), Math.round(700*scale), dotRadius);

// Write PNG manually
function writePNG(pixels, width, height, filename) {
  const zlib = require('zlib');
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

  // IHDR
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;  // bit depth
  ihdr[9] = 2;  // color type: RGB (no alpha for Google Play)
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  // Image data: RGB scanlines with filter byte
  const raw = Buffer.alloc(height * (1 + width * 3));
  for (let y = 0; y < height; y++) {
    raw[y * (1 + width * 3)] = 0; // filter type none
    for (let x = 0; x < width; x++) {
      const src = (y * width + x) * 4;
      const dst = y * (1 + width * 3) + 1 + x * 3;
      raw[dst] = pixels[src];
      raw[dst+1] = pixels[src+1];
      raw[dst+2] = pixels[src+2];
    }
  }

  const compressed = zlib.deflateSync(raw, { level: 6 });
  const idat = chunk('IDAT', compressed);

  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), // PNG signature
    chunk('IHDR', ihdr),
    idat,
    chunk('IEND', Buffer.alloc(0)),
  ]);

  fs.writeFileSync(filename, png);
  console.log(`Saved: ${filename} (${png.length} bytes)`);
}

const outPath = path.join(__dirname, '..', 'assets', 'store-icon-512.png');
writePNG(pixels, SIZE, SIZE, outPath);
