
import { useEffect, useState, type ChangeEvent } from 'react'
import axios from 'axios'
import api from '../../services/api'

interface Resume {
  id: number
  filename: string
  uploaded_at: string
  content_type: string
}

function ResumeUpload() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploadStatus, setUploadStatus] = useState('')
  const [uploadError, setUploadError] = useState('')
  const [isUploading, setIsUploading] = useState(false)

  const [currentResume, setCurrentResume] = useState<Resume | null>(null)
  const [isLoadingResume, setIsLoadingResume] = useState(true)
  const [resumeError, setResumeError] = useState('')

  const fetchMyResume = async () => {
    try {
      setIsLoadingResume(true)
      setResumeError('')

      const response = await api.get('/resumes/my-resume')
      setCurrentResume(response.data)
    } catch (error) {
      if (axios.isAxiosError(error)) {
        if (error.response?.status === 404) {
          setCurrentResume(null)
        } else {
          setResumeError('Unable to load your uploaded resume.')
        }
      } else {
        setResumeError('Something went wrong while loading your resume.')
      }
    } finally {
      setIsLoadingResume(false)
    }
  }

  useEffect(() => {
    fetchMyResume()
  }, [])

  const handleDownload = async () => {
    try {
      const response = await api.get('/resumes/download', {
        responseType: 'blob',
      })

      const blobUrl = window.URL.createObjectURL(
        new Blob([response.data], { type: 'application/pdf' })
      )

      const link = document.createElement('a')
      link.href = blobUrl
      link.download = currentResume?.filename || 'resume.pdf'

      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      window.URL.revokeObjectURL(blobUrl)
    } catch {
      setResumeError('Unable to download your resume. Please try again.')
    }
  }

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]

    if (!file) return

    if (
      file.type !== 'application/pdf' ||
      !file.name.toLowerCase().endsWith('.pdf')
    ) {
      alert('Please upload a valid PDF file.')
      event.target.value = ''
      return
    }

    if (file.size > 5 * 1024 * 1024) {
      alert('File size must not exceed 5 MB.')
      event.target.value = ''
      return
    }

    setSelectedFile(file)
    setUploadStatus('')
    setUploadError('')
  }

  const handleUpload = async () => {
    if (!selectedFile) {
      alert('Please select a resume first.')
      return
    }

    const formData = new FormData()
    formData.append('file', selectedFile)

    try {
      setIsUploading(true)
      setUploadError('')
      setUploadStatus('')

      const response = await api.post('/resumes/upload', formData)

      setUploadStatus(
        response.data.message || 'Resume uploaded successfully.'
      )

      await fetchMyResume()
      setSelectedFile(null)
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const detail = error.response?.data?.detail

        setUploadError(
          typeof detail === 'string'
            ? detail
            : error.message || 'Resume upload failed.'
        )
      } else {
        setUploadError('Something went wrong. Please try again.')
      }
    } finally {
      setIsUploading(false)
    }
  }

  const handleRemove = () => {
    setSelectedFile(null)
    setUploadStatus('')
    setUploadError('')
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

        {isLoadingResume && (
          <p className="mb-6 text-gray-500">
            Loading your uploaded resume...
          </p>
        )}

        {currentResume && (
          <div className="mb-6 rounded-xl border border-green-200 bg-green-50 p-5">
            <h2 className="mb-3 text-lg font-semibold text-gray-800">
              Your Uploaded Resume
            </h2>

            <p className="font-medium text-green-700">
              ✓ {currentResume.filename}
            </p>

            <p className="mt-2 text-sm text-gray-600">
              Resume ID: {currentResume.id}
            </p>

            <p className="text-sm text-gray-600">
              Uploaded on:{' '}
              {new Date(currentResume.uploaded_at).toLocaleString()}
            </p>

            <p className="mt-2 text-sm text-gray-500">
              NLP extraction pending
            </p>

            <button
              onClick={handleDownload}
              className="mt-4 rounded-lg bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700"
            >
              Download Resume
            </button>

          </div>
        )}

        {resumeError && (
          <p className="mb-6 text-sm text-red-600">{resumeError}</p>
        )}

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
              disabled={isUploading}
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
                onClick={handleRemove}
                disabled={isUploading}
                className="mt-3 text-sm font-medium text-red-600 hover:text-red-800 disabled:opacity-50"
              >
                Remove Resume
              </button>
            </div>
          )}

          <button
            onClick={handleUpload}
            disabled={!selectedFile || isUploading || !!uploadStatus}
            className="mt-6 rounded-lg bg-green-600 px-6 py-3 font-medium text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:bg-gray-400"
          >
            {isUploading ? 'Uploading...' : 'Upload Resume'}
          </button>

          {uploadStatus && (
            <div className="mt-8 rounded-lg border border-green-200 bg-green-50 p-5 text-left">
              <h3 className="mb-3 text-lg font-semibold text-gray-800">
                Resume Upload Status
              </h3>

              <p className="mb-3 font-medium text-green-700">
                ✓ {uploadStatus}
              </p>

              <div className="space-y-3">
                <p className="text-green-700">
                  ✓ Resume selected and validated
                </p>

                <p className="text-green-700">
                  ✓ Resume uploaded to backend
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

          {uploadError && (
            <div className="mt-6 rounded-lg border border-red-200 bg-red-50 p-4 text-left text-red-700">
              <p className="font-semibold">Upload Failed</p>
              <p className="mt-1 text-sm">{uploadError}</p>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default ResumeUpload
