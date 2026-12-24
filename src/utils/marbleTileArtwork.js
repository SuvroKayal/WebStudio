// Procedural high-resolution SVG surface artwork generator for Marble & Tiles Collection.
// Produces instant, Retina-crisp, visually distinct marble slabs (organic veins, bookmatch mirror,
// translucent onyx glow, travertine bands) and tile patterns (subway, Moroccan quatrefoil,
// geometric hex/diamond, 3D fluted reliefs, wood planks, terrazzo chips, mosaic grids, matte concrete).

function esc(s) {
  return String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

function hashSeed(str) {
  let h = 2166136261
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i)
    h = Math.imul(h, 16777619)
  }
  return Math.abs(h) % 9999
}

export function generateSurfaceArtwork(item) {
  const seed = hashSeed(`${item.id}-${item.name}`)
  const c1 = item.primaryHex
  const c2 = item.veinHex
  const c3 = item.accentHex || c2
  const isGloss = /gloss|polish|onyx|mirror/i.test(item.finish)
  const isBookmatch = item.artworkType === 'bookmatch'
  const glossOverlay = isGloss
    ? `<linearGradient id="gl${seed}" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="#ffffff" stop-opacity="0.32"/><stop offset="40%" stop-color="#ffffff" stop-opacity="0.06"/><stop offset="56%" stop-color="#ffffff" stop-opacity="0.22"/><stop offset="100%" stop-color="#000000" stop-opacity="0.1"/></linearGradient><rect width="600" height="450" fill="url(#gl${seed})"/>`
    : `<rect width="600" height="450" fill="#000" opacity="0.03"/>`

  let body = ''

  if (item.artworkType === 'marble' || isBookmatch) {
    const veinA = (seed % 110) + 40
    const veinB = ((seed * 3) % 160) + 130
    const veinC = ((seed * 7) % 140) + 250
    const baseOpacity = item.category.includes('Onyx') ? '0.68' : '0.46'
    const veins = `
      <path d="M-20,${veinA} C120,${veinA + 85} 210,${veinB - 90} 340,${veinB + 45} S510,${veinC - 60} 630,${veinC + 30}" fill="none" stroke="${c2}" stroke-width="${3 + (seed % 4)}" opacity="${baseOpacity}" filter="url(#vb${seed})"/>
      <path d="M-10,${veinB + 60} C140,${veinB - 70} 260,${veinC + 10} 410,${veinA + 95} S540,${veinB + 40} 620,${veinA + 15}" fill="none" stroke="${c3}" stroke-width="${1.8 + (seed % 3)}" opacity="0.58"/>
      <path d="M60,-10 C150,120 220,170 300,260 S470,380 560,470" fill="none" stroke="${c2}" stroke-width="1.3" opacity="0.5"/>
      <path d="M210,-15 C260,90 360,150 430,240 S520,340 610,420" fill="none" stroke="${c3}" stroke-width="1" opacity="0.45"/>
      <path d="M-20,${veinC} C110,${veinC - 55} 240,${veinC + 75} 390,${veinC - 25} S540,${veinC + 40} 620,${veinC - 40}" fill="none" stroke="${c2}" stroke-width="2.2" opacity="0.34"/>
    `
    if (isBookmatch) {
      body = `
        <g clip-path="url(#left${seed})">${veins}</g>
        <g clip-path="url(#right${seed})" transform="translate(600,0) scale(-1,1)">${veins}</g>
        <line x1="300" y1="0" x2="300" y2="450" stroke="#000" stroke-opacity="0.22" stroke-width="2"/>
      `
    } else {
      body = veins
    }
    const defs = `
      <filter id="mn${seed}"><feTurbulence type="fractalNoise" baseFrequency="${0.008 + (seed % 7) * 0.0012}" numOctaves="4" seed="${seed}" result="n"/><feColorMatrix type="matrix" values="0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0 0.5  0 0 0 0.22 0"/></filter>
      <filter id="vb${seed}"><feGaussianBlur stdDeviation="1.4"/></filter>
      <clipPath id="left${seed}"><rect x="0" y="0" width="300" height="450"/></clipPath>
      <clipPath id="right${seed}"><rect x="0" y="0" width="300" height="450"/></clipPath>
    `
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="600" height="450"><defs>${defs}</defs><rect width="600" height="450" fill="${c1}"/><rect width="600" height="450" filter="url(#mn${seed})"/>${body}${glossOverlay}</svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }

  if (item.artworkType === 'travertine') {
    let lines = ''
    for (let y = 12; y < 450; y += 16 + (seed % 7)) {
      const h = 4 + ((y * seed) % 10)
      lines += `<rect x="0" y="${y}" width="600" height="${h}" fill="${y % 3 === 0 ? c2 : c3}" opacity="${0.16 + ((y + seed) % 4) * 0.06}"/>`
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="600" height="450"><rect width="600" height="450" fill="${c1}"/>${lines}${glossOverlay}</svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }

  if (item.artworkType === 'wood') {
    let planks = ''
    const ph = 75
    for (let r = 0; r < 6; r++) {
      const y = r * ph
      const shade = r % 2 === 0 ? 0.08 : 0
      planks += `<rect x="0" y="${y}" width="600" height="${ph}" fill="${c1}"/><rect x="0" y="${y}" width="600" height="${ph}" fill="${c2}" opacity="${shade}"/>`
      for (let g = 1; g < 6; g++) {
        const gy = y + g * 12 + ((seed + r) % 4)
        planks += `<path d="M0,${gy} Q200,${gy + ((r + g) % 2 ? 4 : -4)} 400,${gy} T600,${gy}" fill="none" stroke="${c2}" stroke-width="${1 + (g % 2) * 0.7}" opacity="0.34"/>`
      }
      const joint = ((r * 190 + seed * 3) % 460) + 70
      planks += `<line x1="${joint}" y1="${y}" x2="${joint}" y2="${y + ph}" stroke="#1f140d" stroke-opacity="0.45" stroke-width="2"/>`
      planks += `<line x1="0" y1="${y}" x2="600" y2="${y}" stroke="#1f140d" stroke-opacity="0.45" stroke-width="2"/>`
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="600" height="450">${planks}${glossOverlay}</svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }

  if (item.artworkType === 'subway') {
    let tiles = ''
    const tw = 150
    const th = 56
    for (let r = 0; r < 9; r++) {
      const offset = r % 2 === 0 ? 0 : -tw / 2
      for (let c = 0; c < 6; c++) {
        const x = c * tw + offset
        const y = r * th
        const op = ((r + c + seed) % 3) * 0.06
        tiles += `<rect x="${x + 2}" y="${y + 2}" width="${tw - 4}" height="${th - 4}" rx="3" fill="${c1}" stroke="${c2}" stroke-width="1" stroke-opacity="0.35"/>`
        tiles += `<rect x="${x + 2}" y="${y + 2}" width="${tw - 4}" height="${th - 4}" rx="3" fill="${c3}" opacity="${op}"/>`
        if (isGloss) tiles += `<rect x="${x + 6}" y="${y + 6}" width="${tw - 12}" height="10" rx="2" fill="#fff" opacity="0.24"/>`
      }
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="600" height="450"><rect width="600" height="450" fill="${c2}" opacity="0.38"/>${tiles}</svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }

  if (item.artworkType === 'fluted') {
    let ribs = ''
    const w = 24
    for (let x = 0; x < 600; x += w) {
      ribs += `<rect x="${x}" y="0" width="${w * 0.55}" height="450" fill="${c1}"/><rect x="${x + w * 0.55}" y="0" width="${w * 0.45}" height="450" fill="${c2}" opacity="0.35"/><line x1="${x}" y1="0" x2="${x}" y2="450" stroke="#fff" stroke-opacity="0.32" stroke-width="1.5"/>`
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="600" height="450">${ribs}<line x1="0" y1="225" x2="600" y2="225" stroke="${c3}" stroke-opacity="0.4" stroke-width="3"/>${glossOverlay}</svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }

  if (item.artworkType === 'moroccan') {
    let motifs = ''
    const s = 100
    for (let y = 0; y < 500; y += s) {
      for (let x = 0; x < 600; x += s) {
        const cx = x + s / 2
        const cy = y + s / 2
        motifs += `
          <rect x="${x + 1}" y="${y + 1}" width="${s - 2}" height="${s - 2}" fill="${c1}" stroke="${c2}" stroke-opacity="0.28"/>
          <polygon points="${cx},${y + 12} ${x + s - 12},${cy} ${cx},${y + s - 12} ${x + 12},${cy}" fill="none" stroke="${c2}" stroke-width="3"/>
          <rect x="${cx - 22}" y="${cy - 22}" width="44" height="44" fill="${c3}" opacity="0.72" transform="rotate(45 ${cx} ${cy})"/>
          <circle cx="${cx}" cy="${cy}" r="11" fill="${c1}"/>
          <circle cx="${cx}" cy="${cy}" r="5" fill="${c2}"/>
        `
      }
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="600" height="450">${motifs}</svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }

  if (item.artworkType === 'geometric') {
    let cells = ''
    const s = 75
    for (let r = 0; r < 6; r++) {
      for (let c = 0; c < 8; c++) {
        const x = c * s
        const y = r * s
        const flip = (r + c + seed) % 2 === 0
        cells += `<rect x="${x}" y="${y}" width="${s}" height="${s}" fill="${c1}" stroke="#000" stroke-opacity="0.14"/>`
        cells += flip
          ? `<polygon points="${x},${y} ${x + s},${y} ${x},${y + s}" fill="${c2}" opacity="0.78"/><circle cx="${x + s * 0.68}" cy="${y + s * 0.68}" r="12" fill="${c3}" opacity="0.85"/>`
          : `<polygon points="${x + s},${y} ${x + s},${y + s} ${x},${y + s}" fill="${c3}" opacity="0.74"/><polygon points="${x},${y} ${x + s * 0.55},${y} ${x},${y + s * 0.55}" fill="${c2}" opacity="0.5"/>`
      }
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="600" height="450">${cells}</svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }

  if (item.artworkType === 'mosaic') {
    let chips = ''
    const sz = 28
    for (let y = 0; y < 450; y += sz) {
      for (let x = 0; x < 600; x += sz) {
        const v = (x * 7 + y * 13 + seed) % 5
        const col = v === 0 ? c2 : v === 1 ? c3 : c1
        const op = v >= 2 ? 0.85 : 0.92
        chips += `<rect x="${x + 2}" y="${y + 2}" width="${sz - 4}" height="${sz - 4}" rx="3" fill="${col}" opacity="${op}"/>`
      }
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="600" height="450"><rect width="600" height="450" fill="#e6e1d9"/>${chips}${glossOverlay}</svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }

  if (item.artworkType === 'terrazzo') {
    let specks = ''
    for (let i = 0; i < 95; i++) {
      const cx = ((i * 67 + seed * 3) % 590) + 5
      const cy = ((i * 43 + seed * 5) % 440) + 5
      const r = 4 + ((i + seed) % 13)
      const col = i % 3 === 0 ? c2 : i % 3 === 1 ? c3 : '#5c554d'
      const rot = (i * 37) % 180
      specks += `<rect x="${cx - r}" y="${cy - r * 0.6}" width="${r * 2}" height="${r * 1.2}" rx="3" fill="${col}" opacity="0.82" transform="rotate(${rot} ${cx} ${cy})"/>`
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="600" height="450"><rect width="600" height="450" fill="${c1}"/>${specks}${glossOverlay}</svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }

  if (item.artworkType === 'antislip') {
    let grid = ''
    for (let y = 0; y < 450; y += 150) {
      for (let x = 0; x < 600; x += 150) {
        grid += `<rect x="${x + 2}" y="${y + 2}" width="146" height="146" fill="${c1}" stroke="${c2}" stroke-opacity="0.32" stroke-width="2"/>`
        for (let dy = 18; dy < 140; dy += 24) {
          for (let dx = 18; dx < 140; dx += 24) {
            grid += `<circle cx="${x + dx}" cy="${y + dy}" r="2.2" fill="${c2}" opacity="0.46"/>`
          }
        }
      }
    }
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="600" height="450"><rect width="600" height="450" fill="#2c2926"/>${grid}</svg>`
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
  }

  // Default: large-format concrete / vitrified grid slabs
  let grid = ''
  const cols = item.category.includes('Large Format') ? 2 : 3
  const rows = item.category.includes('Large Format') ? 2 : 2
  const tw = 600 / cols
  const th = 450 / rows
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const op = ((r * 3 + c + seed) % 4) * 0.04
      grid += `<rect x="${c * tw + 2}" y="${r * th + 2}" width="${tw - 4}" height="${th - 4}" fill="${c1}"/><rect x="${c * tw + 2}" y="${r * th + 2}" width="${tw - 4}" height="${th - 4}" fill="${c2}" opacity="${op}"/>`
    }
  }
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450" width="600" height="450"><rect width="600" height="450" fill="${esc(c2)}" opacity="0.34"/><defs><filter id="gn${seed}"><feTurbulence type="fractalNoise" baseFrequency="0.06" numOctaves="3" seed="${seed}"/><feColorMatrix type="matrix" values="0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0.14 0"/></filter></defs>${grid}<rect width="600" height="450" filter="url(#gn${seed})"/>${glossOverlay}</svg>`
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
}
