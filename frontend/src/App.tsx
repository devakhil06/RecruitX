
import { useState } from 'react'

interface Skill {
  name: string
  confirmed: boolean
}

function SkillReview() {
  const [skills, setSkills] = useState<Skill[]>([
    { name: 'Python', confirmed: false },
    { name: 'Java', confirmed: false },
    { name: 'React', confirmed: false },
    { name: 'SQL', confirmed: false },
    { name: 'Machine Learning', confirmed: false },
  ])

  const [newSkill, setNewSkill] = useState('')
  const [editIndex, setEditIndex] = useState<number | null>(null)
  const [editValue, setEditValue] = useState('')

  const handleConfirmation = (index: number) => {
    setSkills((previous) =>
      previous.map((skill, i) =>
        i === index
          ? { ...skill, confirmed: !skill.confirmed }
          : skill
      )
    )
  }

  const handleAddSkill = () => {
    const value = newSkill.trim()

    if (!value) return

    if (skills.some((skill) => skill.name.toLowerCase() === value.toLowerCase())) {
      alert('This skill already exists.')
      return
    }

    setSkills((previous) => [
      ...previous,
      { name: value, confirmed: false },
    ])

    setNewSkill('')
  }

  const handleDeleteSkill = (index: number) => {
    setSkills((previous) =>
      previous.filter((_, i) => i !== index)
    )
  }

  const handleEditSkill = (index: number) => {
    const value = editValue.trim()

    if (!value) return

    if (
      skills.some(
        (skill, i) =>
          i !== index &&
          skill.name.toLowerCase() === value.toLowerCase()
      )
    ) {
      alert('This skill already exists.')
      return
    }

    setSkills((previous) =>
      previous.map((skill, i) =>
        i === index
          ? { name: value, confirmed: false }
          : skill
      )
    )

    setEditIndex(null)
    setEditValue('')
  }

  const confirmedCount = skills.filter(
    (skill) => skill.confirmed
  ).length

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <h1 className="mb-2 text-3xl font-bold text-blue-700">
        Resume Skill Review
      </h1>

      <p className="mb-6 text-gray-600">
        Review and correct the information extracted from your resume.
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
            <div
              key={`${skill.name}-${index}`}
              className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-gray-200 p-4"
            >
              {editIndex === index ? (
                <input
                  type="text"
                  value={editValue}
                  onChange={(event) => setEditValue(event.target.value)}
                  className="min-w-0 flex-1 rounded-lg border border-gray-300 px-3 py-2"
                />
              ) : (
                <span className="font-medium text-gray-700">
                  {skill.name}
                </span>
              )}

              <div className="flex flex-wrap items-center gap-3">
                {editIndex === index ? (
                  <>
                    <button
                      type="button"
                      onClick={() => handleEditSkill(index)}
                      className="font-medium text-green-700"
                    >
                      Save
                    </button>

                    <button
                      type="button"
                      onClick={() => setEditIndex(null)}
                      className="font-medium text-gray-500"
                    >
                      Cancel
                    </button>
                  </>
                ) : (
                  <>
                    <label className="flex items-center gap-2 text-sm text-gray-600">
                      <input
                        type="checkbox"
                        checked={skill.confirmed}
                        onChange={() => handleConfirmation(index)}
                        className="h-5 w-5 accent-blue-600"
                      />
                      {skill.confirmed ? 'Confirmed' : 'Confirm'}
                    </label>

                    <button
                      type="button"
                      onClick={() => {
                        setEditIndex(index)
                        setEditValue(skill.name)
                      }}
                      className="font-medium text-blue-600"
                    >
                      Edit
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDeleteSkill(index)}
                      className="font-medium text-red-600"
                    >
                      Delete
                    </button>
                  </>
                )}
              </div>
            </div>
          ))}
        </div>

        {/* Add Skill */}
        <div className="mt-6 border-t border-gray-200 pt-5">
          <h3 className="mb-3 font-semibold text-gray-800">
            Add Missing Skill
          </h3>

          <div className="flex flex-wrap gap-3">
            <input
              type="text"
              value={newSkill}
              onChange={(event) => setNewSkill(event.target.value)}
              placeholder="Enter a skill"
              className="min-w-0 flex-1 rounded-lg border border-gray-300 px-4 py-3"
            />

            <button
              type="button"
              onClick={handleAddSkill}
              className="rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white hover:bg-blue-700"
            >
              Add Skill
            </button>
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-xl border border-gray-300 bg-white p-6">
        <h2 className="mb-4 text-xl font-semibold text-gray-800">
          Education Details
        </h2>
        <p className="text-gray-500">
          Your extracted education details will appear here.
        </p>
      </div>

      <div className="mt-6 rounded-xl border border-gray-300 bg-white p-6">
        <h2 className="mb-4 text-xl font-semibold text-gray-800">
          Projects
        </h2>
        <p className="text-gray-500">
          Your extracted project details will appear here.
        </p>
      </div>
    </div>
  )
}

export default SkillReview
