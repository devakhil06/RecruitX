
import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import {
    LiveKitRoom,
    RoomAudioRenderer,
} from '@livekit/components-react'
import '@livekit/components-styles'

import {
    Mic,
    Clock3,
    Wifi,
    Bot,
    Headphones,
    ShieldCheck,
    ArrowRight,
    LoaderCircle,
    AlertCircle,
    PhoneOff,
    CheckCircle2,
    Sparkles,
} from 'lucide-react'

import interviewService from '../../services/interviewService'

type CallStatus = 'Connected' | 'Active' | 'Closed'

function InterviewRoom() {
    const { jobId } = useParams<{ jobId: string }>()

    const [callStatus, setCallStatus] = useState<CallStatus>('Closed')
    const [serverUrl, setServerUrl] = useState('')
    const [token, setToken] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [elapsedSeconds, setElapsedSeconds] = useState(0)

    const intentionalLeaveRef = useRef(false)

    useEffect(() => {
        if (callStatus !== 'Active') return

        const timer = window.setInterval(() => {
            setElapsedSeconds(previous => previous + 1)
        }, 1000)

        return () => window.clearInterval(timer)
    }, [callStatus])

    const formatTime = (seconds: number) => {
        const minutes = Math.floor(seconds / 60)
        const remainingSeconds = seconds % 60

        return `${String(minutes).padStart(2, '0')}:${String(remainingSeconds).padStart(2, '0')}`
    }

    const startInterview = async () => {
        if (!jobId || !Number.isInteger(Number(jobId)) || Number(jobId) <= 0) {
            setError('Invalid job selection. Please select a valid job first.')
            return
        }

        try {
            setLoading(true)
            setError('')

            const roomName = `recruitx-interview-${jobId}-${Date.now()}`

            const response = await interviewService.getInterviewToken(
                roomName,
                Number(jobId)
            )

            intentionalLeaveRef.current = false
            setElapsedSeconds(0)
            setCallStatus('Closed')
            setServerUrl(response.server_url)
            setToken(response.token)
        } catch (err: unknown) {
            let message = 'Unable to connect to the interview. Please try again.'

            if (typeof err === 'object' && err !== null && 'response' in err) {
                const apiError = err as {
                    response?: {
                        data?: {
                            detail?: string
                        }
                    }
                }

                message = apiError.response?.data?.detail || message
            }

            setError(message)
        } finally {
            setLoading(false)
        }
    }

    const leaveInterview = () => {
        intentionalLeaveRef.current = true
        setToken('')
        setServerUrl('')
        setCallStatus('Closed')
        setElapsedSeconds(0)
    }

    const handleRoomDisconnected = () => {
        setToken('')
        setServerUrl('')
        setCallStatus('Closed')
        setElapsedSeconds(0)

        if (intentionalLeaveRef.current) {
            intentionalLeaveRef.current = false
            return
        }

        setError(
            'Your interview connection was interrupted. Please reconnect to continue.'
        )
    }

    const startActiveInterview = () => {
        if (callStatus !== 'Connected') return

        setElapsedSeconds(0)
        setCallStatus('Active')
    }

    // Connected interview workspace
    if (token && serverUrl) {
        return (
            <div className="min-h-screen bg-slate-950 p-4 text-white sm:p-6">
                <div className="mx-auto max-w-6xl space-y-6">

                    {/* Header */}
                    <header className="flex flex-wrap items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-600">
                                <Sparkles size={23} />
                            </div>

                            <div>
                                <h1 className="text-xl font-bold">
                                    RecruitX Interview
                                </h1>
                                <p className="mt-1 text-xs text-slate-400">
                                    Your interview session
                                </p>
                            </div>
                        </div>

                        <div className="flex items-center gap-3 rounded-xl border border-slate-700 bg-slate-900 px-4 py-3">
                            <Clock3 className="text-blue-400" size={20} />
                            <div>
                                <p className="text-xs text-slate-400">
                                    Session Duration
                                </p>
                                <p className="font-semibold tabular-nums">
                                    {formatTime(elapsedSeconds)}
                                </p>
                            </div>
                        </div>
                    </header>

                    <LiveKitRoom
                        serverUrl={serverUrl}
                        token={token}
                        connect={true}
                        audio={true}
                        video={false}
                        onDisconnected={handleRoomDisconnected}
                        onConnected={() => {
                            setError('')
                            setCallStatus('Connected')
                        }}
                        className="min-h-[70vh] overflow-hidden rounded-2xl border border-slate-700 bg-slate-900"
                    >
                        <RoomAudioRenderer />

                        <div className="flex min-h-[70vh] flex-col items-center justify-center p-5 sm:p-8">

                            {/* Main interview icon */}
                            <div className="flex h-24 w-24 items-center justify-center rounded-3xl bg-blue-500/15 ring-1 ring-blue-400/30">
                                <Bot size={48} className="text-blue-400" />
                            </div>

                            <h2 className="mt-6 text-2xl font-bold">
                                Interview Session
                            </h2>

                            <p className="mt-2 max-w-md text-center text-sm leading-6 text-slate-400">
                                Your interview room is connected. Keep your microphone
                                enabled and speak clearly during your session.
                            </p>

                            {/* Status cards */}
                            <div className="mt-8 grid w-full max-w-2xl gap-4 sm:grid-cols-2">
                                <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-green-500/10">
                                            <Wifi className="text-green-400" size={21} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-400">
                                                LiveKit Connection
                                            </p>
                                            <p className="mt-1 font-semibold text-green-400">
                                                Connected
                                            </p>
                                        </div>
                                    </div>
                                </div>

                                <div className="rounded-xl border border-slate-700 bg-slate-800 p-5">
                                    <div className="flex items-center gap-3">
                                        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-500/10">
                                            <Clock3 className="text-blue-400" size={21} />
                                        </div>
                                        <div>
                                            <p className="text-xs text-slate-400">
                                                Session Status
                                            </p>
                                            <p className="mt-1 font-semibold text-white">
                                                {callStatus}
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* AI integration status */}
                            <div className="mt-5 w-full max-w-2xl rounded-xl border border-amber-500/20 bg-amber-500/5 p-5">
                                <div className="flex items-start gap-3">
                                    <Bot className="mt-0.5 text-amber-400" size={22} />
                                    <div>
                                        <p className="font-semibold text-amber-300">
                                            AI Interviewer
                                        </p>
                                        <p className="mt-1 text-sm text-slate-400">
                                            Awaiting agent integration from Track 1.
                                        </p>
                                    </div>
                                </div>
                            </div>

                            {/* Controls */}
                            <div className="mt-8 flex w-full max-w-2xl flex-col items-center gap-4">
                                {callStatus === 'Connected' && (
                                    <button
                                        type="button"
                                        onClick={startActiveInterview}
                                        className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-green-600 px-7 py-3.5 font-semibold text-white transition hover:bg-green-700 sm:w-auto"
                                    >
                                        <CheckCircle2 size={19} />
                                        Start Interview
                                    </button>
                                )}

                                {callStatus === 'Active' && (
                                    <div className="w-full rounded-xl border border-green-500/20 bg-green-500/10 p-4 text-center">
                                        <p className="font-semibold text-green-400">
                                            Interview session is active
                                        </p>
                                        <p className="mt-1 text-sm text-slate-400">
                                            Waiting for AI interviewer integration.
                                        </p>
                                    </div>
                                )}

                                <button
                                    type="button"
                                    onClick={leaveInterview}
                                    className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-red-600 px-7 py-3 font-semibold text-white transition hover:bg-red-700 sm:w-auto"
                                >
                                    <PhoneOff size={18} />
                                    Leave Interview
                                </button>
                            </div>
                        </div>
                    </LiveKitRoom>
                </div>
            </div>
        )
    }

    // Before joining
    return (
        <div className="mx-auto flex min-h-[75vh] max-w-3xl items-center justify-center">
            <div className="w-full rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-10">

                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-50">
                    <Headphones className="text-blue-600" size={32} />
                </div>

                <div className="mt-6 text-center">
                    <div className="flex items-center justify-center gap-2 text-sm font-medium text-blue-600">
                        <Sparkles size={16} />
                        You're almost ready
                    </div>

                    <h1 className="mt-3 text-2xl font-bold text-slate-900 sm:text-3xl">
                        Welcome to Your Interview
                    </h1>

                    <p className="mx-auto mt-3 max-w-lg text-sm leading-6 text-slate-500">
                        Join your interview room when you're ready. Make sure your
                        microphone is working and you have a stable internet connection.
                    </p>
                </div>

                {/* Preparation reminders */}
                <div className="mt-8 space-y-4">
                    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
                        <Mic className="mt-0.5 text-blue-600" size={21} />
                        <div>
                            <p className="text-sm font-semibold text-slate-800">
                                Microphone access
                            </p>
                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Your browser may ask for microphone permission when
                                connecting to the interview.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
                        <Wifi className="mt-0.5 text-green-600" size={21} />
                        <div>
                            <p className="text-sm font-semibold text-slate-800">
                                Stable connection
                            </p>
                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Keep your internet connection stable throughout the session.
                            </p>
                        </div>
                    </div>

                    <div className="flex items-start gap-3 rounded-xl bg-slate-50 p-4">
                        <ShieldCheck className="mt-0.5 text-purple-600" size={21} />
                        <div>
                            <p className="text-sm font-semibold text-slate-800">
                                Quiet environment
                            </p>
                            <p className="mt-1 text-xs leading-5 text-slate-500">
                                Find a comfortable place with minimal background noise.
                            </p>
                        </div>
                    </div>
                </div>

                {/* Connection error */}
                {error && (
                    <div
                        role="alert"
                        className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
                    >
                        <AlertCircle className="mt-0.5 shrink-0 text-red-600" size={20} />
                        <p className="text-sm leading-6 text-red-700">
                            {error}
                        </p>
                    </div>
                )}

                {/* Join */}
                <button
                    type="button"
                    onClick={startInterview}
                    disabled={loading}
                    className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3.5 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading ? (
                        <>
                            <LoaderCircle size={19} className="animate-spin" />
                            Connecting to Interview...
                        </>
                    ) : (
                        <>
                            Join Interview
                            <ArrowRight size={19} />
                        </>
                    )}
                </button>

                <p className="mt-4 text-center text-xs leading-5 text-slate-400">
                    Your interview room will connect through LiveKit audio.
                </p>
            </div>
        </div>
    )
}

export default InterviewRoom
