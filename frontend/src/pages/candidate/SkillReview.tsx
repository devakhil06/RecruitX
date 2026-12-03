
import { useState } from 'react'

function SkillReview() {
  const [skills, setSkills] = useState([
    { name: 'Python', confirmed: false },
    { name: 'Java', confirmed: false },
    { name: 'React', confirmed: false },
    { name: 'SQL', confirmed: false },
    { name: 'Machine Learning', confirmed: false },
  ])

  const [education, setEducation] = useState({
    degree: 'B.Tech - Computer Science',
    institution: 'CVR College of Engineering',
    graduationYear: '2027',
  })

  const [educationConfirmed, setEducationConfirmed] = useState(false)

  const [isEditingEducation, setIsEditingEducation] = useState(false)
  const [projects, setProjects] = useState([
    {
      title: 'RecruitX',
      description: 'AI-driven recruitment automation using NLP and RPA.',
      technologies: 'React, TypeScript, Python, NLP',
      confirmed: false,
    },
  ])

  const [isEditingProject, setIsEditingProject] = useState<number | null>(null)


  const handleConfirmation = (index: number) => {
    setSkills((previousSkills) =>
      previousSkills.map((skill, i) =>
        i === index
          ? { ...skill, confirmed: !skill.confirmed }
          : skill
      )
    )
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

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="mb-2 text-3xl font-bold text-blue-700">
        Resume Skill Review
      </h1>

      <p className="mb-6 text-gray-600">
        Review the information extracted from your resume.
        Confirm that the details are correct.
      </p>

      <div className="rounded-xl border border-gray-300 bg-white p-6">
        <h2 className="mb-4 text-xl font-semibold text-gray-800">
          Extracted Skills
        </h2>

        <p className="mb-4 text-sm text-gray-500">
          Confirmed: {confirmedCount} / {skills.length}
        </p>

        <div className="space-y-3">
          {skills.map((skill, index) => (
            <label
              key={skill.name}
              className="flex cursor-pointer items-center justify-between rounded-lg border border-gray-200 p-4"
            >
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
          ))}
        </div>
      </div>


      <div className="mt-6 rounded-xl border border-gray-300 bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-semibold text-gray-800">
            Education Details
          </h2>

          <span className="text-sm font-medium text-blue-600">
            {educationConfirmed ? 'Confirmed' : 'Needs Review'}
          </span>
        </div>

        <div className="space-y-4">
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Degree
            </label>
            <input
              type="text"
              value={education.degree}
              disabled={!isEditingEducation}
              onChange={(event) =>
                setEducation({ ...education, degree: event.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-3 disabled:bg-gray-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Institution
            </label>
            <input
              type="text"
              value={education.institution}
              disabled={!isEditingEducation}
              onChange={(event) =>
                setEducation({ ...education, institution: event.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-3 disabled:bg-gray-100"
            />
          </div>

          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Graduation Year
            </label>
            <input
              type="text"
              value={education.graduationYear}
              disabled={!isEditingEducation}
              onChange={(event) =>
                setEducation({ ...education, graduationYear: event.target.value })
              }
              className="w-full rounded-lg border border-gray-300 px-4 py-3 disabled:bg-gray-100"
            />
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-3">
          {!isEditingEducation ? (
            <button
              type="button"
              onClick={() => {
                setIsEditingEducation(true)
                setEducationConfirmed(false)
              }}
              className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Edit Details
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsEditingEducation(false)}
              className="rounded-lg bg-blue-600 px-5 py-2 text-white hover:bg-blue-700"
            >
              Save Changes
            </button>
          )}

          <button
            type="button"
            disabled={isEditingEducation}
            onClick={() => setEducationConfirmed(true)}
            className="rounded-lg bg-green-600 px-5 py-2 text-white hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Confirm Details
          </button>
        </div>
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
                  onClick={() => {
                    const project = projects[index]

                    if (
                      !project.title.trim() ||
                      !project.description.trim() ||
                      !project.technologies.trim()
                    ) {
                      alert('Please fill in all project details before saving.')
                      return
                    }

                    setIsEditingProject(null)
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
          disabled={isEditingProject === index}
          onClick={() =>
            setProjects((previous) =>
              previous.map((item, i) =>
                i === index ? { ...item, confirmed: true } : item
              )
            )
          }
          className="rounded-lg bg-green-600 px-4 py-2 text-white disabled:opacity-50"
        >
          Confirm Project
        </button>

        <button
          type="button"
          disabled={isEditingProject === index}
          onClick={() =>
            setProjects((previous) =>
              previous.filter((_, i) => i !== index)
            )
          }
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
