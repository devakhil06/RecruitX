
import { useState } from 'react'

function AssessmentRubric() {
    const [criteria, setCriteria] = useState([
        { name: 'React Knowledge', weight: 30 },
        { name: 'JavaScript', weight: 25 },
        { name: 'Problem Solving', weight: 20 },
        { name: 'HTML/CSS', weight: 15 },
        { name: 'Communication', weight: 10 },
    ])

    const totalWeight = criteria.reduce(
        (total, item) => total + item.weight,
        0
    )
    const [saveStatus, setSaveStatus] = useState('')

    const handleWeightChange = (index: number, value: number) => {
        setSaveStatus('')
        setCriteria((previous) =>
            previous.map((item, i) =>
                i === index ? { ...item, weight: value } : item
            )
        )
    }

    const handleSaveRubric = () => {
        if (totalWeight !== 100) {
            setSaveStatus('Total weightage must equal 100%.')
            return
        }

        setSaveStatus('Assessment rubric saved successfully!')
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-4xl">
                <h1 className="mb-2 text-3xl font-bold text-blue-700">
                    JD-to-Assessment Rubric
                </h1>

                <p className="mb-8 text-gray-600">
                    Configure evaluation criteria and their weightage for candidate assessment.
                </p>

                <div className="rounded-xl border border-gray-200 bg-white p-8">
                    <h2 className="mb-6 text-xl font-semibold text-gray-800">
                        Frontend Developer - Evaluation Criteria
                    </h2>

                    <div className="space-y-6">
                        {criteria.map((item, index) => (
                            <div key={item.name}>
                                <div className="mb-2 flex items-center justify-between">
                                    <label className="font-medium text-gray-700">
                                        {item.name}
                                    </label>

                                    <span className="font-semibold text-blue-700">
                                        {item.weight}%
                                    </span>
                                </div>

                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={item.weight}
                                    onChange={(event) =>
                                        handleWeightChange(index, Number(event.target.value))
                                    }
                                    className="w-full cursor-pointer"
                                />
                            </div>
                        ))}
                    </div>

                    <div className="mt-8 rounded-lg bg-blue-50 p-5">
                        <div className="flex justify-between">
                            <span className="font-semibold text-gray-800">
                                Total Weightage
                            </span>

                            <span
                                className={`font-bold ${totalWeight === 100
                                        ? 'text-green-700'
                                        : 'text-red-600'
                                    }`}
                            >
                                {totalWeight}%
                            </span>
                        </div>

                        <button
                            type="button"
                            onClick={handleSaveRubric}
                            className="mt-6 rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
                        >
                            Save Assessment Rubric
                        </button>

                        {saveStatus && (
                            <p className="mt-4 text-sm font-medium text-blue-700">
                                {saveStatus}
                            </p>
                        )}

                        <p className="mt-2 text-sm text-gray-600">
                            The total weightage should equal 100%.
                        </p>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default AssessmentRubric
