import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource-variable/inter/index.css'
import '@fontsource-variable/geist-mono/index.css'
import './styles/tokens.css'
import './styles/base.css'
import './styles/marquee.css'
import App from './App'
import { initGlass } from './lib/glass'

createRoot(document.getElementById('root')).render(<StrictMode><App /></StrictMode>)
initGlass()
