
import { useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

import AuthLayout from '../../components/auth/AuthLayout'
import AuthInput from '../../components/auth/AuthInput'

function Login() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [message, setMessage] = useState('')

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()

    setMessage(
      'Login interface is ready. Backend authentication integration is pending.'
    )
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle="Enter your details to access your RecruitX account."
      footer={
        <>
          Don't have an account?{' '}
          <Link
            to="/signup"
            className="font-semibold text-blue-600 hover:text-blue-700"
          >
            Create account
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} className="space-y-5">

        <AuthInput
          label="Email address"
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={setEmail}
        />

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
              className="text-sm font-medium text-blue-600 hover:underline"
            >
              Forgot password?
            </button>
          </div>
        </div>

        {message && (
          <p className="rounded-lg bg-blue-50 p-3 text-sm text-blue-700">
            {message}
          </p>
        )}

        <button
          type="submit"
          className="w-full rounded-lg bg-blue-600 py-3 font-semibold text-white transition hover:bg-blue-700"
        >
          Sign in
        </button>

      </form>
    </AuthLayout>
  )
}

export default Login
