import { INSTAGRAM, MENU, enquireUrl } from '../data/site.js'

export default function Footer() {
  const link = 'text-bone transition-colors hover:text-gold'
  return (
    <footer className="relative z-10 bg-ink px-5 py-12 wide:px-[5vw]">
      <div className="flex flex-col items-center gap-7 text-base text-ash wide:flex-row wide:justify-between">
        <p className="text-center">Sugandha London. House of Luxury Perfumery.</p>
        <nav aria-label="Footer" className="flex flex-wrap justify-center gap-x-8 gap-y-3">
          {MENU.map(({ label, href }) => (
            <a key={href} className={link} href={href}>{label}</a>
          ))}
          <a className={link} href={INSTAGRAM} target="_blank" rel="noreferrer">Instagram</a>
          <a className={link} href={enquireUrl()} target="_blank" rel="noreferrer">Enquire</a>
        </nav>
      </div>
    </footer>
  )
}
