import { Routes, Route, Navigate } from 'react-router-dom'

import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'
import CandidateDashboard from './pages/candidate/CandidateDashboard'
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard'
import SkillReview from './pages/candidate/SkillReview'
import ResumeUpload from './pages/candidate/ResumeUpload'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      <Route
        path="/candidate/dashboard"
        element={<CandidateDashboard />}
      />

      <Route
        path="/candidate/skill-review"
        element={<SkillReview />}
      />

      <Route
        path="/recruiter/dashboard"
        element={<RecruiterDashboard />}
      />
      <Route path="/candidate/resume-upload" element={<ResumeUpload />} />
    </Routes>
  )
}

export default App