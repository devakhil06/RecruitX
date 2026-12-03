
import { useState } from 'react'

function ResumeUpload() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadStatus, setUploadStatus] = useState('')

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (file.type !== 'application/pdf') {
      alert('Please upload a PDF file.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must be less than 5 MB.')
      event.target.value = ''
      return
    }

    setSelectedFile(file)
    setUploadStatus('')
  }

  const handleUpload = () => {
    if (!selectedFile) {
      alert('Please select a resume first.')
      return
    }

    setUploadStatus('Resume uploaded successfully. Ready for NLP processing.')
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="mx-auto max-w-3xl">
        <h1 className="mb-2 text-3xl font-bold text-gray-800">
          Upload Your Resume
        </h1>

        <p className="mb-8 text-gray-600">
          Upload your resume to help us understand your skills and experience.
        </p>

        <div className="rounded-xl border-2 border-dashed border-gray-300 bg-white p-10 text-center">
          <div className="mb-4 text-5xl">📄</div>

          <h2 className="mb-2 text-xl font-semibold text-gray-800">
            Choose your resume
          </h2>

          <p className="mb-5 text-sm text-gray-500">
            PDF format only (Maximum size: 5 MB)
          </p>

          <label className="inline-block cursor-pointer rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700">
            Browse Files
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
            />
          </label>

          {selectedFile && (
            <div className="mt-6 rounded-lg bg-gray-100 p-4 text-left">
              <p className="font-medium text-gray-800">
                Selected Resume
              </p>
              <p className="mt-1 text-sm text-gray-600">
                {selectedFile.name}
              </p>
              <p className="text-sm text-gray-500">
                {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
              </p>
                          <button
                              onClick={() => {
                                  setSelectedFile(null)
                                  setUploadStatus('')
                              }}
                              className="mt-3 text-sm font-medium text-red-600 hover:text-red-800"
                          >
                              Remove Resume
                          </button>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={!selectedFile}
            className="mt-6 rounded-lg bg-green-600 px-6 py-3 font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            Upload Resume
          </button>

                  {uploadStatus && (
                      <div className="mt-8 rounded-lg border border-green-200 bg-green-50 p-5 text-left">
                          <h3 className="mb-3 text-lg font-semibold text-gray-800">
                              Resume Processing Status
                          </h3>

                          <div className="space-y-3">
                              <p className="text-green-700">
                                  ✓ Resume selected and validated
                              </p>

                              <p className="text-green-700">
                                  ✓ Ready for backend upload
                              </p>

                              <p className="text-gray-500">
                                  ○ NLP extraction pending
                              </p>

                              <p className="text-gray-500">
                                  ○ Candidate profile review pending
                              </p>
                          </div>
                      </div>
                  )}
        </div>
      </div>
    </div>
  )
}

export default ResumeUpload
