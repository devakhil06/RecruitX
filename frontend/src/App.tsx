
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'

import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'
import CandidateDashboard from './pages/candidate/CandidateDashboard'
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard'
import ProtectedRoute from './components/ProtectedRoute'

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />

        {/* Candidate routes */}
        <Route element={<ProtectedRoute allowedRole="candidate" />}>
          <Route
            path="/candidate/dashboard"
            element={<CandidateDashboard />}
          />
        </Route>

        {/* Recruiter routes */}
        <Route element={<ProtectedRoute allowedRole="recruiter" />}>
          <Route
            path="/recruiter/dashboard"
            element={<RecruiterDashboard />}
          />
        </Route>

        <Route path="/" element={<Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
