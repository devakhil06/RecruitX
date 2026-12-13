
import { useState, useEffect, useRef } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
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
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-2 text-3xl font-bold text-blue-700">
          Interview Preparation
        </h1>

        <p className="mb-8 text-gray-600">
          Complete these checks before starting your AI interview.
        </p>

        {configLoading && (
          <div className="mb-6 rounded-lg bg-blue-50 p-4 text-blue-700">
            Loading interview configuration...
          </div>
        )}

        {configError && (
          <div className="mb-6 rounded-lg bg-red-50 p-4 text-red-700">
            {configError}
          </div>
        )}

        {interviewConfig && (
          <div className="mb-6 rounded-xl border border-blue-200 bg-white p-6">
            <h2 className="mb-4 text-xl font-semibold text-gray-800">
              Your Interview Configuration
            </h2>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <p className="text-sm text-gray-500">Difficulty</p>
                <p className="font-semibold">{interviewConfig.difficulty}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Tone</p>
                <p className="font-semibold">{interviewConfig.tone}</p>
              </div>

              <div>
                <p className="text-sm text-gray-500">Duration</p>
                <p className="font-semibold">
                  {interviewConfig.duration} minutes
                </p>
              </div>
            </div>

            <h3 className="mb-2 mt-5 font-semibold text-gray-800">
              Question Categories
            </h3>

            <ul className="list-disc space-y-1 pl-5 text-gray-600">
              {interviewConfig.categories.map((category) => (
                <li key={category}>{category}</li>
              ))}
            </ul>

            <h3 className="mb-2 mt-5 font-semibold text-gray-800">
              Evaluation Weightage
            </h3>

            <div className="space-y-2">
              {interviewConfig.criteria.map((criterion) => (
                <div
                  key={criterion.name}
                  className="flex justify-between text-sm text-gray-700"
                >
                  <span>{criterion.name}</span>
                  <span className="font-semibold">{criterion.weight}%</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="space-y-6 rounded-xl border border-gray-200 bg-white p-8">
          <section>
            <h2 className="mb-4 text-xl font-semibold text-gray-800">
              Microphone Readiness
            </h2>

            <p className="mb-4 text-gray-600">
              Test your microphone and speak normally. The audio indicator
              should move when your voice is detected.
            </p>

            <button
              type="button"
              onClick={
                micTesting
                  ? stopMicrophoneTest
                  : startMicrophoneTest
              }
              className="rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700"
            >
              {micTesting ? 'Stop Microphone Test' : 'Test Microphone'}
            </button>

            <div className="mt-5">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-medium text-gray-700">
                  Audio Level
                </span>

                <span className="text-sm font-semibold text-gray-600">
                  {audioLevel}%
                </span>
              </div>

              <div className="h-3 overflow-hidden rounded-full bg-gray-200">
                <div
                  className="h-full rounded-full bg-green-500 transition-all duration-100"
                  style={{ width: `${audioLevel}%` }}
                />
              </div>
            </div>

            {micReady && (
              <p className="mt-4 rounded-lg bg-green-50 p-3 text-sm font-medium text-green-700">
                Microphone permission granted. Your microphone is ready.
              </p>
            )}

            {micError && (
              <p className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">
                {micError}
              </p>
            )}
          </section>

          <section className="border-t border-gray-100 pt-6">
            <h2 className="mb-3 text-xl font-semibold text-gray-800">
              Interview Instructions
            </h2>

            <ul className="list-disc space-y-2 pl-5 text-gray-600">
              <li>Choose a quiet place with good lighting.</li>
              <li>Keep a stable internet connection.</li>
              <li>Keep your resume and project details ready.</li>
              <li>Answer questions clearly and honestly.</li>
              <li>Do not refresh or close the interview window.</li>
            </ul>
          </section>

          <section className="border-t border-gray-100 pt-6">
            <h2 className="mb-3 text-xl font-semibold text-gray-800">
              Recording Consent
            </h2>

            <label className="flex items-start gap-3 text-gray-700">
              <input
                type="checkbox"
                checked={consent}
                onChange={(event) => {
                  setConsent(event.target.checked)
                  setStartStatus('')
                }}
                className="mt-1 h-5 w-5"
              />

              <span>
                I understand that my interview may be recorded and processed
                for candidate evaluation, according to the platform's privacy
                policy.
              </span>
            </label>
          </section>

          <button
            type="button"
            onClick={handleStart}
            disabled={configLoading || !interviewConfig}
            className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            Complete Preparation
          </button>

          {startStatus && (
            <p className="rounded-lg bg-blue-50 p-4 text-sm font-medium text-blue-700">
              {startStatus}
            </p>
          )}
        </div>
      </div>
    </div>
  )
}

export default InterviewPreparation
