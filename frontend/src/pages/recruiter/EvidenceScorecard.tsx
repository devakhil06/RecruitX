
import { useState } from 'react'

const evidenceData = [
    {
        id: 'technical',
        title: 'Technical Skills',
        score: 85,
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
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-6xl">

                <h1 className="mb-2 text-3xl font-bold text-blue-700">
                    Recruiter Evidence Scorecard
                </h1>

                <p className="mb-6 text-gray-600">
                    Review candidate assessment metrics and their supporting evidence.
                </p>

                <div className="mb-6 rounded-xl border border-amber-200 bg-amber-50 p-4">
                    <p className="text-sm font-medium text-amber-800">
                        UI demonstration: The scores and evidence below are sample data,
                        not extracted from an actual candidate resume.
                    </p>
                </div>

                <div className="mb-8 rounded-xl border border-gray-200 bg-white p-6">
                    <h2 className="mb-4 text-xl font-semibold text-gray-800">
                        Candidate Information
                    </h2>

                    <p className="text-gray-700">
                        <strong>Candidate:</strong> Sample Candidate
                    </p>
                    <p className="mt-2 text-gray-700">
                        <strong>Applied Role:</strong> Frontend Developer
                    </p>
                </div>

                <h2 className="mb-4 text-xl font-semibold text-gray-800">
                    Assessment Metrics
                </h2>

                <div className="mb-8 grid grid-cols-1 gap-5 md:grid-cols-3">
                    {evidenceData.map((metric) => (
                        <button
                            key={metric.id}
                            type="button"
                            onClick={() => setSelectedMetric(metric.id)}
                            className={`rounded-xl border p-6 text-left transition ${
                                selectedMetric === metric.id
                                    ? 'border-blue-600 bg-blue-50'
                                    : 'border-gray-200 bg-white hover:border-blue-300'
                            }`}
                        >
                            <h3 className="font-semibold text-gray-800">
                                {metric.title}
                            </h3>

                            <p className="mt-3 text-3xl font-bold text-blue-700">
                                {metric.score}%
                            </p>

                            <p className="mt-2 text-sm text-gray-500">
                                Click to view supporting evidence
                            </p>
                        </button>
                    ))}
                </div>

                <div className="rounded-xl border border-gray-200 bg-white p-6">
                    <h2 className="mb-5 text-xl font-semibold text-gray-800">
                        Supporting Evidence
                    </h2>

                    {selectedEvidence && (
                        <>
                            <h3 className="mb-4 font-semibold text-blue-700">
                                {selectedEvidence.title}
                            </h3>

                            <div className="space-y-4">
                                {selectedEvidence.snippets.map((item, index) => (
                                    <div
                                        key={index}
                                        className="rounded-lg border border-gray-200 bg-gray-50 p-4"
                                    >
                                        <p className="font-semibold text-gray-800">
                                            {item.skill}
                                        </p>

                                        <p className="mt-2 text-sm text-blue-700">
                                            Source: {item.source}
                                        </p>

                                        <p className="mt-2 text-gray-600">
                                            "{item.evidence}"
                                        </p>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}
                </div>

            </div>
        </div>
    )
}

export default EvidenceScorecard
