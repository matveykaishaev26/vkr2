import { useState, useEffect } from 'react';

interface OperatorFormProps {
  operator?: any;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

const OperatorForm = ({ operator, onSubmit, onCancel }: OperatorFormProps) => {
  const [formData, setFormData] = useState({
    login: '',
    password: '',
    surname: '',
    name: '',
    patronymic: '',
  });

  useEffect(() => {
    if (operator) {
      setFormData({
        login: operator.login || '',
        password: '', // Не показываем пароль при редактировании
        surname: operator.surname || '',
        name: operator.name || '',
        patronymic: operator.patronymic || '',
      });
    }
  }, [operator]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: any = {
      login: formData.login,
      surname: formData.surname,
      name: formData.name,
    };
    if (formData.password) {
      data.password = formData.password;
    }
    if (formData.patronymic) {
      data.patronymic = formData.patronymic;
    }
    onSubmit(data);
  };

  return (
    <div className="form-modal">
      <div className="form-content">
        <h2>{operator ? 'Редактировать оператора' : 'Добавить оператора'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Логин</label>
            <input
              type="text"
              value={formData.login}
              onChange={(e) => setFormData({ ...formData, login: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Пароль{operator ? ' (оставьте пустым, чтобы не менять)' : ''}</label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required={!operator}
            />
          </div>
          <div className="form-group">
            <label>Фамилия</label>
            <input
              type="text"
              value={formData.surname}
              onChange={(e) => setFormData({ ...formData, surname: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Имя</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Отчество (необязательно)</label>
            <input
              type="text"
              value={formData.patronymic}
              onChange={(e) => setFormData({ ...formData, patronymic: e.target.value })}
            />
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-danger" onClick={onCancel}>
              Отмена
            </button>
            <button type="submit" className="btn btn-primary">
              {operator ? 'Сохранить' : 'Создать'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default OperatorForm;
