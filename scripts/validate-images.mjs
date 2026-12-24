import { readFile } from 'node:fs/promises'

const library = JSON.parse(await readFile(new URL('../src/data/aircraft-library.json', import.meta.url)))
const files = new Set()
for (const { id, images } of library.aircraft) {
  for (const view of ['top', 'threeQuarter']) {
    const path = images[view]
    if (!path && images.status === 'pending') continue
    if (!path?.startsWith('/aircraft/') || path.includes('..')) {
      throw new Error(`${id}: missing or invalid ${view} path`)
    }
    files.add(path)
  }
}

// Check the RIFF envelope, chunk boundaries and a nonempty static frame.
for (const path of files) {
  const bytes = await readFile(new URL('../public' + path, import.meta.url))
  const tag = (offset) => bytes.toString('ascii', offset, offset + 4)
  if (tag(0) !== 'RIFF' || tag(8) !== 'WEBP' || bytes.readUInt32LE(4) + 8 !== bytes.length) {
    throw new Error(`Empty or malformed WebP: ${path}`)
  }
  let frame = false
  let pos = 12
  while (pos + 8 <= bytes.length) {
    const size = bytes.readUInt32LE(pos + 4)
    if (tag(pos) === 'VP8 ' && size > 10 && bytes.readUIntLE(pos + 11, 3) === 0x2a019d) frame = true
    if (tag(pos) === 'VP8L' && size > 5 && bytes[pos + 8] === 0x2f) frame = true
    pos += 8 + size + (size % 2)
  }
  if (!frame || pos !== bytes.length) throw new Error(`Invalid WebP frame: ${path}`)
}
console.log(`Image validation passed: ${files.size} referenced WebP files.`)
