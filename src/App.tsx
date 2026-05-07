import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
// import Students from './pages/StudentsConnected'
import FeeCollection from './pages/FeeCollectionPage'
import Reports from './pages/Reports'
import Settings from './pages/SettingsConnected'
import PublicRoute from './components/PublicRoute'
import ViewStudentPage from './pages/ViewStudentPage'
import AuthBootstrap from './components/AuthBootstrap'
import DashboardPage from './pages/Dashboard'
import StudentsListPage from './pages/StudentsListPage'
import AddNewStudentPage from './pages/AddNewStudentPage'
import EditStudentPage from './pages/EditStudentPage'
import  FeeComponentsPage  from './pages/FeeComponentsPage'
import  FeeComponentStudentsPage  from './pages/FeeComponentStudentsPage'
import  FeeStructuresPage  from './pages/FeeStructuresPage'
import CreateFeeStructurePage  from './pages/CreateFeeStructurePage'
import  EditFeeStructurePage  from './pages/EditFeeStructurePage'
import { EditFeeComponentPage } from './pages/EditFeeComponentPage'
import { PermissionProvider } from './context/PermissionContext';
import UserList from "./pages/UserList"; // adjust path if needed


<PermissionProvider>
  <App />
</PermissionProvider>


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
      <Route path="/fee-components" element={<FeeComponentsPage />} />
      <Route path="/fee-components/:componentId/students" element={<FeeComponentStudentsPage />} />
      <Route path="/fee-components/:componentId/edit" element={<EditFeeComponentPage />} />
      <Route path="/fee-structures" element={<FeeStructuresPage />} />
      <Route path="/fee-structures/new" element={<CreateFeeStructurePage />} />
      <Route path="/fee-structures/:feeStructureId/edit" element={<EditFeeStructurePage />} />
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
