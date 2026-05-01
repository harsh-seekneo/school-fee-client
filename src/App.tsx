import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import ProtectedRoute from './components/ProtectedRoute'
import LoginPage from './pages/LoginPage'
import FeeCollection from './pages/FeeCollectionPage'
import Settings from './pages/Settings'
import PublicRoute from './components/PublicRoute'
import ViewStudentPage from './pages/ViewStudentPage'
import AuthBootstrap from './components/AuthBootstrap'
import DashboardPage from './pages/Dashboard'
import StudentsListPage from './pages/StudentsListPage'
import AddNewStudentPage from './pages/AddNewStudentPage'
import EditStudentPage from './pages/EditStudentPage'
import FeeComponentsPage from './pages/FeeComponentsPage'
import { AddFeeComponentPage } from './pages/AddFeeComponentPage'
import FeeComponentStudentsPage from './pages/FeeComponentStudentsPage'
import FeeStructuresPage from './pages/FeeStructuresPage'
import CreateFeeStructurePage from './pages/CreateFeeStructurePage'
import EditFeeStructurePage from './pages/EditFeeStructurePage'
import { EditFeeComponentPage } from './pages/EditFeeComponentPage'
import ReportsPage from './pages/ReportsPage'
import DiscountsPage from './pages/DiscountsPage'
import ApplyDiscountPage from './pages/ApplyDiscountPage'
import DiscountDetailPage from './pages/DiscountDetailPage'
import EditDiscountPage from './pages/EditDiscountPage'
import ForbiddenListener from './components/ForbiddenListener'
import { permissions } from './features/auth/permissions'
import ClassManagement from './pages/ClassManagement'
  // ← NEW

export default function App() {
  return (
    <BrowserRouter>
      <AuthBootstrap />
      <ForbiddenListener />
      <Routes>
        <Route element={<PublicRoute />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />

          <Route element={<ProtectedRoute requiredPermission={permissions.reports.read} />}>
            <Route path="/dashboard" element={<DashboardPage />} />
            <Route path="/reports" element={<ReportsPage />} />
          </Route>

          <Route element={<ProtectedRoute requiredPermission={permissions.students.read} />}>
            <Route path="/students" element={<StudentsListPage />} />
            <Route path="/students/:studentId" element={<ViewStudentPage />} />
          </Route>
          <Route element={<ProtectedRoute requiredPermission={permissions.students.create} />}>
            <Route path="/students/new" element={<AddNewStudentPage />} />
          </Route>
          <Route element={<ProtectedRoute requiredPermission={permissions.students.update} />}>
            <Route path="/students/:studentId/edit" element={<EditStudentPage />} />
          </Route>

          {/* ── Class Management ── */}
          <Route element={<ProtectedRoute requiredPermission={permissions.classes.read} />}>
            <Route path="/class-management" element={<ClassManagement />} />
          </Route>

          <Route element={<ProtectedRoute requiredPermission={permissions.feeComponents.read} />}>
            <Route path="/fee-components" element={<FeeComponentsPage />} />
            <Route path="/fee-components/:componentId/students" element={<FeeComponentStudentsPage />} />
          </Route>
          <Route element={<ProtectedRoute requiredPermission={permissions.feeComponents.update} />}>
            <Route path="/fee-components/:componentId/edit" element={<EditFeeComponentPage />} />
          </Route>
          <Route element={<ProtectedRoute requiredPermission={permissions.feeComponents.create} />}>
            <Route path="/fee-components/new" element={<AddFeeComponentPage />} />
          </Route>

          <Route element={<ProtectedRoute requiredPermission={permissions.feeStructures.read} />}>
            <Route path="/fee-structures" element={<FeeStructuresPage />} />
          </Route>
          <Route element={<ProtectedRoute requiredPermission={permissions.feeStructures.create} />}>
            <Route path="/fee-structures/new" element={<CreateFeeStructurePage />} />
          </Route>
          <Route element={<ProtectedRoute requiredPermission={permissions.feeStructures.update} />}>
            <Route path="/fee-structures/:feeStructureId/edit" element={<EditFeeStructurePage />} />
          </Route>

          <Route element={<ProtectedRoute requiredPermission={permissions.payments.create} />}>
            <Route path="/fee-collection" element={<FeeCollection />} />
          </Route>

          <Route element={<ProtectedRoute requiredPermission={permissions.discounts.read} />}>
            <Route path="/discounts" element={<DiscountsPage />} />
            <Route path="/discounts/:discountId" element={<DiscountDetailPage />} />
          </Route>
          <Route element={<ProtectedRoute requiredPermission={permissions.discounts.apply} />}>
            <Route path="/discounts/apply" element={<ApplyDiscountPage />} />
          </Route>
          <Route element={<ProtectedRoute requiredPermission={permissions.discounts.update} />}>
            <Route path="/discounts/:discountId/edit" element={<EditDiscountPage />} />
          </Route>

          <Route element={<ProtectedRoute requiredPermission={permissions.settings.read} />}>
            <Route path="/settings" element={<Settings />} />
          </Route>
        </Route>

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  )
}