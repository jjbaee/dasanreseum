import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Layout from './components/Layout'
import Login from './pages/Login'
import Home from './pages/Home'
import Notice from './pages/Notice'
import CalendarPage from './pages/Calendar'
import Journal from './pages/Journal'
import Members from './pages/Members'

function Gate({ children }) {
  const { session, loading } = useAuth()
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-cream text-muted text-base">
        불러오는 중...
      </div>
    )
  }
  if (!session) return <Navigate to="/login" replace />
  return children
}

// 회원관리 페이지는 관리자만 접근 가능 - 주소를 직접 입력해도 차단
function AdminGate({ children }) {
  const { loading, isAdmin } = useAuth()
  if (loading) return null
  if (!isAdmin) return <Navigate to="/" replace />
  return children
}

function AppRoutes() {
  const { session, loading } = useAuth()
  return (
    <Routes>
      <Route path="/login" element={loading ? null : session ? <Navigate to="/" replace /> : <Login />} />
      <Route element={<Gate><Layout /></Gate>}>
        <Route path="/" element={<Home />} />
        <Route path="/notice" element={<Notice />} />
        <Route path="/calendar" element={<CalendarPage />} />
        <Route path="/journal" element={<Journal />} />
        <Route path="/members" element={<AdminGate><Members /></AdminGate>} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  )
}
