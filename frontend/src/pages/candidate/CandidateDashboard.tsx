
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  FileText,
  UserRoundCheck,
  BriefcaseBusiness,
  Mic,
  ArrowRight,
  Clock,
  Lightbulb,
  Target,
  ChartNoAxesCombined,
  LoaderCircle,
  AlertCircle,
} from 'lucide-react'
import api from '../../services/api'

interface JobRecommendation {
  job_id: number
  title: string
  company_name: string
  description: string
  required_skills: string[]
  experience_required: string
  qualification: string
  assessment_type: string
  difficulty: string
  duration: string
  match_percentage: number
  matched_skills: string[]
  missing_skills: string[]
  confirmed_candidate_skills: string[]
  project_context_used: boolean
  recommendation_status: string
}

interface RecommendationResponse {
  resume_id: number
  processing_status: string
  total_jobs: number
  recommendations: JobRecommendation[]
}

interface JobSelection {
  id: number
  candidate_id: number
  job_id: number
  selection_status: string
  created_at: string
  updated_at: string | null
}

function CandidateDashboard() {
  const [recommendations, setRecommendations] = useState<JobRecommendation[]>([])
  const [selectedJobs, setSelectedJobs] = useState<number[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true)
        setError('')

        const [recommendationResponse, selectionResponse] = await Promise.all([
          api.get<RecommendationResponse>('/job-matching/recommendations'),
          api.get<JobSelection[]>('/job-selections'),
        ])

        setRecommendations(recommendationResponse.data.recommendations)

        setSelectedJobs(
          selectionResponse.data
            .filter((selection) => selection.selection_status === 'selected')
            .map((selection) => selection.job_id)
        )
      } catch (err: unknown) {
        if (typeof err === 'object' && err !== null && 'response' in err) {
          const apiError = err as {
            response?: { data?: { detail?: string } }
          }

          setError(
            apiError.response?.data?.detail ||
              'Unable to load dashboard information.'
          )
        } else {
          setError('Unable to connect to the server. Please try again.')
        }
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  }, [])

  const openRoles = recommendations.filter(
    (job) => !selectedJobs.includes(job.job_id)
  )

  const missingSkills = Array.from(
    new Set(recommendations.flatMap((job) => job.missing_skills || []))
  )

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center gap-3 text-gray-600">
        <LoaderCircle className="h-6 w-6 animate-spin" />
        <span>Loading your dashboard...</span>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto mt-8 max-w-2xl rounded-xl border border-red-200 bg-red-50 p-6 text-red-700">
        <div className="flex items-center gap-2 font-semibold">
          <AlertCircle className="h-5 w-5" />
          Unable to load dashboard
        </div>
        <p className="mt-2 text-sm">{error}</p>
        <Link
          to="/candidate/resume-upload"
          className="mt-4 inline-flex items-center gap-2 font-medium underline"
        >
          Upload or check your resume
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-8">
      {/* Welcome section */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-semibold text-blue-600">
            CANDIDATE WORKSPACE
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Welcome back!
          </h1>
          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Manage your resume, explore opportunities, and prepare for interviews.
          </p>
        </div>

        <Link
          to="/candidate/resume-upload"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <FileText size={19} />
          Upload Resume
        </Link>
      </section>

      {/* Overview cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Recommended Roles
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {recommendations.length}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <BriefcaseBusiness size={23} />
            </div>
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Roles matching your profile
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">Open Roles</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {openRoles.length}
              </p>
            </div>
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <Target size={23} />
            </div>
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Opportunities you have not selected
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Selected Jobs
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {selectedJobs.length}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <UserRoundCheck size={23} />
            </div>
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Jobs selected for consideration
          </p>
        </div>
      </section>

      {/* Quick actions */}
      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-900">Quick Actions</h2>
          <p className="mt-1 text-sm text-slate-500">
            Take the next step in your career journey.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          <Link
            to="/candidate/resume-upload"
            className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"
          >
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <FileText size={23} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-slate-900">Upload Resume</h3>
              <p className="mt-1 text-sm text-slate-500">
                Add or update your resume
              </p>
            </div>
            <ArrowRight size={19} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600" />
          </Link>

          <Link
            to="/candidate/skill-review"
            className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-violet-200 hover:shadow-md"
          >
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <UserRoundCheck size={23} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-slate-900">Review Resume Skills</h3>
              <p className="mt-1 text-sm text-slate-500">
                Check your extracted profile
              </p>
            </div>
            <ArrowRight size={19} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-violet-600" />
          </Link>

          <Link
            to="/candidate/job-matching"
            className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-md"
          >
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <BriefcaseBusiness size={23} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-slate-900">Explore Job Matches</h3>
              <p className="mt-1 text-sm text-slate-500">
                Find suitable opportunities
              </p>
            </div>
            <ArrowRight size={19} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-600" />
          </Link>

          <Link
            to="/candidate/interview-preparation"
            className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-amber-200 hover:shadow-md sm:col-span-2 xl:col-span-1"
          >
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Mic size={23} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-slate-900">
                Prepare for AI Interview
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Check your microphone and readiness
              </p>
            </div>
            <ArrowRight size={19} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-amber-600" />
          </Link>
        </div>
      </section>

      {/* Recommended roles and open roles */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Recommended Roles
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Opportunities based on your skills
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Target size={21} />
            </div>
          </div>

          <div className="space-y-4">
            {recommendations.length > 0 ? (
              recommendations.map((role) => (
                <div
                  key={role.job_id}
                  className="rounded-xl border border-slate-200 p-4 transition hover:border-blue-200 hover:bg-slate-50/70"
                >
                  <h3 className="font-bold text-slate-900">{role.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {role.company_name}
                  </p>
                  <p className="mt-3 text-sm text-slate-500">
                    <span className="font-medium text-slate-700">Skills:</span>{' '}
                    {role.required_skills?.length
                      ? role.required_skills.join(', ')
                      : 'Not specified'}
                  </p>

                  <div className="mt-4 flex items-center justify-between gap-3">
                    <span className="text-sm font-semibold text-emerald-700">
                      Match: {role.match_percentage.toFixed(1)}%
                    </span>
                    <Link
                      to="/candidate/job-matching"
                      className="inline-flex items-center gap-1 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      View Details
                      <ArrowRight size={15} />
                    </Link>
                  </div>

                  <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-emerald-500"
                      style={{
                        width: `${Math.max(0, Math.min(100, role.match_percentage))}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
                No job recommendations are available yet. Review your resume
                skills and check again.
              </p>
            )}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Open Roles</h2>
              <p className="mt-1 text-sm text-slate-500">
                Recommended jobs you have not selected
              </p>
            </div>
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <BriefcaseBusiness size={21} />
            </div>
          </div>

          <div className="space-y-4">
            {openRoles.length > 0 ? (
              openRoles.map((role) => (
                <div
                  key={role.job_id}
                  className="rounded-xl border border-slate-200 p-4 transition hover:border-violet-200 hover:bg-slate-50/70"
                >
                  <h3 className="font-bold text-slate-900">{role.title}</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    {role.company_name}
                  </p>
                  <p className="mt-3 text-sm text-slate-500">
                    <span className="font-medium text-slate-700">Skills:</span>{' '}
                    {role.required_skills?.length
                      ? role.required_skills.join(', ')
                      : 'Not specified'}
                  </p>
                  <Link
                    to="/candidate/job-matching"
                    className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    Explore Job
                    <ArrowRight size={15} />
                  </Link>
                </div>
              ))
            ) : (
              <p className="rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
                {recommendations.length === 0
                  ? 'No open roles are available at the moment.'
                  : 'You have selected all currently recommended jobs.'}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Interview history */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">Past Interviews</h2>
            <p className="mt-1 text-sm text-slate-500">
              Keep track of your interview progress
            </p>
          </div>
          <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
            <Clock size={21} />
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-slate-300 p-6 text-center">
          <Clock className="mx-auto h-8 w-8 text-slate-400" />
          <p className="mt-3 font-semibold text-slate-700">
            Interview history is not available yet
          </p>
          <p className="mt-1 text-sm text-slate-500">
            Your interview sessions and results will appear here once the
            interview history API is available.
          </p>
        </div>
      </section>

      {/* Match scores and improvement tips */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Role Match Scores
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Profile similarity for recommended roles
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <ChartNoAxesCombined size={21} />
            </div>
          </div>

          <div className="space-y-6">
            {recommendations.length > 0 ? (
              recommendations.map((role) => (
                <div key={role.job_id}>
                  <div className="mb-2 flex justify-between gap-3">
                    <span className="font-medium text-slate-700">
                      {role.title}
                    </span>
                    <span className="font-bold text-blue-700">
                      {role.match_percentage.toFixed(1)}%
                    </span>
                  </div>
                  <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                    <div
                      className="h-full rounded-full bg-blue-600"
                      style={{
                        width: `${Math.max(0, Math.min(100, role.match_percentage))}%`,
                      }}
                    />
                  </div>
                </div>
              ))
            ) : (
              <p className="text-sm text-slate-500">
                Match scores will appear when job recommendations are available.
              </p>
            )}
          </div>

          <p className="mt-5 text-xs text-slate-500">
            These percentages represent text-similarity scores between your
            confirmed profile information and job requirements. They are not
            probabilities of selection.
          </p>

          <Link
            to="/candidate/job-matching"
            className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
          >
            Explore job matches <ArrowRight size={16} />
          </Link>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Skills to Improve
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Skills missing from your current job matches
              </p>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Lightbulb size={21} />
            </div>
          </div>

          <div className="space-y-3">
            {missingSkills.length > 0 ? (
              missingSkills.map((skill) => (
                <div
                  key={skill}
                  className="rounded-xl bg-amber-50 p-4"
                >
                  <h3 className="font-semibold text-slate-900">{skill}</h3>
                  <p className="mt-1 text-sm text-slate-600">
                    This skill appears in the requirements of one or more
                    recommended roles but is not currently confirmed in your profile.
                  </p>
                </div>
              ))
            ) : (
              <div className="rounded-xl bg-emerald-50 p-4">
                <h3 className="font-semibold text-slate-900">
                  No missing skills identified
                </h3>
                <p className="mt-1 text-sm text-slate-600">
                  {recommendations.length > 0
                    ? 'Your confirmed skills cover the listed requirements in your current recommendations.'
                    : 'Skill suggestions will appear when job recommendations are available.'}
                </p>
              </div>
            )}

            <Link
              to="/candidate/skill-review"
              className="inline-flex items-center gap-2 pt-2 text-sm font-semibold text-blue-600 hover:text-blue-700"
            >
              Review confirmed skills <ArrowRight size={16} />
            </Link>
          </div>
        </div>
      </section>
    </div>
  )
}

export default CandidateDashboard
