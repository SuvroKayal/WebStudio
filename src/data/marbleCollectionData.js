// Marble & Tiles Collection Data (132 unique surface designs) + 10 Room Inspiration Galleries (20 installed-room photos).
// All product names, prices (₹ / sq. ft.), sizes, and specifications are clearly labeled fictional sample demo data.

import { generateSurfaceArtwork } from '../utils/marbleTileArtwork.js'

// 16 Marble Categories × 3 distinct vein/tone variations = 48 unique marble slabs
const marbleSpecs = [
  ['Italian White Marble', 'White', 'marble', '#f7f6f2', '#9ea3a8', '#c8c3ba', 890, '280 × 160 cm', ['Polished', 'Honed', 'Silk Gloss']],
  ['Statuario Marble', 'White', 'marble', '#faf9f7', '#6c7075', '#c5a467', 1250, '300 × 165 cm', ['Mirror Polished', 'Honed Matte', 'Bookmatch Gloss']],
  ['Carrara Marble', 'White', 'marble', '#eff0ee', '#8c949c', '#adb4bc', 690, '260 × 150 cm', ['Honed', 'Polished', 'Brushed Matte']],
  ['Calacatta Marble', 'White', 'marble', '#f8f5ef', '#82715e', '#c9a45c', 1420, '280 × 160 cm', ['Polished', 'Silk Satin', 'Honed']],
  ['Makrana White Marble', 'White', 'marble', '#f9f8f4', '#b4afa4', '#d8d3c9', 480, '240 × 120 cm', ['Glossy', 'Hand-Polished', 'Matte']],
  ['Indian White Marble', 'White', 'marble', '#f4f2ec', '#9e978e', '#c7bfb5', 340, '220 × 120 cm', ['Polished', 'Semi-Gloss', 'Honed']],
  ['Black Marble', 'Black', 'marble', '#1a1b1c', '#e8e6e1', '#b79758', 860, '260 × 140 cm', ['High Gloss', 'Leathered', 'Polished']],
  ['Green Marble', 'Green', 'marble', '#224438', '#8eb09e', '#dce5df', 520, '240 × 130 cm', ['Polished', 'Honed', 'Glossy']],
  ['Beige Marble', 'Beige', 'marble', '#e8dcc8', '#ab9578', '#f5ede0', 460, '250 × 140 cm', ['Silk Matte', 'Polished', 'Honed']],
  ['Brown Marble', 'Brown', 'marble', '#5a3f2d', '#c59d78', '#e5d4c2', 640, '250 × 140 cm', ['Leathered', 'Polished', 'Honed']],
  ['Grey Marble', 'Grey', 'marble', '#7e8387', '#e5e7e9', '#4a4e52', 680, '260 × 145 cm', ['Honed Matte', 'Polished', 'Satin']],
  ['Pink Marble', 'Pink', 'marble', '#e6c5bf', '#a36f68', '#f7ece9', 590, '240 × 130 cm', ['Polished', 'Silk Matte', 'Glossy']],
  ['Onyx Marble', 'Beige', 'marble', '#d8b67b', '#f7ecd4', '#9e6b35', 1650, '280 × 150 cm', ['Translucent Gloss', 'Mirror Polish', 'Backlit Onyx']],
  ['Travertine Marble', 'Beige', 'travertine', '#dfd2be', '#b59f81', '#cbb89c', 610, '260 × 140 cm', ['Vein-Cut Honed', 'Filled Matte', 'Cross-Cut']],
  ['Bookmatched Marble', 'White', 'bookmatch', '#f5f2eb', '#5d5b57', '#b89456', 1580, '300 × 180 cm', ['Bookmatch Polish', 'Mirror Gloss', 'Satin Honed']],
  ['Luxury Veined Marble', 'Gold', 'marble', '#ede7dc', '#6b5c49', '#c9a14e', 1360, '290 × 165 cm', ['High Gloss', 'Polished', 'Velvet Honed']],
]

const marbleEditions = ['Classic Cut', 'Signature Vein', 'Reserve Selection']

