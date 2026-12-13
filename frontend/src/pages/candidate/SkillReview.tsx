
import { useEffect, useState } from 'react'
import {
  GraduationCap,
  BriefcaseBusiness,
  Code2,
  CheckCircle2,
  Circle,
  AlertCircle,
  LoaderCircle,
  Plus,
  Pencil,
  Trash2,
  Save,
  X,
  FileText,
  RefreshCw,
} from 'lucide-react'
import api from '../../services/api'

interface Skill {
  name: string
  evidence: string
  confirmed: boolean
}

interface ResumeProfile {
  resume_id: number
  filename: string
  processing_status: string
  skills: {
    name: string
    evidence: string
    confirmed?: boolean
  }[]
  education: string[]
  education_confirmed: boolean
  experience: string[]
  projects: {
    title: string
    description: string
    technologies: string[]
    confirmed?: boolean
  }[]
  processing_error: string | null
}

interface Project {
  title: string
  description: string
  technologies: string
  confirmed: boolean
}

function SkillReview() {
  const [skills, setSkills] = useState<Skill[]>([])
  const [education, setEducation] = useState<string[]>([])
  const [experience, setExperience] = useState<string[]>([])
  const [processingStatus, setProcessingStatus] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [evidenceConfirmed, setEvidenceConfirmed] = useState(false)
  const [projects, setProjects] = useState<Project[]>([])
  const [isEditingProject, setIsEditingProject] = useState<number | null>(null)
  const [savingProjects, setSavingProjects] = useState(false)

  const fetchResumeProfile = async () => {
    try {
      setLoading(true)
      setError('')

      const response = await api.get<ResumeProfile>('/resumes/my-profile')
      const profile = response.data

      setProcessingStatus(profile.processing_status)

      setSkills(
        (profile.skills || []).map((skill) => ({
          name: skill.name,
          evidence: skill.evidence,
          confirmed: skill.confirmed ?? false,
        }))
      )

      setEducation(profile.education || [])
      setEvidenceConfirmed(profile.education_confirmed ?? false)
      setExperience(profile.experience || [])

      setProjects(
        (profile.projects || []).map((project) => ({
          title: project.title,
          description: project.description,
          technologies: project.technologies.join(', '),
          confirmed: project.confirmed ?? false,
        }))
      )

      if (profile.processing_status === 'failed') {
        setError(profile.processing_error || 'Resume processing failed.')
      }
    } catch (err: any) {
      console.error('Failed to fetch resume profile:', err)
      setError(
        err.response?.data?.detail ||
        'Unable to load your resume profile. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchResumeProfile()
  }, [])

  const saveProjectsToBackend = async (updatedProjects: Project[]) => {
    try {
      setSavingProjects(true)
      setError('')

      const response = await api.put('/resumes/my-profile/projects', {
        projects: updatedProjects.map((project) => ({
          title: project.title.trim(),
          description: project.description.trim(),
          technologies: project.technologies
            .split(',')
            .map((technology) => technology.trim())
            .filter(Boolean),
          confirmed: project.confirmed,
        })),
      })

      setProjects(
        response.data.projects.map((project: {
          title: string
          description: string
          technologies: string[]
          confirmed: boolean
        }) => ({
          title: project.title,
          description: project.description,
          technologies: project.technologies.join(', '),
          confirmed: project.confirmed,
        }))
      )

      return true
    } catch (err: any) {
      console.error('Failed to save projects:', err)
      alert(
        err.response?.data?.detail ||
        'Unable to save project changes. Please try again.'
      )
      return false
    } finally {
      setSavingProjects(false)
    }
  }

  const handleConfirmation = async (index: number) => {
    const updatedSkills = skills.map((skill, i) =>
      i === index ? { ...skill, confirmed: !skill.confirmed } : skill
    )

    try {
      const response = await api.put('/resumes/my-profile/skills', {
        skills: updatedSkills,
      })

      setSkills(
        response.data.skills.map((skill: Skill) => ({
          name: skill.name,
          evidence: skill.evidence,
          confirmed: skill.confirmed,
        }))
      )
    } catch (err: any) {
      console.error('Failed to update skill confirmation:', err)
      alert(
        err.response?.data?.detail ||
        'Unable to save skill confirmation. Please try again.'
      )
    }
  }

  const handleEducationConfirmation = async () => {
    const updatedConfirmation = !evidenceConfirmed

    try {
      const response = await api.put(
        '/resumes/my-profile/education-confirmation',
        { confirmed: updatedConfirmation }
      )

      setEvidenceConfirmed(response.data.education_confirmed)
    } catch (err: any) {
      console.error('Failed to update education confirmation:', err)
      alert(
        err.response?.data?.detail ||
        'Unable to save education confirmation. Please try again.'
      )
    }
  }

  const handleProjectChange = (
    index: number,
    field: 'title' | 'description' | 'technologies',
    value: string
  ) => {
    setProjects((previous) =>
      previous.map((project, i) =>
        i === index
          ? { ...project, [field]: value, confirmed: false }
          : project
      )
    )
  }

  const handleAddProject = () => {
    setProjects((previous) => [
      ...previous,
      { title: '', description: '', technologies: '', confirmed: false },
    ])
    setIsEditingProject(projects.length)
  }

  const confirmedCount = skills.filter((skill) => skill.confirmed).length
  const totalConfirmed =
    confirmedCount +
    (evidenceConfirmed ? 1 : 0) +
    projects.filter((project) => project.confirmed).length

  const totalItems = skills.length + 1 + projects.length
  const progress = totalItems
    ? Math.round((totalConfirmed / totalItems) * 100)
    : 0

  if (loading) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3">
        <LoaderCircle size={34} className="animate-spin text-blue-600" />
        <p className="font-medium text-slate-600">
          Loading your extracted resume information...
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="mx-auto max-w-5xl space-y-5">
        <div>
          <p className="text-sm font-semibold text-blue-600">YOUR PROFILE</p>
          <h1 className="mt-1 text-3xl font-bold text-slate-900">
            Resume Skill Review
          </h1>
        </div>

        <div className="rounded-2xl border border-red-200 bg-white p-6">
          <div className="flex items-start gap-3">
            <AlertCircle className="shrink-0 text-red-600" size={23} />
            <div>
              <h2 className="font-semibold text-slate-900">
                Unable to load resume information
              </h2>
              <p className="mt-2 text-sm text-red-600">{error}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={fetchResumeProfile}
            className="mt-5 inline-flex items-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 font-semibold text-white hover:bg-blue-700"
          >
            <RefreshCw size={17} />
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-7">

      {/* Heading */}
      <section>
        <p className="text-sm font-semibold text-blue-600">YOUR PROFILE</p>
        <h1 className="mt-1 text-3xl font-bold tracking-tight text-slate-900">
          Resume Skill Review
        </h1>
        <p className="mt-2 text-sm text-slate-500 sm:text-base">
          Review the information extracted from your resume and confirm
          that your details are correct.
        </p>
      </section>

      {/* Processing status */}
      {processingStatus !== 'completed' && (
        <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4">
          <Clock3Icon />
          <div>
            <p className="font-semibold text-amber-900">
              Resume processing: {processingStatus}
            </p>
            <p className="mt-1 text-sm text-amber-800">
              Your extracted information may not be available yet.
              Refresh this page after processing is complete.
            </p>
          </div>
        </div>
      )}

      {/* Progress summary */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              Profile Review Progress
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Confirm the extracted information to complete your review.
            </p>
          </div>
          <div className="text-left sm:text-right">
            <p className="text-3xl font-bold text-blue-600">{progress}%</p>
            <p className="text-xs text-slate-500">Review progress</p>
          </div>
        </div>

        <div className="mt-5 h-3 overflow-hidden rounded-full bg-slate-100">
          <div
            className="h-full rounded-full bg-blue-600 transition-all duration-300"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="mt-3 flex flex-wrap justify-between gap-2 text-sm text-slate-500">
          <span>{confirmedCount} of {skills.length} skills confirmed</span>
          <span>{totalConfirmed} of {totalItems} review items confirmed</span>
        </div>
      </section>

      {/* Skills */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
            <Code2 size={23} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Extracted Skills
            </h2>
            <p className="text-sm text-slate-500">
              Confirm the skills that accurately represent your abilities.
            </p>
          </div>
        </div>

        {skills.length === 0 ? (
          <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
            No skills were extracted from your resume.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {skills.map((skill, index) => (
              <label
                key={`${skill.name}-${index}`}
                className={`flex cursor-pointer items-start justify-between gap-3 rounded-xl border p-4 transition ${
                  skill.confirmed
                    ? 'border-emerald-200 bg-emerald-50/50'
                    : 'border-slate-200 bg-white hover:border-blue-200'
                }`}
              >
                <div className="min-w-0">
                  <p className="font-semibold text-slate-900">
                    {skill.name}
                  </p>
                  {skill.evidence && (
                    <p className="mt-2 text-sm leading-relaxed text-slate-500">
                      {skill.evidence}
                    </p>
                  )}
                  <span className={`mt-3 inline-flex items-center gap-1 text-xs font-semibold ${
                    skill.confirmed ? 'text-emerald-700' : 'text-amber-700'
                  }`}>
                    {skill.confirmed ? (
                      <CheckCircle2 size={14} />
                    ) : (
                      <Circle size={14} />
                    )}
                    {skill.confirmed ? 'Confirmed' : 'Needs review'}
                  </span>
                </div>

                <input
                  type="checkbox"
                  checked={skill.confirmed}
                  onChange={() => handleConfirmation(index)}
                  className="mt-1 h-5 w-5 shrink-0 accent-blue-600"
                />
              </label>
            ))}
          </div>
        )}
      </section>

      {/* Education */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-violet-50 p-3 text-violet-600">
              <GraduationCap size={23} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">
                Education Evidence
              </h2>
              <p className="text-sm text-slate-500">
                Check your extracted education details.
              </p>
            </div>
          </div>

          <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
            evidenceConfirmed
              ? 'bg-emerald-50 text-emerald-700'
              : 'bg-amber-50 text-amber-700'
          }`}>
            {evidenceConfirmed ? 'Confirmed' : 'Needs Review'}
          </span>
        </div>

        {education.length === 0 ? (
          <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
            No education evidence was extracted.
          </p>
        ) : (
          <div className="space-y-3">
            {education.map((item, index) => (
              <div key={index} className="flex items-start gap-3 rounded-lg bg-slate-50 p-4">
                <GraduationCap size={18} className="mt-0.5 shrink-0 text-slate-500" />
                <p className="text-sm leading-relaxed text-slate-700">{item}</p>
              </div>
            ))}
          </div>
        )}

        <button
          type="button"
          onClick={handleEducationConfirmation}
          className={`mt-5 inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-semibold transition ${
            evidenceConfirmed
              ? 'border border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              : 'bg-emerald-600 text-white hover:bg-emerald-700'
          }`}
        >
          <CheckCircle2 size={17} />
          {evidenceConfirmed ? 'Undo Confirmation' : 'Confirm Education'}
        </button>
      </section>

      {/* Experience */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="mb-5 flex items-center gap-3">
          <div className="rounded-xl bg-orange-50 p-3 text-orange-600">
            <BriefcaseBusiness size={23} />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-900">
              Experience Evidence
            </h2>
            <p className="text-sm text-slate-500">
              Experience information extracted from your resume.
            </p>
          </div>
        </div>

        {experience.length === 0 ? (
          <p className="rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
            No experience evidence was extracted.
          </p>
        ) : (
          <div className="space-y-3">
            {experience.map((item, index) => (
              <div key={index} className="rounded-lg border border-slate-200 p-4">
                <p className="text-sm leading-relaxed text-slate-700">{item}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Projects */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <FileText size={23} />
            </div>
            <div>
              <h2 className="text-xl font-bold text-slate-900">Projects</h2>
              <p className="text-sm text-slate-500">
                Review and manage your extracted projects.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleAddProject}
            disabled={isEditingProject !== null || savingProjects}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Plus size={18} />
            Add Project
          </button>
        </div>

        {projects.length === 0 ? (
          <p className="mt-5 rounded-lg bg-slate-50 p-4 text-sm text-slate-500">
            No projects were extracted. You can add a project manually.
          </p>
        ) : (
          <div className="mt-5 space-y-4">
            {projects.map((project, index) => (
              <div
                key={index}
                className="rounded-xl border border-slate-200 p-4 sm:p-5"
              >
                <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                  <h3 className="font-bold text-slate-900">
                    Project {index + 1}
                  </h3>
                  <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    project.confirmed
                      ? 'bg-emerald-50 text-emerald-700'
                      : 'bg-amber-50 text-amber-700'
                  }`}>
                    {project.confirmed ? 'Confirmed' : 'Needs Review'}
                  </span>
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Project Title
                    </label>
                    <input
                      type="text"
                      value={project.title}
                      disabled={isEditingProject !== index}
                      onChange={(e) =>
                        handleProjectChange(index, 'title', e.target.value)
                      }
                      className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50 disabled:text-slate-600"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Description
                    </label>
                    <textarea
                      value={project.description}
                      disabled={isEditingProject !== index}
                      onChange={(e) =>
                        handleProjectChange(index, 'description', e.target.value)
                      }
                      rows={3}
                      className="w-full resize-y rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50 disabled:text-slate-600"
                    />
                  </div>

                  <div>
                    <label className="mb-1.5 block text-sm font-semibold text-slate-700">
                      Technologies Used
                    </label>
                    <input
                      type="text"
                      value={project.technologies}
                      disabled={isEditingProject !== index}
                      onChange={(e) =>
                        handleProjectChange(index, 'technologies', e.target.value)
                      }
                      placeholder="Example: React, Python, SQL"
                      className="w-full rounded-lg border border-slate-200 px-4 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50 disabled:text-slate-600"
                    />
                    {isEditingProject === index && (
                      <p className="mt-1 text-xs text-slate-500">
                        Separate technologies with commas.
                      </p>
                    )}
                  </div>
                </div>

                <div className="mt-5 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  {isEditingProject === index ? (
                    <>
                      <button
                        type="button"
                        disabled={savingProjects}
                        onClick={async () => {
                          const currentProject = projects[index]

                          if (
                            !currentProject.title.trim() ||
                            !currentProject.description.trim() ||
                            !currentProject.technologies.trim()
                          ) {
                            alert('Please fill in all project details before saving.')
                            return
                          }

                          const updatedProjects = projects.map((item, i) =>
                            i === index ? { ...item, confirmed: false } : item
                          )

                          const saved = await saveProjectsToBackend(updatedProjects)

                          if (saved) setIsEditingProject(null)
                        }}
                        className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
                      >
                        <Save size={16} />
                        {savingProjects ? 'Saving...' : 'Save Changes'}
                      </button>

                      <button
                        type="button"
                        disabled={savingProjects}
                        onClick={() => {
                          if (!project.title && !project.description && !project.technologies) {
                            setProjects((previous) => previous.filter((_, i) => i !== index))
                          } else {
                            fetchResumeProfile()
                          }
                          setIsEditingProject(null)
                        }}
                        className="inline-flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                      >
                        <X size={16} />
                        Cancel
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setIsEditingProject(index)}
                      disabled={savingProjects || isEditingProject !== null}
                      className="inline-flex items-center gap-2 rounded-lg border border-blue-200 bg-blue-50 px-4 py-2 text-sm font-semibold text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                    >
                      <Pencil size={16} />
                      Edit Project
                    </button>
                  )}

                  <button
                    type="button"
                    disabled={isEditingProject !== null || savingProjects}
                    onClick={async () => {
                      const updatedProjects = projects.map((item, i) =>
                        i === index ? { ...item, confirmed: true } : item
                      )
                      await saveProjectsToBackend(updatedProjects)
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 hover:bg-emerald-100 disabled:opacity-50"
                  >
                    <CheckCircle2 size={16} />
                    Confirm Project
                  </button>

                  <button
                    type="button"
                    disabled={isEditingProject !== null || savingProjects}
                    onClick={async () => {
                      const updatedProjects = projects.filter((_, i) => i !== index)
                      await saveProjectsToBackend(updatedProjects)
                    }}
                    className="inline-flex items-center gap-2 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100 disabled:opacity-50"
                  >
                    <Trash2 size={16} />
                    Delete Project
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

    </div>
  )
}

function Clock3Icon() {
  return <AlertCircle size={20} className="mt-0.5 shrink-0 text-amber-700" />
}

export default SkillReview
