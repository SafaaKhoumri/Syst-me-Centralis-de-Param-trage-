import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

import App from './App.jsx'
import { Main_content } from './Components/Dashboard/main_content.jsx'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ActivityLog } from './Components/Dashboard/components/ActivityLog.jsx'
import LoginPage from './Components/login.jsx'
import { Logout } from './Components/Dashboard/components/Logout.jsx'
import { Dashboard } from './Components/Dashboard/components/dashboard.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <Routes>
        <Route path="/" element={<Main_content />} >
          <Route index element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/journal" element={<ActivityLog />} />
        </Route>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/logout" element={<Logout />} />
      </Routes>
    </Router>    

  </StrictMode>,
)
