import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/bellefair'
import '@fontsource-variable/jost'
import './index.css'

export default function mount(Page) {
  createRoot(document.getElementById('root')).render(
    <StrictMode>
      <Page />
    </StrictMode>,
  )
}
