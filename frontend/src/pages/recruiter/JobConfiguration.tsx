
import { useState } from 'react'
import type { FormEvent } from 'react'
import {
    BriefcaseBusiness,
    Building2,
    Code2,
    GraduationCap,
    ClipboardCheck,
    Clock,
    Sparkles,
    Save,
} from 'lucide-react'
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

    const inputClass =
        'w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-sm text-gray-800 outline-none transition placeholder:text-gray-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-50'

    const labelClass = 'mb-2 block text-sm font-semibold text-gray-700'

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        const parsedSkills = skills
            .split(',')
            .map((skill) => skill.trim())
            .filter((skill) => skill.length > 0)

        if (
            !jobTitle.trim() ||
            !company.trim() ||
            !description.trim() ||
            parsedSkills.length === 0 ||
            !experience ||
            !qualification.trim() ||
            !assessmentType ||
            !difficulty ||
            !duration
        ) {
            setError('Please complete all fields and enter at least one valid skill.')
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
                required_skills: parsedSkills,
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
        <div className="mx-auto max-w-5xl space-y-7">
            <div>
                <div className="mb-3 flex items-center gap-2 text-sm font-medium text-blue-600">
                    <BriefcaseBusiness size={17} />
                    Recruiter Workspace
                </div>

                <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                    Create a Job
                </h1>

                <p className="mt-2 max-w-2xl text-sm leading-6 text-gray-500">
                    Add your job details and assessment requirements. RecruitX
                    will use this information to help identify suitable candidates.
                </p>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                        <BriefcaseBusiness size={20} />
                    </div>
                    <p className="text-sm font-semibold text-gray-800">Job details</p>
                    <p className="mt-1 text-xs text-gray-500">Role and company information</p>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                        <Code2 size={20} />
                    </div>
                    <p className="text-sm font-semibold text-gray-800">Requirements</p>
                    <p className="mt-1 text-xs text-gray-500">Skills and qualifications</p>
                </div>

                <div className="rounded-2xl border border-gray-100 bg-white p-4 shadow-sm">
                    <div className="mb-3 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                        <ClipboardCheck size={20} />
                    </div>
                    <p className="text-sm font-semibold text-gray-800">Assessment</p>
                    <p className="mt-1 text-xs text-gray-500">Difficulty and duration</p>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
                {message && (
                    <div role="status" className="rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-medium text-green-700">
                        {message}
                    </div>
                )}

                {error && (
                    <div role="alert" className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
                        {error}
                    </div>
                )}

                <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                            <BriefcaseBusiness size={20} />
                        </div>
                        <div>
                            <h2 className="font-bold text-gray-900">Basic Job Information</h2>
                            <p className="text-xs text-gray-500">Tell candidates about the opportunity.</p>
                        </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <label className={labelClass}>Job Title</label>
                            <input
                                type="text"
                                required
                                value={jobTitle}
                                onChange={(event) => setJobTitle(event.target.value)}
                                placeholder="e.g. Frontend Developer"
                                className={inputClass}
                            />
                        </div>

                        <div>
                            <label className={labelClass}>Company Name</label>
                            <div className="relative">
                                <Building2 className="absolute left-3 top-3.5 text-gray-400" size={17} />
                                <input
                                    type="text"
                                    required
                                    value={company}
                                    onChange={(event) => setCompany(event.target.value)}
                                    placeholder="Enter company name"
                                    className={`${inputClass} pl-10`}
                                />
                            </div>
                        </div>
                    </div>

                    <div className="mt-5">
                        <label className={labelClass}>Job Description</label>
                        <textarea
                            required
                            value={description}
                            onChange={(event) => setDescription(event.target.value)}
                            placeholder="Describe the responsibilities, expectations and role..."
                            rows={5}
                            className={`${inputClass} resize-y`}
                        />
                    </div>
                </section>

                <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-purple-50 text-purple-600">
                            <GraduationCap size={20} />
                        </div>
                        <div>
                            <h2 className="font-bold text-gray-900">Candidate Requirements</h2>
                            <p className="text-xs text-gray-500">Define the skills and background required.</p>
                        </div>
                    </div>

                    <div>
                        <label className={labelClass}>Required Technical Skills</label>
                        <div className="relative">
                            <Code2 className="absolute left-3 top-3.5 text-gray-400" size={17} />
                            <input
                                type="text"
                                required
                                value={skills}
                                onChange={(event) => setSkills(event.target.value)}
                                placeholder="React, TypeScript, JavaScript"
                                className={`${inputClass} pl-10`}
                            />
                        </div>
                        <p className="mt-2 text-xs text-gray-400">
                            Separate each skill with a comma.
                        </p>
                    </div>

                    <div className="mt-5 grid gap-5 sm:grid-cols-2">
                        <div>
                            <label className={labelClass}>Minimum Experience</label>
                            <select
                                required
                                value={experience}
                                onChange={(event) => setExperience(event.target.value)}
                                className={inputClass}
                            >
                                <option value="">Select experience</option>
                                <option value="Fresher">Fresher</option>
                                <option value="1-2 Years">1-2 Years</option>
                                <option value="3-5 Years">3-5 Years</option>
                                <option value="5+ Years">5+ Years</option>
                            </select>
                        </div>

                        <div>
                            <label className={labelClass}>Required Qualification</label>
                            <input
                                type="text"
                                required
                                value={qualification}
                                onChange={(event) => setQualification(event.target.value)}
                                placeholder="e.g. B.Tech in Computer Science"
                                className={inputClass}
                            />
                        </div>
                    </div>
                </section>

                <section className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6 flex items-center gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                            <ClipboardCheck size={20} />
                        </div>
                        <div>
                            <h2 className="font-bold text-gray-900">Assessment Settings</h2>
                            <p className="text-xs text-gray-500">Choose how candidates will be assessed.</p>
                        </div>
                    </div>

                    <div className="grid gap-5 sm:grid-cols-2">
                        <div>
                            <label className={labelClass}>Assessment Type</label>
                            <select
                                required
                                value={assessmentType}
                                onChange={(event) => setAssessmentType(event.target.value)}
                                className={inputClass}
                            >
                                <option value="">Select assessment type</option>
                                <option value="Technical">Technical</option>
                                <option value="Coding">Coding</option>
                                <option value="Aptitude">Aptitude</option>
                                <option value="Domain-specific">Domain-specific</option>
                            </select>
                        </div>

                        <div>
                            <label className={labelClass}>Difficulty Level</label>
                            <select
                                required
                                value={difficulty}
                                onChange={(event) => setDifficulty(event.target.value)}
                                className={inputClass}
                            >
                                <option value="">Select difficulty</option>
                                <option value="Easy">Easy</option>
                                <option value="Medium">Medium</option>
                                <option value="Hard">Hard</option>
                            </select>
                        </div>
                    </div>

                    <div className="mt-5">
                        <label className={labelClass}>Assessment Duration</label>
                        <div className="relative">
                            <Clock className="absolute left-3 top-3.5 text-gray-400" size={17} />
                            <select
                                required
                                value={duration}
                                onChange={(event) => setDuration(event.target.value)}
                                className={`${inputClass} pl-10 sm:max-w-md`}
                            >
                                <option value="">Select duration</option>
                                <option value="15 minutes">15 minutes</option>
                                <option value="30 minutes">30 minutes</option>
                                <option value="45 minutes">45 minutes</option>
                                <option value="60 minutes">60 minutes</option>
                            </select>
                        </div>
                    </div>
                </section>

                <div className="flex flex-col gap-4 rounded-2xl border border-blue-100 bg-blue-50/70 p-5 sm:flex-row sm:items-center sm:justify-between">
                    <div className="flex items-start gap-3">
                        <Sparkles className="mt-0.5 shrink-0 text-blue-600" size={20} />
                        <div>
                            <p className="text-sm font-semibold text-gray-800">Ready to create your job?</p>
                            <p className="mt-1 text-xs leading-5 text-gray-500">
                                Review the information above before saving your job configuration.
                            </p>
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                        <Save size={17} />
                        {loading ? 'Saving...' : 'Save Job Configuration'}
                    </button>
                </div>
            </form>
        </div>
    )
}

export default JobConfiguration
