import { useState } from 'react'
import type { FormEvent } from 'react'
import api from '../../services/api'

function JobConfiguration() {
    const [jobTitle, setJobTitle] = useState('')
    const [company, setCompany] = useState('')
    const [description, setDescription] = useState('')
    const [skills, setSkills] = useState('')
    const [experience, setExperience] = useState('')
    const [qualification, setQualification] = useState('')
    const [assessmentType, setAssessmentType] = useState('')
    const [difficulty, setDifficulty] = useState('')
    const [duration, setDuration] = useState('')
    const [loading, setLoading] = useState(false)
    const [message, setMessage] = useState('')
    const [error, setError] = useState('')

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        if (
            !jobTitle.trim() ||
            !company.trim() ||
            !description.trim() ||
            !skills.trim() ||
            !experience ||
            !qualification.trim() ||
            !assessmentType ||
            !difficulty ||
            !duration
        ) {
            setError('Please fill in all the fields.')
            setMessage('')
            return
        }

        setLoading(true)
        setError('')
        setMessage('')

        try {
            const jobData = {
                title: jobTitle.trim(),
                company_name: company.trim(),
                description: description.trim(),
                required_skills: skills
                    .split(',')
                    .map((skill) => skill.trim())
                    .filter((skill) => skill.length > 0),
                experience_required: experience,
                qualification: qualification.trim(),
                assessment_type: assessmentType,
                difficulty,
                duration,
            }

            await api.post('/jobs', jobData)

            setMessage('Job configuration saved successfully!')

            setJobTitle('')
            setCompany('')
            setDescription('')
            setSkills('')
            setExperience('')
            setQualification('')
            setAssessmentType('')
            setDifficulty('')
            setDuration('')
        } catch (err: unknown) {
            console.error('Job creation failed:', err)

            setError(
                'Unable to save job configuration. Please check your login and try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-4xl">
                <h1 className="mb-2 text-3xl font-bold text-blue-700">
                    Job Configuration Hub
                </h1>

                <p className="mb-8 text-gray-600">
                    Configure job requirements to help RecruitX identify suitable candidates.
                </p>

                <form
                    onSubmit={handleSubmit}
                    className="space-y-6 rounded-xl border border-gray-200 bg-white p-8"
                >   
                    {message && (
                        <p className="rounded-lg bg-green-100 p-3 text-green-700">
                            {message}
                        </p>
                    )}

                    {error && (
                        <p className="rounded-lg bg-red-100 p-3 text-red-700">
                            {error}
                        </p>
                    )}
                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Job Title
                        </label>
                        <input
                            type="text"
                            value={jobTitle}
                            onChange={(event) => setJobTitle(event.target.value)}
                            placeholder="e.g. Frontend Developer"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Company Name
                        </label>
                        <input
                            type="text"
                            value={company}
                            onChange={(event) => setCompany(event.target.value)}
                            placeholder="Enter company name"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Job Description
                        </label>
                        <textarea
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            placeholder="Describe the job responsibilities and expectations"
                            rows={4}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Required Technical Skills
                        </label>
                        <input
                            type="text"
                            value={skills}
                            onChange={(event) => setSkills(event.target.value)}
                            placeholder="e.g. React, TypeScript, JavaScript"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                        />
                    </div>

                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Minimum Experience
                        </label>
                        <select
                            value={experience}
                            onChange={(event) => setExperience(event.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                        >
                            <option value="">Select experience</option>
                            <option value="Fresher">Fresher</option>
                            <option value="1-2 Years">1-2 Years</option>
                            <option value="3-5 Years">3-5 Years</option>
                            <option value="5+ Years">5+ Years</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Required Qualification
                        </label>
                        <input
                            type="text"
                            value={qualification}
                            onChange={(event) => setQualification(event.target.value)}
                            placeholder="e.g. B.Tech in Computer Science"
                            className="w-full rounded-lg border border-gray-300 px-4 py-3 outline-none focus:border-blue-500"
                        />
                    </div>
                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Assessment Type
                        </label>
                        <select
                            value={assessmentType}
                            onChange={(event) => setAssessmentType(event.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3"
                        >
                            <option value="">Select assessment type</option>
                            <option value="Technical">Technical</option>
                            <option value="Coding">Coding</option>
                            <option value="Aptitude">Aptitude</option>
                            <option value="Domain-specific">Domain-specific</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Difficulty Level
                        </label>
                        <select
                            value={difficulty}
                            onChange={(event) => setDifficulty(event.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3"
                        >
                            <option value="">Select difficulty</option>
                            <option value="Easy">Easy</option>
                            <option value="Medium">Medium</option>
                            <option value="Hard">Hard</option>
                        </select>
                    </div>

                    <div>
                        <label className="mb-2 block font-medium text-gray-700">
                            Assessment Duration
                        </label>
                        <select
                            value={duration}
                            onChange={(event) => setDuration(event.target.value)}
                            className="w-full rounded-lg border border-gray-300 px-4 py-3"
                        >
                            <option value="">Select duration</option>
                            <option value="15 minutes">15 minutes</option>
                            <option value="30 minutes">30 minutes</option>
                            <option value="45 minutes">45 minutes</option>
                            <option value="60 minutes">60 minutes</option>
                        </select>
                    </div>
                    <button
                        type="submit"
                        disabled={loading}
                        className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        {loading ? 'Saving...' : 'Save Job Configuration'}
                    </button>
                </form>
            </div>
        </div>
    )
}

export default JobConfiguration
