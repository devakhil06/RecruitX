
import { useEffect, useState } from 'react'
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

  useEffect(() => {
    const fetchResumeProfile = async () => {
      try {
        setLoading(true)
        setError('')

        const response = await api.get<ResumeProfile>(
          '/resumes/my-profile'
        )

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
          setError(
            profile.processing_error || 'Resume processing failed.'
          )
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

    fetchResumeProfile()
  }, [])

  const handleConfirmation = async (index: number) => {
    const updatedSkills = skills.map((skill, i) =>
      i === index
        ? { ...skill, confirmed: !skill.confirmed }
        : skill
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
        {
          confirmed: updatedConfirmation,
        }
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

  const confirmedCount = skills.filter(
    (skill) => skill.confirmed
  ).length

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
      {
        title: '',
        description: '',
        technologies: '',
        confirmed: false,
      },
    ])

    setIsEditingProject(projects.length)
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <h1 className="mb-4 text-3xl font-bold text-blue-700">
          Resume Skill Review
        </h1>
        <p className="text-gray-600">
          Loading your extracted resume information...
        </p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <h1 className="mb-4 text-3xl font-bold text-blue-700">
          Resume Skill Review
        </h1>

        <div className="rounded-xl border border-red-200 bg-white p-6">
          <p className="text-red-600">{error}</p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="mb-2 text-3xl font-bold text-blue-700">
        Resume Skill Review
      </h1>

      <p className="mb-6 text-gray-600">
        Review the information extracted from your resume.
        Confirm that the details are correct.
      </p>

      {processingStatus !== 'completed' && (
        <div className="mb-6 rounded-lg border border-yellow-300 bg-yellow-50 p-4">
          <p className="font-medium text-yellow-800">
            Resume processing status: {processingStatus}
          </p>
          <p className="mt-1 text-sm text-yellow-700">
            Your extracted information may not be available yet.
            Refresh this page after processing is complete.
          </p>
        </div>
      )}

      <div className="rounded-xl border border-gray-300 bg-white p-6">
        <h2 className="mb-4 text-xl font-semibold text-gray-800">
          Extracted Skills
        </h2>

        <p className="mb-4 text-sm text-gray-500">
          Confirmed: {confirmedCount} / {skills.length}
        </p>

        {skills.length === 0 ? (
          <p className="text-gray-500">
            No skills were extracted from your resume.
          </p>
        ) : (
          <div className="space-y-3">
            {skills.map((skill, index) => (
              <div
                key={`${skill.name}-${index}`}
                className="rounded-lg border border-gray-200 p-4"
              >
                <label className="flex cursor-pointer items-center justify-between">
                  <span className="font-medium text-gray-700">
                    {skill.name}
                  </span>

                  <div className="flex items-center gap-2">
                    <span className="text-sm text-gray-500">
                      {skill.confirmed ? 'Confirmed' : 'Needs review'}
                    </span>

                    <input
                      type="checkbox"
                      checked={skill.confirmed}
                      onChange={() => handleConfirmation(index)}
                      className="h-5 w-5 accent-blue-600"
                    />
                  </div>
                </label>

                {skill.evidence && (
                  <p className="mt-2 text-sm text-gray-500">
                    Evidence: {skill.evidence}
                  </p>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-gray-300 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">
            Education Evidence
          </h2>

          <span className="text-sm font-medium text-blue-600">
            {evidenceConfirmed ? 'Confirmed' : 'Needs Review'}
          </span>
        </div>

        {education.length === 0 ? (
          <p className="text-gray-500">
            No education evidence was extracted.
          </p>
        ) : (
          <ul className="list-disc space-y-3 pl-5 text-gray-700">
            {education.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        )}

        <div className="mt-5">
          <button
            type="button"
            onClick={handleEducationConfirmation}
            className="rounded-lg bg-green-600 px-5 py-2 text-white hover:bg-green-700"
          >
            {evidenceConfirmed ? 'Undo Confirmation' : 'Confirm Education'}
          </button>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-gray-300 bg-white p-6">
        <h2 className="mb-4 text-xl font-semibold text-gray-800">
          Experience Evidence
        </h2>

        {experience.length === 0 ? (
          <p className="text-gray-500">
            No experience evidence was extracted.
          </p>
        ) : (
          <ul className="list-disc space-y-3 pl-5 text-gray-700">
            {experience.map((item, index) => (
              <li key={index}>{item}</li>
            ))}
          </ul>
        )}
      </div>

      <div className="mt-6 rounded-xl border border-gray-300 bg-white p-6">
        <h2 className="mb-4 text-xl font-semibold text-gray-800">
          Projects
        </h2>

        <button
          type="button"
          onClick={handleAddProject}
          disabled={isEditingProject !== null}
          className="mb-5 rounded-lg bg-blue-600 px-5 py-2 font-semibold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          + Add Project
        </button>

        {projects.map((project, index) => (
          <div
            key={index}
            className="mb-4 rounded-lg border border-gray-200 p-4"
          >
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-semibold text-gray-800">
                Project {index + 1}
              </h3>

              <span className="text-sm text-blue-600">
                {project.confirmed ? 'Confirmed' : 'Needs Review'}
              </span>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Project Title
                </label>

                <input
                  type="text"
                  value={project.title}
                  disabled={isEditingProject !== index}
                  onChange={(e) =>
                    handleProjectChange(index, 'title', e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 disabled:bg-gray-100"
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Description
                </label>

                <textarea
                  value={project.description}
                  disabled={isEditingProject !== index}
                  onChange={(e) =>
                    handleProjectChange(index, 'description', e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 disabled:bg-gray-100"
                  rows={3}
                />
              </div>

              <div>
                <label className="mb-1 block text-sm font-medium text-gray-700">
                  Technologies Used
                </label>

                <input
                  type="text"
                  value={project.technologies}
                  disabled={isEditingProject !== index}
                  onChange={(e) =>
                    handleProjectChange(index, 'technologies', e.target.value)
                  }
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 disabled:bg-gray-100"
                />
              </div>
            </div>

            <div className="mt-4 flex flex-wrap gap-3">
              {isEditingProject === index ? (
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

                    const updatedProjects = projects.map((project, i) =>
                      i === index ? { ...project, confirmed: false } : project
                    )

                    const saved = await saveProjectsToBackend(updatedProjects)

                    if (saved) {
                      setIsEditingProject(null)
                    }
                  }}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white"
                >
                  Save Changes
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditingProject(index)}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-white"
                >
                  Edit Project
                </button>
              )}

              <button
                type="button"
                disabled={isEditingProject === index || savingProjects}
                onClick={async () => {
                  const updatedProjects = projects.map((item, i) =>
                    i === index ? { ...item, confirmed: true } : item
                  )
                  await saveProjectsToBackend(updatedProjects)
                }}
                className="rounded-lg bg-green-600 px-4 py-2 text-white disabled:opacity-50"
              >
                Confirm Project
              </button>

              <button
                type="button"
                disabled={isEditingProject === index || savingProjects}
                onClick={async () => {
                  const updatedProjects = projects.filter((_, i) => i !== index)
                  await saveProjectsToBackend(updatedProjects)
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-white disabled:opacity-50"
              >
                Delete Project
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}

export default SkillReview
