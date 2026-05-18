import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import { Login, Signup } from './pages/Auth';
import Dashboard from './pages/Dashboard';
import History from './pages/History';
import MeetingDetail from './pages/MeetingDetail';
import Reminders from './pages/Reminders';
import Navbar from './components/Navbar';
import './App.css';

function PrivateRoute({ children }) {
  const user = localStorage.getItem('mm_user');
  return user ? children : <Navigate to="/login" />;
}

function Shell({ children }) {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">{children}</main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/"             element={<Landing />} />
        <Route path="/login"        element={<Login />} />
        <Route path="/signup"       element={<Signup />} />
        <Route path="/dashboard"    element={<PrivateRoute><Shell><Dashboard /></Shell></PrivateRoute>} />
        <Route path="/history"      element={<PrivateRoute><Shell><History /></Shell></PrivateRoute>} />
        <Route path="/meeting/:id"  element={<PrivateRoute><Shell><MeetingDetail /></Shell></PrivateRoute>} />
        <Route path="/reminders"    element={<PrivateRoute><Shell><Reminders /></Shell></PrivateRoute>} />
      </Routes>
    </BrowserRouter>
  );
}
