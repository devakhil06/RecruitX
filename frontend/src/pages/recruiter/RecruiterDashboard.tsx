
import { Link } from 'react-router-dom'
import { useEffect, useState } from 'react'
import {
  BriefcaseBusiness,
  UsersRound,
  Trophy,
  Plus,
  Sparkles,
  ClipboardCheck,
  ArrowRight,
  Clock,
  GraduationCap,
  ChartNoAxesCombined,
  LoaderCircle,
  AlertCircle,
  Info,
} from 'lucide-react'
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

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        setLoadingJobs(true)
        setJobsError('')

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
    <div className="mx-auto w-full max-w-7xl space-y-8">
      {/* Welcome section */}
      <section className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div>
          <p className="mb-2 text-sm font-semibold text-blue-600">
            RECRUITER WORKSPACE
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900">
            Welcome back!
          </h1>
          <p className="mt-2 text-sm text-slate-500 sm:text-base">
            Manage your job openings and recruitment activities in one place.
          </p>
        </div>

        <Link
          to="/recruiter/job-configuration"
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={19} />
          Configure New Job
        </Link>
      </section>

      {/* Overview cards */}
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Saved Jobs
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {loadingJobs ? '...' : jobs.length}
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <BriefcaseBusiness size={23} />
            </div>
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Jobs configured in your portal
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Shortlisted Candidates
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">—</p>
            </div>
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <UsersRound size={23} />
            </div>
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Awaiting recruiter candidate-list API
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Top Performers
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">—</p>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Trophy size={23} />
            </div>
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Awaiting completed evaluation results
          </p>
        </div>
      </section>

      {/* Quick actions */}
      <section>
        <div className="mb-4">
          <h2 className="text-xl font-bold text-slate-900">Quick Actions</h2>
          <p className="mt-1 text-sm text-slate-500">
            Continue with your recruitment tasks.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <Link
            to="/recruiter/job-configuration"
            className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-blue-200 hover:shadow-md"
          >
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <BriefcaseBusiness size={23} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-slate-900">Configure a Job</h3>
              <p className="mt-1 text-sm text-slate-500">
                Create a new job opening
              </p>
            </div>
            <ArrowRight size={19} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-blue-600" />
          </Link>

          <Link
            to="/recruiter/interview-designer"
            className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-violet-200 hover:shadow-md"
          >
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <Sparkles size={23} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-slate-900">
                AI Interviewer Designer
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Customize interview settings
              </p>
            </div>
            <ArrowRight size={19} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-violet-600" />
          </Link>

          <Link
            to="/recruiter/evidence-scorecard"
            className="group flex items-center gap-4 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:-translate-y-1 hover:border-emerald-200 hover:shadow-md"
          >
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <ClipboardCheck size={23} />
            </div>
            <div className="min-w-0 flex-1">
              <h3 className="font-semibold text-slate-900">
                Evidence Scorecard
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Review candidate evaluations
              </p>
            </div>
            <ArrowRight size={19} className="text-slate-400 transition group-hover:translate-x-1 group-hover:text-emerald-600" />
          </Link>
        </div>
      </section>

      {/* Jobs and candidate information */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">
        {/* Configured jobs */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Configured Jobs
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your saved job openings
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <BriefcaseBusiness size={21} />
            </div>
          </div>

          {loadingJobs ? (
            <div className="flex items-center justify-center gap-2 rounded-xl bg-slate-50 p-5 text-sm text-slate-500">
              <LoaderCircle size={18} className="animate-spin" />
              Loading saved jobs...
            </div>
          ) : jobsError ? (
            <div className="flex items-start gap-2 rounded-xl bg-red-50 p-4 text-sm text-red-700">
              <AlertCircle size={18} className="mt-0.5 shrink-0" />
              {jobsError}
            </div>
          ) : jobs.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-5 py-10 text-center">
              <BriefcaseBusiness className="mx-auto text-slate-400" size={32} />
              <h3 className="mt-3 font-semibold text-slate-800">
                No jobs created yet
              </h3>
              <p className="mt-1 text-sm text-slate-500">
                Configure your first job to get started.
              </p>
              <Link
                to="/recruiter/job-configuration"
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700"
              >
                <Plus size={16} />
                Create Job
              </Link>
            </div>
          ) : (
            <div className="space-y-4">
              {jobs.map((job) => (
                <div
                  key={job.id}
                  className="rounded-xl border border-slate-200 p-4 transition hover:border-blue-200 hover:bg-slate-50/70"
                >
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="font-bold text-slate-900">
                        {job.title}
                      </h3>
                      <p className="mt-1 text-sm text-slate-600">
                        {job.company_name}
                      </p>
                    </div>
                    <span className="w-fit rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                      {job.difficulty}
                    </span>
                  </div>

                  <div className="mt-4 space-y-2 text-sm text-slate-600">
                    <p>
                      <span className="font-medium text-slate-700">
                        Required Skills:
                      </span>{' '}
                      {job.required_skills?.length
                        ? job.required_skills.join(', ')
                        : 'Not specified'}
                    </p>
                    <p className="flex items-center gap-2">
                      <GraduationCap size={16} className="shrink-0 text-slate-400" />
                      Experience: {job.experience_required}
                    </p>
                    <p className="flex items-center gap-2">
                      <ClipboardCheck size={16} className="shrink-0 text-slate-400" />
                      Assessment: {job.assessment_type}
                    </p>
                    <p className="flex items-center gap-2">
                      <Clock size={16} className="shrink-0 text-slate-400" />
                      Duration: {job.duration}
                    </p>
                  </div>

                  <div className="mt-5 flex flex-wrap gap-2">
                    <Link
                      to={`/recruiter/assessment-rubric/${job.id}`}
                      className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-3 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                    >
                      <ClipboardCheck size={16} />
                      Configure Rubric
                    </Link>

                    <Link
                      to={`/recruiter/interview-designer/${job.id}`}
                      className="inline-flex items-center gap-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                    >
                      <Sparkles size={16} />
                      Configure Interview
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Candidate overview */}
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Shortlisted Candidates
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Candidate selection overview
              </p>
            </div>
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <UsersRound size={21} />
            </div>
          </div>

          <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
            <Info className="mx-auto text-slate-400" size={30} />
            <h3 className="mt-3 font-semibold text-slate-800">
              Candidate list unavailable
            </h3>
            <p className="mt-2 text-sm leading-6 text-slate-500">
              A recruiter-authorized endpoint for viewing selected candidates
              is required before candidate details can be displayed here.
            </p>
          </div>
        </div>
      </section>

      {/* Top performers */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Top Performers
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Candidate evaluation overview
            </p>
          </div>
          <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
            <ChartNoAxesCombined size={21} />
          </div>
        </div>

        <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-6 text-center">
          <Trophy className="mx-auto text-slate-400" size={30} />
          <h3 className="mt-3 font-semibold text-slate-800">
            Evaluation results pending
          </h3>
          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
            Candidate rankings and performance scores will appear after
            assessment and interview evaluation results are available.
          </p>
        </div>
      </section>
    </div>
  )
}

export default RecruiterDashboard
