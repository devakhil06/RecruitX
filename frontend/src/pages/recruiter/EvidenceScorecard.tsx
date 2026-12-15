
import {
  ClipboardCheck,
  UserRound,
  BriefcaseBusiness,
  Brain,
  Code2,
  MessageCircle,
  FileText,
  Info,
  Clock,
  Target,
} from 'lucide-react'

function EvidenceScorecard() {
  const pendingMetrics = [
    {
      title: 'Technical Skills',
      description: 'Technical knowledge and practical development skills.',
      icon: Code2,
    },
    {
      title: 'Problem Solving',
      description: 'Logical thinking and ability to handle challenges.',
      icon: Brain,
    },
    {
      title: 'Communication',
      description: 'Communication and ability to express ideas.',
      icon: MessageCircle,
    },
  ]

  return (
    <div className="mx-auto max-w-6xl space-y-7">
      {/* Heading */}
      <div>
        <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
          <ClipboardCheck size={17} />
          Recruiter Workspace
        </div>

        <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
          Candidate Evidence Scorecard
        </h1>

        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Review candidate evaluation metrics and their supporting evidence
          when assessment and interview results become available.
        </p>
      </div>

      {/* Integration status */}
      <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
        <Info className="mt-0.5 shrink-0 text-amber-600" size={20} />

        <div>
          <p className="text-sm font-semibold text-amber-900">
            Evaluation data integration pending
          </p>
          <p className="mt-1 text-sm leading-5 text-amber-800">
            Candidate assessment scores and interview evidence are not yet
            available through the backend. No sample scores or fabricated
            candidate information are displayed.
          </p>
        </div>
      </div>

      {/* Candidate information */}
      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-2">
          <UserRound className="text-blue-600" size={21} />
          <h2 className="font-bold text-slate-900">
            Candidate Information
          </h2>
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
              <UserRound size={21} />
            </div>

            <div>
              <p className="text-xs text-slate-500">Candidate</p>
              <p className="mt-1 font-medium text-slate-700">
                Awaiting candidate selection
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
              <BriefcaseBusiness size={21} />
            </div>

            <div>
              <p className="text-xs text-slate-500">Applied Role</p>
              <p className="mt-1 font-medium text-slate-700">
                Awaiting candidate selection
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Assessment metrics */}
      <section>
        <div className="mb-4">
          <h2 className="text-lg font-bold text-slate-900">
            Assessment Metrics
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Evaluation categories planned for evidence-based candidate review.
          </p>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {pendingMetrics.map((metric) => {
            const Icon = metric.icon

            return (
              <div
                key={metric.title}
                className="rounded-2xl border border-slate-200 bg-white p-5"
              >
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                  <Icon size={22} />
                </div>

                <h3 className="mt-4 font-semibold text-slate-900">
                  {metric.title}
                </h3>

                <p className="mt-2 text-xs leading-5 text-slate-500">
                  {metric.description}
                </p>

                <div className="mt-5 flex items-center gap-2 text-sm font-medium text-amber-700">
                  <Clock size={16} />
                  Awaiting evaluation data
                </div>
              </div>
            )
          })}
        </div>
      </section>

      {/* Supporting evidence */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
        <div className="flex items-center gap-2 border-b border-slate-100 pb-5">
          <FileText className="text-blue-600" size={20} />

          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Supporting Evidence
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Evidence-backed evaluation details for recruiter review.
            </p>
          </div>
        </div>

        <div className="py-10 text-center">
          <Target className="mx-auto h-10 w-10 text-slate-400" />

          <h3 className="mt-4 font-semibold text-slate-800">
            No evaluation evidence available
          </h3>

          <p className="mx-auto mt-2 max-w-lg text-sm leading-6 text-slate-500">
            Supporting evidence will appear here after candidate assessments
            and AI interview evaluations are processed and made available
            through the backend.
          </p>
        </div>
      </section>
    </div>
  )
}

export default EvidenceScorecard
