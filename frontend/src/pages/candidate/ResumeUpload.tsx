
import { useEffect, useState, type ChangeEvent } from 'react'
import axios from 'axios'
import {
  FileText,
  UploadCloud,
  Download,
  CheckCircle2,
  Clock3,
  X,
  AlertCircle,
  LoaderCircle,
} from 'lucide-react'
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
    <div className="mx-auto w-full max-w-5xl space-y-7">

      {/* Page heading */}
      <section>
        <p className="mb-2 text-sm font-semibold text-blue-600">
          YOUR PROFILE
        </p>
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Upload Your Resume
        </h1>
        <p className="mt-2 text-sm text-slate-500 sm:text-base">
          Upload your resume so RecruitX can understand your skills,
          education, and experience.
        </p>
      </section>

      {/* Current resume */}
      {isLoadingResume && (
        <div className="flex items-center gap-3 rounded-xl border border-slate-200 bg-white p-5 text-sm text-slate-500">
          <LoaderCircle size={19} className="animate-spin text-blue-600" />
          Loading your uploaded resume...
        </div>
      )}

      {currentResume && !isLoadingResume && (
        <section className="rounded-2xl border border-emerald-200 bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-4">
              <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
                <FileText size={27} />
              </div>
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">
                    Your Uploaded Resume
                  </h2>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-700">
                    <CheckCircle2 size={13} />
                    Uploaded
                  </span>
                </div>
                <p className="mt-2 break-all font-medium text-slate-700">
                  {currentResume.filename}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Resume ID: {currentResume.id}
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Uploaded on:{' '}
                  {new Date(currentResume.uploaded_at).toLocaleString()}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleDownload}
              className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2.5 text-sm font-semibold text-blue-700 transition hover:bg-blue-100"
            >
              <Download size={17} />
              Download Resume
            </button>
          </div>

          <div className="mt-5 flex items-center gap-2 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            <Clock3 size={17} className="shrink-0" />
            NLP extraction pending
          </div>
        </section>
      )}

      {resumeError && (
        <div className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="shrink-0" />
          {resumeError}
        </div>
      )}

      {/* Upload section */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-8">
        <div className="mb-6">
          <h2 className="text-xl font-bold text-slate-900">
            Choose Your Resume
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Select a PDF file from your device to upload.
          </p>
        </div>

        <div className="rounded-2xl border-2 border-dashed border-blue-200 bg-blue-50/40 px-5 py-10 text-center transition hover:border-blue-400 sm:px-8">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-blue-100 text-blue-600">
            <UploadCloud size={34} />
          </div>

          <h3 className="mt-5 text-lg font-bold text-slate-900">
            Upload your resume here
          </h3>
          <p className="mt-2 text-sm text-slate-500">
            Choose a PDF file from your computer.
          </p>

          <label className={`mt-5 inline-flex cursor-pointer items-center gap-2 rounded-xl bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700 ${
            isUploading ? 'pointer-events-none opacity-50' : ''
          }`}>
            <FileText size={18} />
            Browse Files
            <input
              type="file"
              accept=".pdf,application/pdf"
              onChange={handleFileChange}
              className="hidden"
              disabled={isUploading}
            />
          </label>

          <p className="mt-4 text-xs font-medium text-slate-500">
            PDF format only · Maximum file size: 5 MB
          </p>
        </div>

        {/* Selected file */}
        {selectedFile && (
          <div className="mt-6 rounded-xl border border-blue-200 bg-blue-50/50 p-4">
            <div className="flex items-start justify-between gap-3">
              <div className="flex min-w-0 items-start gap-3">
                <div className="rounded-lg bg-white p-2.5 text-blue-600">
                  <FileText size={23} />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-semibold text-slate-900">
                    Selected Resume
                  </p>
                  <p className="mt-1 break-all text-sm text-slate-700">
                    {selectedFile.name}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handleRemove}
                disabled={isUploading}
                aria-label="Remove selected resume"
                className="rounded-lg p-2 text-slate-400 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
              >
                <X size={19} />
              </button>
            </div>
          </div>
        )}

        {/* Upload button */}
        <div className="mt-6 flex justify-center">
          <button
            type="button"
            onClick={handleUpload}
            disabled={!selectedFile || isUploading || !!uploadStatus}
            className="inline-flex w-full max-w-sm items-center justify-center gap-2 rounded-xl bg-emerald-600 px-6 py-3 font-semibold text-white shadow-sm transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:bg-slate-300"
          >
            {isUploading ? (
              <>
                <LoaderCircle size={19} className="animate-spin" />
                Uploading...
              </>
            ) : (
              <>
                <UploadCloud size={19} />
                Upload Resume
              </>
            )}
          </button>
        </div>

        {/* Upload success */}
        {uploadStatus && (
          <div className="mt-6 rounded-xl border border-emerald-200 bg-emerald-50 p-5">
            <div className="flex items-center gap-2">
              <CheckCircle2 size={21} className="text-emerald-600" />
              <h3 className="font-bold text-emerald-800">
                Resume Upload Status
              </h3>
            </div>

            <p className="mt-3 text-sm font-medium text-emerald-700">
              {uploadStatus}
            </p>

            <div className="mt-5 space-y-3 text-sm">
              <p className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 size={17} />
                Resume selected and validated
              </p>
              <p className="flex items-center gap-2 text-emerald-700">
                <CheckCircle2 size={17} />
                Resume uploaded to backend
              </p>
              <p className="flex items-center gap-2 text-slate-500">
                <Clock3 size={17} />
                NLP extraction pending
              </p>
              <p className="flex items-center gap-2 text-slate-500">
                <Clock3 size={17} />
                Candidate profile review pending
              </p>
            </div>
          </div>
        )}

        {/* Upload error */}
        {uploadError && (
          <div className="mt-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-red-700">
            <AlertCircle size={20} className="shrink-0" />
            <div>
              <p className="font-semibold">Upload Failed</p>
              <p className="mt-1 text-sm">{uploadError}</p>
            </div>
          </div>
        )}
      </section>

      {/* Information */}
      <section className="flex items-start gap-3 rounded-xl border border-slate-200 bg-white p-4">
        <AlertCircle size={19} className="mt-0.5 shrink-0 text-blue-600" />
        <div>
          <h3 className="text-sm font-semibold text-slate-800">
            Before uploading
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Make sure your resume is in PDF format and does not exceed 5 MB.
            After uploading, you can review the extracted information in Skill Review.
          </p>
        </div>
      </section>

    </div>
  )
}

export default ResumeUpload
