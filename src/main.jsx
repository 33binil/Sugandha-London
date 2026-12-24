import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/bellefair'
import '@fontsource-variable/jost'
import './index.css'
import App from './App.jsx'

// Coming back to a section, for example from the customised page: skip the opening animation.
if (location.hash) document.documentElement.classList.add('no-intro')

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
