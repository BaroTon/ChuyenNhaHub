// Sinh icon PNG đơn giản (nền tím + chữ "C") cho PWA, không phụ thuộc thư viện ảnh ngoài.
const fs = require('fs')
const path = require('path')
const zlib = require('zlib')

function crc32(buf) {
  let c
  const table = crc32.table || (crc32.table = (() => {
    const t = new Uint32Array(256)
    for (let n = 0; n < 256; n++) {
      c = n
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      t[n] = c >>> 0
    }
    return t
  })())
  let crc = 0xffffffff
  for (let i = 0; i < buf.length; i++) crc = table[(crc ^ buf[i]) & 0xff] ^ (crc >>> 8)
  return (crc ^ 0xffffffff) >>> 0
}

function chunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii')
  const lenBuf = Buffer.alloc(4)
  lenBuf.writeUInt32BE(data.length, 0)
  const crcBuf = Buffer.alloc(4)
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0)
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf])
}

function hexToRgb(hex) {
  const n = parseInt(hex.replace('#', ''), 16)
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255]
}

function makeIcon(size) {
  const bg1 = hexToRgb('#8b5cf6')
  const bg2 = hexToRgb('#6366f1')
  const white = [255, 255, 255]

  const raw = Buffer.alloc((size * 4 + 1) * size)
  for (let y = 0; y < size; y++) {
    const rowStart = y * (size * 4 + 1)
    raw[rowStart] = 0 // filter type none
    const t = y / (size - 1)
    const r = Math.round(bg1[0] + (bg2[0] - bg1[0]) * t)
    const g = Math.round(bg1[1] + (bg2[1] - bg1[1]) * t)
    const b = Math.round(bg1[2] + (bg2[2] - bg1[2]) * t)
    for (let x = 0; x < size; x++) {
      const cx = size / 2
      const cy = size / 2
      const houseW = size * 0.5
      const houseH = size * 0.36
      const roofH = size * 0.22
      const left = cx - houseW / 2
      const right = cx + houseW / 2
      const bodyTop = cy - houseH / 2 + roofH / 2
      const bodyBottom = cy + houseH / 2 + roofH / 2
      let isWhite = false
      if (x >= left && x <= right && y >= bodyTop && y <= bodyBottom) isWhite = true
      const roofTipY = bodyTop - roofH
      if (y >= roofTipY && y <= bodyTop) {
        const progress = (y - roofTipY) / (bodyTop - roofTipY)
        const halfWidth = (houseW / 2) * progress
        if (x >= cx - halfWidth && x <= cx + halfWidth) isWhite = true
      }
      const px = rowStart + 1 + x * 4
      if (isWhite) {
        raw[px] = white[0]
        raw[px + 1] = white[1]
        raw[px + 2] = white[2]
        raw[px + 3] = 255
      } else {
        raw[px] = r
        raw[px + 1] = g
        raw[px + 2] = b
        raw[px + 3] = 255
      }
    }
  }

  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(size, 0)
  ihdr.writeUInt32BE(size, 4)
  ihdr[8] = 8 // bit depth
  ihdr[9] = 6 // color type RGBA
  ihdr[10] = 0
  ihdr[11] = 0
  ihdr[12] = 0

  const idat = zlib.deflateSync(raw)
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', idat),
    chunk('IEND', Buffer.alloc(0)),
  ])
  return png
}

const outDir = path.join(__dirname, '..', 'public')
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true })

for (const size of [192, 512, 180]) {
  const png = makeIcon(size)
  const name = size === 180 ? 'apple-touch-icon.png' : `pwa-${size}.png`
  fs.writeFileSync(path.join(outDir, name), png)
  console.log('wrote', name, png.length, 'bytes')
}
