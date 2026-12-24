import Page, { TITLE } from '../components/Page.jsx'
import { ADDRESS, EMAIL, INSTAGRAM, PHONE, WHATSAPP, enquireUrl } from '../data/site.js'

const handle = `@${INSTAGRAM.split('/').filter(Boolean).at(-1)}`

// Only the details filled in on site.js are listed.
const WAYS = [
  WHATSAPP && { label: 'WhatsApp', text: `+${WHATSAPP}`, href: enquireUrl() },
  { label: 'Instagram', text: handle, href: INSTAGRAM },
  !WHATSAPP && { label: 'Message', text: 'Send us a message', href: enquireUrl() },
  EMAIL && { label: 'Email', text: EMAIL, href: `mailto:${EMAIL}` },
  PHONE && { label: 'Phone', text: PHONE, href: `tel:${PHONE.replace(/[^+\d]/g, '')}` },
  ADDRESS && { label: 'Address', text: ADDRESS },
].filter(Boolean)

export default function Contact() {
  return (
    <Page>
      <section className="mb-12 grid items-center gap-12 wide:grid-cols-2 wide:gap-[5vw]">
        <div>
          <h1 className={TITLE}>Contact</h1>
          <p className="mt-7 max-w-[40ch] text-lg leading-relaxed text-bone/85">
            Ask us about a perfume, or tell us about the scent you would like made for you.
          </p>
          <dl className="mt-10 border-b border-bone/15">
            {WAYS.map(({ label, text, href }) => (
              <div key={label} className="grid gap-x-6 gap-y-1 border-t border-bone/15 py-5 sm:grid-cols-[7rem_1fr] sm:items-baseline">
                <dt className="text-ash">{label}</dt>
                <dd className="font-display text-[clamp(1.5rem,6vw,2rem)] leading-tight break-words">
                  {href ? (
                    <a
                      href={href}
                      {...(href.startsWith('http') && { target: '_blank', rel: 'noreferrer' })}
                      className="transition-colors hover:text-gold"
                    >
                      {text}
                    </a>
                  ) : text}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <img
          src="/contact.webp"
          alt="Amara, a black bottle with a rounded gloss cap"
          width="1254"
          height="1254"
          className="h-auto w-full wide:max-h-[calc(100svh-13rem)] wide:object-cover"
        />
      </section>
    </Page>
  )
}
