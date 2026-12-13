import { useState } from 'react'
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
    }

    const startActiveInterview = () => {
        setCallStatus('Active')
    }

    if (token && serverUrl) {
        return (
            <div className="min-h-screen bg-gray-950 p-4 text-white">
                <div className="mx-auto max-w-6xl">
                    <h1 className="mb-4 text-2xl font-bold">
                        RecruitX AI Interview
                    </h1>

                    <LiveKitRoom
                        serverUrl={serverUrl}
                        token={token}
                        connect={true}
                        audio={true}
                        video={false}
                        onDisconnected={leaveInterview}
                        onConnected={() => setCallStatus('Connected')}
                        className="min-h-[75vh] overflow-hidden rounded-xl"
                    >
                        <div className="flex flex-col items-center gap-4 p-6">
                            <RoomAudioRenderer />

                            <p className="text-lg font-semibold">
                                Interview Status: {callStatus}
                            </p>

                            {callStatus === 'Connected' && (
                                <button
                                    type="button"
                                    onClick={startActiveInterview}
                                    className="rounded-lg bg-green-600 px-6 py-2 font-semibold text-white hover:bg-green-700"
                                >
                                    Start Interview
                                </button>
                            )}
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
                    Start your interview when you are ready. Allow microphone 
                    access when your browser asks.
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
