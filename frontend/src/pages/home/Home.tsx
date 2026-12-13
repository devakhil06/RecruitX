
import { Link } from 'react-router-dom'
import {
    FileText,
    BrainCircuit,
    Mic,
    Target,
    Upload,
    Search,
    CheckCircle2,
    BriefcaseBusiness,
    ArrowRight,
    Sparkles,
    Users,
} from 'lucide-react'

function Home() {
    const features = [
        {
            icon: FileText,
            title: 'Resume Analysis',
            description: 'Extract candidate skills, education, projects, and experience using NLP.',
            color: 'bg-blue-50 text-blue-600',
        },
        {
            icon: BrainCircuit,
            title: 'Smart Assessments',
            description: 'Evaluate candidates through assessments tailored to specific job roles.',
            color: 'bg-purple-50 text-purple-600',
        },
        {
            icon: Mic,
            title: 'AI Interviews',
            description: 'Conduct structured interviews with AI-assisted candidate evaluation.',
            color: 'bg-emerald-50 text-emerald-600',
        },
        {
            icon: Target,
            title: 'Job Matching',
            description: 'Connect candidate profiles with relevant job opportunities.',
            color: 'bg-orange-50 text-orange-600',
        },
    ]

    const workflow = [
        {
            number: '01',
            title: 'Resume Upload',
            description: 'Candidates upload their resumes in PDF format.',
            icon: Upload,
        },
        {
            number: '02',
            title: 'NLP Extraction',
            description: 'Extract skills, education, projects, and experience.',
            icon: Search,
        },
        {
            number: '03',
            title: 'Skill Verification',
            description: 'Candidates review and confirm their extracted details.',
            icon: CheckCircle2,
        },
        {
            number: '04',
            title: 'Role Selection',
            description: 'Candidates explore and select suitable job roles.',
            icon: BriefcaseBusiness,
        },
        {
            number: '05',
            title: 'Adaptive Assessment',
            description: 'Complete assessments customized for the selected role.',
            icon: BrainCircuit,
        },
        {
            number: '06',
            title: 'AI Interview',
            description: 'Answer structured questions based on candidate profiles.',
            icon: Mic,
        },
        {
            number: '07',
            title: 'Job Matching',
            description: 'Discover job recommendations based on candidate profiles.',
            icon: Target,
        },
    ]

    return (
        <div className="min-h-screen bg-white text-gray-800">
            {/* Navigation */}
            <nav className="sticky top-0 z-40 border-b border-gray-100 bg-white/95 backdrop-blur">
                <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-5 py-4 sm:px-8">
                    <a href="#home" className="flex items-center gap-2">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white">
                            <BriefcaseBusiness size={22} />
                        </div>
                        <span className="text-2xl font-bold tracking-tight text-gray-900">
                            Recruit<span className="text-blue-600">X</span>
                        </span>
                    </a>

                    <div className="order-3 flex w-full items-center justify-center gap-5 text-sm font-medium text-gray-500 sm:order-none sm:w-auto sm:gap-7">
                        <a href="#home" className="transition hover:text-blue-600">Home</a>
                        <a href="#features" className="transition hover:text-blue-600">Features</a>
                        <a href="#workflow" className="transition hover:text-blue-600">Workflow</a>
                        <a href="#about" className="transition hover:text-blue-600">About</a>
                    </div>

                    <div className="flex items-center gap-2 sm:gap-3">
                        <Link
                            to="/login"
                            className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 transition hover:bg-gray-50"
                        >
                            Login
                        </Link>
                        <Link
                            to="/signup"
                            className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
                        >
                            Get Started
                        </Link>
                    </div>
                </div>
            </nav>

            {/* Hero */}
            <section id="home" className="relative overflow-hidden bg-gradient-to-br from-blue-50 via-white to-indigo-50">
                <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 md:grid-cols-2 md:py-28">
                    <div>
                        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-100 bg-white px-4 py-2 text-sm font-semibold text-blue-700 shadow-sm">
                            <Sparkles size={16} />
                            AI-Powered Recruitment Platform
                        </div>

                        <h1 className="max-w-2xl text-4xl font-bold leading-tight tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
                            Smarter Hiring.
                            <span className="block text-blue-600">Better Careers.</span>
                        </h1>

                        <p className="mt-6 max-w-xl text-base leading-8 text-gray-600 sm:text-lg">
                            RecruitX uses NLP, AI assessments, and intelligent job matching
                            to connect the right candidates with the right opportunities.
                        </p>

                        <div className="mt-9 flex flex-wrap gap-4">
                            <Link
                                to="/signup"
                                className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-7 py-3.5 font-semibold text-white shadow-lg shadow-blue-200 transition hover:-translate-y-0.5 hover:bg-blue-700"
                            >
                                Get Started
                                <ArrowRight size={18} />
                            </Link>

                            <Link
                                to="/login"
                                className="rounded-xl border border-gray-200 bg-white px-7 py-3.5 font-semibold text-gray-700 transition hover:bg-gray-50"
                            >
                                Explore Portal
                            </Link>
                        </div>

                        <div className="mt-9 flex flex-wrap items-center gap-5 text-sm text-gray-500">
                            <div className="flex items-center gap-2">
                                <CheckCircle2 size={17} className="text-green-600" />
                                Smarter screening
                            </div>
                            <div className="flex items-center gap-2">
                                <CheckCircle2 size={17} className="text-green-600" />
                                Skill-based matching
                            </div>
                        </div>
                    </div>

                    <div className="relative mx-auto w-full max-w-md">
                        <div className="absolute -left-8 top-10 h-32 w-32 rounded-full bg-blue-200/50 blur-3xl" />
                        <div className="absolute -right-8 bottom-0 h-40 w-40 rounded-full bg-purple-200/50 blur-3xl" />

                        <div className="relative space-y-4 rounded-3xl border border-white bg-white/90 p-5 shadow-2xl shadow-blue-100 sm:p-7">
                            <div className="flex items-center justify-between">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">Recruitment overview</p>
                                    <h3 className="mt-1 text-xl font-bold text-gray-900">Your hiring journey</h3>
                                </div>
                                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                    <Users size={22} />
                                </div>
                            </div>

                            <div className="space-y-3">
                                <div className="flex items-center gap-4 rounded-2xl bg-blue-50 p-4">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-blue-600">
                                        <FileText size={21} />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-800">Resume Analysis</p>
                                        <p className="mt-1 text-xs text-gray-500">Understand candidate profiles</p>
                                    </div>
                                    <CheckCircle2 className="ml-auto text-green-600" size={20} />
                                </div>

                                <div className="flex items-center gap-4 rounded-2xl bg-purple-50 p-4">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-purple-600">
                                        <BrainCircuit size={21} />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-800">Smart Assessment</p>
                                        <p className="mt-1 text-xs text-gray-500">Evaluate role-specific skills</p>
                                    </div>
                                    <CheckCircle2 className="ml-auto text-green-600" size={20} />
                                </div>

                                <div className="flex items-center gap-4 rounded-2xl bg-emerald-50 p-4">
                                    <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-emerald-600">
                                        <Target size={21} />
                                    </div>
                                    <div>
                                        <p className="font-semibold text-gray-800">Job Matching</p>
                                        <p className="mt-1 text-xs text-gray-500">Find suitable opportunities</p>
                                    </div>
                                    <CheckCircle2 className="ml-auto text-green-600" size={20} />
                                </div>
                            </div>

                            <div className="rounded-2xl bg-gray-900 p-5 text-white">
                                <p className="text-sm text-gray-300">One platform. A smarter process.</p>
                                <p className="mt-1 text-lg font-bold">Welcome to RecruitX</p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Features */}
            <section id="features" className="px-5 py-20 sm:px-8 md:py-24">
                <div className="mx-auto max-w-7xl">
                    <div className="mx-auto max-w-2xl text-center">
                        <span className="text-sm font-bold uppercase tracking-wider text-blue-600">What we offer</span>
                        <h2 className="mt-3 text-3xl font-bold text-gray-900 sm:text-4xl">
                            Everything you need for smarter recruitment
                        </h2>
                        <p className="mt-4 leading-7 text-gray-500">
                            A connected approach to candidate screening, evaluation, and job discovery.
                        </p>
                    </div>

                    <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {features.map((feature) => {
                            const Icon = feature.icon
                            return (
                                <div
                                    key={feature.title}
                                    className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition duration-300 hover:-translate-y-1 hover:shadow-lg"
                                >
                                    <div className={`flex h-12 w-12 items-center justify-center rounded-xl ${feature.color}`}>
                                        <Icon size={24} />
                                    </div>
                                    <h3 className="mt-5 text-lg font-bold text-gray-900">{feature.title}</h3>
                                    <p className="mt-3 text-sm leading-7 text-gray-500">{feature.description}</p>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </section>

            {/* Workflow */}
            <section id="workflow" className="bg-gray-50 px-5 py-20 sm:px-8 md:py-24">
                <div className="mx-auto max-w-7xl">
                    <div className="mx-auto max-w-2xl text-center">
                        <span className="text-sm font-bold uppercase tracking-wider text-blue-600">Simple process</span>
                        <h2 className="mt-3 text-3xl font-bold text-gray-900 sm:text-4xl">
                            How RecruitX Works
                        </h2>
                        <p className="mt-4 leading-7 text-gray-500">
                            Follow the recruitment journey from resume upload to job matching.
                        </p>
                    </div>

                    <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
                        {workflow.map((step) => {
                            const Icon = step.icon
                            return (
                                <div
                                    key={step.number}
                                    className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm transition hover:-translate-y-1 hover:shadow-md"
                                >
                                    <div className="flex items-center justify-between">
                                        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-600">
                                            <Icon size={22} />
                                        </div>
                                        <span className="rounded-full bg-gray-100 px-3 py-1 text-xs font-bold text-gray-500">
                                            STEP {step.number}
                                        </span>
                                    </div>
                                    <h3 className="mt-5 font-bold text-gray-900">{step.title}</h3>
                                    <p className="mt-2 text-sm leading-6 text-gray-500">{step.description}</p>
                                </div>
                            )
                        })}
                    </div>
                </div>
            </section>

            {/* About */}
            <section id="about" className="px-5 py-20 sm:px-8 md:py-24">
                <div className="mx-auto max-w-4xl rounded-3xl border border-blue-100 bg-blue-50/60 px-6 py-12 text-center sm:px-12">
                    <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-blue-600 shadow-sm">
                        <Sparkles size={27} />
                    </div>
                    <h2 className="mt-5 text-3xl font-bold text-gray-900">About RecruitX</h2>
                    <p className="mt-5 text-base leading-8 text-gray-600">
                        RecruitX is an AI-driven recruitment automation platform that
                        combines Natural Language Processing and Robotic Process
                        Automation to improve candidate evaluation, reduce manual
                        screening effort, and support better hiring decisions.
                    </p>
                </div>
            </section>

            {/* Call to action */}
            <section className="bg-blue-700 px-5 py-16 text-center sm:px-8 md:py-20">
                <div className="mx-auto max-w-3xl">
                    <h2 className="text-3xl font-bold text-white sm:text-4xl">
                        Ready to Experience Smarter Recruitment?
                    </h2>
                    <p className="mx-auto mt-5 max-w-2xl leading-7 text-blue-100">
                        Join RecruitX and discover a smarter way to connect skills,
                        opportunities, and talent.
                    </p>

                    <div className="mt-8 flex flex-wrap justify-center gap-4">
                        <Link
                            to="/signup"
                            className="rounded-xl bg-white px-7 py-3.5 font-semibold text-blue-700 transition hover:bg-blue-50"
                        >
                            Create Account
                        </Link>
                        <Link
                            to="/login"
                            className="rounded-xl border border-blue-300 px-7 py-3.5 font-semibold text-white transition hover:bg-blue-600"
                        >
                            Login
                        </Link>
                    </div>
                </div>
            </section>

            {/* Footer */}
            <footer className="bg-gray-950 px-5 py-9 text-center text-gray-400 sm:px-8">
                <h3 className="text-2xl font-bold text-white">
                    Recruit<span className="text-blue-400">X</span>
                </h3>
                <p className="mt-2 text-sm">
                    AI-Driven Recruitment Automation Using NLP and RPA
                </p>
                <p className="mt-5 text-xs text-gray-500">
                    © 2026 RecruitX. All rights reserved.
                </p>
            </footer>
        </div>
    )
}

export default Home
