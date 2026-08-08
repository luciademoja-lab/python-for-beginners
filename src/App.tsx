import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import MainLayout from './components/templates/MainLayout/MainLayout';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import ResetPassword from './pages/ResetPassword';
import Privacy from './pages/Privacy';
import Terms from './pages/Terms';
import NotFound from './pages/NotFound';
import Profile from './pages/Profile';
import PublicProfile from './pages/PublicProfile';
import VerifyEmail from './pages/VerifyEmail';
import Redeem from './pages/Redeem';
import Certificate from './pages/Certificate';
import MyWork from './pages/MyWork';
import Scores from './pages/Scores';
import CheatSheet from './pages/CheatSheet';
import Coaching from './pages/Coaching';
import Messages from './pages/Messages';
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
          {/* Where the "a message from your coach" email lands. */}
          <Route path="/messages" element={<ProtectedRoute><Messages /></ProtectedRoute>} />
          <Route path="/admin" element={<ProtectedRoute adminOnly><Admin /></ProtectedRoute>} />
          <Route path="/profile" element={<ProtectedRoute><Profile /></ProtectedRoute>} />
          {/* Public profiles: the API answers 404 for anyone who kept theirs private. */}
          <Route path="/u/:userId" element={<ProtectedRoute><PublicProfile /></ProtectedRoute>} />
          <Route path="/verify-email" element={<VerifyEmail />} />
          {/* Where the link/QR in the book lands. */}
          <Route path="/redeem" element={<Redeem />} />
          <Route path="/certificate" element={<ProtectedRoute><Certificate /></ProtectedRoute>} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          {/* Catch-all: without it a mistyped URL renders a blank page. */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </MainLayout>
    </Router>
  );
}

export default App;
