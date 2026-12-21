import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import Login from './pages/Login'
import Patients from './pages/Patients'
import PatientDetail from './pages/PatientDetail'
import Reports from './pages/Reports'



function RequireAuth({ children }: { children: JSX.Element }) {
  const token = localStorage.getItem('access_token')
  if (!token) return <Navigate to="/login" replace />
  return children
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/patients" element={<RequireAuth><Patients /></RequireAuth>} />
        <Route path="*" element={<Navigate to="/patients" replace />} />
        <Route path="/patients/:id" element={<RequireAuth><PatientDetail /></RequireAuth>} />
        <Route path="/reports" element={<RequireAuth><Reports /></RequireAuth>} />
      </Routes>
    </BrowserRouter>
  )
}