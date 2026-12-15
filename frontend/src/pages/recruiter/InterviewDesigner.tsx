
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
    Sparkles,
    SlidersHorizontal,
    Clock3,
    MessageCircle,
    Brain,
    Target,
    BriefcaseBusiness,
    Mic,
    MicOff,
    CheckCircle2,
    AlertCircle,
    Save,
    LoaderCircle,
    Settings2,
    Volume2,
} from 'lucide-react'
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

const availableCategories = [
    'Technical Knowledge',
    'Problem Solving',
    'Project Understanding',
    'Communication',
    'Confidence',
]

const defaultCriteria: Criterion[] = [
    { name: 'Technical Knowledge', weight: 30 },
    { name: 'Problem Solving', weight: 25 },
    { name: 'Project Understanding', weight: 20 },
    { name: 'Communication', weight: 15 },
    { name: 'Confidence', weight: 10 },
]

const categoryIcons: Record<string, typeof Target> = {
    'Technical Knowledge': Brain,
    'Problem Solving': Target,
    'Project Understanding': BriefcaseBusiness,
    'Communication': MessageCircle,
    'Confidence': Sparkles,
}

const categoryDescriptions: Record<string, string> = {
    'Technical Knowledge': 'Assess technical concepts and practical knowledge.',
    'Problem Solving': 'Evaluate logical thinking and problem-solving ability.',
    'Project Understanding': 'Understand the candidate’s project contributions.',
    'Communication': 'Evaluate clarity and explanation of ideas.',
    'Confidence': 'Assess confidence and clarity during responses.',
}

const getApiErrorMessage = (error: unknown, fallback: string) => {
    if (
        typeof error === 'object' &&
        error !== null &&
        'response' in error
    ) {
        const response = error.response

        if (
            typeof response === 'object' &&
            response !== null &&
            'data' in response
        ) {
            const data = response.data

            if (
                typeof data === 'object' &&
                data !== null &&
                'detail' in data &&
                typeof data.detail === 'string'
            ) {
                return data.detail
            }
        }
    }

    return fallback
}

