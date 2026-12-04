
import { Link } from 'react-router-dom'

function Home() {
  return (
    <div className="min-h-screen bg-white">

      {/* Navigation */}
      <nav className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3 md:px-8 md:py-5">
        <h1 className="text-xl font-bold text-blue-700 md:text-2xl">
          RecruitX
        </h1>

        <div className="order-2 flex w-full items-center justify-center gap-5 py-2 text-sm md:order-none md:w-auto md:gap-8 md:py-0">
          <a href="#home" className="text-gray-600 hover:text-blue-600">Home</a>
          <a href="#features" className="text-gray-600 hover:text-blue-600">Features</a>
          <a href="#workflow" className="text-gray-600 hover:text-blue-600">Workflow</a>
          <a href="#about" className="text-gray-600 hover:text-blue-600">About</a>
        </div>

        <div className="order-1 flex gap-3 md:order-none">
          <Link
            to="/login"
            className="whitespace-nowrap rounded-lg border border-blue-600 px-3 py-2 text-sm font-medium text-blue-600 hover:bg-blue-50 md:px-5"
          >
            Login
          </Link>

          <Link
            to="/signup"
            className="whitespace-nowrap rounded-lg bg-blue-600 px-4 py-3 text-sm font-semibold text-white hover:bg-blue-700 md:px-7 md:text-base"
          >
            Get Started
          </Link>
        </div>
      </nav>

      {/* Hero Section */}
      <section
        id="home"
        className="bg-gradient-to-r from-blue-50 to-indigo-50 px-8 py-24 text-center"
      >
        <p className="mb-4 font-semibold uppercase tracking-wider text-blue-600">
          AI-Powered Recruitment Platform
        </p>

        <h2 className="mx-auto max-w-4xl text-4xl font-bold leading-tight text-gray-900 md:text-6xl">
          Smarter Hiring.
          <span className="text-blue-600"> Better Careers.</span>
        </h2>

        <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-gray-600">
          RecruitX uses NLP, AI assessments, and intelligent job matching
          to connect the right candidates with the right opportunities.
        </p>

        <div className="mt-9 flex justify-center gap-4">
          <Link
            to="/signup"
            className="rounded-lg bg-blue-600 px-7 py-3 font-semibold text-white hover:bg-blue-700"
          >
            Get Started
          </Link>

          <Link
            to="/login"
            className="whitespace-nowrap rounded-lg border border-gray-300 bg-white px-4 py-3 text-sm font-semibold text-gray-700 hover:bg-gray-50 md:px-7 md:text-base"
          >
            Explore Portal
          </Link>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="px-8 py-20">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-bold text-gray-900">
            Powerful Features
          </h2>

          <p className="mt-3 text-center text-gray-600">
            A smarter approach to every stage of recruitment.
          </p>

          <div className="mt-12 grid gap-6 md:grid-cols-4">
            {[
              {
                icon: '📄',
                title: 'Resume Analysis',
                description: 'Extract candidate skills, education, and experience using NLP.',
              },
              {
                icon: '🧠',
                title: 'Smart Assessments',
                description: 'Evaluate candidates through role-specific assessments.',
              },
              {
                icon: '🎤',
                title: 'AI Interviews',
                description: 'Conduct structured interviews with AI-assisted evaluation.',
              },
              {
                icon: '🎯',
                title: 'Job Matching',
                description: 'Connect candidate profiles with suitable job opportunities.',
              },
            ].map((feature) => (
              <div
                key={feature.title}
                className="rounded-xl border border-gray-200 p-6 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="text-4xl">{feature.icon}</div>

                <h3 className="mt-5 text-lg font-semibold text-gray-900">
                  {feature.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-gray-600">
                  {feature.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>
      
      
      {/* Recruitment Workflow */}
      <section id="workflow" className="bg-gray-50 px-8 py-20">
        <div className="mx-auto max-w-6xl">

          <h2 className="text-center text-3xl font-bold text-gray-900">
            How RecruitX Works
          </h2>

          <p className="mt-3 text-center text-gray-600">
            From resume upload to finding the right career opportunity.
          </p>

          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">

            {[
              {
                number: '01',
                title: 'Resume Upload',
                description: 'Candidates upload their resumes in PDF format.',
                icon: '📄',
              },
              {
                number: '02',
                title: 'NLP Extraction',
                description: 'Extract skills, education, projects, and experience.',
                icon: '🔍',
              },
              {
                number: '03',
                title: 'Skill Verification',
                description: 'Candidates review and confirm their extracted details.',
                icon: '✓',
              },
              {
                number: '04',
                title: 'Role Selection',
                description: 'Candidates explore and select suitable job roles.',
                icon: '🎯',
              },
              {
                number: '05',
                title: 'Adaptive Assessment',
                description: 'Complete assessments customized for the selected role.',
                icon: '🧠',
              },
              {
                number: '06',
                title: 'AI Interview',
                description: 'Answer structured questions based on candidate profiles.',
                icon: '🎤',
              },
              {
                number: '07',
                title: 'Job Matching',
                description: 'Receive suitable job recommendations based on evaluation.',
                icon: '💼',
              },
            ].map((step) => (
              <div
                key={step.number}
                className="rounded-xl border border-gray-200 bg-white p-6 transition hover:-translate-y-1 hover:shadow-lg"
              >
                <div className="flex items-center justify-between">
                  <span className="text-3xl">{step.icon}</span>
                  <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-bold text-blue-700">
                    STEP {step.number}
                  </span>
                </div>

                <h3 className="mt-5 text-lg font-semibold text-gray-900">
                  {step.title}
                </h3>

                <p className="mt-3 text-sm leading-6 text-gray-600">
                  {step.description}
                </p>
              </div>
            ))}

          </div>
        </div>
      </section>


      {/* About */}
      <section id="about" className="bg-gray-50 px-8 py-20">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold text-gray-900">
            About RecruitX
          </h2>

          <p className="mt-5 text-lg leading-8 text-gray-600">
            RecruitX is an AI-driven recruitment automation platform that
            combines Natural Language Processing and Robotic Process
            Automation to improve candidate evaluation, reduce manual
            screening effort, and support better hiring decisions.
          </p>
        </div>
      </section>
      
      
      {/* Call To Action */}
      <section className="bg-blue-700 px-8 py-16 text-center">
        <h2 className="text-3xl font-bold text-white">
          Ready to Experience Smarter Recruitment?
        </h2>

        <p className="mx-auto mt-4 max-w-2xl text-blue-100">
          Join RecruitX and discover a smarter way to connect skills,
          opportunities, and talent.
        </p>

        <div className="mt-8 flex flex-wrap justify-center gap-4">
          <Link
            to="/signup"
            className="rounded-lg bg-white px-7 py-3 font-semibold text-blue-700 hover:bg-blue-50"
          >
            Create Account
          </Link>

          <Link
            to="/login"
            className="rounded-lg border border-white px-7 py-3 font-semibold text-white hover:bg-blue-600"
          >
            Login
          </Link>
        </div>
      </section>


      {/* Footer */}
      <footer className="bg-gray-900 px-8 py-8 text-center text-gray-300">
        <h3 className="text-xl font-bold text-white">RecruitX</h3>

        <p className="mt-2 text-sm">
          AI-Driven Recruitment Automation Using NLP and RPA
        </p>

        <p className="mt-4 text-xs text-gray-400">
          © 2026 RecruitX. All rights reserved.
        </p>
      </footer>

    </div>
  )
}

export default Home
