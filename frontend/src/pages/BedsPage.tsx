import { useState } from 'react';
import {
  useGetBedsPaginatedQuery,
  useCreateBedMutation,
  useUpdateBedMutation,
  useDeleteBedMutation,
  useGetRoomsQuery,
} from '../store/api/api';
import DataTable from '../components/DataTable';
import BedForm from '../components/BedForm';

const BedsPage = () => {
  const [page, setPage] = useState(1);
  const limit = 10;
  const { data: bedsResponse, isLoading } = useGetBedsPaginatedQuery({ page, limit });
  const { data: rooms = [] } = useGetRoomsQuery();
  const [createBed] = useCreateBedMutation();
  const [updateBed] = useUpdateBedMutation();
  const [deleteBed] = useDeleteBedMutation();
  const [showForm, setShowForm] = useState(false);
  const [editingBed, setEditingBed] = useState<any>(null);

  const beds = bedsResponse?.data ?? [];
  const total = bedsResponse?.total ?? beds.length;

  const handleCreate = async (data: any) => {
    try {
      await createBed(data).unwrap();
      setShowForm(false);
      alert('Койка успешно добавлена');
    } catch (error) {
      alert('Ошибка при добавлении койки');
    }
  };

  const handleUpdate = async (id: number, data: any) => {
    try {
      await updateBed({ id, data }).unwrap();
      setEditingBed(null);
      alert('Данные койки обновлены');
    } catch (error) {
      alert('Ошибка при обновлении койки');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Вы уверены, что хотите удалить эту койку?')) {
      try {
        await deleteBed(id).unwrap();
        alert('Койка удалена');
      } catch (error) {
        alert('Ошибка при удалении койки');
      }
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
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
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
