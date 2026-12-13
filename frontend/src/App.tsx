
import { useEffect } from 'react'
import { Routes, Route, Navigate, useLocation } from 'react-router-dom'

import Login from './pages/auth/Login'
import Signup from './pages/auth/Signup'
import Home from './pages/home/Home'
import ProtectedRoute from './components/ProtectedRoute'

import CandidateLayout from './layouts/CandidateLayout'
import RecruiterLayout from './layouts/RecruiterLayout'

import CandidateDashboard from './pages/candidate/CandidateDashboard'
import SkillReview from './pages/candidate/SkillReview'
import ResumeUpload from './pages/candidate/ResumeUpload'
import JobMatching from './pages/candidate/JobMatching'
import InterviewPreparation from './pages/candidate/InterviewPreparation'
import InterviewRoom from './pages/candidate/InterviewRoom'

import RecruiterDashboard from './pages/recruiter/RecruiterDashboard'
import JobConfiguration from './pages/recruiter/JobConfiguration'
import AssessmentRubric from './pages/recruiter/AssessmentRubric'
import InterviewDesigner from './pages/recruiter/InterviewDesigner'
import EvidenceScorecard from './pages/recruiter/EvidenceScorecard'

function App() {
  const { pathname } = useLocation()

  useEffect(() => {
    const pageTitles: Record<string, string> = {
      '/': 'Home',
      '/login': 'Login',
      '/signup': 'Sign Up',
      '/candidate/dashboard': 'Candidate Dashboard',
      '/candidate/skill-review': 'Skill Review',
      '/candidate/resume-upload': 'Resume Upload',
      '/candidate/job-matching': 'Job Matching',
      '/candidate/interview-preparation': 'Interview Preparation',
      '/candidate/interview-room': 'AI Interview Room',
      '/recruiter/dashboard': 'Recruiter Dashboard',
      '/recruiter/job-configuration': 'Job Configuration',
      '/recruiter/assessment-rubric': 'Assessment Rubric',
      '/recruiter/interview-designer': 'Interview Designer',
      '/recruiter/evidence-scorecard': 'Evidence Scorecard',
    }

    document.title = pathname === '/'
      ? 'RecruitX'
      : pageTitles[pathname] || 'RecruitX'
  }, [pathname])

  return (
    <Routes>
      <Route path="/" element={<Home />} />
      <Route path="/login" element={<Login />} />
      <Route path="/signup" element={<Signup />} />

      {/* Candidate protected routes */}
      <Route
        path="/candidate"
        element={<ProtectedRoute allowedRole="candidate" />}
      >
        <Route element={<CandidateLayout />}>
          <Route path="dashboard" element={<CandidateDashboard />} />
          <Route path="skill-review" element={<SkillReview />} />
          <Route path="resume-upload" element={<ResumeUpload />} />
          <Route path="job-matching" element={<JobMatching />} />
          <Route path="interview-preparation" element={<InterviewPreparation />} />
          <Route path="interview-preparation/:jobId" element={<InterviewPreparation />} />
          <Route path="interview-room" element={<InterviewRoom />} />
          <Route path="interview-room/:jobId" element={<InterviewRoom />} />
        </Route>
      </Route>

      {/* Recruiter protected routes */}
      <Route
        path="/recruiter"
        element={<ProtectedRoute allowedRole="recruiter" />}
      >
        <Route element={<RecruiterLayout />}>
          <Route path="dashboard" element={<RecruiterDashboard />} />
          <Route path="job-configuration" element={<JobConfiguration />} />
          <Route path="assessment-rubric" element={<AssessmentRubric />} />
          <Route path="assessment-rubric/:jobId" element={<AssessmentRubric />} />
          <Route path="interview-designer" element={<InterviewDesigner />} />
          <Route path="interview-designer/:jobId" element={<InterviewDesigner />} />
          <Route path="evidence-scorecard" element={<EvidenceScorecard />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  )
}

export default App
