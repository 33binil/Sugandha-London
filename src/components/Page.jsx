import Footer from './Footer.jsx'
import Header from './Header.jsx'

export const TITLE = 'font-display text-[clamp(2.8rem,12.5vw,4.6rem)] leading-[0.98] wide:text-[clamp(3rem,6vw,7rem)]'
export const HEADING = 'font-display text-[clamp(2.2rem,9.5vw,3.4rem)] leading-[1.02] wide:text-[clamp(2.2rem,4vw,4.6rem)]'
export const BUTTON = 'inline-block border border-gold bg-gold px-9 py-3.5 text-base text-black transition-colors duration-300 hover:bg-transparent hover:text-bone'

// Frame for the pages that scroll normally: About us, Products, Contact.
export default function Page({ children }) {
  return (
    <>
      <Header menu solid />
      <main className="px-5 pt-32 wide:px-[5vw] wide:pt-40">{children}</main>
      <Footer />
    </>
  )
}
