
import { useState } from 'react'

function SkillReview() {
  const [skills, setSkills] = useState([
    { name: 'Python', confirmed: false },
    { name: 'Java', confirmed: false },
    { name: 'React', confirmed: false },
    { name: 'SQL', confirmed: false },
    { name: 'Machine Learning', confirmed: false },
  ])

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
