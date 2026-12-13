
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import api from '../../services/api'

interface Job {
  id: number
  title: string
  company_name: string
  description: string
  required_skills: string[]
  experience_required: string
  qualification: string
  assessment_type: string
  difficulty: string
  duration: string
}

function RecruiterDashboard() {
  const [jobs, setJobs] = useState<Job[]>([])
  const [loadingJobs, setLoadingJobs] = useState(true)
  const [jobsError, setJobsError] = useState('')

  const shortlistedCandidates = [
    {
      name: 'Siddartha',
      role: 'Frontend Developer',
      skills: 'React, JavaScript, HTML, CSS',
      score: 95,
    },
    {
      name: 'Akhil',
      role: 'Python Developer',
      skills: 'Python, SQL, Machine Learning',
      score: 92,
    },
  ]

  const topPerformers = [
    {
      name: 'Siddartha',
      role: 'Frontend Developer',
      score: 95,
    },
    {
      name: 'Akhil',
      role: 'Python Developer',
      score: 92,
    },
    {
      name: 'Shashank',
      role: 'AI/ML Engineer',
      score: 89,
    },
  ]

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await api.get<Job[]>('/jobs')
        setJobs(response.data)
      } catch (error) {
        console.error('Failed to fetch jobs:', error)
        setJobsError(
          'Unable to load saved jobs. Please check your login and try again.'
        )
      } finally {
        setLoadingJobs(false)
      }
    }

    fetchJobs()
  }, [])

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="mb-6 text-3xl font-bold text-blue-700">
        Recruiter Portal
      </h1>

      <div className="mb-6">
        <Link
          to="/recruiter/job-configuration"
          className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
        >
          + Configure New Job
        </Link>
      </div>


      <div className="mb-6">
        <Link
          to="/recruiter/interview-designer"
          className="inline-block rounded-lg bg-purple-600 px-6 py-3 font-medium text-white hover:bg-purple-700"
        >
          AI Interviewer Designer
        </Link>
      </div>

      <div className="mb-6">
        <Link
          to="/recruiter/evidence-scorecard"
          className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
        >
          Recruiter Evidence Scorecard
        </Link>
      </div>

      {/* Saved Jobs and Shortlisted Candidates */}
      <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-gray-300 bg-white p-6">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            Past Jobs
          </h2>

          {loadingJobs ? (
            <p className="text-gray-500">Loading saved jobs...</p>
          ) : jobsError ? (
            <p className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {jobsError}
            </p>
          ) : jobs.length === 0 ? (
            <p className="text-gray-500">
              No jobs created yet.
            </p>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <h3 className="font-semibold text-gray-800">
                    {job.title}
                  </h3>

                  <p className="mt-1 text-gray-600">
                    {job.company_name}
                  </p>

                  <p className="mt-2 text-sm text-gray-500">
                    Required Skills: {job.required_skills.join(', ')}
                  </p>

                  <p className="mt-2 text-sm text-gray-500">
                    Experience: {job.experience_required}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Assessment: {job.assessment_type}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Difficulty: {job.difficulty}
                  </p>

                  <p className="mt-1 text-sm text-gray-500">
                    Duration: {job.duration}
                  </p>
                  <Link
                    to={`/recruiter/assessment-rubric/${job.id}`}
                    className="mt-4 inline-block rounded-lg bg-purple-600 px-4 py-2 text-sm font-medium text-white hover:bg-purple-700"
                  >
                    Configure Rubric
                  </Link>
                  <Link to={`/recruiter/interview-designer/${job.id}`}>Configure Interview</Link>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="rounded-xl border border-gray-300 bg-white p-6">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            Shortlisted Candidates
          </h2>

          <div className="space-y-4">
            {shortlistedCandidates.map((candidate) => (
              <div
                key={candidate.name}
                className="rounded-lg border border-gray-200 p-4"
              >
                <h3 className="font-semibold text-gray-800">
                  {candidate.name}
                </h3>

                <p className="mt-1 text-gray-600">
                  {candidate.role}
                </p>

                <p className="mt-2 text-sm text-gray-500">
                  Skills: {candidate.skills}
                </p>

                <p className="mt-2 font-semibold text-green-700">
                  Eligibility Score: {candidate.score}%
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Top Performers */}
      <div className="rounded-xl border border-gray-300 bg-white p-6">
        <h2 className="mb-4 text-xl font-semibold text-gray-800">
          Top Performers
        </h2>

        <div className="space-y-4">
          {topPerformers.map((candidate, index) => (
            <div
              key={candidate.name}
              className="flex items-center justify-between rounded-lg border border-gray-200 p-4"
            >
              <div>
                <h3 className="font-semibold text-gray-800">
                  {index + 1}. {candidate.name}
                </h3>

                <p className="mt-1 text-sm text-gray-500">
                  {candidate.role}
                </p>
              </div>

              <span className="font-bold text-green-700">
                {candidate.score}%
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default RecruiterDashboard
