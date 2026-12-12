
import { useState } from 'react'

interface Criterion {
    name: string
    weight: number
}

function InterviewDesigner() {
    const [difficulty, setDifficulty] = useState('Medium')
    const [tone, setTone] = useState('Professional')
    const [duration, setDuration] = useState('30')

    const [categories, setCategories] = useState([
        'Technical Knowledge',
        'Problem Solving',
        'Project Understanding',
        'Communication',
        'Confidence',
    ])

    const [criteria, setCriteria] = useState<Criterion[]>([
        { name: 'Technical Knowledge', weight: 30 },
        { name: 'Problem Solving', weight: 25 },
        { name: 'Project Understanding', weight: 20 },
        { name: 'Communication', weight: 15 },
        { name: 'Confidence', weight: 10 },
    ])

    const [saveStatus, setSaveStatus] = useState('')
    const [micStatus, setMicStatus] = useState('Not tested')

    const availableCategories = [
        'Technical Knowledge',
        'Problem Solving',
        'Project Understanding',
        'Communication',
        'Confidence',
    ]

    const selectedCriteria = criteria.filter((item) =>
        categories.includes(item.name)
    )

    const totalWeight = selectedCriteria.reduce(
        (total, item) => total + item.weight,
        0
    )

    const testMicrophone = async () => {
        if (!navigator.mediaDevices?.getUserMedia) {
            setMicStatus('Microphone testing is not supported by this browser or connection.')
            return
        }

        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
            })

            setMicStatus('Microphone is working.')

            stream.getTracks().forEach((track) => track.stop())
        } catch {
            setMicStatus('Microphone access denied or unavailable.')
        }
    }

    const handleCategoryChange = (category: string) => {
        setSaveStatus('')

        setCategories((previous) =>
            previous.includes(category)
                ? previous.filter((item) => item !== category)
                : [...previous, category]
        )
    }

    const handleWeightChange = (name: string, weight: number) => {
        setSaveStatus('')

        setCriteria((previous) =>
            previous.map((item) =>
                item.name === name
                    ? { ...item, weight }
                    : item
            )
        )
    }

    const handleSave = () => {
        if (categories.length === 0) {
            setSaveStatus('Please select at least one question category.')
            return
        }

        if (totalWeight !== 100) {
            setSaveStatus(
                `Selected evaluation criteria must total 100%. Current total: ${totalWeight}%.`
            )
            return
        }

        setSaveStatus(
            'Interview configuration validated successfully.'
        )
    }

    return (
        <div className="min-h-screen bg-gray-50 p-8">
            <div className="mx-auto max-w-4xl">
                <h1 className="mb-2 text-3xl font-bold text-blue-700">
                    AI Interviewer Designer
                </h1>

                <p className="mb-8 text-gray-600">
                    Configure how the AI interviewer conducts and evaluates candidate interviews.
                </p>

                <div className="space-y-6 rounded-xl border border-gray-200 bg-white p-8">

                    {/* Interview Difficulty */}
                    <div>
                        <label className="mb-2 block font-semibold text-gray-700">
                            Interview Difficulty
                        </label>

                        <select
                            value={difficulty}
                            onChange={(event) => {
                                setDifficulty(event.target.value)
                                setSaveStatus('')
                            }}
                            className="w-full rounded-lg border border-gray-300 p-3"
                        >
                            <option>Easy</option>
                            <option>Medium</option>
                            <option>Hard</option>
                        </select>
                    </div>

                    {/* Interview Tone */}
                    <div>
                        <label className="mb-2 block font-semibold text-gray-700">
                            Interview Tone
                        </label>

                        <select
                            value={tone}
                            onChange={(event) => {
                                setTone(event.target.value)
                                setSaveStatus('')
                            }}
                            className="w-full rounded-lg border border-gray-300 p-3"
                        >
                            <option>Professional</option>
                            <option>Friendly</option>
                            <option>Formal</option>
                        </select>
                    </div>

                    {/* Interview Duration */}
                    <div>
                        <label className="mb-2 block font-semibold text-gray-700">
                            Interview Duration
                        </label>

                        <select
                            value={duration}
                            onChange={(event) => {
                                setDuration(event.target.value)
                                setSaveStatus('')
                            }}
                            className="w-full rounded-lg border border-gray-300 p-3"
                        >
                            <option value="15">15 Minutes</option>
                            <option value="30">30 Minutes</option>
                            <option value="45">45 Minutes</option>
                            <option value="60">60 Minutes</option>
                        </select>
                    </div>

                    {/* Question Categories */}
                    <div className="rounded-lg border p-5">
                        <h2 className="mb-4 text-xl font-semibold text-gray-800">
                            Question Categories
                        </h2>

                        <p className="mb-4 text-sm text-gray-500">
                            Select the categories that should be included in the interview evaluation.
                        </p>

                        <div className="space-y-3">
                            {availableCategories.map((category) => (
                                <label
                                    key={category}
                                    className="flex items-center gap-3 text-gray-700"
                                >
                                    <input
                                        type="checkbox"
                                        checked={categories.includes(category)}
                                        onChange={() =>
                                            handleCategoryChange(category)
                                        }
                                        className="h-4 w-4"
                                    />

                                    {category}
                                </label>
                            ))}
                        </div>
                    </div>

                    {/* Evaluation Weightage */}
                    <div className="rounded-lg border p-5">
                        <h2 className="mb-2 text-xl font-semibold text-gray-800">
                            Evaluation Weightage
                        </h2>

                        <p className="mb-5 text-sm text-gray-500">
                            Adjust the importance of each category. Only selected categories contribute to the total.
                        </p>

                        {criteria.map((item) => (
                            <div key={item.name} className="mb-5">
                                <div className="mb-1 flex justify-between">
                                    <label className="font-medium text-gray-700">
                                        {item.name}
                                        {!categories.includes(item.name) && (
                                            <span className="ml-2 text-xs text-gray-400">
                                                (Not selected)
                                            </span>
                                        )}
                                    </label>

                                    <span className="font-medium">
                                        {item.weight}%
                                    </span>
                                </div>

                                <input
                                    type="range"
                                    min="0"
                                    max="100"
                                    value={item.weight}
                                    onChange={(event) =>
                                        handleWeightChange(
                                            item.name,
                                            Number(event.target.value)
                                        )
                                    }
                                    className="w-full"
                                />
                            </div>
                        ))}

                        <div className="mt-4 border-t pt-4">
                            <p className="font-semibold">
                                Total Selected Weightage: {totalWeight}%
                            </p>

                            <p
                                className={
                                    totalWeight === 100
                                        ? 'mt-2 text-green-600'
                                        : 'mt-2 text-red-600'
                                }
                            >
                                {totalWeight === 100
                                    ? 'Weightage is valid.'
                                    : 'Selected criteria must total exactly 100%.'}
                            </p>
                        </div>
                    </div>

                    {/* Microphone Check */}
                    <div className="rounded-lg border p-5">
                        <h2 className="mb-3 text-xl font-semibold text-gray-800">
                            Voice Configuration Check
                        </h2>

                        <button
                            type="button"
                            onClick={testMicrophone}
                            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                        >
                            Test Microphone
                        </button>

                        <p className="mt-3 text-gray-700">
                            Microphone Status: {micStatus}
                        </p>
                    </div>

                    {/* Save Configuration */}
                    <button
                        type="button"
                        onClick={handleSave}
                        className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
                    >
                        Validate Interview Configuration
                    </button>

                    {saveStatus && (
                        <p
                            className={`rounded-lg p-3 font-medium ${
                                saveStatus.includes('successfully')
                                    ? 'bg-green-50 text-green-700'
                                    : 'bg-red-50 text-red-700'
                            }`}
                        >
                            {saveStatus}
                        </p>
                    )}
                </div>
            </div>
        </div>
    )
}

export default InterviewDesigner
