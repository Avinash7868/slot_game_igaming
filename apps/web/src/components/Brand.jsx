// An orange world on a cream orbit, with one ion-blue satellite riding the track.
export function BrandMark ({ className = '' }) {
  return (
    <svg className={`brand-mark ${className}`} viewBox='0 0 32 32' aria-hidden='true'>
      <path d='M2.5 20.5 A14 6 -24 0 1 29.5 11.5' fill='none' stroke='#eee7d6' strokeWidth='1.6' opacity='0.55' />
      <circle cx='16' cy='16' r='8.5' fill='#ff7a2f' />
      <path d='M10.5 12.5 A7 7 0 0 1 16 8.5' fill='none' stroke='#ffd2a8' strokeWidth='1.6' strokeLinecap='round' />
      <path d='M2.5 20.5 A14 6 -24 0 0 29.5 11.5' fill='none' stroke='#eee7d6' strokeWidth='1.6' />
      <circle cx='27.2' cy='9.4' r='2.4' fill='#8fd8ff' />
    </svg>
  )
}
