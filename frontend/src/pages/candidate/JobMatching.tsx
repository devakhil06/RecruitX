
import { useState } from 'react'

const matchedJobs = [
    {
        title: 'Frontend Developer',
        company: 'ABC Technologies',
        match: 85,
        matchedSkills: ['React', 'JavaScript', 'HTML', 'CSS'],
        missingSkills: ['TypeScript'],
        status: 'Recommended',
    },
    {
        title: 'Python Developer',
        company: 'XYZ Solutions',
        match: 72,
        matchedSkills: ['Python', 'SQL', 'FastAPI'],
        missingSkills: ['Django', 'Docker'],
        status: 'Recommended',
    },
    {
        title: 'AI/ML Engineer',
        company: 'Innovate AI',
        match: 65,
        matchedSkills: ['Python', 'Machine Learning'],
        missingSkills: ['Deep Learning', 'TensorFlow'],
        status: 'Under Review',
    },
]

function JobMatching() {
    const [applications, setApplications] = useState(
        matchedJobs.map((job) => ({
            ...job,
            applicationStatus: 'Not Applied',
        }))
    )

    const updateApplicationStatus = (
        index: number,
        newStatus: string
    ) => {
        setApplications((previousApplications) =>
            previousApplications.map((job, i) =>
                i === index
                    ? { ...job, applicationStatus: newStatus }
                    : job
            )
        )
    }

    const totalApplications = applications.filter(
        (job) => job.applicationStatus !== 'Not Applied'
    ).length

    const appliedCount = applications.filter(
        (job) => job.applicationStatus === 'Applied'
    ).length

    const interviewCount = applications.filter(
        (job) => job.applicationStatus === 'Interview Scheduled'
    ).length

    const selectedCount = applications.filter(
        (job) => job.applicationStatus === 'Selected'
    ).length

    const rejectedCount = applications.filter(
        (job) => job.applicationStatus === 'Rejected'
    ).length

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-6xl">
                <h1 className="mb-2 text-3xl font-bold text-blue-700">
                    Job Matching & Recommendations
                </h1>

                <p className="mb-8 text-gray-600">
                    Explore job opportunities based on your verified skills and profile.
                </p>

                <div className="mb-8 grid grid-cols-2 gap-4 md:grid-cols-5">
                    {[
                        { label: 'Total Applied', count: totalApplications },
                        { label: 'Applied', count: appliedCount },
                        { label: 'Interviews', count: interviewCount },
                        { label: 'Selected', count: selectedCount },
                        { label: 'Rejected', count: rejectedCount },
                    ].map((item) => (
                        <div
                            key={item.label}
                            className="rounded-xl border bg-white p-4 shadow-sm"
                        >
                            <p className="text-sm text-gray-500">{item.label}</p>
                            <p className="mt-2 text-2xl font-bold text-blue-700">
                                {item.count}
                            </p>
                        </div>
                    ))}
                </div>

                <div className="space-y-6">
                    {applications.map((job, index) => (
                        <div
                            key={job.title}
                            className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-4">
                                <div>
                                    <h2 className="text-xl font-semibold text-gray-800">
                                        {job.title}
                                    </h2>
                                    <p className="text-gray-500">{job.company}</p>
                                </div>

                                <div className="text-right">
                                    <p className="text-2xl font-bold text-blue-700">
                                        {job.match}%
                                    </p>
                                    <p className="text-sm text-gray-500">Skill Match</p>
                                </div>
                            </div>

                            <div className="mt-5">
                                <div className="mb-2 h-3 overflow-hidden rounded-full bg-gray-200">
                                    <div
                                        className="h-full rounded-full bg-blue-600"
                                        style={{ width: `${job.match}%` }}
                                    />
                                </div>
                            </div>

                            <div className="mt-5 grid gap-5 md:grid-cols-2">
                                <div>
                                    <h3 className="mb-2 font-semibold text-green-700">
                                        Matching Skills
                                    </h3>

                                    <div className="flex flex-wrap gap-2">
                                        {job.matchedSkills.map((skill) => (
                                            <span
                                                key={skill}
                                                className="rounded-full bg-green-100 px-3 py-1 text-sm text-green-800"
                                            >
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>

                                <div>
                                    <h3 className="mb-2 font-semibold text-red-700">
                                        Skills to Improve
                                    </h3>

                                    <div className="flex flex-wrap gap-2">
                                        {job.missingSkills.map((skill) => (
                                            <span
                                                key={skill}
                                                className="rounded-full bg-red-100 px-3 py-1 text-sm text-red-800"
                                            >
                                                {skill}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-gray-100 pt-4">
                                <div className="flex flex-wrap items-center gap-2">
                                    <label
                                        htmlFor={`application-status-${index}`}
                                        className="text-sm font-medium text-gray-600"
                                    >
                                        Application Status:
                                    </label>

                                    <select
                                        id={`application-status-${index}`}
                                        value={job.applicationStatus}
                                        onChange={(e) =>
                                            updateApplicationStatus(index, e.target.value)
                                        }
                                        className="rounded-lg border border-gray-300 p-2 text-sm"
                                    >
                                        <option value="Not Applied">Not Applied</option>
                                        <option value="Applied">Applied</option>
                                        <option value="Interview Scheduled">
                                            Interview Scheduled
                                        </option>
                                        <option value="Selected">Selected</option>
                                        <option value="Rejected">Rejected</option>
                                    </select>
                                </div>

                                <button
                                    type="button"
                                    onClick={() =>
                                        alert(`You selected ${job.title} at ${job.company}`)
                                    }
                                    className="rounded-lg bg-blue-600 px-5 py-2 font-medium text-white hover:bg-blue-700"
                                >
                                    View Opportunity
                                </button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}

export default JobMatching