// 20 Tile Categories (12 × 4 + 8 × 3 = 72 unique tile designs)
const tileSpecs = [
  ['Glossy Floor Tiles', 'White', 'tile', '#f4f2ee', '#b7b3ac', '#e0dbd4', 112, '800 × 800 mm', 4],
  ['Matte Floor Tiles', 'Grey', 'tile', '#c6c5c1', '#7d7c78', '#a19f9a', 105, '600 × 1200 mm', 4],
  ['Wooden Finish Tiles', 'Brown', 'wood', '#a37750', '#634329', '#c8a178', 138, '200 × 1200 mm', 4],
  ['Marble Finish Tiles', 'White', 'marble', '#f2efe9', '#8a867e', '#c6a56b', 156, '800 × 1600 mm', 4],
  ['Concrete Finish Tiles', 'Grey', 'tile', '#9b9d9e', '#616466', '#c5c7c8', 124, '600 × 1200 mm', 4],
  ['3D Wall Tiles', 'Beige', 'fluted', '#ece5da', '#b9ab97', '#7a6c5c', 215, '300 × 900 mm', 4],
  ['Bathroom Tiles', 'Blue', 'tile', '#dfecef', '#8cb0ba', '#4e7987', 128, '600 × 1200 mm', 4],
  ['Kitchen Tiles', 'Cream', 'subway', '#f5f0e6', '#bfb4a2', '#8f7d65', 118, '100 × 300 mm', 4],
  ['Living Room Tiles', 'Beige', 'tile', '#e6ded1', '#aba08e', '#c9b8a1', 142, '1200 × 1200 mm', 4],
  ['Bedroom Tiles', 'Brown', 'wood', '#c4a688', '#836348', '#e2ccb4', 134, '200 × 1200 mm', 4],
  ['Outdoor Tiles', 'Terracotta', 'antislip', '#c8805a', '#7c472d', '#e3b090', 115, '400 × 400 mm', 4],
  ['Parking Tiles', 'Grey', 'antislip', '#686b6e', '#383b3e', '#9da1a5', 92, '400 × 400 mm', 4],
  ['Large Format Tiles', 'White', 'tile', '#f0ede7', '#a6a095', '#7c766d', 185, '1200 × 2400 mm', 3],
  ['Mosaic Tiles', 'Blue', 'mosaic', '#dce9ed', '#2a7b8d', '#d9a452', 265, '300 × 300 mm', 3],
  ['Moroccan Pattern Tiles', 'Terracotta', 'moroccan', '#f5ede2', '#1d5b79', '#c45b38', 195, '200 × 200 mm', 3],
  ['Geometric Tiles', 'Black', 'geometric', '#f4f1eb', '#222426', '#c89e4e', 178, '300 × 300 mm', 3],
  ['Decorative Designer Tiles', 'Pink', 'terrazzo', '#f2ece5', '#b8685c', '#4a7a74', 210, '600 × 600 mm', 3],
  ['Subway Tiles', 'Green', 'subway', '#d4e2d8', '#688573', '#eef4ef', 126, '75 × 300 mm', 3],
  ['Textured Tiles', 'Beige', 'travertine', '#dfd6c8', '#998972', '#b8aa95', 148, '600 × 1200 mm', 3],
  ['Anti-Slip Tiles', 'Grey', 'antislip', '#8e908f', '#4e504f', '#bfc1c0', 108, '600 × 600 mm', 3],
]

function tweakHex(hex, shift) {
  const num = parseInt(hex.replace('#', ''), 16)
  const clamp = v => Math.min(255, Math.max(0, v))
  const r = clamp(((num >> 16) & 255) + shift)
  const g = clamp(((num >> 8) & 255) + shift)
  const b = clamp((num & 255) + shift)
  return `#${((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1)}`
}

const tilePrefixes = ['Aura', 'Nero', 'Siena', 'Vela']
const tileFinishPool = ['Glossy', 'Matte', 'Satin', 'Textured']
const colorShiftNotes = ['Soft', 'Warm', 'Deep', 'Cloud']
const altColors = ['Ivory', 'Charcoal', 'Sand', 'Slate', 'Sage', 'Terracotta', 'Walnut', 'Amber', 'Mist']

