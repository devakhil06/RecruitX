
import { Routes, Route, Navigate } from 'react-router-dom'

import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'

import ProtectedRoute from './components/ProtectedRoute'

import CandidateDashboard from './pages/candidate/CandidateDashboard'
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard'
import SkillReview from './pages/candidate/SkillReview'
import ResumeUpload from './pages/candidate/ResumeUpload'
import JobConfiguration from './pages/recruiter/JobConfiguration'
import AssessmentRubric from './pages/recruiter/AssessmentRubric'
import InterviewDesigner from './pages/recruiter/InterviewDesigner'
import JobMatching from './pages/candidate/JobMatching'
import InterviewPreparation from './pages/candidate/InterviewPreparation'

function App() {
  return (
    <Routes>
      <Route path="/" element={<Navigate to="/login" replace />} />

      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Candidate protected routes */}
      <Route
        path="/candidate"
        element={<ProtectedRoute allowedRole="candidate" />}
      >
        <Route path="dashboard" element={<CandidateDashboard />} />
        <Route path="skill-review" element={<SkillReview />} />
        <Route path="resume-upload" element={<ResumeUpload />} />
        <Route path="job-matching" element={<JobMatching />} />
        <Route path="interview-preparation" element={<InterviewPreparation />} />
      </Route>

      {/* Recruiter protected routes */}
      <Route
        path="/recruiter"
        element={<ProtectedRoute allowedRole="recruiter" />}
      >
        <Route path="dashboard" element={<RecruiterDashboard />} />
        <Route path="job-configuration" element={<JobConfiguration />} />
        <Route path="assessment-rubric" element={<AssessmentRubric />} />
        <Route path="interview-designer" element={<InterviewDesigner />} />
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
