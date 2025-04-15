import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { Routes,Route, BrowserRouter } from 'react-router-dom'
import LoginPage from './components/login'

createRoot(document.getElementById('root')).render(
  <StrictMode>
   
   <BrowserRouter>
      <Routes>
        <Route path="/" element={<LoginPage />} />
      
      </Routes>
    </BrowserRouter>
  </StrictMode>,
)
