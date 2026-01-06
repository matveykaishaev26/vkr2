import { Routes, Route, Link, useNavigate, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import PatientsPage from './pages/PatientsPage';
import BedsPage from './pages/BedsPage';
import RoomsPage from './pages/RoomsPage';
import WardsPage from './pages/WardsPage';
import AdminPage from './pages/AdminPage';
import LoginPage from './pages/LoginPage';
import OperatorsPage from './pages/OperatorsPage';
import './App.css';

function App() {
  const [userRole, setUserRole] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>('');
  const navigate = useNavigate();

  useEffect(() => {
    const role = localStorage.getItem('userRole');
    const name = localStorage.getItem('userName') || '';
    setUserRole(role);
    setUserName(name);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('userRole');
    localStorage.removeItem('userId');
    localStorage.removeItem('userName');
    setUserRole(null);
    navigate('/login');
  };

  if (!userRole) {
    return (
      <Routes>
        <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<Navigate to="/login" replace />} />
      </Routes>
    );
  }

  return (
    <div className="app">
      <nav className="navbar">
        <div className="nav-brand">
          <h1>Система анализа стационара</h1>
        </div>
        <div className="nav-links">
          <Link to="/patients">Пациенты</Link>
          <Link to="/beds">Койки</Link>
          <Link to="/rooms">Палаты</Link>
          <Link to="/wards">Отделения</Link>
          {userRole === 'CHIEF' && <Link to="/admin">Панель главного врача</Link>}
          {userRole === 'CHIEF' && <Link to="/operators">Операторы</Link>}
        </div>
        <div className="nav-user">
          <span>{userName}</span>
          <span className="nav-role-badge">{userRole === 'CHIEF' ? 'Главный врач' : 'Оператор'}</span>
          <button className="btn btn-danger" onClick={handleLogout} style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}>
            Выход
          </button>
        </div>
      </nav>

      <main className="main-content">
        <Routes>
          <Route path="/" element={<PatientsPage />} />
          <Route path="/patients" element={<PatientsPage />} />
          <Route path="/beds" element={<BedsPage />} />
          <Route path="/rooms" element={<RoomsPage />} />
          <Route path="/wards" element={<WardsPage />} />
          <Route path="/admin" element={<AdminPage />} />
          <Route path="/operators" element={<OperatorsPage />} />
          <Route path="/login" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}

export default App;
