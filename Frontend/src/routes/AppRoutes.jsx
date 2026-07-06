import { Navigate, Route, Routes } from 'react-router-dom'
import LandingPage from '../pages/Landing/LandingPage'
import SchedulerPage from '../pages/Scheduler/SchedulerPage'

function AppRoutes() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/scheduler" element={<SchedulerPage />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default AppRoutes
