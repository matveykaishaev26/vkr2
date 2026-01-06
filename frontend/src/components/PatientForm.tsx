import { useState, useEffect } from 'react';

interface PatientFormProps {
  patient?: any;
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

const PatientForm = ({ patient, onSubmit, onCancel }: PatientFormProps) => {
  const [formData, setFormData] = useState({
    snils: '',
    surname: '',
    name: '',
    patronymic: '',
    severity: 'T1' as 'T1' | 'T2' | 'T3',
    admissionDate: new Date().toISOString().split('T')[0],
    dischargeDate: '',
  });

  useEffect(() => {
    if (patient) {
      setFormData({
        snils: patient.snils || '',
        surname: patient.surname || '',
        name: patient.name || '',
        patronymic: patient.patronymic || '',
        severity: patient.severity || 'T1',
        admissionDate: patient.admissionDate
          ? new Date(patient.admissionDate).toISOString().split('T')[0]
          : new Date().toISOString().split('T')[0],
        dischargeDate: patient.dischargeDate
          ? new Date(patient.dischargeDate).toISOString().split('T')[0]
          : '',
      });
    }
  }, [patient]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: any = {
      snils: formData.snils,
      surname: formData.surname,
      name: formData.name,
      severity: formData.severity,
      admissionDate: formData.admissionDate,
    };
    if (formData.patronymic) {
      data.patronymic = formData.patronymic;
    }
    if (formData.dischargeDate) {
      data.dischargeDate = formData.dischargeDate;
    }
    onSubmit(data);
  };

  return (
    <div className="form-modal">
      <div className="form-content">
        <h2>{patient ? 'Редактировать пациента' : 'Добавить пациента'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>СНИЛС</label>
            <input
              type="text"
              value={formData.snils}
              onChange={(e) => setFormData({ ...formData, snils: e.target.value })}
              required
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
          <div className="form-group">
            <label>Тяжесть</label>
            <select
              value={formData.severity}
              onChange={(e) => setFormData({ ...formData, severity: e.target.value as 'T1' | 'T2' | 'T3' })}
            >
              <option value="T1">T1 - Легкие</option>
              <option value="T2">T2 - Средние</option>
              <option value="T3">T3 - Тяжелые</option>
            </select>
          </div>
          <div className="form-group">
            <label>Дата поступления</label>
            <input
              type="date"
              value={formData.admissionDate}
              onChange={(e) => setFormData({ ...formData, admissionDate: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Дата выписки (необязательно)</label>
            <input
              type="date"
              value={formData.dischargeDate}
              onChange={(e) => setFormData({ ...formData, dischargeDate: e.target.value })}
            />
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-danger" onClick={onCancel}>
              Отмена
            </button>
            <button type="submit" className="btn btn-primary">
              {patient ? 'Сохранить' : 'Создать'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PatientForm;
