import { useState } from 'react';

interface DataTableProps {
  columns: Array<{ key: string; label: string }>;
  data: any[];
  onEdit?: (item: any) => void;
  onDelete?: (id: number) => void;
}

const DataTable = ({ columns, data, onEdit, onDelete }: DataTableProps) => {
  return (
    <div className="table-container">
      <table className="table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th key={col.key}>{col.label}</th>
            ))}
            {(onEdit || onDelete) && <th>Действия</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((row) => (
            <tr key={row.id}>
              {columns.map((col) => (
                <td key={col.key}>{row[col.key]}</td>
              ))}
              {(onEdit || onDelete) && (
                <td>
                  <div style={{ display: 'flex', gap: '0.5rem' }}>
                    {onEdit && (
                      <button
                        className="btn btn-primary"
                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                        onClick={() => onEdit(row)}
                      >
                        Редактировать
                      </button>
                    )}
                    {onDelete && (
                      <button
                        className="btn btn-danger"
                        style={{ padding: '0.5rem 1rem', fontSize: '0.875rem' }}
                        onClick={() => onDelete(row.id)}
                      >
                        Удалить
                      </button>
                    )}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default DataTable;
