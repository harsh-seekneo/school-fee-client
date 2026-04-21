import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'

// import Students from './pages/StudentsConnected'
import FeeStructure from './pages/FeeStructureConnected'
import FeeCollection from './pages/FeeCollectionConnected'
import Reports from './pages/Reports'
import Settings from './pages/SettingsConnected'
import PublicRoute from './components/PublicRoute'
import ViewStudentPage from './pages/ViewStudentPage'
import AuthBootstrap from './components/AuthBootstrap'
import DashboardPage from './pages/Dashboard'
import StudentsListPage from './pages/StudentsListPage'
import AddNewStudentPage from './pages/AddNewStudentPage'
import EditStudentPage from './pages/EditStudentPage'

export default function App() {
  return (
    <BrowserRouter>
      <AuthBootstrap />
      <Routes>
        {/* Public route */}
        <Route element={<PublicRoute />}>
  <Route path="/login" element={<LoginPage />} />
</Route>

        {/* Protected routes — redirect to /login if not authenticated */}
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/students" element={<StudentsListPage />} />
      <Route path="/students/new" element={<AddNewStudentPage />} />
      <Route path="/students/:studentId" element={<ViewStudentPage />} />
      <Route path="/students/:studentId/edit" element={<EditStudentPage />} />
      <Route path="/fee-structure" element={<FeeStructure />} />
      <Route path="/fee-collection" element={<FeeCollection />} />
      <Route path="/reports" element={<Reports/>} />
      <Route path="/settings" element={<Settings/>} />
        </Route>

        {/* Catch-all — redirect unknown paths to / */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}
