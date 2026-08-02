import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './components/templates/MainLayout/MainLayout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ResetPassword from './pages/ResetPassword';
import MyWork from './pages/MyWork';
import Scores from './pages/Scores';
import CheatSheet from './pages/CheatSheet';
import Coaching from './pages/Coaching';
import Admin from './pages/Admin';
import { ProtectedRoute } from './components/ProtectedRoute';
import './App.css';

function App() {
  return (
    <Router>
      <MainLayout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          {/* Landing page for the link in the password-reset email. */}
          <Route path="/reset-password" element={<ResetPassword />} />
          <Route path="/my-work" element={<ProtectedRoute><MyWork /></ProtectedRoute>} />
          <Route path="/scores" element={<ProtectedRoute><Scores /></ProtectedRoute>} />
          <Route path="/cheat-sheet" element={<ProtectedRoute><CheatSheet /></ProtectedRoute>} />
          <Route path="/coaching" element={<ProtectedRoute><Coaching /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute adminOnly><Admin /></ProtectedRoute>} />
        </Routes>
      </MainLayout>
    </Router>
  );
}

export default App;
