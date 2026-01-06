import { useState } from 'react';
import {
  useGetOperatorsQuery,
  useCreateOperatorMutation,
  useUpdateOperatorMutation,
  useDeleteOperatorMutation,
} from '../store/api/api';
import DataTable from '../components/DataTable';
import OperatorForm from '../components/OperatorForm';

const OperatorsPage = () => {
  const { data: operators = [], isLoading } = useGetOperatorsQuery();
  const [createOperator] = useCreateOperatorMutation();
  const [updateOperator] = useUpdateOperatorMutation();
  const [deleteOperator] = useDeleteOperatorMutation();
  const [showForm, setShowForm] = useState(false);
  const [editingOperator, setEditingOperator] = useState<any>(null);

  const handleCreate = async (data: any) => {
    await createOperator(data);
    setShowForm(false);
  };

  const handleUpdate = async (id: number, data: any) => {
    await updateOperator({ id, data });
    setEditingOperator(null);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Вы уверены, что хотите удалить этого оператора?')) {
      await deleteOperator(id);
    }
  };

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'login', label: 'Логин' },
    { key: 'fullName', label: 'ФИО' },
  ];

  if (isLoading) return <div>Загрузка...</div>;

  return (
    <div>
      <div className="page-header">
        <h2>Операторы</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          Добавить оператора
        </button>
      </div>

      <DataTable
        columns={columns}
        data={operators.map((op: any) => ({
          ...op,
          fullName: `${op.surname} ${op.name} ${op.patronymic || ''}`.trim(),
        }))}
        onEdit={setEditingOperator}
        onDelete={handleDelete}
      />

      {showForm && (
        <OperatorForm
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {editingOperator && (
        <OperatorForm
          operator={editingOperator}
          onSubmit={(data) => handleUpdate(editingOperator.id, data)}
          onCancel={() => setEditingOperator(null)}
        />
      )}
    </div>
  );
};

export default OperatorsPage;
