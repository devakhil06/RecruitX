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
} from 'lucide-react'
const recommendedRoles = [
  {
    title: 'Frontend Developer',
    company: 'ABC Technologies',
    skills: 'React, TypeScript, HTML, CSS',
    score: 85,
  },
  {
    title: 'Python Developer',
    company: 'XYZ Solutions',
    skills: 'Python, SQL, FastAPI',
    score: 78,
  },
]

const openRoles = [
  {
    title: 'Full Stack Developer',
    company: 'Tech Solutions',
    skills: 'React, Node.js, MongoDB',
  },
  {
    title: 'AI/ML Engineer',
    company: 'Innovate AI',
    skills: 'Python, Machine Learning, NLP',
  },
]

const pastInterviews = [
  {
    role: 'Frontend Developer',
    date: '20 November 2026',
    status: 'Completed',
  },
  {
    role: 'Python Developer',
    date: '25 November 2026',
    status: 'Pending Review',
  },
]

function CandidateDashboard() {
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
                {recommendedRoles.length}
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
            Opportunities to explore
          </p>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Past Interviews
              </p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {pastInterviews.length}
              </p>
            </div>
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <Mic size={23} />
            </div>
          </div>
          <p className="mt-3 text-sm text-slate-500">
            Your interview history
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
            {recommendedRoles.map((role) => (
              <div
                key={role.title}
                className="rounded-xl border border-slate-200 p-4 transition hover:border-blue-200 hover:bg-slate-50/70"
              >
                <h3 className="font-bold text-slate-900">{role.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{role.company}</p>
                <p className="mt-3 text-sm text-slate-500">
                  <span className="font-medium text-slate-700">Skills:</span>{' '}
                  {role.skills}
                </p>

                <div className="mt-4 flex items-center justify-between">
                  <span className="text-sm font-semibold text-emerald-700">
                    Eligibility: {role.score}%
                  </span>
                  <button
                    type="button"
                    className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                    onClick={() => alert(`Viewing ${role.title}`)}
                  >
                    View Details
                  </button>
                </div>

                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-emerald-500"
                    style={{ width: `${role.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">Open Roles</h2>
              <p className="mt-1 text-sm text-slate-500">
                Explore more job opportunities
              </p>
            </div>
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <BriefcaseBusiness size={21} />
            </div>
          </div>

          <div className="space-y-4">
            {openRoles.map((role) => (
              <div
                key={role.title}
                className="rounded-xl border border-slate-200 p-4 transition hover:border-violet-200 hover:bg-slate-50/70"
              >
                <h3 className="font-bold text-slate-900">{role.title}</h3>
                <p className="mt-1 text-sm text-slate-600">{role.company}</p>
                <p className="mt-3 text-sm text-slate-500">
                  <span className="font-medium text-slate-700">Skills:</span>{' '}
                  {role.skills}
                </p>
                <button
                  type="button"
                  className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700"
                  onClick={() => alert(`Applying for ${role.title}`)}
                >
                  Apply
                </button>
              </div>
            ))}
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

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {pastInterviews.map((interview) => (
            <div
              key={interview.role}
              className="rounded-xl border border-slate-200 p-4"
            >
              <div className="flex items-center justify-between gap-3">
                <h3 className="font-semibold text-slate-900">
                  {interview.role}
                </h3>
                <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                  interview.status === 'Completed'
                    ? 'bg-emerald-50 text-emerald-700'
                    : 'bg-amber-50 text-amber-700'
                }`}>
                  {interview.status}
                </span>
              </div>
              <p className="mt-3 flex items-center gap-2 text-sm text-slate-500">
                <Clock size={16} />
                Interview Date: {interview.date}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Eligibility scores and improvement tips */}
      <section className="grid grid-cols-1 gap-6 xl:grid-cols-2">

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Role Eligibility Scores
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Your sample role match overview
              </p>
            </div>
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <ChartNoAxesCombined size={21} />
            </div>
          </div>

          <div className="space-y-6">
            {recommendedRoles.map((role) => (
              <div key={role.title}>
                <div className="mb-2 flex justify-between gap-3">
                  <span className="font-medium text-slate-700">
                    {role.title}
                  </span>
                  <span className="font-bold text-blue-700">
                    {role.score}%
                  </span>
                </div>
                <div className="h-3 w-full overflow-hidden rounded-full bg-slate-100">
                  <div
                    className="h-full rounded-full bg-blue-600"
                    style={{ width: `${role.score}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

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
                Tips to Improve
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Small steps to strengthen your profile
              </p>
            </div>
            <div className="rounded-xl bg-amber-50 p-3 text-amber-600">
              <Lightbulb size={21} />
            </div>
          </div>

          <div className="space-y-3">
            <div className="rounded-xl bg-blue-50 p-4">
              <h3 className="font-semibold text-slate-900">
                Improve React Skills
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Practice React hooks, components, and state management.
              </p>
            </div>

            <div className="rounded-xl bg-violet-50 p-4">
              <h3 className="font-semibold text-slate-900">
                Strengthen SQL Knowledge
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Practice SQL queries, joins, and database operations.
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50 p-4">
              <h3 className="font-semibold text-slate-900">
                Practice Technical Interviews
              </h3>
              <p className="mt-1 text-sm text-slate-600">
                Improve problem-solving and technical communication.
              </p>
            </div>
          </div>
        </div>
      </section>

    </div>
  )
}

export default CandidateDashboard
