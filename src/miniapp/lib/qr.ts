/**
 * A small QR Code encoder for the team invite link, so no library is added for one
 * picture. Byte mode, error correction level M, versions 1–10 (up to 213 bytes — an
 * invite link is about 80). The algorithm follows ISO/IEC 18004 as laid out in Project
 * Nayuki's reference encoder (MIT); `qr.test.ts` compares it module for module with an
 * independent encoder's output (python-qrcode).
 *
 * `encodeQr(text)` → a square grid, `true` = a dark module, without the quiet zone.
 */

const MAX_VERSION = 10
/** Error-correction codewords per block, level M, versions 1–10 (index 0 unused). */
const ECC_PER_BLOCK = [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26]
/** Number of blocks, level M, versions 1–10. */
const BLOCKS = [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5]
/** Level M in the format information. */
const FORMAT_ECL_M = 0

export interface QrOptions {
  /** Force a mask (0–7) instead of choosing the best; for tests. */
  mask?: number
  /** Force a version (1–10) instead of the smallest that fits; for tests. */
  version?: number
}

export function encodeQr(text: string, options: QrOptions = {}): boolean[][] {
  const data = new TextEncoder().encode(text)
  const version = options.version ?? smallestVersion(data.length)
  if (
    version < 1 ||
    version > MAX_VERSION ||
    bitsFor(data.length, version) > dataCodewords(version) * 8
  ) {
    throw new Error('Text too long for a QR code of version ' + MAX_VERSION)
  }
  const codewords = addEccAndInterleave(dataCodewordsFor(data, version), version)
  const qr = new Grid(version)
  qr.drawFunctionPatterns()
  qr.drawCodewords(codewords)

  let mask = options.mask
  if (mask === undefined) {
    let best = Infinity
    for (let candidate = 0; candidate < 8; candidate++) {
      qr.applyMask(candidate)
      qr.drawFormatBits(candidate)
      const penalty = qr.penalty()
      if (penalty < best) {
        best = penalty
        mask = candidate
      }
      qr.applyMask(candidate) // XOR again: undone
    }
  }
  qr.applyMask(mask!)
  qr.drawFormatBits(mask!)
  return qr.modules
}

// ---- Capacity ----

function rawDataModules(version: number): number {
  let result = (16 * version + 128) * version + 64
  if (version >= 2) {
    const align = Math.floor(version / 7) + 2
    result -= (25 * align - 10) * align - 55
    if (version >= 7) result -= 36
  }
  return result
}

function dataCodewords(version: number): number {
  return Math.floor(rawDataModules(version) / 8) - ECC_PER_BLOCK[version]! * BLOCKS[version]!
}

/** Mode (4) + character count (8 bits to version 9, 16 from 10) + the bytes. */
function bitsFor(length: number, version: number): number {
  return 4 + (version <= 9 ? 8 : 16) + length * 8
}

function smallestVersion(length: number): number {
  for (let version = 1; version <= MAX_VERSION; version++) {
    if (bitsFor(length, version) <= dataCodewords(version) * 8) return version
  }
  throw new Error('Text too long for a QR code of version ' + MAX_VERSION)
}

function dataCodewordsFor(data: Uint8Array, version: number): number[] {
  const bits: number[] = []
  const push = (value: number, count: number) => {
    for (let i = count - 1; i >= 0; i--) bits.push((value >>> i) & 1)
  }
  push(0b0100, 4)
  push(data.length, version <= 9 ? 8 : 16)
  data.forEach((byte) => push(byte, 8))
  const capacity = dataCodewords(version) * 8
  push(0, Math.min(4, capacity - bits.length))
  push(0, (8 - (bits.length % 8)) % 8)
  for (let pad = 0xec; bits.length < capacity; pad ^= 0xec ^ 0x11) push(pad, 8)
  const bytes: number[] = []
  for (let i = 0; i < bits.length; i += 8) {
    let byte = 0
    for (let j = 0; j < 8; j++) byte = (byte << 1) | bits[i + j]!
    bytes.push(byte)
  }
  return bytes
}

// ---- Reed–Solomon over GF(256), polynomial 0x11D ----

function gfMultiply(x: number, y: number): number {
  let z = 0
  for (let i = 7; i >= 0; i--) {
    z = (z << 1) ^ ((z >>> 7) * 0x11d)
    z ^= ((y >>> i) & 1) * x
  }
  return z & 0xff
}

