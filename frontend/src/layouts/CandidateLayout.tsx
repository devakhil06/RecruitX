
import { Outlet } from 'react-router-dom'
import Sidebar from '../components/navigation/Sidebar'

function CandidateLayout() {
  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar role="candidate" />

      <main className="min-h-screen lg:ml-64">
        <div className="px-4 pb-6 pt-20 sm:px-6 lg:px-8 lg:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  )
}

export default CandidateLayout
