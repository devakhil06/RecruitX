
import { useState } from 'react'

function InterviewPreparation() {
  const [cameraReady, setCameraReady] = useState(false)
  const [micReady, setMicReady] = useState(false)
  const [consent, setConsent] = useState(false)
  const [startStatus, setStartStatus] = useState('')

  const handleStart = () => {
    if (!cameraReady || !micReady) {
      setStartStatus('Please confirm camera and microphone readiness.')
      return
    }

    if (!consent) {
      setStartStatus('Please provide recording consent before continuing.')
      return
    }

    setStartStatus('You are ready for the AI interview!')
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