function rsDivisor(degree: number): number[] {
  const result = new Array<number>(degree - 1).fill(0)
  result.push(1)
  let root = 1
  for (let i = 0; i < degree; i++) {
    for (let j = 0; j < result.length; j++) {
      result[j] = gfMultiply(result[j]!, root)
      if (j + 1 < result.length) result[j]! ^= result[j + 1]!
    }
    root = gfMultiply(root, 0x02)
  }
  return result
}

function rsRemainder(data: number[], divisor: number[]): number[] {
  const result = divisor.map(() => 0)
  for (const byte of data) {
    const factor = byte ^ result.shift()!
    result.push(0)
    divisor.forEach((coefficient, i) => {
      result[i]! ^= gfMultiply(coefficient, factor)
    })
  }
  return result
}

function addEccAndInterleave(data: number[], version: number): number[] {
  const blockCount = BLOCKS[version]!
  const eccLength = ECC_PER_BLOCK[version]!
  const rawCodewords = Math.floor(rawDataModules(version) / 8)
  const shortBlocks = blockCount - (rawCodewords % blockCount)
  const shortLength = Math.floor(rawCodewords / blockCount)
  const divisor = rsDivisor(eccLength)
  const blocks: number[][] = []
  for (let i = 0, k = 0; i < blockCount; i++) {
    const block = data.slice(k, k + shortLength - eccLength + (i < shortBlocks ? 0 : 1))
    k += block.length
    const ecc = rsRemainder(block, divisor)
    if (i < shortBlocks) block.push(0)
    blocks.push(block.concat(ecc))
  }
  const result: number[] = []
  for (let i = 0; i < blocks[0]!.length; i++) {
    blocks.forEach((block, j) => {
      if (i !== shortLength - eccLength || j >= shortBlocks) result.push(block[i]!)
    })
  }
  return result
}

// ---- The grid ----

class Grid {
  readonly size: number
  readonly modules: boolean[][]
  private readonly isFunction: boolean[][]
  readonly version: number

  constructor(version: number) {
    this.version = version
    this.size = version * 4 + 17
    this.modules = Array.from({ length: this.size }, () =>
      new Array<boolean>(this.size).fill(false),
    )
    this.isFunction = Array.from({ length: this.size }, () =>
      new Array<boolean>(this.size).fill(false),
    )
  }

  private set(x: number, y: number, dark: boolean) {
    this.modules[y]![x] = dark
    this.isFunction[y]![x] = true
  }

  drawFunctionPatterns() {
    for (let i = 0; i < this.size; i++) {
      this.set(6, i, i % 2 === 0)
      this.set(i, 6, i % 2 === 0)
    }
    this.finder(3, 3)
    this.finder(this.size - 4, 3)
    this.finder(3, this.size - 4)
    const positions = this.alignmentPositions()
    const n = positions.length
    for (let i = 0; i < n; i++) {
      for (let j = 0; j < n; j++) {
        const corner = (i === 0 && j === 0) || (i === 0 && j === n - 1) || (i === n - 1 && j === 0)
        if (!corner) this.alignment(positions[i]!, positions[j]!)
      }
    }
    this.drawFormatBits(0)
    this.drawVersion()
  }

  private finder(x: number, y: number) {
    for (let dy = -4; dy <= 4; dy++) {
      for (let dx = -4; dx <= 4; dx++) {
        const distance = Math.max(Math.abs(dx), Math.abs(dy))
        const xx = x + dx
        const yy = y + dy
        if (xx >= 0 && xx < this.size && yy >= 0 && yy < this.size) {
          this.set(xx, yy, distance !== 2 && distance !== 4)
        }
      }
    }
  }

