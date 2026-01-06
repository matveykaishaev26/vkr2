import { useState } from 'react';
import {
  useGetPatientsQuery,
  useCreatePatientMutation,
  useUpdatePatientMutation,
  useDeletePatientMutation,
  useAssignPatientsMutation,
} from '../store/api/api';
import PatientForm from '../components/PatientForm';
import DataTable from '../components/DataTable';

const PatientsPage = () => {
  const { data: patients = [], isLoading } = useGetPatientsQuery();
  const [createPatient] = useCreatePatientMutation();
  const [updatePatient] = useUpdatePatientMutation();
  const [deletePatient] = useDeletePatientMutation();
  const [assignPatients] = useAssignPatientsMutation();
  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState<any>(null);
  const [isAssigning, setIsAssigning] = useState(false);

  const handleCreate = async (data: any) => {
    await createPatient(data);
    setShowForm(false);
  };

  const handleUpdate = async (id: number, data: any) => {
    await updatePatient({ id, data });
    setEditingPatient(null);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Вы уверены, что хотите удалить этого пациента?')) {
      await deletePatient(id);
    }
  };

  const handleAssign = async () => {
    setIsAssigning(true);
    try {
      const result = await assignPatients().unwrap();
      alert(`Распределение завершено. Назначено: ${result.assigned}, Не назначено: ${result.failed}`);
    } catch (error) {
      alert('Ошибка при распределении пациентов');
    } finally {
      setIsAssigning(false);
    }
  };

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'snils', label: 'СНИЛС' },
    { key: 'fullName', label: 'ФИО' },
    { key: 'severity', label: 'Тяжесть' },
    { key: 'admissionDate', label: 'Дата поступления' },
  ];

  const formatDate = (date: string) => {
    return new Date(date).toLocaleDateString('ru-RU');
  };

  const tableData = patients.map((p: any) => ({
    ...p,
    fullName: `${p.surname} ${p.name} ${p.patronymic || ''}`.trim(),
    admissionDate: formatDate(p.admissionDate),
    dischargeDate: p.dischargeDate ? formatDate(p.dischargeDate) : '-',
  }));

  if (isLoading) return <div>Загрузка...</div>;

  return (
    <div>
      <div className="page-header">
        <h2>Пациенты</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <button className="btn btn-success" onClick={handleAssign} disabled={isAssigning}>
            {isAssigning ? 'Распределение...' : 'Запустить распределение'}
          </button>
          <button className="btn btn-primary" onClick={() => setShowForm(true)}>
            Добавить пациента
          </button>
        </div>
      </div>

      <DataTable
        columns={columns}
        data={tableData}
        onEdit={setEditingPatient}
        onDelete={handleDelete}
      />

      {showForm && (
        <PatientForm
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {editingPatient && (
        <PatientForm
          patient={editingPatient}
          onSubmit={(data) => handleUpdate(editingPatient.id, data)}
          onCancel={() => setEditingPatient(null)}
        />
      )}
    </div>
  );
};

export default PatientsPage;
