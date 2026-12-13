
import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import {
    Mic,
    MicOff,
    CheckCircle2,
    Circle,
    Clock3,
    GraduationCap,
    Volume2,
    ShieldCheck,
    Wifi,
    Lightbulb,
    ArrowRight,
    LoaderCircle,
    AlertCircle,
    ClipboardCheck,
    Target,
    Sparkles,
} from 'lucide-react'
import api from '../../services/api'

function InterviewPreparation() {
    const [micReady, setMicReady] = useState(false)
    const [micTesting, setMicTesting] = useState(false)
    const [audioLevel, setAudioLevel] = useState(0)
    const [consent, setConsent] = useState(false)
    const [startStatus, setStartStatus] = useState('')
    const [micError, setMicError] = useState('')

    const streamRef = useRef<MediaStream | null>(null)
    const audioContextRef = useRef<AudioContext | null>(null)
    const animationRef = useRef<number | null>(null)

    const { jobId } = useParams<{ jobId: string }>()
    const navigate = useNavigate()

    const [interviewConfig, setInterviewConfig] = useState<{
        difficulty: string
        tone: string
        duration: number
        categories: string[]
        criteria: {
            name: string
            weight: number
        }[]
    } | null>(null)

    const [configLoading, setConfigLoading] = useState(true)
    const [configError, setConfigError] = useState('')

    useEffect(() => {
        const fetchInterviewConfig = async () => {
            if (!jobId) {
                setConfigError('Please select a job before starting interview preparation.')
                setConfigLoading(false)
                return
            }

            try {
                setConfigLoading(true)
                setConfigError('')

                const response = await api.get(
                    `/interview-configs/candidate/${jobId}`
                )

                setInterviewConfig(response.data)
            } catch {
                setConfigError(
                    'Unable to load the interview configuration for this job.'
                )
            } finally {
                setConfigLoading(false)
            }
        }

        fetchInterviewConfig()
    }, [jobId])

    const stopMicrophoneTest = () => {
        if (animationRef.current !== null) {
            cancelAnimationFrame(animationRef.current)
            animationRef.current = null
        }

        streamRef.current?.getTracks().forEach((track) => track.stop())
        streamRef.current = null

        if (audioContextRef.current) {
            void audioContextRef.current.close()
            audioContextRef.current = null
        }

        setMicTesting(false)
        setAudioLevel(0)
    }

    useEffect(() => {
        return () => {
            if (animationRef.current !== null) {
                cancelAnimationFrame(animationRef.current)
            }

            streamRef.current?.getTracks().forEach((track) => track.stop())

            if (audioContextRef.current) {
                void audioContextRef.current.close()
            }
        }
    }, [])

    const startMicrophoneTest = async () => {
        try {
            setMicError('')
            setStartStatus('')

            stopMicrophoneTest()
            setMicReady(false)

            if (!navigator.mediaDevices?.getUserMedia) {
                throw new Error('Microphone access is not supported by this browser.')
            }

            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
                video: false,
            })

            streamRef.current = stream

            const audioContext = new AudioContext()
            audioContextRef.current = audioContext

            await audioContext.resume()

            const source = audioContext.createMediaStreamSource(stream)
            const analyser = audioContext.createAnalyser()

            analyser.fftSize = 256
            source.connect(analyser)

            const dataArray = new Uint8Array(analyser.frequencyBinCount)

            setMicReady(true)
            setMicTesting(true)

            const updateAudioLevel = () => {
                analyser.getByteTimeDomainData(dataArray)

                let sum = 0

                for (const value of dataArray) {
                    const normalized = (value - 128) / 128
                    sum += normalized * normalized
                }

                const rms = Math.sqrt(sum / dataArray.length)
                const level = Math.min(100, Math.round(rms * 300))

                setAudioLevel(level)

                animationRef.current = requestAnimationFrame(updateAudioLevel)
            }

            updateAudioLevel()
        } catch (error) {
            stopMicrophoneTest()
            setMicReady(false)

            const message =
                error instanceof Error ? error.message : 'Unable to access microphone.'

            setMicError(
                message.includes('Permission denied') ||
                message.includes('NotAllowedError')
                    ? 'Microphone permission denied. Please allow microphone access in your browser.'
                    : message
            )
        }
    }

    const handleStart = () => {
        if (!micReady) {
            setStartStatus('Please test your microphone before continuing.')
            return
        }

        if (!consent) {
            setStartStatus('Please provide recording consent before continuing.')
            return
        }

        stopMicrophoneTest()
        navigate(`/candidate/interview-room/${jobId}`)
    }

    return (
        <div className="mx-auto max-w-5xl space-y-7">

            {/* Page heading */}
            <div>
                <div className="flex items-center gap-2 text-sm font-medium text-blue-600">
                    <Sparkles size={16} />
                    Before you begin
                </div>

                <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
                    Interview Preparation
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500 sm:text-base">
                    Take a moment to prepare your environment, check your microphone
                    and review your interview settings before starting.
                </p>
            </div>

            {/* Configuration loading */}
            {configLoading && (
                <div className="flex items-center gap-3 rounded-2xl border border-blue-100 bg-blue-50 p-5 text-blue-700">
                    <LoaderCircle size={21} className="animate-spin" />
                    <div>
                        <p className="font-semibold">Loading interview configuration</p>
                        <p className="mt-1 text-sm">
                            Please wait while we retrieve your interview settings.
                        </p>
                    </div>
                </div>
            )}

            {/* Configuration error */}
            {!configLoading && configError && (
                <div className="rounded-2xl border border-red-200 bg-red-50 p-5">
                    <div className="flex items-start gap-3">
                        <AlertCircle className="mt-0.5 text-red-600" size={22} />
                        <div>
                            <h2 className="font-semibold text-red-800">
                                Configuration unavailable
                            </h2>
                            <p className="mt-1 text-sm text-red-700">
                                {configError}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Interview configuration */}
            {interviewConfig && (
                <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
                    <div className="border-b border-slate-100 p-5 sm:p-6">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50">
                                <ClipboardCheck className="text-blue-600" size={23} />
                            </div>

                            <div>
                                <h2 className="text-lg font-bold text-slate-900">
                                    Your Interview Configuration
                                </h2>
                                <p className="mt-1 text-sm text-slate-500">
                                    Settings configured for your selected role.
                                </p>
                            </div>
                        </div>
                    </div>

                    <div className="grid grid-cols-1 gap-4 p-5 sm:grid-cols-3 sm:p-6">
                        <div className="rounded-xl bg-blue-50 p-4">
                            <Target className="mb-3 text-blue-600" size={22} />
                            <p className="text-xs font-medium text-slate-500">
                                Difficulty
                            </p>
                            <p className="mt-1 font-semibold text-slate-900">
                                {interviewConfig.difficulty}
                            </p>
                        </div>

                        <div className="rounded-xl bg-purple-50 p-4">
                            <GraduationCap className="mb-3 text-purple-600" size={22} />
                            <p className="text-xs font-medium text-slate-500">
                                Interview Tone
                            </p>
                            <p className="mt-1 font-semibold text-slate-900">
                                {interviewConfig.tone}
                            </p>
                        </div>

                        <div className="rounded-xl bg-green-50 p-4">
                            <Clock3 className="mb-3 text-green-600" size={22} />
                            <p className="text-xs font-medium text-slate-500">
                                Duration
                            </p>
                            <p className="mt-1 font-semibold text-slate-900">
                                {interviewConfig.duration} minutes
                            </p>
                        </div>
                    </div>

                    <div className="grid gap-7 border-t border-slate-100 p-5 sm:grid-cols-2 sm:p-6">
                        <div>
                            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                                <ClipboardCheck size={18} className="text-blue-600" />
                                Question Categories
                            </h3>

                            <div className="flex flex-wrap gap-2">
                                {interviewConfig.categories.map((category) => (
                                    <span
                                        key={category}
                                        className="rounded-full bg-blue-50 px-3 py-1.5 text-xs font-medium text-blue-700"
                                    >
                                        {category}
                                    </span>
                                ))}
                            </div>
                        </div>

                        <div>
                            <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-slate-800">
                                <Target size={18} className="text-purple-600" />
                                Evaluation Weightage
                            </h3>

                            <div className="space-y-3">
                                {interviewConfig.criteria.map((criterion) => (
                                    <div key={criterion.name}>
                                        <div className="mb-1.5 flex justify-between gap-3 text-sm">
                                            <span className="text-slate-600">
                                                {criterion.name}
                                            </span>
                                            <span className="font-semibold text-slate-800">
                                                {criterion.weight}%
                                            </span>
                                        </div>

                                        <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                                            <div
                                                className="h-full rounded-full bg-blue-500"
                                                style={{
                                                    width: `${Math.min(
                                                        100,
                                                        Math.max(0, criterion.weight)
                                                    )}%`,
                                                }}
                                            />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>
            )}

            {/* Microphone test */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                    <div className="flex items-center gap-3">
                        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50">
                            <Mic className="text-blue-600" size={24} />
                        </div>

                        <div>
                            <h2 className="text-lg font-bold text-slate-900">
                                Microphone Readiness
                            </h2>
                            <p className="mt-1 text-sm text-slate-500">
                                Check whether your voice can be detected.
                            </p>
                        </div>
                    </div>

                    <span className={`inline-flex items-center gap-2 self-start rounded-full px-3 py-1.5 text-xs font-semibold ${
                        micReady
                            ? 'bg-green-50 text-green-700'
                            : 'bg-amber-50 text-amber-700'
                    }`}>
                        {micReady ? <CheckCircle2 size={15} /> : <Circle size={15} />}
                        {micReady ? 'Microphone ready' : 'Not tested'}
                    </span>
                </div>

                <div className="mt-6 rounded-xl bg-slate-50 p-5">
                    <div className="flex flex-col items-center text-center">
                        <div className={`flex h-16 w-16 items-center justify-center rounded-2xl ${
                            micTesting ? 'bg-green-100' : 'bg-white'
                        }`}>
                            {micTesting ? (
                                <Volume2 className="text-green-600" size={30} />
                            ) : (
                                <MicOff className="text-slate-400" size={30} />
                            )}
                        </div>

                        <h3 className="mt-4 font-semibold text-slate-800">
                            {micTesting
                                ? 'Listening to your microphone'
                                : 'Test your microphone'}
                        </h3>

                        <p className="mt-1 max-w-md text-sm leading-6 text-slate-500">
                            Speak normally after starting the test. The audio indicator
                            should move when your voice is detected.
                        </p>

                        <button
                            type="button"
                            onClick={
                                micTesting
                                    ? stopMicrophoneTest
                                    : startMicrophoneTest
                            }
                            className={`mt-5 inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold text-white transition ${
                                micTesting
                                    ? 'bg-red-600 hover:bg-red-700'
                                    : 'bg-blue-600 hover:bg-blue-700'
                            }`}
                        >
                            {micTesting ? <MicOff size={17} /> : <Mic size={17} />}
                            {micTesting ? 'Stop Microphone Test' : 'Test Microphone'}
                        </button>
                    </div>

                    <div className="mt-7">
                        <div className="mb-2 flex items-center justify-between">
                            <span className="text-sm font-medium text-slate-700">
                                Audio Level
                            </span>
                            <span className="text-sm font-semibold text-slate-600">
                                {audioLevel}%
                            </span>
                        </div>

                        <div className="h-3 overflow-hidden rounded-full bg-slate-200">
                            <div
                                className="h-full rounded-full bg-green-500 transition-all duration-100"
                                style={{ width: `${audioLevel}%` }}
                            />
                        </div>
                    </div>
                </div>

                {micReady && (
                    <div className="mt-4 flex items-start gap-3 rounded-xl border border-green-100 bg-green-50 p-4">
                        <CheckCircle2 className="mt-0.5 shrink-0 text-green-600" size={20} />
                        <div>
                            <p className="text-sm font-semibold text-green-800">
                                Microphone permission granted
                            </p>
                            <p className="mt-1 text-xs text-green-700">
                                Your microphone is ready for the interview.
                            </p>
                        </div>
                    </div>
                )}

                {micError && (
                    <div className="mt-4 flex items-start gap-3 rounded-xl border border-red-100 bg-red-50 p-4">
                        <AlertCircle className="mt-0.5 shrink-0 text-red-600" size={20} />
                        <p className="text-sm leading-6 text-red-700">
                            {micError}
                        </p>
                    </div>
                )}
            </section>

            {/* Instructions */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50">
                        <Lightbulb className="text-amber-600" size={23} />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Before You Start
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            A few simple tips for a smooth interview.
                        </p>
                    </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="flex items-start gap-3">
                        <CheckCircle2 className="mt-0.5 shrink-0 text-green-600" size={19} />
                        <div>
                            <p className="text-sm font-semibold text-slate-800">
                                Choose a quiet place
                            </p>
                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Reduce background noise and distractions.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <Wifi className="mt-0.5 shrink-0 text-blue-600" size={19} />
                        <div>
                            <p className="text-sm font-semibold text-slate-800">
                                Check your internet
                            </p>
                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Keep a stable internet connection.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <GraduationCap className="mt-0.5 shrink-0 text-purple-600" size={19} />
                        <div>
                            <p className="text-sm font-semibold text-slate-800">
                                Keep your details ready
                            </p>
                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Review your resume and project details.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3">
                        <ShieldCheck className="mt-0.5 shrink-0 text-green-600" size={19} />
                        <div>
                            <p className="text-sm font-semibold text-slate-800">
                                Answer honestly
                            </p>
                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Listen carefully and explain your answers clearly.
                            </p>
                        </div>
                    </div>
                </div>

                <div className="mt-5 rounded-xl bg-amber-50 p-4">
                    <p className="text-sm leading-6 text-amber-800">
                        <strong>Remember:</strong> Do not refresh or close the interview
                        window while your interview is in progress.
                    </p>
                </div>
            </section>

            {/* Consent */}
            <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                <div className="flex items-center gap-3">
                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-green-50">
                        <ShieldCheck className="text-green-600" size={23} />
                    </div>

                    <div>
                        <h2 className="text-lg font-bold text-slate-900">
                            Recording Consent
                        </h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Please review and confirm before continuing.
                        </p>
                    </div>
                </div>

                <label className="mt-5 flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4 transition hover:bg-slate-50">
                    <input
                        type="checkbox"
                        checked={consent}
                        onChange={(event) => {
                            setConsent(event.target.checked)
                            setStartStatus('')
                        }}
                        className="mt-1 h-5 w-5 shrink-0 accent-blue-600"
                    />

                    <span className="text-sm leading-6 text-slate-600">
                        I understand that my interview may be recorded and processed
                        for candidate evaluation, according to the platform's privacy
                        policy.
                    </span>
                </label>
            </section>

            {/* Start section */}
            <section className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm sm:p-8">
                <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
                    <div>
                        <h2 className="text-xl font-bold">
                            Ready for your interview?
                        </h2>
                        <p className="mt-2 max-w-lg text-sm leading-6 text-slate-300">
                            Complete the microphone test and recording consent
                            to continue to your interview room.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={handleStart}
                        disabled={configLoading || !interviewConfig}
                        className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 text-sm font-semibold text-white transition hover:bg-blue-500 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        Complete Preparation
                        <ArrowRight size={18} />
                    </button>
                </div>

                {startStatus && (
                    <div className="mt-5 flex items-start gap-3 rounded-xl border border-blue-400/30 bg-blue-500/10 p-4">
                        <AlertCircle className="mt-0.5 shrink-0 text-blue-300" size={19} />
                        <p className="text-sm text-blue-100">
                            {startStatus}
                        </p>
                    </div>
                )}

                <div className="mt-6 flex flex-wrap gap-4 border-t border-slate-700 pt-5 text-xs text-slate-400">
                    <span className="flex items-center gap-2">
                        {micReady
                            ? <CheckCircle2 size={15} className="text-green-400" />
                            : <Circle size={15} />
                        }
                        Microphone
                    </span>

                    <span className="flex items-center gap-2">
                        {consent
                            ? <CheckCircle2 size={15} className="text-green-400" />
                            : <Circle size={15} />
                        }
                        Recording consent
                    </span>

                    <span className="flex items-center gap-2">
                        {interviewConfig
                            ? <CheckCircle2 size={15} className="text-green-400" />
                            : <Circle size={15} />
                        }
                        Interview settings
                    </span>
                </div>
            </section>
        </div>
    )
}

export default InterviewPreparation
