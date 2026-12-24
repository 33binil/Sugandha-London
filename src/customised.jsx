import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/bellefair'
import '@fontsource-variable/jost'
import './index.css'
import Customised from './pages/Customised.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Customised />
  </StrictMode>,
)
