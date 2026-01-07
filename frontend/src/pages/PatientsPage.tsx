import { useState } from 'react';
import {
  useGetPatientsPaginatedQuery,
  useCreatePatientMutation,
  useUpdatePatientMutation,
  useDeletePatientMutation,
} from '../store/api/api';
import PatientForm from '../components/PatientForm';
import DataTable from '../components/DataTable';

const PatientsPage = () => {
  const [page, setPage] = useState(1);
  const limit = 10;
  const { data: patientsResponse, isLoading } = useGetPatientsPaginatedQuery({ page, limit });
  const [createPatient] = useCreatePatientMutation();
  const [updatePatient] = useUpdatePatientMutation();
  const [deletePatient] = useDeletePatientMutation();
  const [showForm, setShowForm] = useState(false);
  const [editingPatient, setEditingPatient] = useState<any>(null);

  const patients = patientsResponse?.data ?? [];
  const total = patientsResponse?.total ?? patients.length;

  const handleCreate = async (data: any) => {
    try {
      await createPatient(data).unwrap();
      setShowForm(false);
      alert('Пациент успешно добавлен');
    } catch (error) {
      alert('Ошибка при добавлении пациента');
    }
  };

  const handleUpdate = async (id: number, data: any) => {
    try {
      await updatePatient({ id, data }).unwrap();
      setEditingPatient(null);
      alert('Данные пациента обновлены');
    } catch (error) {
      alert('Ошибка при обновлении пациента');
    }
  };

  const handleDelete = async (id: number) => {
    if (confirm('Вы уверены, что хотите удалить этого пациента?')) {
      try {
        await deletePatient(id).unwrap();
        alert('Пациент удален');
      } catch (error) {
        alert('Ошибка при удалении пациента');
      }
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
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          Добавить пациента
        </button>
      </div>

      <DataTable
        columns={columns}
        data={tableData}
        page={page}
        limit={limit}
        total={total}
        onPageChange={setPage}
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
