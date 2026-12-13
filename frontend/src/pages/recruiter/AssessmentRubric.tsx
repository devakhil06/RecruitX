
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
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
        return <p className="p-8 text-gray-600">Loading assessment rubric...</p>
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-4xl">
                <h1 className="mb-2 text-3xl font-bold text-blue-700">
                    JD-to-Assessment Rubric
                </h1>

                <p className="mb-8 text-gray-600">
                    Configure evaluation criteria and their weightage for candidate assessment.
                </p>

                {error && (
                    <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">
                        {error}
                    </p>
                )}

                <div className="rounded-xl border border-gray-200 bg-white p-8">
                    <h2 className="mb-6 text-xl font-semibold text-gray-800">
                        Job ID: {jobId || 'Not selected'}
                    </h2>

                    <div className="space-y-6">
                        {criteria.map((item, index) => (
                            <div key={item.name}>
                                <div className="mb-2 flex items-center justify-between">
                                    <label className="font-medium text-gray-700">
                                        {item.name}
                                    </label>

                                    <span className="font-semibold text-blue-700">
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
                                    className="w-full cursor-pointer"
                                />
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 rounded-lg bg-blue-50 p-5">
                        <div className="flex justify-between">
                            <span className="font-semibold text-gray-800">
                                Total Weightage
                            </span>

                            <span
                                className={`font-bold ${
                                    totalWeight === 100
                                        ? 'text-green-700'
                                        : 'text-red-600'
                                }`}
                            >
                                {totalWeight}%
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={handleSaveRubric}
                            disabled={!jobId || !!error}
                            className="mt-6 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            Save Assessment Rubric
                        </button>

                        {saveStatus && (
                            <p className="mt-4 text-sm font-medium text-blue-700">
                                {saveStatus}
                            </p>
                        )}

                        <p className="mt-2 text-sm text-gray-600">
                            The total weightage should equal 100%.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AssessmentRubric
