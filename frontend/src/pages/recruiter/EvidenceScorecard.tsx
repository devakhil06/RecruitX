
import { useState } from 'react'
import {
    ClipboardCheck,
    UserRound,
    BriefcaseBusiness,
    Brain,
    Code2,
    MessageCircle,
    FileText,
    Quote,
    Info,
    CheckCircle2,
    Target,
} from 'lucide-react'

const evidenceData = [
    {
        id: 'technical',
        title: 'Technical Skills',
        score: 85,
        description: 'Technical knowledge and practical development skills.',
        icon: Code2,
        snippets: [
            {
                skill: 'React',
                source: 'Resume - Projects',
                evidence: 'Developed responsive user interfaces using React components.',
            },
            {
                skill: 'JavaScript',
                source: 'Resume - Technical Skills',
                evidence: 'Listed JavaScript and ES6 as technical skills.',
            },
        ],
    },
    {
        id: 'problem',
        title: 'Problem Solving',
        score: 80,
        description: 'Logical thinking and ability to handle challenges.',
        icon: Brain,
        snippets: [
            {
                skill: 'Problem Solving',
                source: 'Resume - Projects',
                evidence: 'Implemented application features and handled project requirements.',
            },
        ],
    },
    {
        id: 'communication',
        title: 'Communication',
        score: 75,
        description: 'Communication and ability to express ideas.',
        icon: MessageCircle,
        snippets: [
            {
                skill: 'Communication',
                source: 'Interview Assessment',
                evidence: 'Sample evidence placeholder for structured interview feedback.',
            },
        ],
    },
]

function EvidenceScorecard() {
    const [selectedMetric, setSelectedMetric] = useState('technical')

    const selectedEvidence = evidenceData.find(
        (item) => item.id === selectedMetric
    )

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
                    Explore assessment metrics and review the evidence associated
                    with each evaluation area.
                </p>
            </div>

            {/* Sample data notice */}
            <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
                <Info className="mt-0.5 shrink-0 text-amber-600" size={20} />
                <div>
                    <p className="text-sm font-semibold text-amber-900">
                        Demonstration Data
                    </p>
                    <p className="mt-1 text-sm leading-5 text-amber-800">
                        The scores and evidence below are sample data, not extracted
                        from an actual candidate resume or interview.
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
                            <p className="mt-1 font-semibold text-slate-900">
                                Sample Candidate
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                            <BriefcaseBusiness size={21} />
                        </div>
                        <div>
                            <p className="text-xs text-slate-500">Applied Role</p>
                            <p className="mt-1 font-semibold text-slate-900">
                                Frontend Developer
                            </p>
                        </div>
                    </div>
                </div>
            </div>

            {/* Metrics */}
            <section>
                <div className="mb-4">
                    <h2 className="text-lg font-bold text-slate-900">
                        Assessment Metrics
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Select a metric to explore its supporting evidence.
                    </p>
                </div>

                <div className="grid gap-4 md:grid-cols-3">
                    {evidenceData.map((metric) => {
                        const Icon = metric.icon
                        const selected = selectedMetric === metric.id

                        return (
                            <button
                                key={metric.id}
                                type="button"
                                onClick={() => setSelectedMetric(metric.id)}
                                aria-pressed={selected}
                                className={`rounded-2xl border p-5 text-left transition ${
                                    selected
                                        ? 'border-blue-500 bg-blue-50 shadow-sm'
                                        : 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm'
                                }`}
                            >
                                <div className="flex items-center justify-between">
                                    <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${
                                        selected
                                            ? 'bg-blue-600 text-white'
                                            : 'bg-slate-100 text-slate-600'
                                    }`}>
                                        <Icon size={22} />
                                    </div>

                                    {selected && (
                                        <CheckCircle2
                                            size={20}
                                            className="text-blue-600"
                                        />
                                    )}
                                </div>

                                <h3 className="mt-4 font-semibold text-slate-900">
                                    {metric.title}
                                </h3>

                                <p className="mt-1 text-xs leading-5 text-slate-500">
                                    {metric.description}
                                </p>

                                <div className="mt-5 flex items-end justify-between">
                                    <span className="text-3xl font-bold text-blue-700">
                                        {metric.score}%
                                    </span>
                                    <span className="text-xs text-slate-500">
                                        Sample score
                                    </span>
                                </div>

                                <div className="mt-3 h-2 overflow-hidden rounded-full bg-slate-200">
                                    <div
                                        className="h-full rounded-full bg-blue-600"
                                        style={{ width: `${metric.score}%` }}
                                    />
                                </div>

                                <p className="mt-4 text-xs font-medium text-blue-600">
                                    View supporting evidence →
                                </p>
                            </button>
                        )
                    })}
                </div>
            </section>

            {/* Evidence details */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-5">
                    <div>
                        <div className="flex items-center gap-2">
                            <FileText className="text-blue-600" size={20} />
                            <h2 className="text-lg font-bold text-slate-900">
                                Supporting Evidence
                            </h2>
                        </div>
                        <p className="mt-1 text-sm text-slate-500">
                            Evidence associated with the selected assessment metric.
                        </p>
                    </div>

                    {selectedEvidence && (
                        <span className="rounded-lg bg-blue-50 px-3 py-2 text-xs font-semibold text-blue-700">
                            {selectedEvidence.snippets.length} evidence item(s)
                        </span>
                    )}
                </div>

                {selectedEvidence && (
                    <div className="pt-5">
                        <div className="mb-5 flex items-center gap-3">
                            <Target className="text-blue-600" size={21} />
                            <h3 className="font-semibold text-slate-900">
                                {selectedEvidence.title}
                            </h3>
                        </div>

                        <div className="space-y-4">
                            {selectedEvidence.snippets.map((item, index) => (
                                <div
                                    key={index}
                                    className="rounded-xl border border-slate-200 bg-slate-50 p-4 sm:p-5"
                                >
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <h4 className="font-semibold text-slate-900">
                                            {item.skill}
                                        </h4>

                                        <span className="rounded-lg bg-white px-3 py-1.5 text-xs font-medium text-blue-700">
                                            {item.source}
                                        </span>
                                    </div>

                                    <div className="mt-4 flex items-start gap-3">
                                        <Quote
                                            size={19}
                                            className="mt-0.5 shrink-0 text-slate-400"
                                        />
                                        <p className="text-sm leading-6 text-slate-600">
                                            {item.evidence}
                                        </p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}
            </section>
        </div>
    )
}

export default EvidenceScorecard
