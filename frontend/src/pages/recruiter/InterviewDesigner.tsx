
import { useState } from 'react'

function InterviewDesigner() {
    const [difficulty, setDifficulty] = useState('Medium')
    const [tone, setTone] = useState('Professional')
    const [duration, setDuration] = useState('30')
    const [categories, setCategories] = useState([
        'Technical Knowledge',
        'Problem Solving',
        'Project Understanding',
        'Communication',
    ])
    const [saveStatus, setSaveStatus] = useState('')
    const [criteria, setCriteria] = useState([
        { name: 'Technical Knowledge', weight: 30 },
        { name: 'Problem Solving', weight: 25 },
        { name: 'Project Understanding', weight: 20 },
        { name: 'Communication', weight: 15 },
        { name: 'Confidence', weight: 10 },
    ])
    const [micStatus, setMicStatus] = useState('Not tested')

    const testMicrophone = async () => {
        try {
            const stream = await navigator.mediaDevices.getUserMedia({
                audio: true,
            })

            setMicStatus('Microphone is working.')

            stream.getTracks().forEach((track) => track.stop())
        } catch (error) {
            setMicStatus('Microphone access denied or unavailable.')
        }
    }

    const totalWeight = criteria.reduce(
        (total, item) => total + item.weight,
        0
    )

    const availableCategories = [
        'Technical Knowledge',
        'Problem Solving',
        'Project Understanding',
        'Communication',
        'Behavioral Questions',
    ]

    const handleCategoryChange = (category: string) => {
        setSaveStatus('')

        setCategories((previous) =>
            previous.includes(category)
                ? previous.filter((item) => item !== category)
                : [...previous, category]
        )
    }

    const handleSave = () => {
        if (categories.length === 0) {
            setSaveStatus('Please select at least one question category.')
            return
        }
        if (totalWeight !== 100) {
            setSaveStatus('Evaluation weightage must equal 100%.')
            return
        }
        setSaveStatus('Interview configuration saved successfully!')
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

                    <div>
                        <h2 className="mb-3 font-semibold text-gray-700">
                            Question Categories
                        </h2>
                        <div className="mt-6 rounded-lg border p-5">
                            <h2 className="mb-4 text-xl font-semibold">
                                Evaluation Weightage
                            </h2>

                            {criteria.map((item, index) => (
                                <div key={item.name} className="mb-4">
                                    <div className="mb-1 flex justify-between">
                                        <label>{item.name}</label>
                                        <span>{item.weight}%</span>
                                    </div>

                                    <input
                                        type="range"
                                        min="0"
                                        max="100"
                                        value={item.weight}
                                        onChange={(e) => {
                                            const updated = [...criteria]
                                            updated[index].weight = Number(e.target.value)
                                            setCriteria(updated)
                                        }}
                                        className="w-full"
                                    />
                                </div>
                            ))}

                            <p className="mt-3 font-semibold">
                                Total Weightage: {totalWeight}%
                            </p>

                            <p className={totalWeight === 100 ? 'text-green-600' : 'text-red-600'}>
                                {totalWeight === 100
                                    ? 'Weightage is valid.'
                                    : 'Total weightage must equal 100%.'}
                            </p>
                        </div>

                        <div className="mt-6 rounded-lg border p-5">
                            <h2 className="mb-3 text-xl font-semibold">
                                Voice Configuration Check
                            </h2>

                            <button
                                type="button"
                                onClick={testMicrophone}
                                className="rounded bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                            >
                                Test Microphone
                            </button>

                            <p className="mt-3">
                                Microphone Status: {micStatus}
                            </p>
                        </div>

                        <div className="space-y-3">
                            {availableCategories.map((category) => (
                                <label
                                    key={category}
                                    className="flex items-center gap-3 text-gray-700"
                                >
                                    <input
                                        type="checkbox"
                                        checked={categories.includes(category)}
                                        onChange={() => handleCategoryChange(category)}
                                        className="h-4 w-4"
                                    />
                                    {category}
                                </label>
                            ))}
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={handleSave}
                        className="rounded-lg bg-blue-600 px-6 py-3 font-medium text-white hover:bg-blue-700"
                    >
                        Save Interview Configuration
                    </button>

                    {saveStatus && (
                        <p className="font-medium text-blue-700">{saveStatus}</p>
                    )}
                </div>
            </div>
        </div>
    )
}

export default InterviewDesigner
