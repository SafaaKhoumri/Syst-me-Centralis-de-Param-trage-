import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

import App from './App.jsx'
import { Main_content } from './Components/Dashboard/main_content.jsx'
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ActivityLog } from './Components/Dashboard/components/ActivityLog.jsx'
import LoginPage from './Components/login.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <Routes>
        <Route path="/" element={<Main_content />} />
        <Route path="/journal" element={<ActivityLog />} />
        <Route path="/login" element={<LoginPage />} />
      </Routes>
    </Router>    

  </StrictMode>,
)
