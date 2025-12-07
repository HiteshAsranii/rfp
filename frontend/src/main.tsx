import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import VendorManagement from './pages/VendorManagement.tsx'
import RfpTracking from './pages/RfpTracking.tsx'
import RfpDetails from './pages/RfpDetails.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<App />} />
        <Route path="/vendors" element={<VendorManagement />} />
        <Route path="/tracking" element={<RfpTracking />} />
        <Route path="/rfp/:id" element={<RfpDetails />} />
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
