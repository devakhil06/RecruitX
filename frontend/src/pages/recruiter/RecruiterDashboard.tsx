import { Link } from 'react-router-dom'
import { useState, type FormEvent } from 'react'

function RecruiterDashboard() {
  const [jobTitle, setJobTitle] = useState('')
  const [company, setCompany] = useState('')
  const [skills, setSkills] = useState('')
  const [message, setMessage] = useState('')
  const [jobs, setJobs] = useState<
    { title: string; company: string; skills: string }[]
  >([])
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


  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setJobs((previousJobs) => [
      ...previousJobs,
      {
        title: jobTitle,
        company: company,
        skills: skills,
      },
    ])

    setMessage('Job created successfully!')

    setJobTitle('')
    setCompany('')
    setSkills('')
  }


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
          to="/recruiter/assessment-rubric"
          className="inline-block rounded-lg bg-purple-600 px-6 py-3 font-medium text-white hover:bg-purple-700"
        >
          Configure Assessment Rubric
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

      {/* New Job */}
      <div className="mb-6 rounded-xl border border-gray-300 bg-white p-6">
        <h2 className="mb-4 text-xl font-semibold text-gray-800">
          New Job
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Job Title
            </label>
            <input
              type="text"
              value={jobTitle}
              onChange={(event) => setJobTitle(event.target.value)}
              placeholder="e.g. Software Developer"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Company Name
            </label>
            <input
              type="text"
              value={company}
              onChange={(event) => setCompany(event.target.value)}
              placeholder="Enter company name"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Required Skills
            </label>
            <input
              type="text"
              value={skills}
              onChange={(event) => setSkills(event.target.value)}
              placeholder="e.g. Python, React, SQL"
              required
              className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-600"
            />
          </div>

          <button
            type="submit"
            className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Create Job
          </button>
        </form>

        {message && (
          <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {message}
          </p>
        )}
      </div>

      {/* Past Jobs and Shortlisted Candidates */}
      <div className="mb-6 grid grid-cols-1 gap-6 md:grid-cols-2">

        <div className="rounded-xl border border-gray-300 bg-white p-6">
          <h2 className="mb-4 text-xl font-semibold text-gray-800">
            Past Jobs
          </h2>

          {jobs.length === 0 ? (
            <p className="text-gray-500">
              No jobs created yet.
            </p>
          ) : (
            <div className="space-y-4">
              {jobs.map((job, index) => (
                <div
                  key={index}
                  className="rounded-lg border border-gray-200 p-4"
                >
                  <h3 className="font-semibold text-gray-800">
                    {job.title}
                  </h3>

                  <p className="mt-1 text-gray-600">
                    {job.company}
                  </p>

                  <p className="mt-2 text-sm text-gray-500">
                    Required Skills: {job.skills}
                  </p>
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