  private alignment(x: number, y: number) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        this.set(x + dx, y + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1)
      }
    }
  }

  private alignmentPositions(): number[] {
    if (this.version === 1) return []
    const count = Math.floor(this.version / 7) + 2
    const step = Math.ceil((this.version * 4 + 4) / (count * 2 - 2)) * 2
    const result = [6]
    for (let pos = this.size - 7; result.length < count; pos -= step) result.splice(1, 0, pos)
    return result
  }

  drawFormatBits(mask: number) {
    const data = (FORMAT_ECL_M << 3) | mask
    let rem = data
    for (let i = 0; i < 10; i++) rem = (rem << 1) ^ ((rem >>> 9) * 0x537)
    const bits = ((data << 10) | rem) ^ 0x5412
    const bit = (i: number) => ((bits >>> i) & 1) !== 0
    for (let i = 0; i <= 5; i++) this.set(8, i, bit(i))
    this.set(8, 7, bit(6))
    this.set(8, 8, bit(7))
    this.set(7, 8, bit(8))
    for (let i = 9; i < 15; i++) this.set(14 - i, 8, bit(i))
    for (let i = 0; i < 8; i++) this.set(this.size - 1 - i, 8, bit(i))
    for (let i = 8; i < 15; i++) this.set(8, this.size - 15 + i, bit(i))
    this.set(8, this.size - 8, true)
  }

  private drawVersion() {
    if (this.version < 7) return
    let rem = this.version
    for (let i = 0; i < 12; i++) rem = (rem << 1) ^ ((rem >>> 11) * 0x1f25)
    const bits = (this.version << 12) | rem
    for (let i = 0; i < 18; i++) {
      const dark = ((bits >>> i) & 1) !== 0
      const a = this.size - 11 + (i % 3)
      const b = Math.floor(i / 3)
      this.set(a, b, dark)
      this.set(b, a, dark)
    }
  }

  drawCodewords(data: number[]) {
    let i = 0
    for (let right = this.size - 1; right >= 1; right -= 2) {
      if (right === 6) right = 5
      for (let vert = 0; vert < this.size; vert++) {
        for (let j = 0; j < 2; j++) {
          const x = right - j
          const upward = ((right + 1) & 2) === 0
          const y = upward ? this.size - 1 - vert : vert
          if (!this.isFunction[y]![x] && i < data.length * 8) {
            this.modules[y]![x] = ((data[i >>> 3]! >>> (7 - (i & 7))) & 1) !== 0
            i++
          }
        }
      }
    }
  }

  applyMask(mask: number) {
    for (let y = 0; y < this.size; y++) {
      for (let x = 0; x < this.size; x++) {
        let invert: boolean
        switch (mask) {
          case 0:
            invert = (x + y) % 2 === 0
            break
          case 1:
            invert = y % 2 === 0
            break
          case 2:
            invert = x % 3 === 0
            break
          case 3:
            invert = (x + y) % 3 === 0
            break
          case 4:
            invert = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0
            break
          case 5:
            invert = ((x * y) % 2) + ((x * y) % 3) === 0
            break
          case 6:
            invert = (((x * y) % 2) + ((x * y) % 3)) % 2 === 0
            break
          default:
            invert = (((x + y) % 2) + ((x * y) % 3)) % 2 === 0
        }
        if (!this.isFunction[y]![x] && invert) this.modules[y]![x] = !this.modules[y]![x]
      }
    }
  }

  /** The standard's penalty (N1 runs, N2 boxes, N3 finder-like, N4 balance); lower is better. */
  penalty(): number {
    const m = this.modules
    const n = this.size
    let result = 0
    const line = (get: (i: number) => boolean) => {
      let score = 0
      let run = 1
      for (let i = 1; i <= n; i++) {
        if (i < n && get(i) === get(i - 1)) run++
        else {
          if (run >= 5) score += 3 + (run - 5)
          run = 1
        }
      }
      const pattern = [true, false, true, true, true, false, true]
      for (let i = 0; i + 7 <= n; i++) {
        if (!pattern.every((dark, k) => get(i + k) === dark)) continue
        const lightBefore = i >= 4 && [1, 2, 3, 4].every((k) => !get(i - k))
        const lightAfter = i + 11 <= n && [7, 8, 9, 10].every((k) => !get(i + k))
        if (lightBefore || lightAfter) score += 40
      }
      return score
    }
    for (let y = 0; y < n; y++) result += line((x) => m[y]![x]!)
    for (let x = 0; x < n; x++) result += line((y) => m[y]![x]!)
    for (let y = 0; y + 1 < n; y++) {
      for (let x = 0; x + 1 < n; x++) {
        const c = m[y]![x]
        if (c === m[y]![x + 1] && c === m[y + 1]![x] && c === m[y + 1]![x + 1]) result += 3
      }
    }
    const dark = m.reduce((sum, row) => sum + row.filter(Boolean).length, 0)
    const total = n * n
    result += Math.max(0, Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1) * 10
    return result
  }
}
