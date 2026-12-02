// Flat fills only: these render ~190 times inside the reel strips, and gradient/filter/mask ids
// would collide across instances. Glow comes from a CSS drop-shadow keyed on the symbol class.

const NAMES = { BLACK_HOLE: 'Black Hole (wild)', COMET: 'Comet', PLANET: 'Ringed Planet', SATELLITE: 'Satellite', MOON: 'Moon', STAR: 'Star' }

export const symbolName = (id) => NAMES[id] || id

// The wild: a dark core inside a tilted orange accretion disk, with its x2 rule printed on it.
function BlackHole () {
  return (
    <>
      <ellipse cx='32' cy='27' rx='29' ry='10' fill='none' stroke='#7a2c05' strokeWidth='7' transform='rotate(-14 32 27)' />
      <ellipse cx='32' cy='27' rx='29' ry='10' fill='none' stroke='#ff7a2f' strokeWidth='3.2' transform='rotate(-14 32 27)' />
      <circle cx='32' cy='27' r='14.5' fill='#ffd2a8' />
      <circle cx='32' cy='27' r='12.5' fill='#050a1a' />
      {/* front half of the disk crosses over the core */}
      <path d='M4.4 33.5 A29 10 -14 0 0 59.6 20.5' fill='none' stroke='#ffa564' strokeWidth='3.2' transform='rotate(0)' />
      <rect x='15' y='45' width='34' height='15' rx='7.5' fill='#ff7a2f' />
      <text x='32' y='56.6' textAnchor='middle' fontSize='11' fontWeight='800' fill='#220c00' fontFamily='Archivo, system-ui, sans-serif' style={{ fontStretch: '125%' }}>WILD</text>
    </>
  )
}

function Comet () {
  return (
    <>
      <path d='M44 14 L8 54 L14 56 L48 22 Z' fill='#1f4d75' />
      <path d='M44 14 L14 48 L18 50 L48 20 Z' fill='#8fd8ff' opacity='0.55' />
      <path d='M42 17 L22 40' stroke='#eef8ff' strokeWidth='2' strokeLinecap='round' opacity='0.7' />
      <circle cx='46' cy='18' r='11' fill='#8fd8ff' />
      <circle cx='46' cy='18' r='6.5' fill='#eef8ff' />
      <circle cx='43.5' cy='15.5' r='2.2' fill='#ffffff' />
    </>
  )
}

function Planet () {
  return (
    <>
      {/* back half of the ring, then the planet, then the front half */}
      <path d='M5 38 A28 9 -18 0 1 59 21' fill='none' stroke='#b98a5a' strokeWidth='3.5' />
      <circle cx='32' cy='30' r='17' fill='#e8b06e' />
      <path d='M16.5 24 Q32 21 47.5 24 L48.8 28 Q32 25 15.2 28 Z' fill='#c98647' />
      <path d='M15.3 34 Q32 31 48.7 34 L47.6 37.5 Q32 35 16.4 37.5 Z' fill='#f3cf9a' />
      <path d='M22 16.5 Q28 14 34 14' fill='none' stroke='#fff3dc' strokeWidth='2' strokeLinecap='round' opacity='0.6' />
      <path d='M5 38 A28 9 -18 0 0 59 21' fill='none' stroke='#eee7d6' strokeWidth='3.5' />
    </>
  )
}

function Satellite () {
  return (
    <>
      <rect x='3' y='24' width='17' height='14' rx='1.5' fill='#2f56b8' stroke='#8fd8ff' strokeWidth='1.4' />
      <rect x='44' y='24' width='17' height='14' rx='1.5' fill='#2f56b8' stroke='#8fd8ff' strokeWidth='1.4' />
      <path d='M8.7 24 V38 M14.3 24 V38 M3 31 H20 M49.7 24 V38 M55.3 24 V38 M44 31 H61' stroke='#8fd8ff' strokeWidth='0.9' opacity='0.7' />
      <path d='M20 31 H24 M40 31 H44' stroke='#9aa3c2' strokeWidth='2.2' />
      <rect x='24' y='22' width='16' height='18' rx='2.5' fill='#dfe3f2' />
      <rect x='24' y='34' width='16' height='6' rx='1' fill='#9aa3c2' />
      <path d='M32 22 V15' stroke='#dfe3f2' strokeWidth='2' />
      <path d='M24 15 Q32 7 40 15 Z' fill='#eee7d6' />
      <circle cx='32' cy='13.5' r='1.6' fill='#ff7a2f' />
      <path d='M28 46 V52 M36 46 V52 M28 40 V46 H36 V40' fill='none' stroke='#9aa3c2' strokeWidth='1.6' />
    </>
  )
}

function Moon () {
  return (
    <>
      <path d='M38 6 A26 26 0 1 0 54 48 A21 21 0 1 1 38 6 Z' fill='#eee7d6' />
      <circle cx='19' cy='26' r='4' fill='#c9c0aa' />
      <circle cx='25' cy='43' r='3' fill='#c9c0aa' />
      <circle cx='14' cy='38' r='2' fill='#c9c0aa' />
      <circle cx='29' cy='15' r='2.2' fill='#c9c0aa' />
      <path d='M14 18 A22 22 0 0 0 12 30' fill='none' stroke='#ffffff' strokeWidth='2' strokeLinecap='round' opacity='0.5' />
    </>
  )
}

function Star () {
  return (
    <>
      <path d='M32 5 L39.6 22.4 L58.5 24.2 L44.2 36.8 L48.4 55.4 L32 45.8 L15.6 55.4 L19.8 36.8 L5.5 24.2 L24.4 22.4 Z' fill='#b8862c' />
      <path d='M32 9.5 L38.3 24 L54 25.5 L42.1 36 L45.6 51.5 L32 43.5 L18.4 51.5 L21.9 36 L10 25.5 L25.7 24 Z' fill='#ffd678' />
      <path d='M32 14 L35 24.5 L32 31 Z' fill='#fff1c9' opacity='0.8' />
      <path d='M54 6 V12 M51 9 H57' stroke='#fff1c9' strokeWidth='1.6' strokeLinecap='round' />
    </>
  )
}

const ART = { BLACK_HOLE: BlackHole, COMET: Comet, PLANET: Planet, SATELLITE: Satellite, MOON: Moon, STAR: Star }

export function SymbolIcon ({ id, className = '', label }) {
  const Art = ART[id]
  const a11y = label ? { role: 'img', 'aria-label': label === true ? symbolName(id) : label } : { 'aria-hidden': true }
  return (
    <svg viewBox='0 0 64 64' className={`sym sym-${id} ${className}`} focusable='false' {...a11y}>
      {Art ? <Art /> : <text x='32' y='38' textAnchor='middle' fontSize='14' fill='currentColor'>{id}</text>}
    </svg>
  )
}
