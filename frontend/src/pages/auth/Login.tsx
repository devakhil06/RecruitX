
import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, ShieldCheck, Sparkles } from 'lucide-react'

import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'
import authService from '../../services/authService'
import { useAuth } from '../../context/AuthContext'

function Login() {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [message, setMessage] = useState('')
    const [loading, setLoading] = useState(false)

    const navigate = useNavigate()
    const { login } = useAuth()

    const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
        event.preventDefault()

        setMessage('')
        setLoading(true)

        try {
            const response = await authService.login({
                email,
                password,
            })

            login(
                {
                    id: response.user.id,
                    full_name: response.user.full_name,
                    email: response.user.email,
                    role: response.user.role,
                },
                response.access_token
            )

            if (response.user.role === 'candidate') {
                navigate('/candidate/dashboard')
            } else if (response.user.role === 'recruiter') {
                navigate('/recruiter/dashboard')
            }
        } catch (error) {
            const apiError = error as {
                response?: {
                    data?: {
                        detail?: string
                    }
                }
            }

            setMessage(
                apiError.response?.data?.detail ||
                'Login failed. Please try again.'
            )
        } finally {
            setLoading(false)
        }
    }

    return (
        <AuthLayout
            title="Welcome back!"
            subtitle="Sign in to continue your recruitment journey with RecruitX."
            footer={
                <>
                    Don't have an account?{' '}
                    <Link
                        to="/signup"
                        className="font-semibold text-blue-600 transition hover:text-blue-700 hover:underline"
                    >
                        Create account
                    </Link>
                </>
            }
        >
            <div className="mb-6 rounded-xl border border-blue-100 bg-blue-50/70 p-4">
                <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue-600 shadow-sm">
                        <Sparkles size={21} />
                    </div>
                    <div>
                        <p className="text-sm font-semibold text-gray-800">
                            Welcome to RecruitX
                        </p>
                        <p className="mt-1 text-xs leading-5 text-gray-500">
                            Access your personalized candidate or recruiter workspace.
                        </p>
                    </div>
                </div>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                    <AuthInput
                        label="Email address"
                        type="email"
                        placeholder="you@example.com"
                        value={email}
                        onChange={setEmail}
                    />
                </div>

                <div>
                    <AuthInput
                        label="Password"
                        type="password"
                        placeholder="Enter your password"
                        value={password}
                        onChange={setPassword}
                    />

                    <div className="mt-2 text-right">
                        <button
                            type="button"
                            className="text-xs font-medium text-blue-600 transition hover:text-blue-700 hover:underline"
                        >
                            Forgot password?
                        </button>
                    </div>
                </div>

                {message && (
                    <div
                        role="alert"
                        className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-6 text-red-700"
                    >
                        {message}
                    </div>
                )}

                <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
                >
                    {loading ? (
                        'Signing in...'
                    ) : (
                        <>
                            Sign in to RecruitX
                            <ArrowRight size={18} />
                        </>
                    )}
                </button>
            </form>

            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-gray-400">
                <ShieldCheck size={15} />
                Your account is protected by secure authentication.
            </div>
        </AuthLayout>
    )
}

export default Login
