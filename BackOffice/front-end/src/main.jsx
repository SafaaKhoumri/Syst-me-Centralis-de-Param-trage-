import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'

import App from './App.jsx'
import { Main_content } from './Components/Dashboard/main_content.jsx'
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ActivityLog } from './Components/Dashboard/components/ActivityLog.jsx'
import LoginPage from './Components/Dashboard/components/login.jsx'
import { Logout } from './Components/Dashboard/components/Logout.jsx'
import { Dashboard } from './Components/Dashboard/components/dashboard.jsx'
import ChatApp from './Components/Dashboard/components/chatbot/chatApp.jsx'
import PortailsValidate from './Components/Dashboard/poratilValidate.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Router>
      <Routes>
        <Route path="/homepage" element={<Main_content />} >
          <Route index element={<Navigate to="/homepage/dashboard" replace />} />
          <Route path="/homepage/dashboard" element={<Dashboard />} />
          <Route path="/homepage/journal" element={<ActivityLog />} />
          <Route path="/homepage/assistantAi/:i" element={<ChatApp />} />
          <Route path="/homepage/pageValidation" element={<PortailsValidate />} />
        </Route>
        <Route path="/" element={<LoginPage />} />
        <Route path="/logout" element={<Logout />} />
      </Routes>
    </Router>    

  </StrictMode>,
)
