import mount from './mount.jsx'
import Home from './pages/Home.jsx'

// Coming back to a section, for example from the customised page: skip the opening animation.
if (location.hash) document.documentElement.classList.add('no-intro')

mount(Home)
