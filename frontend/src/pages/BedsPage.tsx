import { useState } from 'react';
import {
  useGetBedsQuery,
  useCreateBedMutation,
  useUpdateBedMutation,
  useDeleteBedMutation,
  useGetRoomsQuery,
} from '../store/api/api';
import DataTable from '../components/DataTable';
import BedForm from '../components/BedForm';

const BedsPage = () => {
  const { data: beds = [], isLoading } = useGetBedsQuery();
  const { data: rooms = [] } = useGetRoomsQuery();
  const [createBed] = useCreateBedMutation();
  const [updateBed] = useUpdateBedMutation();
  const [deleteBed] = useDeleteBedMutation();
  const [showForm, setShowForm] = useState(false);
  const [editingBed, setEditingBed] = useState<any>(null);

  const handleCreate = async (data: any) => {
    await createBed(data);
    setShowForm(false);
  };

  const handleUpdate = async (id: number, data: any) => {
    await updateBed({ id, data });
    setEditingBed(null);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Вы уверены, что хотите удалить эту койку?')) {
      await deleteBed(id);
    }
  };

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'bedNumber', label: 'Номер койки' },
    { key: 'bedType', label: 'Тип койки' },
    { key: 'status', label: 'Статус' },
  ];

  if (isLoading) return <div>Загрузка...</div>;

  return (
    <div>
      <div className="page-header">
        <h2>Койки</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          Добавить койку
        </button>
      </div>

      <DataTable
        columns={columns}
        data={beds}
        onEdit={setEditingBed}
        onDelete={handleDelete}
      />

      {showForm && (
        <BedForm
          rooms={rooms}
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {editingBed && (
        <BedForm
          bed={editingBed}
          rooms={rooms}
          onSubmit={(data) => handleUpdate(editingBed.id, data)}
          onCancel={() => setEditingBed(null)}
        />
      )}
    </div>
  );
};

export default BedsPage;
