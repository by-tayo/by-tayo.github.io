import path from 'node:path'
import { createCanvas, GlobalFonts } from '@napi-rs/canvas'

/**
 * Build-time ASCII art. Runs once per heading while Astro prerenders, so the page ships finished
 * text and no JavaScript. It is the same method the old live version used: draw the word in Inter
 * Black on an offscreen canvas, reduce it to a brightness grid, and map each cell to a character.
 */
const RAMP = '  ...:::--==++**oo##%%@@$$'
const SS = 4 // supersampling factor
const CHAR_H = 11
const CHAR_W = CHAR_H * 0.6
const FONT_FAMILY = 'InterBlackAscii'

let fontReady = false
function ensureFont() {
  if (fontReady) return
  const file = path.resolve(process.cwd(), 'node_modules/@fontsource/inter/files/inter-latin-900-normal.woff2')
  if (!GlobalFonts.registerFromPath(file, FONT_FAMILY)) {
    throw new Error(`ASCII headings: could not load the Inter Black font from ${file}`)
  }
  fontReady = true
}

const cache = new Map<string, string>()

/** Returns `text` as ASCII art on a grid `cols` characters wide. */
export function asciiArt(text: string, cols: number): string {
  const key = `${cols}:${text}`
  const cached = cache.get(key)
  if (cached !== undefined) return cached

  ensureFont()
  const squish = CHAR_H / CHAR_W
  const probe = createCanvas(8, 8).getContext('2d')
  probe.font = `900 100px ${FONT_FAMILY}`
  const measured = probe.measureText(text).width * squish
  const nameWidth = cols * 0.9 // leave margin so the whole word is always visible

  // Font size is driven by width; the canvas height generously contains the glyphs.
  const fontSize = (nameWidth * SS * 100) / measured
  const rows = Math.max(10, Math.ceil((fontSize / SS) * 1.42))
  const canvas = createCanvas(cols * SS, rows * SS)
  const ctx = canvas.getContext('2d')
  ctx.fillStyle = '#000'
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.save()
  ctx.translate(canvas.width / 2, canvas.height / 2)
  ctx.scale(squish, 1)
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.font = `900 ${fontSize}px ${FONT_FAMILY}`
  ctx.fillStyle = 'rgba(255,255,255,0.42)'
  const yNudge = fontSize * 0.03
  ctx.fillText(text, 0, yNudge)
  ctx.lineWidth = Math.max(1, fontSize * 0.03)
  ctx.strokeStyle = '#fff'
  ctx.lineJoin = 'round'
  ctx.strokeText(text, 0, yNudge)
  ctx.restore()

  // Reduce the supersampled canvas to a cols x rows brightness grid, then to characters.
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height).data
  const lines: string[] = []
  for (let r = 0; r < rows; r++) {
    let line = ''
    for (let c = 0; c < cols; c++) {
      let sum = 0
      for (let yy = 0; yy < SS; yy++) {
        const rowStart = (r * SS + yy) * canvas.width
        for (let xx = 0; xx < SS; xx++) {
          sum += data[(rowStart + c * SS + xx) * 4] ?? 0
        }
      }
      const luminance = sum / (SS * SS * 255)
      line += luminance > 0.16 ? (RAMP[Math.min(RAMP.length - 1, Math.round(luminance * (RAMP.length - 1)))] ?? ' ') : ' '
    }
    lines.push(line.trimEnd())
  }

  // Trim blank rows and the shared left margin so the art centres on its real ink, not on its grid.
  while (lines.length > 0 && lines[0]?.trim() === '') lines.shift()
  while (lines.length > 0 && lines[lines.length - 1]?.trim() === '') lines.pop()
  const indent = Math.min(...lines.filter((l) => l.trim() !== '').map((l) => l.length - l.trimStart().length))
  const art = lines.map((l) => l.slice(indent)).join('\n')
  cache.set(key, art)
  return art
}