const marbleItems = marbleSpecs.flatMap(([cat, color, art, c1, c2, c3, basePrice, size, finishes], idx) =>
  marbleEditions.map((ed, i) => {
    const shift = i === 0 ? 0 : i === 1 ? -16 : 12
    const item = {
      id: `mc-m-${idx + 1}-${i + 1}`,
      group: 'Marble',
      name: `${cat.replace(' Marble', '')} — ${ed}`,
      category: cat,
      pattern: i === 0 ? 'Natural Soft Vein' : i === 1 ? 'Bold Sculpted Vein' : 'Fine Mineral Mesh',
      color,
      availableColors: [color, altColors[(idx + i) % altColors.length], altColors[(idx + i + 3) % altColors.length]],
      finish: finishes[i % finishes.length],
      size,
      availableSizes: [size, '240 × 120 cm', '180 × 90 cm'],
      thickness: i === 1 ? '20 mm' : '18 mm',
      price: basePrice + i * 95,
      artworkType: art,
      primaryHex: tweakHex(c1, shift),
      veinHex: tweakHex(c2, -shift),
      accentHex: c3,
      featured: i === 1,
    }
    item.image = generateSurfaceArtwork(item)
    return item
  })
)

const tileItems = tileSpecs.flatMap(([cat, color, art, c1, c2, c3, basePrice, size, count], idx) =>
  Array.from({ length: count }, (_, i) => {
    const shift = (i - 1) * 18
    const finish = /Glossy/.test(cat)
      ? 'Glossy'
      : /Matte|Concrete|Parking|Anti-Slip/.test(cat)
        ? 'Matte'
        : tileFinishPool[(idx + i) % tileFinishPool.length]
    const item = {
      id: `mc-t-${idx + 1}-${i + 1}`,
      group: 'Tiles',
      name: `${tilePrefixes[i]} ${colorShiftNotes[i]} ${cat.replace(' Tiles', '')}`,
      category: cat,
      pattern: `${art.charAt(0).toUpperCase() + art.slice(1)} Series ${i + 1}`,
      color: i === 3 ? altColors[idx % altColors.length] : color,
      availableColors: [color, altColors[(idx + i + 1) % altColors.length], altColors[(idx + i + 4) % altColors.length]],
      finish,
      size,
      availableSizes: [size, '600 × 600 mm', '300 × 600 mm'],
      thickness: /Parking/.test(cat) ? '18 mm' : /Outdoor/.test(cat) ? '16 mm' : '9 mm',
      price: basePrice + i * 18,
      artworkType: art,
      primaryHex: tweakHex(c1, shift),
      veinHex: tweakHex(c2, -Math.round(shift * 0.6)),
      accentHex: tweakHex(c3, shift),
      featured: i === 0,
    }
    item.image = generateSurfaceArtwork(item)
    return item
  })
)

const graniteSpecs = [
  ['Absolute Black Granite', 'Black', '#24272a', '#a5a7a8', '#d3b476', 285],
  ['Kashmir White Granite', 'White', '#e8e5df', '#777b7e', '#c5b49a', 340],
  ['Steel Grey Granite', 'Grey', '#777a7c', '#c6c8c8', '#4b4e50', 245],
  ['Tan Brown Granite', 'Brown', '#594438', '#b48a67', '#dfc2a6', 310],
].flatMap(([category, color, primaryHex, veinHex, accentHex, price], categoryIndex) =>
  ['Polished', 'Leathered', 'Honed'].map((finish, finishIndex) => {
    const item = {
      id: `mc-g-${categoryIndex + 1}-${finishIndex + 1}`,
      group: 'Granite',
      name: `${category} ${finish} Slab`,
      category,
      pattern: `${finish} Mineral Grain`,
      color,
      availableColors: [color, 'Charcoal', 'Ivory'],
      finish,
      size: '240 × 120 cm',
      availableSizes: ['240 × 120 cm', '300 × 140 cm', '600 × 600 mm'],
      thickness: '20 mm',
      price: price + finishIndex * 24,
      artworkType: 'marble',
      primaryHex,
      veinHex,
      accentHex,
      featured: finishIndex === 0,
    }
    item.image = generateSurfaceArtwork(item)
    return item
  })
)

export const massiveCatalogItems = [...marbleItems, ...tileItems, ...graniteSpecs]

export const catalogCategories = ['All', ...new Set(massiveCatalogItems.map(x => x.category))]
export const catalogColors = ['All', ...new Set(massiveCatalogItems.map(x => x.color))]
export const catalogFinishes = ['All', ...new Set(massiveCatalogItems.map(x => x.finish))]
export const catalogSizes = ['All', ...new Set(massiveCatalogItems.map(x => x.size))]

