/**
 * Genuine ISO/IEC 18004 QR Code Encoder (Byte Mode, Versions 1–6, Error Correction M)
 * Zero external dependencies — renders scannable QR codes onto any HTML5 Canvas.
 */
window.LIA_QR = (() => {
  const EXP = new Uint8Array(512);
  const LOG = new Uint8Array(256);
  let x = 1;
  for (let i = 0; i < 255; i++) {
    EXP[i] = x;
    LOG[x] = i;
    x = (x << 1) ^ (x & 0x80 ? 0x11d : 0);
  }
  for (let i = 255; i < 512; i++) EXP[i] = EXP[i - 255];

  const gfMul = (a, b) => (a === 0 || b === 0) ? 0 : EXP[LOG[a] + LOG[b]];

  function rsGenPoly(deg) {
    let poly = [1];
    for (let i = 0; i < deg; i++) {
      const next = new Array(poly.length + 1).fill(0);
      for (let j = 0; j < poly.length; j++) {
        next[j] ^= poly[j];
        next[j + 1] ^= gfMul(poly[j], EXP[i]);
      }
      poly = next;
    }
    return poly;
  }

  function rsRemainder(data, ecLen) {
    const gen = rsGenPoly(ecLen);
    const rem = new Uint8Array(ecLen);
    for (let i = 0; i < data.length; i++) {
      const factor = data[i] ^ rem[0];
      for (let j = 0; j < ecLen - 1; j++) rem[j] = rem[j + 1];
      rem[ecLen - 1] = 0;
      if (factor !== 0) {
        for (let j = 0; j < ecLen; j++) rem[j] ^= gfMul(gen[j + 1], factor);
      }
    }
    return rem;
  }

  const SPECS = [
    null,
    { ver: 1, size: 21, totalData: 16,  blocks: 1, blockData: 16, ecPerBlock: 10, align: [] },
    { ver: 2, size: 25, totalData: 28,  blocks: 1, blockData: 28, ecPerBlock: 16, align: [18] },
    { ver: 3, size: 29, totalData: 44,  blocks: 1, blockData: 44, ecPerBlock: 26, align: [22] },
    { ver: 4, size: 33, totalData: 64,  blocks: 2, blockData: 32, ecPerBlock: 18, align: [26] },
    { ver: 5, size: 37, totalData: 86,  blocks: 2, blockData: 43, ecPerBlock: 24, align: [30] },
    { ver: 6, size: 41, totalData: 108, blocks: 4, blockData: 27, ecPerBlock: 16, align: [34] }
  ];

  function formatBits(mask) {
    const data = (0 << 3) | mask;
    let rem = data << 10;
    for (let i = 14; i >= 10; i--) {
      if ((rem >> i) & 1) rem ^= (0x537 << (i - 10));
    }
    return ((data << 10) | rem) ^ 0x5412;
  }

  function maskCond(mask, r, c) {
    switch (mask) {
      case 0: return (r + c) % 2 === 0;
      case 1: return r % 2 === 0;
      case 2: return c % 3 === 0;
      case 3: return (r + c) % 3 === 0;
      case 4: return ((r >> 1) + Math.floor(c / 3)) % 2 === 0;
      case 5: return ((r * c) % 2) + ((r * c) % 3) === 0;
      case 6: return (((r * c) % 2) + ((r * c) % 3)) % 2 === 0;
      case 7: return (((r + c) % 2) + ((r * c) % 3)) % 2 === 0;
    }
  }

  function penalty(grid, size) {
    let score = 0;
    for (let r = 0; r < size; r++) {
      let run = 1;
      for (let c = 1; c < size; c++) {
        if (grid[r][c] === grid[r][c - 1]) { run++; if (run === 5) score += 3; else if (run > 5) score += 1; }
        else run = 1;
      }
    }
    for (let c = 0; c < size; c++) {
      let run = 1;
      for (let r = 1; r < size; r++) {
        if (grid[r][c] === grid[r - 1][c]) { run++; if (run === 5) score += 3; else if (run > 5) score += 1; }
        else run = 1;
      }
    }
    for (let r = 0; r < size - 1; r++) {
      for (let c = 0; c < size - 1; c++) {
        const v = grid[r][c];
        if (v === grid[r][c + 1] && v === grid[r + 1][c] && v === grid[r + 1][c + 1]) score += 3;
      }
    }
    let dark = 0;
    for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (grid[r][c]) dark++;
    score += Math.floor(Math.abs(dark * 20 - size * size * 10) / (size * size)) * 10;
    return score;
  }

  function encode(text) {
    const bytes = new TextEncoder().encode(text || "https://lia-rtist.github.io/links/");
    let spec = null;
    for (let v = 1; v <= 6; v++) {
      if (bytes.length + 2 <= SPECS[v].totalData) { spec = SPECS[v]; break; }
    }
    if (!spec) return encode(text.slice(0, 100));

    const bits = [];
    const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
    pushBits(0b0100, 4);
    pushBits(bytes.length, 8);
    for (const b of bytes) pushBits(b, 8);
    const capBits = spec.totalData * 8;
    const term = Math.min(4, capBits - bits.length);
    for (let i = 0; i < term; i++) bits.push(0);
    while (bits.length % 8 !== 0) bits.push(0);
    const dataBytes = [];
    for (let i = 0; i < bits.length; i += 8) {
      let v = 0;
      for (let j = 0; j < 8; j++) v = (v << 1) | bits[i + j];
      dataBytes.push(v);
    }
    let padToggle = 0;
    while (dataBytes.length < spec.totalData) {
      dataBytes.push(padToggle ? 0x11 : 0xEC);
      padToggle ^= 1;
    }

    const dataBlocks = [], ecBlocks = [];
    for (let b = 0; b < spec.blocks; b++) {
      const slice = dataBytes.slice(b * spec.blockData, (b + 1) * spec.blockData);
      dataBlocks.push(slice);
      ecBlocks.push(rsRemainder(slice, spec.ecPerBlock));
    }
    const finalBytes = [];
    for (let i = 0; i < spec.blockData; i++) for (let b = 0; b < spec.blocks; b++) finalBytes.push(dataBlocks[b][i]);
    for (let i = 0; i < spec.ecPerBlock; i++) for (let b = 0; b < spec.blocks; b++) finalBytes.push(ecBlocks[b][i]);

    const size = spec.size;
    const base = Array.from({ length: size }, () => new Uint8Array(size));
    const isFunc = Array.from({ length: size }, () => new Uint8Array(size));

    const setFn = (r, c, val) => {
      if (r >= 0 && r < size && c >= 0 && c < size) {
        base[r][c] = val ? 1 : 0;
        isFunc[r][c] = 1;
      }
    };

    const drawFinder = (tr, tc) => {
      for (let dr = -1; dr <= 7; dr++) {
        for (let dc = -1; dc <= 7; dc++) {
          const dist = Math.max(Math.abs(dr - 3), Math.abs(dc - 3));
          const dark = (dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6) && (dist !== 2);
          setFn(tr + dr, tc + dc, dark ? 1 : 0);
        }
      }
    };
    drawFinder(0, 0);
    drawFinder(0, size - 7);
    drawFinder(size - 7, 0);

    for (let i = 8; i < size - 8; i++) {
      setFn(6, i, i % 2 === 0 ? 1 : 0);
      setFn(i, 6, i % 2 === 0 ? 1 : 0);
    }
    for (const c of spec.align) {
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const dist = Math.max(Math.abs(dr), Math.abs(dc));
          setFn(c + dr, c + dc, dist !== 1 ? 1 : 0);
        }
      }
    }
    for (let i = 0; i <= 8; i++) {
      if (i !== 6) { setFn(8, i, 0); setFn(i, 8, 0); }
    }
    for (let i = size - 8; i < size; i++) {
      setFn(8, i, 0);
      setFn(i, 8, 0);
    }
    setFn(size - 8, 8, 1);

    let bitIdx = 0;
    const totalBits = finalBytes.length * 8;
    let upward = true;
    for (let right = size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5;
      for (let step = 0; step < size; step++) {
        const r = upward ? (size - 1 - step) : step;
        for (let j = 0; j < 2; j++) {
          const c = right - j;
          if (!isFunc[r][c]) {
            let bit = 0;
            if (bitIdx < totalBits) {
              bit = (finalBytes[bitIdx >> 3] >> (7 - (bitIdx & 7))) & 1;
              bitIdx++;
            }
            base[r][c] = bit;
          }
        }
      }
      upward = !upward;
    }

    let bestGrid = null, bestScore = Infinity;
    for (let m = 0; m < 8; m++) {
      const g = base.map(row => new Uint8Array(row));
      for (let r = 0; r < size; r++) {
        for (let c = 0; c < size; c++) {
          if (!isFunc[r][c] && maskCond(m, r, c)) g[r][c] ^= 1;
        }
      }
      const fb = formatBits(m);
      for (let k = 0; k <= 5; k++) g[k][8] = (fb >> k) & 1;
      g[7][8] = (fb >> 6) & 1;
      g[8][8] = (fb >> 7) & 1;
      g[8][7] = (fb >> 8) & 1;
      for (let k = 9; k <= 14; k++) g[8][14 - k] = (fb >> k) & 1;
      for (let k = 0; k <= 7; k++) g[8][size - 1 - k] = (fb >> k) & 1;
      for (let k = 8; k <= 14; k++) g[size - 15 + k][8] = (fb >> k) & 1;
      g[size - 8][8] = 1;

      const sc = penalty(g, size);
      if (sc < bestScore) { bestScore = sc; bestGrid = g; }
    }
    return { size, modules: bestGrid };
  }

  function render(canvas, text, fg = "#071426", bg = "#FFFFFF") {
    const qr = encode(text);
    const ctx = canvas.getContext("2d");
    const boxSize = canvas.width;
    const quiet = 4;
    const total = qr.size + quiet * 2;
    const mod = boxSize / total;
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, boxSize, boxSize);
    ctx.fillStyle = fg;
    for (let r = 0; r < qr.size; r++) {
      for (let c = 0; c < qr.size; c++) {
        if (qr.modules[r][c]) {
          ctx.fillRect(
            Math.floor((c + quiet) * mod),
            Math.floor((r + quiet) * mod),
            Math.ceil(mod),
            Math.ceil(mod)
          );
        }
      }
    }
  }

  return { encode, render };
})();
