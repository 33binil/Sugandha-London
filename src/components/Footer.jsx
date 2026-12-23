import { INSTAGRAM, enquireUrl } from '../data/site.js'

export default function Footer() {
  const link = 'text-bone transition-colors hover:text-gold'
  return (
    <footer className="relative z-10 bg-ink px-5 py-12 wide:px-[5vw]">
      <div className="flex flex-col items-center gap-6 text-base text-ash wide:flex-row wide:justify-between">
        <p>Sugandha London. House of Luxury Perfumery.</p>
        <div className="flex gap-8">
          <a className={link} href={INSTAGRAM} target="_blank" rel="noreferrer">Instagram</a>
          <a className={link} href={enquireUrl()} target="_blank" rel="noreferrer">Enquire</a>
        </div>
      </div>
    </footer>
  )
}
