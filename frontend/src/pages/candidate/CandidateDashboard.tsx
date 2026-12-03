import { Link } from 'react-router-dom'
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
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="mb-6 text-3xl font-bold text-blue-700">
        Candidate Portal
      </h1>
      <div className="mb-6">
        <Link
          to="/candidate/resume-upload"
          className="inline-block rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
        >
          <span>📄 Upload Resume</span>
        </Link>
      </div>

      <div className="mb-6">
        <Link
          to="/candidate/job-matching"
          className="inline-block rounded-lg bg-purple-600 px-6 py-3 font-medium text-white hover:bg-purple-700"
        >
          Explore Job Matches
        </Link>
      </div>

      <div className="mb-6">
        <Link
          to="/candidate/interview-preparation"
          className="inline-block rounded-lg bg-green-600 px-6 py-3 font-medium text-white hover:bg-green-700"
        >
          Prepare for AI Interview
        </Link>
      </div>
      
      {/* Recommended Roles */}
      <div className="mb-6 rounded-xl border border-gray-300 bg-white p-6">
        <h2 className="mb-4 text-xl font-semibold text-gray-800">
          Recommended Roles
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {recommendedRoles.map((role) => (
            <div
              key={role.title}
              className="rounded-lg border border-gray-200 p-4"
            >
              <h3 className="text-lg font-semibold text-gray-800">
                {role.title}
              </h3>

              <p className="mt-1 text-gray-600">{role.company}</p>

              <p className="mt-3 text-sm text-gray-500">
                Skills: {role.skills}
              </p>

              <p className="mt-3 font-semibold text-green-700">
                Eligibility Score: {role.score}%
              </p>

              <button
                type="button"
                className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
                onClick={() => alert(`Viewing ${role.title}`)}
              >
                View Details
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Remaining dashboard sections */}
      <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">

        <div className="rounded-xl border border-gray-300 bg-white p-6">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            Open Roles
          </h2>

          <div className="space-y-4">
            {openRoles.map((role) => (
              <div
                key={role.title}
                className="rounded-lg border border-gray-200 p-4"
              >
                <h3 className="font-semibold text-gray-800">
                  {role.title}
                </h3>

                <p className="mt-1 text-gray-600">{role.company}</p>

                <p className="mt-2 text-sm text-gray-500">
                  Skills: {role.skills}
                </p>

                <button
                  type="button"
                  className="mt-3 rounded-lg bg-blue-600 px-4 py-2 text-sm text-white hover:bg-blue-700"
                  onClick={() => alert(`Applying for ${role.title}`)}
                >
                  Apply
                </button>
              </div>
            ))}
          </div>
        </div>



        <div className="rounded-xl border border-gray-300 bg-white p-6">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            Past Interviews
          </h2>

          <div className="space-y-4">
            {pastInterviews.map((interview) => (
              <div
                key={interview.role}
                className="rounded-lg border border-gray-200 p-4"
              >
                <h3 className="font-semibold text-gray-800">
                  {interview.role}
                </h3>

                <p className="mt-2 text-sm text-gray-500">
                  Interview Date: {interview.date}
                </p>

                <p className="mt-2 text-sm font-semibold text-blue-600">
                  Status: {interview.status}
                </p>
              </div>
            ))}
          </div>
        </div>

      </div>

      <div className="grid grid-cols-1 gap-6 md:grid-cols-2">

        <div className="rounded-xl border border-gray-300 bg-white p-6">
          <h2 className="mb-5 text-xl font-semibold text-gray-800">
            Role Score / Eligibility Score
          </h2>

          <div className="mb-5">
            <div className="mb-2 flex justify-between">
              <span className="font-medium text-gray-700">
                Frontend Developer
              </span>
              <span className="font-semibold text-blue-700">85%</span>
            </div>

            <div className="h-3 w-full rounded-full bg-gray-200">
              <div className="h-3 w-[85%] rounded-full bg-blue-600"></div>
            </div>
          </div>

          <div>
            <div className="mb-2 flex justify-between">
              <span className="font-medium text-gray-700">
                Python Developer
              </span>
              <span className="font-semibold text-blue-700">78%</span>
            </div>

            <div className="h-3 w-full rounded-full bg-gray-200">
              <div className="h-3 w-[78%] rounded-full bg-blue-600"></div>
            </div>
          </div>
        </div>



        <div className="rounded-xl border border-gray-300 bg-white p-6">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            Tips to Improve
          </h2>

          <div className="space-y-4">
            <div className="rounded-lg bg-blue-50 p-4">
              <h3 className="font-semibold text-gray-800">
                Improve React Skills
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                Practice React hooks, components, and state management.
              </p>
            </div>

            <div className="rounded-lg bg-blue-50 p-4">
              <h3 className="font-semibold text-gray-800">
                Strengthen SQL Knowledge
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                Practice SQL queries, joins, and database operations.
              </p>
            </div>

            <div className="rounded-lg bg-blue-50 p-4">
              <h3 className="font-semibold text-gray-800">
                Practice Technical Interviews
              </h3>
              <p className="mt-1 text-sm text-gray-600">
                Improve problem-solving and technical communication.
              </p>
            </div>
          </div>
        </div>

      </div>
    </div>
  )
}

export default CandidateDashboard