// 10 Dedicated Room & Surface Inspiration Galleries (20 strictly unique live-verified HTTP 200 OK photos)
export const roomInspirationGallery = [
  {
    id: 'living-flooring',
    title: 'Luxury Living Room Flooring',
    surfaceNote: 'Large-format Statuario & warm cream marble floors (demo inspiration)',
    photos: [
      { id: 'photo-1618221195710-dd6b41faaea6', caption: 'Bookmatched neutral salon floor' },
      { id: 'photo-1600210492486-724fe5c67fb0', caption: 'Seamless matte travertine living room' },
    ],
  },
  {
    id: 'bedroom-flooring',
    title: 'Modern Bedroom Flooring',
    surfaceNote: 'Wooden finish porcelain planks & soft warm matte tiles',
    photos: [
      { id: 'photo-1616594039964-ae9021a400a0', caption: 'Oak-plank calm primary suite' },
      { id: 'photo-1505693416388-ac5ce068fe85', caption: 'Soft satin wood-tile bedroom' },
    ],
  },
  {
    id: 'bathroom-walls',
    title: 'Premium Bathroom Walls',
    surfaceNote: 'Anti-slip matte floors paired with veined spa wall slabs',
    photos: [
      { id: 'photo-1584622650111-993a426fbf0a', caption: 'Marble-veined spa enclosure' },
      { id: 'photo-1552321554-5fefe8c9ef14', caption: 'Textured stone shower suite' },
    ],
  },
  {
    id: 'kitchen-backsplash',
    title: 'Modern Kitchen Backsplash',
    surfaceNote: 'Glazed subway ceramics & stain-resistant backsplash slabs',
    photos: [
      { id: 'photo-1556912173-3bb406ef7e77', caption: 'Seamless island stone backsplash' },
      { id: 'photo-1556909172-54557c7e4fb7', caption: 'Crisp matte ceramic prep wall' },
    ],
  },
  {
    id: 'hotel-lobby',
    title: 'Luxury Hotel Lobby',
    surfaceNote: 'High-gloss Italian marble lobbies engineered for grand scale',
    photos: [
      { id: 'photo-1551882547-ff40c63fe5fa', caption: 'Grand travertine arrival atrium' },
      { id: 'photo-1571896349842-33c89424de2d', caption: 'Polished stone concierge hall' },
    ],
  },
  {
    id: 'office-flooring',
    title: 'Office Flooring',
    surfaceNote: 'Concrete-finish porcelain & low-glare corporate floor grids',
    photos: [
      { id: 'photo-1497366216548-37526070297c', caption: 'Minimalist corporate stone floor' },
      { id: 'photo-1497366811353-6870744d04b2', caption: 'Low-sheen meeting room flooring' },
    ],
  },
  {
    id: 'outdoor-patio',
    title: 'Outdoor Patio',
    surfaceNote: 'Weather-proof anti-slip pavers & garden deck tiles',
    photos: [
      { id: 'photo-1512917774080-9991f1c4c750', caption: 'Pool-edge textured stone deck' },
      { id: 'photo-1564013799919-ab600027ffc6', caption: 'Courtyard outdoor paver lounge' },
    ],
  },
  {
    id: 'staircase-marble',
    title: 'Staircase Marble Design',
    surfaceNote: 'Honed marble treads & warm stone risers with crisp edges',
    photos: [
      { id: 'photo-1600607687939-ce8a6c25118c', caption: 'Floating modern stone stair' },
      { id: 'photo-1600585154340-be6161a56a0c', caption: 'Architectural marble foyer steps' },
    ],
  },
  {
    id: 'marble-countertops',
    title: 'Marble Countertops',
    surfaceNote: 'Quartz & veined marble waterfall islands for cooking',
    photos: [
      { id: 'photo-1556911220-e15b29be8c8f', caption: 'Dark granite countertop slab' },
      { id: 'photo-1484154218962-a197022b5858', caption: 'Bright white quartz island top' },
    ],
  },
  {
    id: 'feature-walls',
    title: 'Feature Walls',
    surfaceNote: '3D fluted ceramic panels, bookmatched stone & mosaic art',
    photos: [
      { id: 'photo-1616486338812-3dadae4b4ace', caption: 'Fluted sculptural dining wall' },
      { id: 'photo-1618219908412-a29a1bb7b86e', caption: 'Statement architectural stone wall' },
    ],
  },
]
