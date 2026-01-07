interface DataTableProps {
  columns: Array<{ key: string; label: string }>;
  data: any[];
  onEdit?: (item: any) => void;
  onDelete?: (id: number) => void;
  page?: number;
  limit?: number;
  total?: number;
  onPageChange?: (page: number) => void;
}

const DataTable = ({ columns, data, onEdit, onDelete, page, limit, total, onPageChange }: DataTableProps) => {
  const hasPagination = !!onPageChange && !!limit && typeof total === 'number';
  const currentPage = page ?? 1;
  const pageSize = limit ?? 10;
  const totalItems = total ?? data.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));

  return (
    <div>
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

      {hasPagination && (
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '1rem' }}>
          <div>
            Страница {currentPage} из {totalPages}
          </div>
          <div style={{ display: 'flex', gap: '0.5rem' }}>
            <button
              className="btn btn-primary"
              disabled={currentPage <= 1}
              onClick={() => onPageChange && onPageChange(currentPage - 1)}
            >
              Назад
            </button>
            <button
              className="btn btn-primary"
              disabled={currentPage >= totalPages}
              onClick={() => onPageChange && onPageChange(currentPage + 1)}
            >
              Вперед
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;