function InterviewDesigner() {
    const { jobId } = useParams<{ jobId: string }>()

    const [difficulty, setDifficulty] = useState('Medium')
    const [tone, setTone] = useState('Professional')
    const [duration, setDuration] = useState('30')

    const [categories, setCategories] = useState<string[]>([
        ...availableCategories,
    ])

    const [criteria, setCriteria] = useState<Criterion[]>(defaultCriteria)

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [testingMic, setTestingMic] = useState(false)
    const [saveStatus, setSaveStatus] = useState('')
    const [error, setError] = useState('')
    const [micStatus, setMicStatus] = useState('Not tested')

    const selectedCriteria = criteria.filter((item) =>
        categories.includes(item.name)
    )

    const totalWeight = selectedCriteria.reduce(
        (total, item) => total + item.weight,
        0
    )

    const isWeightValid = totalWeight === 100

    useEffect(() => {
        let isMounted = true

        const fetchConfig = async () => {
            setLoading(true)
            setError('')
            setSaveStatus('')

            if (!jobId || !/^\d+$/.test(jobId) || Number(jobId) <= 0) {
                setError('Invalid job ID. Please select a valid job.')
                setLoading(false)
                return
            }

            try {
                const response = await api.get<InterviewConfigResponse>(
                    `/interview-configs/${jobId}`
                )

                if (!isMounted) return

                const config = response.data

                if (
                    !config ||
                    !Array.isArray(config.categories) ||
                    !Array.isArray(config.criteria)
                ) {
                    throw new Error('Invalid interview configuration received.')
                }

                const validCategories = config.categories.filter(
                    (category) => availableCategories.includes(category)
                )

                // Preserve all available criteria, including unselected ones.
                const savedCriteria = new Map(
                    config.criteria
                        .filter(
                            (item) =>
                                availableCategories.includes(item.name) &&
                                Number.isFinite(item.weight) &&
                                item.weight >= 0 &&
                                item.weight <= 100
                        )
                        .map((item) => [item.name, item.weight])
                )

                const mergedCriteria = defaultCriteria.map((item) => ({
                    ...item,
                    weight: savedCriteria.get(item.name) ?? item.weight,
                }))

                setDifficulty(config.difficulty)
                setTone(config.tone)
                setDuration(String(config.duration))
                setCategories(validCategories)
                setCriteria(mergedCriteria)
            } catch (err: unknown) {
                if (!isMounted) return

                const status =
                    typeof err === 'object' &&
                    err !== null &&
                    'response' in err &&
                    typeof err.response === 'object' &&
                    err.response !== null &&
                    'status' in err.response
                        ? err.response.status
                        : undefined

                if (status === 404) {
                    setDifficulty('Medium')
                    setTone('Professional')
                    setDuration('30')
                    setCategories([...availableCategories])
                    setCriteria(defaultCriteria)
                    setSaveStatus(
                        'No saved interview configuration. Default settings loaded.'
                    )
                } else {
                    setError(
                        getApiErrorMessage(
                            err,
                            'Unable to load interview configuration.'
                        )
                    )
                }
            } finally {
                if (isMounted) {
                    setLoading(false)
                }
            }
        }

        fetchConfig()

        return () => {
            isMounted = false
        }
    }, [jobId])

    const testMicrophone = async () => {
        if (testingMic) return

        if (!navigator.mediaDevices?.getUserMedia) {
            setMicStatus(
                'Microphone permission testing is not supported by this browser or connection.'
            )
            return
        }

        setTestingMic(true)
        setMicStatus('Checking microphone permission...')

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
            })

            const audioTracks = stream.getAudioTracks()
            const microphoneAvailable = audioTracks.length > 0

            stream.getTracks().forEach((track) => track.stop())

            setMicStatus(
                microphoneAvailable
                    ? 'Microphone permission granted and audio input detected.'
                    : 'Microphone permission granted, but no audio input was detected.'
            )
        } catch {
            setMicStatus(
                'Microphone access denied or unavailable. Check browser permissions and microphone connection.'
            )
        } finally {
            setTestingMic(false)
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

        if (selectedCriteria.length !== categories.length) {
            setSaveStatus(
                'Please ensure every selected category has an evaluation criterion.'
            )
            return
        }

        if (
            selectedCriteria.some(
                (item) =>
                    !Number.isFinite(item.weight) ||
                    item.weight < 0 ||
                    item.weight > 100
            )
        ) {
            setSaveStatus('Please enter valid evaluation weights.')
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
        } catch (err: unknown) {
            console.error('Failed to save interview configuration:', err)

            setSaveStatus(
                getApiErrorMessage(
                    err,
                    'Failed to save interview configuration.'
                )
            )
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return (
            <div className="flex min-h-[50vh] items-center justify-center gap-3 text-slate-500">
                <LoaderCircle className="animate-spin" size={22} />
                Loading interview configuration...
            </div>
        )
    }

    return (
        <div className="mx-auto max-w-5xl space-y-7">
            {/* Heading */}
            <div>
                <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
                    <Sparkles size={17} />
                    Recruiter Workspace
                </div>

                <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">
                    AI Interviewer Designer
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
                    Customize the interview experience, question categories
                    and evaluation settings for your selected job.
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

                <span className="rounded-lg bg-white px-3 py-2 text-xs font-semibold text-blue-700">
                    Interview Settings
                </span>
            </div>

            {/* Error */}
            {error && (
                <div
                    role="alert"
                    className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
                >
                    <AlertCircle className="mt-0.5 shrink-0" size={19} />
                    {error}
                </div>
            )}

            <div className="space-y-6">
                {/* General settings */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <Settings2 size={22} />
                        </div>
                        <div>
                            <h2 className="font-bold text-slate-900">
                                Interview Preferences
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Set the overall style and duration of the interview.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-5 md:grid-cols-3">
                        <div>
                            <label htmlFor="difficulty" className="mb-2 block text-sm font-semibold text-slate-700">
                                Interview Difficulty
                            </label>
                            <select
                                id="difficulty"
                                value={difficulty}
                                onChange={(event) => {
                                    setDifficulty(event.target.value)
                                    setSaveStatus('')
                                }}
                                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            >
                                <option>Easy</option>
                                <option>Medium</option>
                                <option>Hard</option>
                            </select>
                        </div>

                        <div>
                            <label htmlFor="tone" className="mb-2 block text-sm font-semibold text-slate-700">
                                Interview Tone
                            </label>
                            <select
                                id="tone"
                                value={tone}
                                onChange={(event) => {
                                    setTone(event.target.value)
                                    setSaveStatus('')
                                }}
                                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            >
                                <option>Professional</option>
                                <option>Friendly</option>
                                <option>Formal</option>
                            </select>
                        </div>

                        <div>
                            <label htmlFor="duration" className="mb-2 block text-sm font-semibold text-slate-700">
                                Interview Duration
                            </label>
                            <select
                                id="duration"
                                value={duration}
                                onChange={(event) => {
                                    setDuration(event.target.value)
                                    setSaveStatus('')
                                }}
                                className="w-full rounded-xl border border-slate-200 bg-white p-3 text-sm text-slate-800 outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
                            >
                                <option value="15">15 Minutes</option>
                                <option value="30">30 Minutes</option>
                                <option value="45">45 Minutes</option>
                                <option value="60">60 Minutes</option>
                            </select>
                        </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                        <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                            <Brain size={15} className="text-blue-600" />
                            {difficulty} difficulty
                        </div>
                        <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                            <MessageCircle size={15} className="text-blue-600" />
                            {tone} tone
                        </div>
                        <div className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                            <Clock3 size={15} className="text-blue-600" />
                            {duration} minutes
                        </div>
                    </div>
                </section>

                {/* Categories */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                            <SlidersHorizontal size={22} />
                        </div>
                        <div>
                            <h2 className="font-bold text-slate-900">
                                Question Categories
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Choose the areas that should be covered in the interview.
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                        {availableCategories.map((category) => {
                            const Icon = categoryIcons[category]
                            const selected = categories.includes(category)

                            return (
                                <label
                                    key={category}
                                    className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                                        selected
                                            ? 'border-blue-300 bg-blue-50'
                                            : 'border-slate-200 hover:border-blue-200'
                                    }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={selected}
                                        onChange={() => handleCategoryChange(category)}
                                        className="mt-1 h-4 w-4 accent-blue-600"
                                    />

                                    <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${
                                        selected
                                            ? 'bg-white text-blue-600'
                                            : 'bg-slate-100 text-slate-500'
                                    }`}>
                                        <Icon size={19} />
                                    </div>

                                    <div>
                                        <p className="text-sm font-semibold text-slate-800">
                                            {category}
                                        </p>
                                        <p className="mt-1 text-xs leading-5 text-slate-500">
                                            {categoryDescriptions[category]}
                                        </p>
                                    </div>
                                </label>
                            )
                        })}
                    </div>

                    <p className="mt-4 text-xs text-slate-500">
                        {categories.length} of {availableCategories.length} categories selected
                    </p>
                </section>

                {/* Evaluation weightage */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50 text-green-600">
                            <Target size={22} />
                        </div>
                        <div>
                            <h2 className="font-bold text-slate-900">
                                Evaluation Weightage
                            </h2>
                            <p className="mt-1 text-xs text-slate-500">
                                Set the importance of each evaluation category.
                            </p>
                        </div>
                    </div>

                    <div className="space-y-6">
                        {criteria.map((item) => {
                            const selected = categories.includes(item.name)
                            const Icon = categoryIcons[item.name]

                            return (
                                <div key={item.name}>
                                    <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-2">
                                            {Icon && (
                                                <Icon
                                                    size={17}
                                                    className={selected ? 'text-blue-600' : 'text-slate-400'}
                                                />
                                            )}
                                            <span className={`text-sm font-semibold ${
                                                selected ? 'text-slate-800' : 'text-slate-400'
                                            }`}>
                                                {item.name}
                                            </span>
                                            {!selected && (
                                                <span className="text-xs text-slate-400">
                                                    Not selected
                                                </span>
                                            )}
                                        </div>

                                        <span className="rounded-lg bg-slate-100 px-3 py-1 text-sm font-semibold text-slate-700">
                                            {item.weight}%
                                        </span>
                                    </div>

                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={item.weight}
                                        disabled={!selected}
                                        onChange={(event) =>
                                            handleWeightChange(
                                                item.name,
                                                Number(event.target.value)
                                            )
                                        }
                                        aria-label={`${item.name} weight`}
                                        className="w-full cursor-pointer accent-blue-600 disabled:cursor-not-allowed disabled:opacity-40"
                                    />
                                </div>
                            )
                        })}
                    </div>

                    <div className="mt-7 rounded-xl bg-slate-50 p-5">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <p className="font-semibold text-slate-900">
                                    Total Selected Weightage
                                </p>
                                <p className="mt-1 text-xs text-slate-500">
                                    Only selected categories contribute to the total.
                                </p>
                            </div>

                            <span className={`text-2xl font-bold tabular-nums ${
                                isWeightValid ? 'text-green-600' : 'text-red-600'
                            }`}>
                                {totalWeight}%
                            </span>
                        </div>

                        <div className="mt-4 h-3 overflow-hidden rounded-full bg-slate-200">
                            <div
                                className={`h-full rounded-full transition-all ${
                                    isWeightValid ? 'bg-green-500' : 'bg-blue-600'
                                }`}
                                style={{
                                    width: `${Math.min(totalWeight, 100)}%`,
                                }}
                            />
                        </div>

                        <div className="mt-3 flex items-center gap-2 text-sm">
                            {isWeightValid ? (
                                <>
                                    <CheckCircle2 size={17} className="text-green-600" />
                                    <span className="font-medium text-green-700">
                                        Weightage is valid.
                                    </span>
                                </>
                            ) : (
                                <>
                                    <AlertCircle size={17} className="text-red-600" />
                                    <span className="font-medium text-red-600">
                                        Selected criteria must total exactly 100%.
                                    </span>
                                </>
                            )}
                        </div>
                    </div>
                </section>

                {/* Microphone check */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-orange-50 text-orange-600">
                                <Volume2 size={22} />
                            </div>
                            <div>
                                <h2 className="font-bold text-slate-900">
                                    Voice Configuration Check
                                </h2>
                                <p className="mt-1 text-xs text-slate-500">
                                    Check microphone permission and audio input availability.
                                </p>
                            </div>
                        </div>

                        <button
                            type="button"
                            onClick={testMicrophone}
                            disabled={testingMic}
                            className="inline-flex items-center gap-2 rounded-xl border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {testingMic ? (
                                <LoaderCircle size={17} className="animate-spin" />
                            ) : (
                                <Mic size={17} />
                            )}
                            {testingMic ? 'Testing...' : 'Test Microphone'}
                        </button>
                    </div>

                    <div className={`mt-5 flex items-start gap-3 rounded-xl p-4 ${
                        micStatus.includes('granted and audio input')
                            ? 'bg-green-50 text-green-700'
                            : micStatus === 'Not tested'
                                ? 'bg-slate-50 text-slate-600'
                                : 'bg-amber-50 text-amber-700'
                    }`}>
                        {micStatus.includes('granted and audio input')
                            ? <CheckCircle2 size={19} />
                            : <MicOff size={19} />}
                        <div>
                            <p className="text-sm font-semibold">
                                Microphone Status
                            </p>
                            <p className="mt-1 text-sm">
                                {micStatus}
                            </p>
                        </div>
                    </div>
                </section>

                {/* Save */}
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                        <div>
                            <h2 className="font-bold text-slate-900">
                                Save Interview Configuration
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Save your settings for this job.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={handleSave}
                            disabled={saving || !!error}
                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {saving ? (
                                <>
                                    <LoaderCircle size={18} className="animate-spin" />
                                    Saving...
                                </>
                            ) : (
                                <>
                                    <Save size={18} />
                                    Save Configuration
                                </>
                            )}
                        </button>
                    </div>

                    {saveStatus && (
                        <div
                            role="status"
                            className={`mt-5 flex items-start gap-2 rounded-xl p-4 text-sm font-medium ${
                                saveStatus.includes('successfully')
                                    ? 'bg-green-50 text-green-700'
                                    : saveStatus.includes('No saved')
                                        ? 'bg-blue-50 text-blue-700'
                                        : 'bg-amber-50 text-amber-700'
                            }`}
                        >
                            {saveStatus.includes('successfully')
                                ? <CheckCircle2 size={19} />
                                : <AlertCircle size={19} />}
                            {saveStatus}
                        </div>
                    )}
                </section>
            </div>
        </div>
    )
}

export default InterviewDesigner
