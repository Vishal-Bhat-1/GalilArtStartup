import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import GalilArt from './GalilArt.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <GalilArt />
  </StrictMode>
)