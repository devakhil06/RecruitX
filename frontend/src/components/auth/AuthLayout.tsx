
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { Sparkles } from 'lucide-react'

interface AuthLayoutProps {
  title: string
  subtitle: string
  children: ReactNode
  footer: ReactNode
}

function AuthLayout({
  title,
  subtitle,
  children,
  footer,
}: AuthLayoutProps) {
  return (
    <div className="min-h-screen grid lg:grid-cols-2 bg-white">

      {/* Left branding section */}
      <div className="hidden lg:flex flex-col justify-between bg-slate-950 px-16 py-14 text-white">
        <Link to="/" className="flex w-fit items-center gap-3 transition hover:opacity-80">
          <div className="rounded-xl bg-blue-600 p-2">
            <Sparkles size={24} />
          </div>
          <span className="text-2xl font-bold">RecruitX</span>
        </Link>

        <div className="max-w-lg">
          <p className="mb-4 text-sm font-semibold uppercase tracking-widest text-blue-400">
            Smarter recruitment
          </p>

          <h1 className="text-5xl font-bold leading-tight">
            Discover opportunities.
            <span className="text-blue-400"> Showcase your potential.</span>
          </h1>

          <p className="mt-6 text-lg leading-8 text-slate-300">
            An AI-driven recruitment platform connecting candidate skills
            with meaningful career opportunities.
          </p>
        </div>

        <p className="text-sm text-slate-400">
          © 2026 RecruitX. All rights reserved.
        </p>
      </div>

      {/* Form section */}
      <div className="flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-lg">

          <div className="mb-8 lg:hidden">
            <Link
              to="/"
              className="inline-block text-2xl font-bold text-blue-700 transition hover:text-blue-800"
            >
              RecruitX
            </Link>
          </div>

          <h2 className="text-3xl font-bold text-slate-900">
            {title}
          </h2>

          <p className="mt-2 text-slate-500">
            {subtitle}
          </p>

          <div className="mt-8">
            {children}
          </div>

          <div className="mt-6 text-center text-sm text-slate-600">
            {footer}
          </div>
        </div>
      </div>

    </div>
  )
}

export default AuthLayout
