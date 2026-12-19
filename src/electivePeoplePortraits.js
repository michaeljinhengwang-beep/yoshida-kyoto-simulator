// One vector illustration per person. Inline shapes also work in the offline build.
const ink = '#263744', skin = '#ffe1c5'
const face = {
  mio: {
    paper:'#a8d9c8', shirt:'#fff3d7', hair:'#24304b', gleam:'#394761', eyes:'#236658',
    back:'M14 70Q18 59 17 40C14 3 65 -6 72 29Q75 38 75 50Q76 63 82 66L69 70L70 74L17 74L24 67Z',
    fringe:'M20 50Q11 14 40 10Q76 5 70 50L64 40Q59 38 55 29L56 38Q46 34 43 23L42 37L38 37L37 28L32 38L27 39L25 54Z',
    extras:'<path stroke="#1a837b" stroke-width="3" d="M17 43C10 -2 79 -7 72 43" fill="none"/><path fill="#194654" d="M15 38L22 37L25 55L17 55ZM66 38L74 40L71 56L64 55Z"/><path fill="#40ac9e" d="M14 42L18 39L21 54L14 52ZM71 40L75 43L73 53L68 55Z"/><path fill="#fff" d="M33 65L43 72L54 65L49 88H39Z"/><path fill="#234952" d="M65 68L72 72L55 88H48Z"/><path fill="#e9bb61" d="M58 74L60 72L66 77L64 79Z"/>'
  },
  riku: {
    paper:'#ffce84', shirt:'#cb493c', hair:'#483638', gleam:'#754943', eyes:'#694235',
    back:'M20 40L13 24L21 27L18 16L27 17L27 7L37 12L47 4L49 11L60 7L61 14L71 13L67 22L75 28L67 44Z',
    fringe:'M19 41L18 25L45 13L71 24L66 43L61 29L59 35L54 26L50 31L44 25L34 35L34 28L26 36L24 44Z',
    extras:'<path fill="#a5392e" d="M30 66Q44 88 58 66L52 65Q44 76 36 65Z"/><path fill="#fff2da" d="M8 88L22 71L27 69L16 88ZM80 88L66 71L61 69L72 88Z"/>'
  },
  aoi: {
    paper:'#ffd2bd', shirt:'#417178', hair:'#6f4237', gleam:'#a9684d', eyes:'#704134',
    back:'M19 39Q12 15 38 9C67 5 73 20 69 44Q67 68 53 68H29Q10 61 19 39Z',
    fringe:'M20 43Q10 14 42 9Q74 8 69 43L63 50L61 37Q55 33 51 24Q41 37 26 40L39 28Q24 36 23 53Z',
    extras:'<path stroke="#ffe9a8" stroke-width="2.2" d="M21 30L28 35M23 27L30 32"/><path fill="#fcf5d9" d="M32 65L44 72L35 80L27 68ZM55 65L44 72L52 80L60 68Z"/><path stroke="#d39851" stroke-width="2" d="M23 71L31 88M27 69L35 88"/>'
  },
  kiryu: {
    paper:'#becada', shirt:'#304963', hair:'#46424b', gleam:'#83787b', eyes:'#403943',
    back:'M21 45L17 28Q14 14 29 13Q34 3 50 8Q76 11 67 46Z',
    fringe:'M20 46L18 24Q21 16 32 13L63 18L68 31L65 48L62 44L61 32Q53 28 50 22Q39 32 29 32L51 17Q37 23 26 32L24 45Z',
    extras:'<path fill="#dce3e8" d="M31 66L44 72L56 66L49 88H38Z"/><path fill="#9e4c38" d="M40 72L44 76L41 88H48L45 76L48 72Z"/><path fill="#89aea0" fill-opacity=".14" stroke="#2d4048" stroke-width="1.6" d="M24 40Q32 38 41 40Q42 52 33 51Q24 51 24 40ZM47 40Q55 38 64 40Q64 51 55 51Q46 51 47 40ZM41 42H47M24 41L20 40M64 41L68 40"/>'
  }
}

export function portrait(id) {
  const a = face[id]
  if (!a) return ''
  const adult = id === 'kiryu'
  const laughing = id === 'riku'
  const eye = laughing ? '<path d="M28 46Q33 38 38 45" stroke="'+ink+'" stroke-width="2.3" fill="none"/>'
    : `<ellipse cx="33" cy="44" rx="5.4" ry="4" fill="#fffdf7"/><ellipse cx="33.6" cy="44" rx="3.6" ry="4.6" fill="${a.eyes}"/>
       <ellipse cx="33.6" cy="43" rx="2" ry="3.3" fill="${ink}"/><path d="M27 43Q33 37 39 43Q32 40 29 44L26 42Z" fill="${ink}"/><circle cx="32" cy="42" r="1.4" fill="white"/>`
  const side = `<path d="M27 37Q32 34 38 37" fill="none" stroke="${a.hair}" stroke-width="${(adult || laughing) ? 2.5 : 1.35}"/>
      <g transform="${adult ? 'translate(0 13) scale(1 .7)' : ''}">${eye}</g>
      <ellipse cx="31" cy="51" rx="5" ry="2.1" fill="#f09278" opacity="${adult ? .18 : .46}"/>`
  return `<svg class="ep-portrait" width="52" height="52" viewBox="0 0 88 88" aria-hidden="true" style="border-radius:50%">
    <rect width="88" height="88" fill="${a.paper}"/><circle cx="56" cy="46" r="37" fill="#fff7df" opacity=".4"/>
    <path fill="${a.hair}" d="${a.back}"/><path fill="${a.shirt}" d="M4 91Q7 70 37 65H51Q79 70 84 91Z"/>
    <g transform="rotate(${adult ? 0 : id === 'aoi' ? 5 : -4} 44 48)">
    <path fill="#eaa789" d="M37 58V68Q44 75 51 68V58Z"/><path fill="#ffc8a1" d="M24 42Q15 35 19 50Q21 55 27 54ZM64 42Q73 35 69 50Q67 55 61 54Z"/>
    <path fill="${skin}" d="M23 38Q22 14 44 17Q67 13 65 38L64 48Q63 59 46 65Q44 66 42 65Q25 59 24 48Z"/>
    ${side}<g transform="translate(88 0) scale(-1 1)">${side}</g>
    <path fill="#dc896e" d="M44 48L42 52L45 52Z"/>
    ${laughing ? '<path fill="#983f39" d="M36 54Q44 57 52 54Q44 68 36 54Z"/><path fill="white" d="M37 54Q44 56 51 54L49 57H39Z"/>' : '<path d="M39 56Q44 60 49 56" fill="none" stroke="#994e43" stroke-linecap="round" stroke-width="1.5"/>'}
    <path fill="${a.hair}" d="${a.fringe}"/><path fill="${a.gleam}" d="M24 26Q28 15 43 14Q40 16 35 20L33 19L29 24L28 23Z"/>
    ${a.extras}</g></svg>`
}
