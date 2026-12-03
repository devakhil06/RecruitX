import { Routes, Route, Navigate } from 'react-router-dom'

import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'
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
      <Route
        path="/recruiter/job-configuration"
        element={<JobConfiguration />}
      />

      <Route
        path="/recruiter/assessment-rubric"
        element={<AssessmentRubric />}
      />

      <Route
        path="/recruiter/interview-designer"
        element={<InterviewDesigner />}
      />

      <Route
        path="/candidate/job-matching"
        element={<JobMatching />}
      />

      <Route
        path="/candidate/interview-preparation"
        element={<InterviewPreparation />}
      />

    </Routes>
  )
}

export default App