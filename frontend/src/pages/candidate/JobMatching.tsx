import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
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

interface SelectionMessage {
    type: 'success' | 'error'
    message: string
}

function JobMatching() {
    const navigate = useNavigate()
    const [recommendations, setRecommendations] = useState<JobRecommendation[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState('')
    const [selectingJobId, setSelectingJobId] = useState<number | null>(null)
    const [selectedJobs, setSelectedJobs] = useState<number[]>([])
    const [selectionMessages, setSelectionMessages] = useState<
        Record<number, SelectionMessage>
    >({})

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true)
                setError('')

                const [recommendationResponse, selectionResponse] = await Promise.all([
                    api.get<RecommendationResponse>(
                        '/job-matching/recommendations'
                    ),
                    api.get<JobSelection[]>('/job-selections')
                ])

                setRecommendations(recommendationResponse.data.recommendations)

                const savedJobIds = selectionResponse.data
                    .filter((selection) => selection.selection_status === 'selected')
                    .map((selection) => selection.job_id)

                setSelectedJobs(savedJobIds)
            } catch (err: unknown) {
                if (
                    typeof err === 'object' &&
                    err !== null &&
                    'response' in err
                ) {
                    const apiError = err as {
                        response?: {
                            data?: { detail?: string }
                        }
                    }

                    setError(
                        apiError.response?.data?.detail ||
                        'Unable to load job recommendations.'
                    )
                } else {
                    setError('Unable to connect to the server. Please try again.')
                }
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [])

    const handleJobSelection = async (jobId: number) => {
        try {
            setSelectingJobId(jobId)

            await api.post('/job-selections', {
                job_id: jobId,
            })

            setSelectedJobs((previous) =>
                previous.includes(jobId) ? previous : [...previous, jobId]
            )

            setSelectionMessages((previous) => ({
                ...previous,
                [jobId]: {
                    type: 'success',
                    message: 'Role selected successfully!',
                },
            }))
        } catch (err: unknown) {
            let errorMessage = 'Unable to select this role. Please try again.'

            if (
                typeof err === 'object' &&
                err !== null &&
                'response' in err
            ) {
                const apiError = err as {
                    response?: {
                        data?: { detail?: string }
                    }
                }

                errorMessage =
                    apiError.response?.data?.detail || errorMessage
            }

            setSelectionMessages((previous) => ({
                ...previous,
                [jobId]: {
                    type: 'error',
                    message: errorMessage,
                },
            }))
        } finally {
            setSelectingJobId(null)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-6xl">
                <h1 className="mb-2 text-3xl font-bold text-blue-700">
                    Job Matching & Recommendations
                </h1>

                <p className="mb-8 text-gray-600">
                    Explore job opportunities based on your verified skills and profile.
                </p>

                {loading && (
                    <div className="rounded-xl border bg-white p-8 text-center text-gray-600">
                        Loading job recommendations...
                    </div>
                )}

                {!loading && error && (
                    <div className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-700">
                        <p className="font-semibold">Unable to load recommendations</p>
                        <p className="mt-1 text-sm">{error}</p>
                    </div>
                )}

                {!loading && !error && recommendations.length === 0 && (
                    <div className="rounded-xl border bg-white p-8 text-center">
                        <h2 className="text-lg font-semibold text-gray-800">
                            No job opportunities available
                        </h2>
                        <p className="mt-2 text-gray-500">
                            Recruiter-created jobs will appear here when available.
                        </p>
                    </div>
                )}

                {!loading && !error && recommendations.length > 0 && (
                    <div className="space-y-6">
                        {recommendations.map((job) => (
                            <div
                                key={job.job_id}
                                className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-4">
                                    <div>
                                        <h2 className="text-xl font-semibold text-gray-800">
                                            {job.title}
                                        </h2>
                                        <p className="text-gray-500">
                                            {job.company_name}
                                        </p>
                                    </div>

                                    <div className="text-right">
                                        <p className="text-2xl font-bold text-blue-700">
                                            {job.match_percentage.toFixed(2)}%
                                        </p>
                                        <p className="text-sm text-gray-500">
                                            Text Similarity
                                        </p>
                                    </div>
                                </div>

                                <p className="mt-4 text-gray-600">
                                    {job.description}
                                </p>

                                <div className="mt-5">
                                    <div className="mb-2 h-3 overflow-hidden rounded-full bg-gray-200">
                                        <div
                                            className="h-full rounded-full bg-blue-600"
                                            style={{
                                                width: `${Math.min(
                                                    100,
                                                    Math.max(0, job.match_percentage)
                                                )}%`,
                                            }}
                                        />
                                    </div>
                                    <p className="text-xs text-gray-500">
                                        TF-IDF and cosine similarity score. This is not a
                                        probability of selection.
                                    </p>
                                </div>

                                <div className="mt-5 grid gap-5 md:grid-cols-2">
                                    <div>
                                        <h3 className="mb-2 font-semibold text-green-700">
                                            Matching Confirmed Skills
                                        </h3>

                                        <div className="flex flex-wrap gap-2">
                                            {job.matched_skills.length > 0 ? (
                                                job.matched_skills.map((skill) => (
                                                    <span
                                                        key={skill}
                                                        className="rounded-full bg-green-100 px-3 py-1 text-sm text-green-800"
                                                    >
                                                        {skill}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-sm text-gray-500">
                                                    No direct skill matches yet.
                                                </span>
                                            )}
                                        </div>
                                    </div>

                                    <div>
                                        <h3 className="mb-2 font-semibold text-red-700">
                                            Skills to Improve
                                        </h3>

                                        <div className="flex flex-wrap gap-2">
                                            {job.missing_skills.length > 0 ? (
                                                job.missing_skills.map((skill) => (
                                                    <span
                                                        key={skill}
                                                        className="rounded-full bg-red-100 px-3 py-1 text-sm text-red-800"
                                                    >
                                                        {skill}
                                                    </span>
                                                ))
                                            ) : (
                                                <span className="text-sm text-gray-500">
                                                    All required skills are confirmed.
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="mt-5 grid gap-4 border-t border-gray-100 pt-4 sm:grid-cols-2 lg:grid-cols-4">
                                    <div>
                                        <p className="text-sm text-gray-500">Experience</p>
                                        <p className="font-medium text-gray-800">
                                            {job.experience_required}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500">Assessment</p>
                                        <p className="font-medium text-gray-800">
                                            {job.assessment_type}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500">Difficulty</p>
                                        <p className="font-medium text-gray-800">
                                            {job.difficulty}
                                        </p>
                                    </div>

                                    <div>
                                        <p className="text-sm text-gray-500">Duration</p>
                                        <p className="font-medium text-gray-800">
                                            {job.duration}
                                        </p>
                                    </div>
                                </div>

                                <div className="mt-5 border-t border-gray-100 pt-4">
                                    <p className="text-sm font-medium text-gray-700">
                                        Required Qualification
                                    </p>
                                    <p className="mt-1 text-sm text-gray-600">
                                        {job.qualification}
                                    </p>

                                    <p className="mt-3 text-sm text-amber-700">
                                        {job.recommendation_status}
                                    </p>
                                </div>

                                <div className="mt-5 border-t border-gray-100 pt-4">
                                    <button
                                        type="button"
                                        disabled={
                                            selectingJobId !== null ||
                                            selectedJobs.includes(job.job_id)
                                        }
                                        onClick={() => handleJobSelection(job.job_id)}
                                        className="rounded-lg bg-blue-600 px-5 py-2.5 font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-gray-400"
                                    >
                                        {selectedJobs.includes(job.job_id)
                                            ? 'Role Selected'
                                            : selectingJobId === job.job_id
                                                ? 'Selecting...'
                                                : 'Select This Role'}
                                    </button>

                                    {selectionMessages[job.job_id]?.message && (
                                        <p
                                            className={`mt-3 text-sm ${
                                                selectionMessages[job.job_id].type === 'success'
                                                    ? 'text-green-700'
                                                    : 'text-red-700'
                                            }`}
                                        >
                                            {selectionMessages[job.job_id].message}
                                        </p>
                                    )}
                                    {selectedJobs.includes(job.job_id) && (
                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigate(`/candidate/interview-preparation/${job.job_id}`)
                                            }
                                            className="mt-4 rounded-lg bg-green-600 px-5 py-2.5 font-medium text-white hover:bg-green-700"
                                        >
                                            Prepare for Interview
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}

export default JobMatching
