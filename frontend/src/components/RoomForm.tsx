import { useState, useEffect } from 'react';

interface RoomFormProps {
  room?: any;
  wards: any[];
  zones: any[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

const RoomForm = ({ room, wards, zones, onSubmit, onCancel }: RoomFormProps) => {
  const [formData, setFormData] = useState({
    wardId: '',
    roomNumber: '',
    bedsCount: 1,
    currentType: 'standard' as 'standard' | 'ICU' | 'oxygen' | 'monitoring',
    zoneId: '',
  });

  useEffect(() => {
    if (room) {
      setFormData({
        wardId: room.wardId?.toString() || '',
        roomNumber: room.roomNumber || '',
        bedsCount: room.bedsCount || 1,
        currentType: room.currentType || 'standard',
        zoneId: room.zoneId?.toString() || '',
      });
    }
  }, [room]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const data: any = {
      wardId: parseInt(formData.wardId),
      roomNumber: formData.roomNumber,
      bedsCount: formData.bedsCount,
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
        <h2>{room ? 'Редактировать палату' : 'Добавить палату'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Отделение</label>
            <select
              value={formData.wardId}
              onChange={(e) => setFormData({ ...formData, wardId: e.target.value })}
              required
            >
              <option value="">Выберите отделение</option>
              {wards.map((ward) => (
                <option key={ward.id} value={ward.id}>
                  {ward.name}
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Номер палаты</label>
            <input
              type="text"
              value={formData.roomNumber}
              onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Количество коек</label>
            <input
              type="number"
              min="1"
              value={formData.bedsCount}
              onChange={(e) => setFormData({ ...formData, bedsCount: parseInt(e.target.value) })}
              required
            />
          </div>
          <div className="form-group">
            <label>Тип палаты</label>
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
              {room ? 'Сохранить' : 'Создать'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RoomForm;
