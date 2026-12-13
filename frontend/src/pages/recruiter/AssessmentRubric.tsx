
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
    ClipboardList,
    Target,
    Brain,
    MessageCircle,
    BriefcaseBusiness,
    CheckCircle2,
    AlertCircle,
    Save,
    LoaderCircle,
    SlidersHorizontal,
} from 'lucide-react'
import api from '../../services/api'

interface Criterion {
    name: string
    weight: number
}

interface RubricResponse {
    id: number
    job_id: number
    criteria: Criterion[]
}

const criterionIcons: Record<string, typeof Target> = {
    'Technical Skills': Brain,
    'Problem Solving': Target,
    'Communication': MessageCircle,
    'Role Knowledge': BriefcaseBusiness,
}

function AssessmentRubric() {
    const { jobId } = useParams<{ jobId: string }>()

    const [criteria, setCriteria] = useState<Criterion[]>([])
    const [loading, setLoading] = useState(true)
    const [saveStatus, setSaveStatus] = useState('')
    const [error, setError] = useState('')

    const totalWeight = criteria.reduce(
        (total, item) => total + item.weight,
        0
    )

    const isValid = totalWeight === 100

    useEffect(() => {
        const fetchRubric = async () => {
            if (!jobId) {
                setError('Please select a job before configuring its rubric.')
                setLoading(false)
                return
            }

            try {
                const response = await api.get<RubricResponse>(
                    `/assessment-rubrics/${jobId}`
                )

                setCriteria(response.data.criteria)
            } catch (error: any) {
                if (error.response?.status === 404) {
                    setCriteria([
                        { name: 'Technical Skills', weight: 40 },
                        { name: 'Problem Solving', weight: 30 },
                        { name: 'Communication', weight: 15 },
                        { name: 'Role Knowledge', weight: 15 },
                    ])
                } else {
                    setError('Unable to load assessment rubric.')
                }
            } finally {
                setLoading(false)
            }
        }

        fetchRubric()
    }, [jobId])

    const handleWeightChange = (index: number, value: number) => {
        setSaveStatus('')

        setCriteria((previous) =>
            previous.map((item, i) =>
                i === index ? { ...item, weight: value } : item
            )
        )
    }

    const handleSaveRubric = async () => {
        if (!jobId) {
            setSaveStatus('Please select a job first.')
            return
        }

        if (totalWeight !== 100) {
            setSaveStatus('Total weightage must equal 100%.')
            return
        }

        try {
            setSaveStatus('')

            await api.put(`/assessment-rubrics/${jobId}`, {
                criteria,
            })

            setSaveStatus('Assessment rubric saved successfully!')
        } catch (error: any) {
            console.error('Failed to save rubric:', error)

            setSaveStatus(
                error.response?.data?.detail ||
                'Failed to save assessment rubric.'
            )
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center gap-3 text-slate-500">
                <LoaderCircle className="animate-spin" size={22} />
                Loading assessment rubric...
            </div>
        )
    }

    const descriptions: Record<string, string> = {
        'Technical Skills': 'Evaluate the candidate’s technical abilities and practical skills.',
        'Problem Solving': 'Assess logical thinking and the ability to solve challenges.',
        'Communication': 'Evaluate clarity, confidence and ability to explain ideas.',
        'Role Knowledge': 'Measure understanding of the responsibilities of the role.',
    }

    return (
        <div className="mx-auto max-w-5xl space-y-7">

            {/* Page heading */}
            <div>
                <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
                    <ClipboardList size={17} />
                    Recruiter Workspace
                </div>

                <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                    Assessment Rubric
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                    Decide how candidates will be evaluated by assigning
                    weightage to each assessment criterion.
                </p>
            </div>

            {/* Job information */}
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-blue-100 bg-blue-50 p-5">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-600">
                        <BriefcaseBusiness size={22} />
                    </div>

                    <div>
                        <p className="text-xs font-medium text-blue-700">
                            Selected Job
                        </p>
                        <p className="mt-1 font-semibold text-slate-900">
                            Job ID: {jobId || 'Not selected'}
                        </p>
                    </div>
                </div>

                <div className="rounded-lg bg-white px-3 py-2 text-xs font-medium text-blue-700">
                    <SlidersHorizontal size={14} className="mr-1 inline" />
                    Evaluation Settings
                </div>
            </div>

            {/* Error */}
            {error && (
                <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
                    <AlertCircle size={19} className="mt-0.5 shrink-0" />
                    {error}
                </div>
            )}

            {/* Criteria */}
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="mb-7">
                    <h2 className="text-lg font-bold text-slate-900">
                        Evaluation Criteria
                    </h2>
                    <p className="mt-1 text-sm text-slate-500">
                        Adjust the sliders to decide the importance of each criterion.
                    </p>
                </div>

                <div className="space-y-7">
                    {criteria.map((item, index) => {
                        const Icon = criterionIcons[item.name] || Target

                        return (
                            <div
                                key={item.name}
                                className="rounded-xl border border-slate-200 p-4 sm:p-5"
                            >
                                <div className="flex flex-wrap items-center justify-between gap-3">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                            <Icon size={21} />
                                        </div>

                                        <div>
                                            <h3 className="font-semibold text-slate-900">
                                                {item.name}
                                            </h3>
                                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                                {descriptions[item.name] || 'Set the evaluation weight for this criterion.'}
                                            </p>
                                        </div>
                                    </div>

                                    <span className="min-w-16 rounded-lg bg-blue-50 px-3 py-2 text-center text-sm font-bold text-blue-700">
                                        {item.weight}%
                                    </span>
                                </div>

                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={item.weight}
                                    onChange={(event) =>
                                        handleWeightChange(
                                            index,
                                            Number(event.target.value)
                                        )
                                    }
                                    aria-label={`${item.name} weight`}
                                    className="mt-5 w-full cursor-pointer accent-blue-600"
                                />
                            </div>
                        )
                    })}
                </div>

                {/* Total weightage */}
                <div className="mt-8 rounded-xl bg-slate-50 p-5">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h3 className="font-semibold text-slate-900">
                                Total Weightage
                            </h3>
                            <p className="mt-1 text-xs text-slate-500">
                                All criteria together must add up to 100%.
                            </p>
                        </div>

                        <div className={`text-2xl font-bold tabular-nums ${isValid ? 'text-green-600' : 'text-red-600'}`}>
                            {totalWeight}%
                        </div>
                    </div>

                    <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-200">
                        <div
                            className={`h-full rounded-full transition-all ${isValid ? 'bg-green-500' : 'bg-blue-600'}`}
                            style={{
                                width: `${Math.min(totalWeight, 100)}%`,
                            }}
                        />
                    </div>

                    <div className="mt-3 flex items-center gap-2 text-sm">
                        {isValid ? (
                            <>
                                <CheckCircle2 size={17} className="text-green-600" />
                                <span className="font-medium text-green-700">
                                    Weightage is correctly configured.
                                </span>
                            </>
                        ) : (
                            <>
                                <AlertCircle size={17} className="text-red-600" />
                                <span className="font-medium text-red-600">
                                    {totalWeight < 100
                                        ? `${100 - totalWeight}% remaining to allocate.`
                                        : `${totalWeight - 100}% over the required total.`}
                                </span>
                            </>
                        )}
                    </div>
                </div>

                {/* Save */}
                <div className="mt-6 flex flex-col gap-4 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
                    <div className="text-xs text-slate-500">
                        Review your criteria before saving the rubric.
                    </div>

                    <button
                        type="button"
                        onClick={handleSaveRubric}
                        disabled={!jobId || !!error}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Save size={18} />
                        Save Assessment Rubric
                    </button>
                </div>

                {saveStatus && (
                    <div className={`mt-4 flex items-start gap-2 rounded-lg p-3 text-sm ${
                        saveStatus.includes('successfully')
                            ? 'bg-green-50 text-green-700'
                            : 'bg-amber-50 text-amber-700'
                    }`}>
                        {saveStatus.includes('successfully')
                            ? <CheckCircle2 size={18} />
                            : <AlertCircle size={18} />}
                        {saveStatus}
                    </div>
                )}
            </div>

            {/* Information */}
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-5">
                <ShieldCheckIcon />
                <div>
                    <h3 className="text-sm font-semibold text-slate-800">
                        Why does weightage matter?
                    </h3>
                    <p className="mt-1 text-sm leading-6 text-slate-500">
                        Weightage defines the relative importance of each criterion
                        in the assessment rubric. Configure it according to the
                        requirements of the job role.
                    </p>
                </div>
            </div>
        </div>
    )
}

function ShieldCheckIcon() {
    return (
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-green-50 text-green-600">
            <CheckCircle2 size={21} />
        </div>
    )
}

export default AssessmentRubric
