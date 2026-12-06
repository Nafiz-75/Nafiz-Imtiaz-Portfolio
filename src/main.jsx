import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/geist-mono/index.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/marquee.css'
import App from './App'
import { initGlass } from './lib/glass'

// Weak hardware gets .lite: ambient, always-running CSS loops are frozen (see base.css).
const nav = navigator
if ((nav.hardwareConcurrency && nav.hardwareConcurrency <= 4) || (nav.deviceMemory && nav.deviceMemory <= 4) || nav.connection?.saveData) {
  document.documentElement.classList.add('lite')
}

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
initGlass()
