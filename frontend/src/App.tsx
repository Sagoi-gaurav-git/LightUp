import { Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Explore from './pages/Explore';
import Auth from './pages/Auth';
import Reports from './pages/Reports';
import Admin from './pages/Admin';

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<Landing />} />
      <Route path="/app" element={<Explore />} />
      <Route path="/auth" element={<Auth />} />
      <Route path="/reports" element={<Reports />} />
      <Route path="/admin" element={<Admin />} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
