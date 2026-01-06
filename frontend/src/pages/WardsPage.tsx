import { useState } from 'react';
import {
  useGetWardsQuery,
  useCreateWardMutation,
  useUpdateWardMutation,
  useDeleteWardMutation,
  useGetHospitalsQuery,
  useGetZonesQuery,
} from '../store/api/api';
import DataTable from '../components/DataTable';
import WardForm from '../components/WardForm';

const WardsPage = () => {
  const { data: wards = [], isLoading } = useGetWardsQuery();
  const { data: hospitals = [] } = useGetHospitalsQuery();
  const { data: zones = [] } = useGetZonesQuery();
  const [createWard] = useCreateWardMutation();
  const [updateWard] = useUpdateWardMutation();
  const [deleteWard] = useDeleteWardMutation();
  const [showForm, setShowForm] = useState(false);
  const [editingWard, setEditingWard] = useState<any>(null);

  const handleCreate = async (data: any) => {
    await createWard(data);
    setShowForm(false);
  };

  const handleUpdate = async (id: number, data: any) => {
    await updateWard({ id, data });
    setEditingWard(null);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Вы уверены, что хотите удалить это отделение?')) {
      await deleteWard(id);
    }
  };

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'name', label: 'Название' },
    { key: 'currentType', label: 'Текущий тип' },
    { key: 'hospital', label: 'Больница' },
  ];

  if (isLoading) return <div>Загрузка...</div>;

  return (
    <div>
      <div className="page-header">
        <h2>Отделения</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          Добавить отделение
        </button>
      </div>

      <DataTable
        columns={columns}
        data={wards.map((w: any) => ({
          ...w,
          hospital: w.hospital?.name || '-',
        }))}
        onEdit={setEditingWard}
        onDelete={handleDelete}
      />

      {showForm && (
        <WardForm
          hospitals={hospitals}
          zones={zones}
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {editingWard && (
        <WardForm
          ward={editingWard}
          hospitals={hospitals}
          zones={zones}
          onSubmit={(data) => handleUpdate(editingWard.id, data)}
          onCancel={() => setEditingWard(null)}
        />
      )}
    </div>
  );
};

export default WardsPage;
