import { useState, useEffect } from 'react';

interface BedFormProps {
  bed?: any;
  rooms: any[];
  onSubmit: (data: any) => void;
  onCancel: () => void;
}

const BedForm = ({ bed, rooms, onSubmit, onCancel }: BedFormProps) => {
  const [formData, setFormData] = useState({
    roomId: '',
    bedNumber: '',
    bedType: 'standard' as 'standard' | 'ICU' | 'oxygen' | 'monitoring',
    status: 'free' as 'free' | 'occupied' | 'maintenance',
  });

  useEffect(() => {
    if (bed) {
      setFormData({
        roomId: bed.roomId?.toString() || '',
        bedNumber: bed.bedNumber || '',
        bedType: bed.bedType || 'standard',
        status: bed.status || 'free',
      });
    }
  }, [bed]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      ...formData,
      roomId: parseInt(formData.roomId),
    });
  };

  return (
    <div className="form-modal">
      <div className="form-content">
        <h2>{bed ? 'Редактировать койку' : 'Добавить койку'}</h2>
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Палата</label>
            <select
              value={formData.roomId}
              onChange={(e) => setFormData({ ...formData, roomId: e.target.value })}
              required
            >
              <option value="">Выберите палату</option>
              {rooms.map((room) => (
                <option key={room.id} value={room.id}>
                  {room.roomNumber} (Отделение: {room.ward?.name || 'N/A'})
                </option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Номер койки</label>
            <input
              type="text"
              value={formData.bedNumber}
              onChange={(e) => setFormData({ ...formData, bedNumber: e.target.value })}
              required
            />
          </div>
          <div className="form-group">
            <label>Тип койки</label>
            <select
              value={formData.bedType}
              onChange={(e) => setFormData({ ...formData, bedType: e.target.value as any })}
            >
              <option value="standard">Standard</option>
              <option value="ICU">ICU</option>
              <option value="oxygen">Oxygen</option>
              <option value="monitoring">Monitoring</option>
            </select>
          </div>
          <div className="form-group">
            <label>Статус</label>
            <select
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
            >
              <option value="free">Свободна</option>
              <option value="occupied">Занята</option>
              <option value="maintenance">На обслуживании</option>
            </select>
          </div>
          <div className="form-actions">
            <button type="button" className="btn btn-danger" onClick={onCancel}>
              Отмена
            </button>
            <button type="submit" className="btn btn-primary">
              {bed ? 'Сохранить' : 'Создать'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default BedForm;
