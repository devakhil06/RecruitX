
import { NavLink, useNavigate } from 'react-router-dom'
import { useState } from 'react'
import {
  LayoutDashboard,
  FileText,
  BriefcaseBusiness,
  UserRoundCheck,
  ClipboardList,
  Settings,
  Mic,
  ChartNoAxesCombined,
  LogOut,
  Menu,
  X,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext'

type Role = 'candidate' | 'recruiter'

interface SidebarProps {
  role: Role
}

function Sidebar({ role }: SidebarProps) {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileOpen, setMobileOpen] = useState(false)

  const candidateLinks = [
    { label: 'Dashboard', path: '/candidate/dashboard', icon: LayoutDashboard },
    { label: 'My Resume', path: '/candidate/resume-upload', icon: FileText },
    { label: 'Skill Review', path: '/candidate/skill-review', icon: UserRoundCheck },
    { label: 'Find Jobs', path: '/candidate/job-matching', icon: BriefcaseBusiness },
    { label: 'Interview Preparation', path: '/candidate/interview-preparation', icon: Mic },
  ]

  const recruiterLinks = [
    { label: 'Dashboard', path: '/recruiter/dashboard', icon: LayoutDashboard },
    { label: 'Job Configuration', path: '/recruiter/job-configuration', icon: BriefcaseBusiness },
    { label: 'Assessment Rubric', path: '/recruiter/assessment-rubric', icon: ClipboardList },
    { label: 'Interview Designer', path: '/recruiter/interview-designer', icon: Settings },
    { label: 'Candidate Evaluation', path: '/recruiter/evidence-scorecard', icon: ChartNoAxesCombined },
  ]

  const links = role === 'candidate' ? candidateLinks : recruiterLinks

  const handleLogout = () => {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed left-4 top-4 z-50 rounded-lg bg-white p-2 text-gray-700 shadow-md lg:hidden"
        aria-label="Toggle navigation"
      >
        {mobileOpen ? <X size={22} /> : <Menu size={22} />}
      </button>

      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-gray-200 bg-white transition-transform duration-300 lg:translate-x-0 ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="border-b border-gray-100 px-6 py-6">
          <h1 className="text-2xl font-bold text-blue-700">
            Recruit<span className="text-gray-800">X</span>
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            {role === 'candidate' ? 'Candidate Portal' : 'Recruiter Portal'}
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto px-4 py-6">
          <p className="mb-3 px-3 text-xs font-semibold uppercase tracking-wider text-gray-400">
            Main Menu
          </p>

          {links.map(({ label, path, icon: Icon }) => (
            <NavLink
              key={path}
              to={path}
              end
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-blue-50 text-blue-700'
                    : 'text-gray-600 hover:bg-gray-50 hover:text-blue-700'
                }`
              }
            >
              <Icon size={19} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="border-t border-gray-100 p-4">
          <div className="mb-4 flex items-center gap-3 rounded-lg bg-gray-50 p-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-100 font-semibold text-blue-700">
              {user?.full_name?.charAt(0).toUpperCase() || 'U'}
            </div>

            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-gray-800">
                {user?.full_name || 'User'}
              </p>
              <p className="text-xs capitalize text-gray-500">{role}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
          >
            <LogOut size={19} />
            Logout
          </button>
        </div>
      </aside>
    </>
  )
}

export default Sidebar
