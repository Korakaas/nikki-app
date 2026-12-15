import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { requestPersistence } from './db'
import './fonts/fonts.css'
import './styles.css'
import './seasons/kotatsu.css'
import './seasons/setsubun.css'
import './seasons/shogatsu.css'

void requestPersistence()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
