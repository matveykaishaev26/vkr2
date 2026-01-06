import { useGetStatisticsQuery, useDownloadExcelReportMutation } from '../store/api/api';

const AdminPage = () => {
  const { data: statistics, isLoading } = useGetStatisticsQuery();
  const [downloadExcel, { isLoading: isDownloading }] = useDownloadExcelReportMutation();

  const handleDownloadExcel = async () => {
    try {
      const blob = await downloadExcel().unwrap();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'hospital_report.xlsx';
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
    } catch (error) {
      alert('Ошибка при скачивании отчета');
    }
  };

  if (isLoading) return <div>Загрузка статистики...</div>;

  return (
    <div>
      <div className="page-header">
        <h2>Админ-панель</h2>
        <button
          className="btn btn-success"
          onClick={handleDownloadExcel}
          disabled={isDownloading}
        >
          {isDownloading ? 'Генерация...' : 'Скачать отчет в Excel'}
        </button>
      </div>

      {statistics && (
        <div>
          <div className="stats-grid">
            <div className="stat-card">
              <h3>Всего пациентов</h3>
              <div className="stat-value">{statistics.total}</div>
            </div>
            <div className="stat-card">
              <h3>Назначено</h3>
              <div className="stat-value">{statistics.assigned}</div>
            </div>
            <div className="stat-card">
              <h3>Не назначено</h3>
              <div className="stat-value">{statistics.unassigned}</div>
            </div>
          </div>

          <div className="stats-grid">
            <div className="stat-card">
              <h3>T1 - Легкие</h3>
              <div>Всего: {statistics.bySeverity?.T1?.total || 0}</div>
              <div>Назначено: {statistics.bySeverity?.T1?.assigned || 0}</div>
              <div>Не назначено: {(statistics.bySeverity?.T1?.total || 0) - (statistics.bySeverity?.T1?.assigned || 0)}</div>
            </div>
            <div className="stat-card">
              <h3>T2 - Средние</h3>
              <div>Всего: {statistics.bySeverity?.T2?.total || 0}</div>
              <div>Назначено: {statistics.bySeverity?.T2?.assigned || 0}</div>
              <div>Не назначено: {(statistics.bySeverity?.T2?.total || 0) - (statistics.bySeverity?.T2?.assigned || 0)}</div>
            </div>
            <div className="stat-card">
              <h3>T3 - Тяжелые</h3>
              <div>Всего: {statistics.bySeverity?.T3?.total || 0}</div>
              <div>Назначено: {statistics.bySeverity?.T3?.assigned || 0}</div>
              <div>Не назначено: {(statistics.bySeverity?.T3?.total || 0) - (statistics.bySeverity?.T3?.assigned || 0)}</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminPage;
