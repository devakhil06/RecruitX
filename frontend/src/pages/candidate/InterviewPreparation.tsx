import { useState, useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import api from '../../services/api'

function InterviewPreparation() {
  const [cameraReady, setCameraReady] = useState(false)
  const [micReady, setMicReady] = useState(false)
  const [consent, setConsent] = useState(false)
  const [startStatus, setStartStatus] = useState('')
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
      } catch (error: unknown) {
        setConfigError(
          'Unable to load the interview configuration for this job.'
        )
      } finally {
        setConfigLoading(false)
      }
    }

    fetchInterviewConfig()
  }, [jobId])

  const handleStart = () => {
    if (!cameraReady || !micReady) {
      setStartStatus('Please confirm camera and microphone readiness.')
      return
    }

    if (!consent) {
      setStartStatus('Please provide recording consent before continuing.')
      return
    }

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
                <p className="font-semibold">{interviewConfig.duration} minutes</p>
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
              Device Readiness
            </h2>

            <div className="space-y-4">
              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={cameraReady}
                  onChange={(event) => {
                    setCameraReady(event.target.checked)
                    setStartStatus('')
                  }}
                  className="h-5 w-5"
                />
                <span className="text-gray-700">
                  My camera is working and positioned correctly.
                </span>
              </label>

              <label className="flex items-center gap-3">
                <input
                  type="checkbox"
                  checked={micReady}
                  onChange={(event) => {
                    setMicReady(event.target.checked)
                    setStartStatus('')
                  }}
                  className="h-5 w-5"
                />
                <span className="text-gray-700">
                  My microphone is working and my voice is clear.
                </span>
              </label>
            </div>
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
            className="w-full rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white hover:bg-blue-700"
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
