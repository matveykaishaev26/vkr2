import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import './LoginPage.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

const LoginPage = () => {
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      const response = await axios.post(`${API_URL}/api/auth/login`, {
        login,
        password,
      });

      if (response.data.success) {
        localStorage.setItem('userRole', response.data.user.role);
        localStorage.setItem('userId', response.data.user.id.toString());
        localStorage.setItem('userName', `${response.data.user.surname} ${response.data.user.name}`);
        navigate('/');
      }
    } catch (err: any) {
      setError(err.response?.data?.message || 'Неверный логин или пароль');
    }
  };

  return (
    <div className="login-page">
      <div className="login-container">
        <h1>Система анализа стационара</h1>
        <h2>Вход в систему</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Логин</label>
            <input
              type="text"
              value={login}
              onChange={(e) => setLogin(e.target.value)}
              required
              autoFocus
            />
          </div>
          <div className="form-group">
            <label>Пароль</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          {error && <div className="error-message">{error}</div>}
          <button type="submit" className="btn btn-primary">
            Войти
          </button>
        </form>
        <div className="login-hint">
          <p>Тестовые учетные записи:</p>
          <p>CHIEF: login: chief, password: chief123</p>
          <p>OPERATOR: login: operator, password: operator123</p>
        </div>
      </div>
    </div>
  );
};

export default LoginPage;
