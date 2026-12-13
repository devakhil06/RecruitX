
import { useEffect, useState } from 'react'
import { useParams } from 'react-router-dom'
import api from '../../services/api'
import {
    LiveKitRoom,
    RoomAudioRenderer,
} from '@livekit/components-react'
import '@livekit/components-styles'

import interviewService from '../../services/interviewService'

function InterviewRoom() {
    const { jobId } = useParams<{ jobId: string }>()

    const [callStatus, setCallStatus] = useState<'Connected' | 'Active' | 'Closed'>('Closed')
    const [serverUrl, setServerUrl] = useState('')
    const [token, setToken] = useState('')
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState('')
    const [elapsedSeconds, setElapsedSeconds] = useState(0)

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
        try {
            setLoading(true)
            setError('')

            if (!jobId) {
                setError('No selected job found. Please select a job first.')
                return
            }

            await api.get(`/interview-configs/candidate/${jobId}`)

            const roomName = `recruitx-interview-${jobId}-${Date.now()}`

            const response = await interviewService.getInterviewToken(
                roomName,
                Number(jobId)
            )

            setElapsedSeconds(0)
            setServerUrl(response.server_url)
            setToken(response.token)
        } catch {
            setError('Unable to connect to the interview. Please try again.')
        } finally {
            setLoading(false)
        }
    }

    const leaveInterview = () => {
        setToken('')
        setServerUrl('')
        setCallStatus('Closed')
        setElapsedSeconds(0)
    }

    const startActiveInterview = () => {
        setElapsedSeconds(0)
        setCallStatus('Active')
    }

    if (token && serverUrl) {
        return (
            <div className="min-h-screen bg-gray-950 p-4 text-white">
                <div className="mx-auto max-w-6xl">

                    <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
                        <div>
                            <h1 className="text-2xl font-bold">
                                RecruitX AI Interview
                            </h1>
                            <p className="mt-1 text-sm text-gray-400">
                                Candidate interview session
                            </p>
                        </div>

                        <div className="rounded-lg bg-gray-800 px-4 py-2">
                            <p className="text-xs text-gray-400">
                                Session Duration
                            </p>
                            <p className="text-xl font-semibold tabular-nums">
                                {formatTime(elapsedSeconds)}
                            </p>
                        </div>
                    </div>

                    <LiveKitRoom
                        serverUrl={serverUrl}
                        token={token}
                        connect={true}
                        audio={true}
                        video={false}
                        onDisconnected={leaveInterview}
                        onConnected={() => setCallStatus('Connected')}
                        className="min-h-[70vh] overflow-hidden rounded-xl bg-gray-900"
                    >
                        <div className="flex min-h-[70vh] flex-col items-center justify-center gap-6 p-6">

                            <RoomAudioRenderer />

                            <div className="w-full max-w-xl rounded-xl border border-gray-700 bg-gray-800 p-6">
                                <h2 className="mb-4 text-lg font-semibold">
                                    Interview Session
                                </h2>

                                <div className="flex items-center justify-between border-b border-gray-700 py-3">
                                    <span className="text-gray-300">
                                        LiveKit Connection
                                    </span>
                                    <span className="font-semibold text-green-400">
                                        Connected
                                    </span>
                                </div>

                                <div className="flex items-center justify-between border-b border-gray-700 py-3">
                                    <span className="text-gray-300">
                                        Session Status
                                    </span>
                                    <span className="font-semibold">
                                        {callStatus}
                                    </span>
                                </div>

                                <div className="flex items-center justify-between py-3">
                                    <span className="text-gray-300">
                                        AI Interviewer
                                    </span>
                                    <span className="text-sm text-yellow-400">
                                        Awaiting agent integration
                                    </span>
                                </div>
                            </div>

                            {callStatus === 'Connected' && (
                                <button
                                    type="button"
                                    onClick={startActiveInterview}
                                    className="rounded-lg bg-green-600 px-8 py-3 font-semibold hover:bg-green-700"
                                >
                                    Start Interview
                                </button>
                            )}

                            {callStatus === 'Active' && (
                                <p className="text-center text-green-400">
                                    Your interview session is active.
                                    Waiting for AI interviewer integration.
                                </p>
                            )}

                            <button
                                type="button"
                                onClick={leaveInterview}
                                className="rounded-lg bg-red-600 px-6 py-2 font-semibold hover:bg-red-700"
                            >
                                Leave Interview
                            </button>
                        </div>
                    </LiveKitRoom>
                </div>
            </div>
        )
    }

    return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6">
            <div className="w-full max-w-lg rounded-xl border border-gray-200 bg-white p-8 text-center shadow-sm">
                <h1 className="mb-3 text-2xl font-bold text-blue-700">
                    AI Interview Room
                </h1>

                <p className="mb-6 text-gray-600">
                    Start your interview when you are ready.
                    Allow microphone access when your browser asks.
                </p>

                {error && (
                    <p className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                        {error}
                    </p>
                )}

                <button
                    type="button"
                    onClick={startInterview}
                    disabled={loading}
                    className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading ? 'Connecting...' : 'Join Interview'}
                </button>
            </div>
        </div>
    )
}

export default InterviewRoom
