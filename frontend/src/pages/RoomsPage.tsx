import { useState } from 'react';
import {
  useGetRoomsQuery,
  useCreateRoomMutation,
  useUpdateRoomMutation,
  useDeleteRoomMutation,
  useGetWardsQuery,
  useGetZonesQuery,
} from '../store/api/api';
import DataTable from '../components/DataTable';
import RoomForm from '../components/RoomForm';

const RoomsPage = () => {
  const { data: rooms = [], isLoading } = useGetRoomsQuery();
  const { data: wards = [] } = useGetWardsQuery();
  const { data: zones = [] } = useGetZonesQuery();
  const [createRoom] = useCreateRoomMutation();
  const [updateRoom] = useUpdateRoomMutation();
  const [deleteRoom] = useDeleteRoomMutation();
  const [showForm, setShowForm] = useState(false);
  const [editingRoom, setEditingRoom] = useState<any>(null);

  const handleCreate = async (data: any) => {
    await createRoom(data);
    setShowForm(false);
  };

  const handleUpdate = async (id: number, data: any) => {
    await updateRoom({ id, data });
    setEditingRoom(null);
  };

  const handleDelete = async (id: number) => {
    if (confirm('Вы уверены, что хотите удалить эту палату?')) {
      await deleteRoom(id);
    }
  };

  const columns = [
    { key: 'id', label: 'ID' },
    { key: 'roomNumber', label: 'Номер палаты' },
    { key: 'bedsCount', label: 'Количество коек' },
    { key: 'currentType', label: 'Тип' },
  ];

  if (isLoading) return <div>Загрузка...</div>;

  return (
    <div>
      <div className="page-header">
        <h2>Палаты</h2>
        <button className="btn btn-primary" onClick={() => setShowForm(true)}>
          Добавить палату
        </button>
      </div>

      <DataTable
        columns={columns}
        data={rooms}
        onEdit={setEditingRoom}
        onDelete={handleDelete}
      />

      {showForm && (
        <RoomForm
          wards={wards}
          zones={zones}
          onSubmit={handleCreate}
          onCancel={() => setShowForm(false)}
        />
      )}

      {editingRoom && (
        <RoomForm
          room={editingRoom}
          wards={wards}
          zones={zones}
          onSubmit={(data) => handleUpdate(editingRoom.id, data)}
          onCancel={() => setEditingRoom(null)}
        />
      )}
    </div>
  );
};

export default RoomsPage;
