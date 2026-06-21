import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import Login from './pages/Login';
import Register from './pages/Register';
import MyWork from './pages/MyWork';
import Scores from './pages/Scores';
import CheatSheet from './pages/CheatSheet';
import { ProtectedRoute } from './components/ProtectedRoute';
import './App.css';

function App() {
  return (
    <Router>
      <div className="app-container">
        <Navbar />
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />
            <Route path="/my-work" element={
              <ProtectedRoute>
                <MyWork />
              </ProtectedRoute>
            } />
            <Route path="/scores" element={
              <ProtectedRoute>
                <Scores />
              </ProtectedRoute>
            } />
            <Route path="/cheat-sheet" element={
              <ProtectedRoute>
                <CheatSheet />
              </ProtectedRoute>
            } />
          </Routes>
        </main>
      </div>
    </Router>
  );
}

export default App;
