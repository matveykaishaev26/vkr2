import { useState, useEffect } from 'react';

interface WardFormProps {
  ward?: any;
  hospitals: any[];
  zones: any[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

const WardForm = ({ ward, hospitals, zones, onSubmit, onCancel }: WardFormProps) => {
  const [formData, setFormData] = useState({
    hospitalId: '',
    name: '',
    typeDefault: 'standard' as 'standard' | 'ICU' | 'oxygen' | 'monitoring',
    currentType: 'standard' as 'standard' | 'ICU' | 'oxygen' | 'monitoring',
    zoneId: '',
  });

  useEffect(() => {
    if (ward) {
      setFormData({
        hospitalId: ward.hospitalId?.toString() || '',
        name: ward.name || '',
        typeDefault: ward.typeDefault || 'standard',
        currentType: ward.currentType || 'standard',
        zoneId: ward.zoneId?.toString() || '',
      });
    }
  }, [ward]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: any = {
      hospitalId: parseInt(formData.hospitalId),
      name: formData.name,
      typeDefault: formData.typeDefault,
      currentType: formData.currentType,
    };
    if (formData.zoneId) {
      data.zoneId = parseInt(formData.zoneId);
    }
    onSubmit(data);
  };

  return (
    <div className="form-modal">
      <div className="form-content">
        <h2>{ward ? 'Редактировать отделение' : 'Добавить отделение'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Больница</label>
            <select
              value={formData.hospitalId}
              onChange={(e) => setFormData({ ...formData, hospitalId: e.target.value })}
              required
            >
              <option value="">Выберите больницу</option>
              {hospitals.map((hospital) => (
                <option key={hospital.id} value={hospital.id}>
                  {hospital.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Название отделения</label>
            <input
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Тип по умолчанию</label>
            <select
              value={formData.typeDefault}
              onChange={(e) => setFormData({ ...formData, typeDefault: e.target.value as any })}
            >
              <option value="standard">Standard</option>
              <option value="ICU">ICU</option>
              <option value="oxygen">Oxygen</option>
              <option value="monitoring">Monitoring</option>
            </select>
          </div>
          <div className="form-group">
            <label>Текущий тип</label>
            <select
              value={formData.currentType}
              onChange={(e) => setFormData({ ...formData, currentType: e.target.value as any })}
            >
              <option value="standard">Standard</option>
              <option value="ICU">ICU</option>
              <option value="oxygen">Oxygen</option>
              <option value="monitoring">Monitoring</option>
            </select>
          </div>
          <div className="form-group">
            <label>Зона (необязательно)</label>
            <select
              value={formData.zoneId}
              onChange={(e) => setFormData({ ...formData, zoneId: e.target.value })}
            >
              <option value="">Не выбрано</option>
              {zones.map((zone) => (
                <option key={zone.id} value={zone.id}>
                  {zone.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-danger" onClick={onCancel}>
              Отмена
            </button>
            <button type="submit" className="btn btn-primary">
              {ward ? 'Сохранить' : 'Создать'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default WardForm;
