
import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
    BriefcaseBusiness,
    Building2,
    CheckCircle2,
    Clock3,
    GraduationCap,
    LoaderCircle,
    Target,
    AlertCircle,
    ArrowRight,
    BookOpen,
    Sparkles,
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
                    api.get<RecommendationResponse>('/job-matching/recommendations'),
                    api.get<JobSelection[]>('/job-selections'),
                ])

                setRecommendations(recommendationResponse.data.recommendations)

                const savedJobIds = selectionResponse.data
                    .filter((selection) => selection.selection_status === 'selected')
                    .map((selection) => selection.job_id)

                setSelectedJobs(savedJobIds)
            } catch (err: unknown) {
                if (typeof err === 'object' && err !== null && 'response' in err) {
                    const apiError = err as {
                        response?: { data?: { detail?: string } }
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

            await api.post('/job-selections', { job_id: jobId })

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

            if (typeof err === 'object' && err !== null && 'response' in err) {
                const apiError = err as {
                    response?: { data?: { detail?: string } }
                }

                errorMessage = apiError.response?.data?.detail || errorMessage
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

    const getMatchColor = (percentage: number) => {
        if (percentage >= 75) return 'text-green-700 bg-green-50'
        if (percentage >= 50) return 'text-blue-700 bg-blue-50'
        return 'text-amber-700 bg-amber-50'
    }

    return (
        <div className="mx-auto max-w-6xl space-y-7">

            {/* Page heading */}
            <div>
                <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
                    <Sparkles size={16} />
                    Career opportunities
                </div>

                <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    Find Your Next Opportunity
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                    Explore job opportunities matched with your verified skills,
                    experience and profile.
                </p>
            </div>

            {/* Loading */}
            {loading && (
                <div className="flex flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                    <LoaderCircle className="mb-4 animate-spin text-blue-600" size={36} />
                    <h2 className="font-semibold text-slate-800">
                        Finding suitable opportunities
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">
                        Analysing your profile and matching available jobs...
                    </p>
                </div>
            )}

            {/* Error */}
            {!loading && error && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-6">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="mt-0.5 text-red-600" size={22} />
                        <div>
                            <h2 className="font-semibold text-red-800">
                                Unable to load recommendations
                            </h2>
                            <p className="mt-1 text-sm text-red-700">{error}</p>
                        </div>
                    </div>
                </div>
            )}

            {/* Empty state */}
            {!loading && !error && recommendations.length === 0 && (
                <div className="rounded-2xl border border-slate-200 bg-white px-6 py-16 text-center shadow-sm">
                    <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50">
                        <BriefcaseBusiness className="text-blue-600" size={30} />
                    </div>

                    <h2 className="mt-5 text-lg font-semibold text-slate-900">
                        No job opportunities available
                    </h2>

                    <p className="mx-auto mt-2 max-w-md text-sm text-slate-500">
                        Recruiter-created jobs will appear here when they become available.
                        Please check again later.
                    </p>
                </div>
            )}

            {/* Recommendations */}
            {!loading && !error && recommendations.length > 0 && (
                <>
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-lg font-semibold text-slate-900">
                                Recommended for you
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                {recommendations.length} job opportunities found
                            </p>
                        </div>

                        <span className="rounded-full bg-blue-50 px-4 py-2 text-sm font-medium text-blue-700">
                            Profile-based matching
                        </span>
                    </div>

                    <div className="space-y-5">
                        {recommendations.map((job) => (
                            <article
                                key={job.job_id}
                                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:shadow-md"
                            >
                                <div className="p-5 sm:p-7">

                                    {/* Job heading and match score */}
                                    <div className="flex flex-col justify-between gap-5 sm:flex-row">
                                        <div className="flex gap-4">
                                            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-50">
                                                <Building2 className="text-blue-600" size={24} />
                                            </div>

                                            <div>
                                                <h3 className="text-lg font-bold text-slate-900 sm:text-xl">
                                                    {job.title}
                                                </h3>

                                                <p className="mt-1 flex items-center gap-2 text-sm text-slate-500">
                                                    <Building2 size={15} />
                                                    {job.company_name}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex items-center gap-3 self-start rounded-xl border border-slate-100 bg-slate-50 px-4 py-3 sm:self-center">
                                            <div>
                                                <p className="text-xs font-medium text-slate-500">
                                                    Profile match
                                                </p>
                                                <p className="mt-1 text-2xl font-bold text-blue-700">
                                                    {job.match_percentage.toFixed(2)}%
                                                </p>
                                            </div>

                                            <Target className="text-blue-500" size={25} />
                                        </div>
                                    </div>

                                    {/* Description */}
                                    <div className="mt-6">
                                        <h4 className="mb-2 text-sm font-semibold text-slate-800">
                                            About this role
                                        </h4>
                                        <p className="text-sm leading-6 text-slate-600">
                                            {job.description}
                                        </p>
                                    </div>

                                    {/* Match progress */}
                                    <div className="mt-6">
                                        <div className="mb-2 flex items-center justify-between">
                                            <span className="text-sm font-medium text-slate-700">
                                                Skill similarity
                                            </span>
                                            <span className="text-sm font-semibold text-blue-700">
                                                {job.match_percentage.toFixed(2)}%
                                            </span>
                                        </div>

                                        <div className="h-2.5 overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className="h-full rounded-full bg-blue-600 transition-all"
                                                style={{
                                                    width: `${Math.min(
                                                        100,
                                                        Math.max(0, job.match_percentage)
                                                    )}%`,
                                                }}
                                            />
                                        </div>

                                        <p className="mt-2 text-xs leading-5 text-slate-500">
                                            Calculated using TF-IDF and cosine similarity.
                                            This score represents text similarity, not a
                                            probability of selection.
                                        </p>
                                    </div>

                                    {/* Skills */}
                                    <div className="mt-7 grid gap-6 md:grid-cols-2">
                                        <div>
                                            <div className="mb-3 flex items-center gap-2">
                                                <CheckCircle2 className="text-green-600" size={18} />
                                                <h4 className="text-sm font-semibold text-slate-800">
                                                    Your Matching Skills
                                                </h4>
                                            </div>

                                            <div className="flex flex-wrap gap-2">
                                                {job.matched_skills.length > 0 ? (
                                                    job.matched_skills.map((skill) => (
                                                        <span
                                                            key={skill}
                                                            className="rounded-full bg-green-50 px-3 py-1.5 text-xs font-medium text-green-700 ring-1 ring-green-100"
                                                        >
                                                            {skill}
                                                        </span>
                                                    ))
                                                ) : (
                                                    <p className="text-sm text-slate-500">
                                                        No direct skill matches yet.
                                                    </p>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <div className="mb-3 flex items-center gap-2">
                                                <BookOpen className="text-amber-600" size={18} />
                                                <h4 className="text-sm font-semibold text-slate-800">
                                                    Skills to Improve
                                                </h4>
                                            </div>

                                            <div className="flex flex-wrap gap-2">
                                                {job.missing_skills.length > 0 ? (
                                                    job.missing_skills.map((skill) => (
                                                        <span
                                                            key={skill}
                                                            className="rounded-full bg-amber-50 px-3 py-1.5 text-xs font-medium text-amber-700 ring-1 ring-amber-100"
                                                        >
                                                            {skill}
                                                        </span>
                                                    ))
                                                ) : (
                                                    <p className="text-sm text-green-700">
                                                        All required skills are confirmed.
                                                    </p>
                                                )}
                                            </div>
                                        </div>
                                    </div>

                                    {/* Job details */}
                                    <div className="mt-7 grid grid-cols-2 gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-4 sm:p-5">
                                        <div>
                                            <p className="flex items-center gap-1.5 text-xs text-slate-500">
                                                <BriefcaseBusiness size={14} />
                                                Experience
                                            </p>
                                            <p className="mt-2 text-sm font-semibold text-slate-800">
                                                {job.experience_required}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="flex items-center gap-1.5 text-xs text-slate-500">
                                                <GraduationCap size={14} />
                                                Assessment
                                            </p>
                                            <p className="mt-2 text-sm font-semibold text-slate-800">
                                                {job.assessment_type}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="flex items-center gap-1.5 text-xs text-slate-500">
                                                <Target size={14} />
                                                Difficulty
                                            </p>
                                            <p className="mt-2 text-sm font-semibold text-slate-800">
                                                {job.difficulty}
                                            </p>
                                        </div>

                                        <div>
                                            <p className="flex items-center gap-1.5 text-xs text-slate-500">
                                                <Clock3 size={14} />
                                                Duration
                                            </p>
                                            <p className="mt-2 text-sm font-semibold text-slate-800">
                                                {job.duration}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Qualification and status */}
                                    <div className="mt-6">
                                        <h4 className="text-sm font-semibold text-slate-800">
                                            Required Qualification
                                        </h4>
                                        <p className="mt-1 text-sm leading-6 text-slate-600">
                                            {job.qualification}
                                        </p>

                                        <div className={`mt-4 inline-flex rounded-full px-3 py-1.5 text-xs font-medium ${getMatchColor(job.match_percentage)}`}>
                                            {job.recommendation_status}
                                        </div>
                                    </div>

                                    {/* Actions */}
                                    <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center">
                                        <button
                                            type="button"
                                            disabled={
                                                selectingJobId !== null ||
                                                selectedJobs.includes(job.job_id)
                                            }
                                            onClick={() => handleJobSelection(job.job_id)}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-400"
                                        >
                                            {selectingJobId === job.job_id ? (
                                                <>
                                                    <LoaderCircle size={17} className="animate-spin" />
                                                    Selecting...
                                                </>
                                            ) : selectedJobs.includes(job.job_id) ? (
                                                <>
                                                    <CheckCircle2 size={17} />
                                                    Role Selected
                                                </>
                                            ) : (
                                                <>
                                                    Select This Role
                                                    <ArrowRight size={17} />
                                                </>
                                            )}
                                        </button>

                                        {selectedJobs.includes(job.job_id) && (
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    navigate(`/candidate/interview-preparation/${job.job_id}`)
                                                }
                                                className="inline-flex items-center justify-center gap-2 rounded-xl border border-green-200 bg-green-50 px-5 py-3 text-sm font-semibold text-green-700 transition hover:bg-green-100"
                                            >
                                                Prepare for Interview
                                                <ArrowRight size={17} />
                                            </button>
                                        )}
                                    </div>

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
                                </div>
                            </article>
                        ))}
                    </div>
                </>
            )}
        </div>
    )
}

export default JobMatching
