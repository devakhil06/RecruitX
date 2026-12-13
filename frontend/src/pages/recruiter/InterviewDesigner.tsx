
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../../services/api'

interface Criterion {
    name: string
    weight: number
}

interface InterviewConfigResponse {
    id: number
    job_id: number
    difficulty: string
    tone: string
    duration: number
    categories: string[]
    criteria: Criterion[]
}

function InterviewDesigner() {
    const { jobId } = useParams<{ jobId: string }>()

    const [difficulty, setDifficulty] = useState('Medium')
    const [tone, setTone] = useState('Professional')
    const [duration, setDuration] = useState('30')

    const [categories, setCategories] = useState([
        'Technical Knowledge',
        'Problem Solving',
        'Project Understanding',
        'Communication',
        'Confidence',
    ])

    const [criteria, setCriteria] = useState<Criterion[]>([
        { name: 'Technical Knowledge', weight: 30 },
        { name: 'Problem Solving', weight: 25 },
        { name: 'Project Understanding', weight: 20 },
        { name: 'Communication', weight: 15 },
        { name: 'Confidence', weight: 10 },
    ])

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [saveStatus, setSaveStatus] = useState('')
    const [error, setError] = useState('')
    const [micStatus, setMicStatus] = useState('Not tested')

    const availableCategories = [
        'Technical Knowledge',
        'Problem Solving',
        'Project Understanding',
        'Communication',
        'Confidence',
    ]

    const selectedCriteria = criteria.filter((item) =>
        categories.includes(item.name)
    )

    const totalWeight = selectedCriteria.reduce(
        (total, item) => total + item.weight,
        0
    )

    useEffect(() => {
        const fetchConfig = async () => {
            if (!jobId || !/^\d+$/.test(jobId) || Number(jobId) <= 0) {
                setError('Invalid job ID. Please select a valid job.')
                setLoading(false)
                return
            }

            try {
                const response = await api.get<InterviewConfigResponse>(
                    `/interview-configs/${jobId}`
                )

                const config = response.data

                setDifficulty(config.difficulty)
                setTone(config.tone)
                setDuration(String(config.duration))
                setCategories(config.categories)
                setCriteria(config.criteria)
            } catch (err: any) {
                if (err.response?.status === 404) {
                    setSaveStatus('No saved interview configuration. Default settings loaded.')
                } else {
                    setError(
                        err.response?.data?.detail ||
                        'Unable to load interview configuration.'
                    )
                }
            } finally {
                setLoading(false)
            }
        }

        fetchConfig()
    }, [jobId])

    const testMicrophone = async () => {
        if (!navigator.mediaDevices?.getUserMedia) {
            setMicStatus('Microphone testing is not supported by this browser or connection.')
            return
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
            })

            setMicStatus('Microphone is working.')

            stream.getTracks().forEach((track) => track.stop())
        } catch {
            setMicStatus('Microphone access denied or unavailable.')
        }
    }

    const handleCategoryChange = (category: string) => {
        setSaveStatus('')

        setCategories((previous) =>
            previous.includes(category)
                ? previous.filter((item) => item !== category)
                : [...previous, category]
        )
    }

    const handleWeightChange = (name: string, weight: number) => {
        setSaveStatus('')

        setCriteria((previous) =>
            previous.map((item) =>
                item.name === name
                    ? { ...item, weight }
                    : item
            )
        )
    }

    const handleSave = async () => {
        if (!jobId || !/^\d+$/.test(jobId) || Number(jobId) <= 0) {
            setSaveStatus('Please select a valid job.')
            return
        }

        if (categories.length === 0) {
            setSaveStatus('Please select at least one question category.')
            return
        }

        if (totalWeight !== 100) {
            setSaveStatus(
                `Selected evaluation criteria must total 100%. Current total: ${totalWeight}%.`
            )
            return
        }

        setSaving(true)
        setSaveStatus('')
        setError('')

        try {
            await api.put(`/interview-configs/${jobId}`, {
                difficulty,
                tone,
                duration: Number(duration),
                categories,
                criteria: selectedCriteria,
            })

            setSaveStatus('Interview configuration saved successfully!')
        } catch (err: any) {
            console.error('Failed to save interview configuration:', err)

            setSaveStatus(
                err.response?.data?.detail ||
                'Failed to save interview configuration.'
            )
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <p className="p-8 text-gray-600">
                Loading interview configuration...
            </p>
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-4xl">
                <h1 className="mb-2 text-3xl font-bold text-blue-700">
                    AI Interviewer Designer
                </h1>

                <p className="mb-4 text-gray-600">
                    Configure how the AI interviewer conducts and evaluates candidate interviews.
                </p>

                <p className="mb-8 font-medium text-gray-700">
                    Job ID: {jobId}
                </p>

                {error && (
                    <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-700">
                        {error}
                    </p>
                )}

                <div className="space-y-6 rounded-xl border border-gray-200 bg-white p-8">

                    <div>
                        <label className="mb-2 block font-semibold text-gray-700">
                            Interview Difficulty
                        </label>

                        <select
                            value={difficulty}
                            onChange={(event) => {
                                setDifficulty(event.target.value)
                                setSaveStatus('')
                            }}
                            className="w-full rounded-lg border border-gray-300 p-3"
                        >
                            <option>Easy</option>
                            <option>Medium</option>
                            <option>Hard</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block font-semibold text-gray-700">
                            Interview Tone
                        </label>

                        <select
                            value={tone}
                            onChange={(event) => {
                                setTone(event.target.value)
                                setSaveStatus('')
                            }}
                            className="w-full rounded-lg border border-gray-300 p-3"
                        >
                            <option>Professional</option>
                            <option>Friendly</option>
                            <option>Formal</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block font-semibold text-gray-700">
                            Interview Duration
                        </label>

                        <select
                            value={duration}
                            onChange={(event) => {
                                setDuration(event.target.value)
                                setSaveStatus('')
                            }}
                            className="w-full rounded-lg border border-gray-300 p-3"
                        >
                            <option value="15">15 Minutes</option>
                            <option value="30">30 Minutes</option>
                            <option value="45">45 Minutes</option>
                            <option value="60">60 Minutes</option>
                        </select>
                    </div>

                    <div className="rounded-lg border p-5">
                        <h2 className="mb-4 text-xl font-semibold text-gray-800">
                            Question Categories
                        </h2>

                        <p className="mb-4 text-sm text-gray-500">
                            Select the categories that should be included in the interview evaluation.
                        </p>

                        <div className="space-y-3">
                            {availableCategories.map((category) => (
                                <label
                                    key={category}
                                    className="flex items-center gap-3 text-gray-700"
                                >
                                    <input
                                        type="checkbox"
                                        checked={categories.includes(category)}
                                        onChange={() =>
                                            handleCategoryChange(category)
                                        }
                                        className="h-4 w-4"
                                    />

                                    {category}
                                </label>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-lg border p-5">
                        <h2 className="mb-2 text-xl font-semibold text-gray-800">
                            Evaluation Weightage
                        </h2>

                        <p className="mb-5 text-sm text-gray-500">
                            Adjust the importance of each category. Only selected categories contribute to the total.
                        </p>

                        {criteria.map((item) => (
                            <div key={item.name} className="mb-5">
                                <div className="mb-1 flex justify-between">
                                    <label className="font-medium text-gray-700">
                                        {item.name}

                                        {!categories.includes(item.name) && (
                                            <span className="ml-2 text-xs text-gray-400">
                                                (Not selected)
                                            </span>
                                        )}
                                    </label>

                                    <span className="font-medium">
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
                                            item.name,
                                            Number(event.target.value)
                                        )
                                    }
                                    className="w-full"
                                />
                            </div>
                        ))}

                        <div className="mt-4 border-t pt-4">
                            <p className="font-semibold">
                                Total Selected Weightage: {totalWeight}%
                            </p>

                            <p
                                className={
                                    totalWeight === 100
                                        ? 'mt-2 text-green-600'
                                        : 'mt-2 text-red-600'
                                }
                            >
                                {totalWeight === 100
                                    ? 'Weightage is valid.'
                                    : 'Selected criteria must total exactly 100%.'}
                            </p>
                        </div>
                    </div>

                    <div className="rounded-lg border p-5">
                        <h2 className="mb-3 text-xl font-semibold text-gray-800">
                            Voice Configuration Check
                        </h2>

                        <button
                            type="button"
                            onClick={testMicrophone}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                        >
                            Test Microphone
                        </button>

                        <p className="mt-3 text-gray-700">
                            Microphone Status: {micStatus}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleSave}
                        disabled={saving || !!error}
                        className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {saving ? 'Saving...' : 'Save Interview Configuration'}
                    </button>

                    {saveStatus && (
                        <p
                            className={`rounded-lg p-3 font-medium ${
                                saveStatus.includes('successfully')
                                    ? 'bg-green-50 text-green-700'
                                    : saveStatus.includes('No saved')
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'bg-red-50 text-red-700'
                            }`}
                        >
                            {saveStatus}
                        </p>
                    )}
                </div>
            </div>
        </div>
    )
}

export default InterviewDesigner
