import { useState, type FormEvent } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, BriefcaseBusiness, UserRound } from 'lucide-react'

import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'
import authService from '../../services/authService'

function Signup() {
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [role, setRole] = useState<'candidate' | 'recruiter'>('candidate')
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const navigate = useNavigate()

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setMessage('')
    setError('')

    if (password !== confirmPassword) {
      setError('Passwords do not match.')
      return
    }

    if (password.length < 8) {
      setError('Password must contain at least 8 characters.')
      return
    }

    setLoading(true)

    try {
      await authService.register({
        full_name: name,
        email,
        password,
        role,
      })

      setMessage('Account created successfully! Redirecting to login...')

      setTimeout(() => {
        navigate('/login')
      }, 1500)
    } catch (error) {
      const apiError = error as {
        response?: {
          data?: {
            detail?: string
          }
        }
      }

      setError(
        apiError.response?.data?.detail ||
        'Registration failed. Please try again.'
      )
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle="Join RecruitX and take the next step in your journey."
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-blue-600 transition hover:text-blue-700"
          >
            Sign in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">

        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setRole('candidate')}
            className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-semibold transition ${
              role === 'candidate'
                ? 'border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-100'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
            }`}
          >
            <UserRound size={23} />
            Candidate
            <span className="text-xs font-normal">Find opportunities</span>
          </button>

          <button
            type="button"
            onClick={() => setRole('recruiter')}
            className={`flex flex-col items-center gap-2 rounded-xl border p-4 text-sm font-semibold transition ${
              role === 'recruiter'
                ? 'border-blue-600 bg-blue-50 text-blue-700 ring-2 ring-blue-100'
                : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'
            }`}
          >
            <BriefcaseBusiness size={23} />
            Recruiter
            <span className="text-xs font-normal">Discover talent</span>
          </button>
        </div>

        <AuthInput
          label="Full name"
          placeholder="Enter your full name"
          value={name}
          onChange={setName}
        />

        <AuthInput
          label="Email address"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={setEmail}
        />

        <AuthInput
          label="Password"
          type="password"
          placeholder="Create a password"
          value={password}
          onChange={setPassword}
        />

        <AuthInput
          label="Confirm password"
          type="password"
          placeholder="Re-enter your password"
          value={confirmPassword}
          onChange={setConfirmPassword}
        />

        <p className="text-xs text-slate-500">
          Password must contain at least 8 characters.
        </p>

        {error && (
          <p role="alert" className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </p>
        )}

        {message && (
          <p role="status" className="rounded-lg border border-green-100 bg-green-50 p-3 text-sm text-green-700">
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          className="flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 py-3.5 font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? 'Creating account...' : 'Create account'}
          {!loading && <ArrowRight size={18} />}
        </button>

        <p className="text-center text-xs text-slate-500">
          By creating an account, you can access the RecruitX platform
          according to your selected account type.
        </p>
      </form>
    </AuthLayout>
  )
}

export default Signup