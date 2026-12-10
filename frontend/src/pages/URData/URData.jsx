
import { useCallback, useEffect, useMemo, useState } from 'react';

import {
  Search,
  RefreshCw,
  Download,
  FileSpreadsheet,
  FileText,
  File,
  X,
  ChevronLeft,
  ChevronRight,
  Database,
  Wallet,
  Utensils,
  Dumbbell,
  Clapperboard,
  MessageSquare,
  CalendarDays,
  Eye,
  Filter
} from 'lucide-react';

import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';

import api from '../../services/api';

import './URData.css';

const PAGE_SIZE = 10;

const CATEGORIES = [
  { id: 'all', label: 'All Records', icon: Database },
  { id: 'finance', label: 'Finance', icon: Wallet },
  { id: 'diet', label: 'Diet', icon: Utensils },
  { id: 'exercise', label: 'Exercise', icon: Dumbbell },
  { id: 'content', label: 'Content Creation', icon: Clapperboard },
  { id: 'logs', label: 'Log Messages', icon: MessageSquare }
];

const CATEGORY_LABELS = {
  finance: 'Finance',
  diet: 'Diet',
  exercise: 'Exercise',
  content: 'Content Creation',
  logs: 'Log Messages'
};

const formatDate = (value) => {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  });
};

const formatDateTime = (value) => {
  if (!value) return '—';

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return String(value);
  }

  return date.toLocaleString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  });
};

const formatValue = (value) => {
  if (value === null || value === undefined || value === '') {
    return '—';
  }

  if (value instanceof Date) {
    return formatDateTime(value);
  }

  if (Array.isArray(value)) {
    return value.length
      ? value.map((item) => {
          if (item && typeof item === 'object') {
            return JSON.stringify(item);
          }

          return String(item);
        }).join(', ')
      : '—';
  }

  if (typeof value === 'object') {
    return JSON.stringify(value, null, 2);
  }

  if (typeof value === 'boolean') {
    return value ? 'Yes' : 'No';
  }

  return String(value);
};

const getRecordTitle = (record) => {
  return (
    record.title ||
    record.foodName ||
    record.exerciseName ||
    record.name ||
    record.category ||
    record.description ||
    record.message ||
    record.muscleGroup ||
    record.platform ||
    'Untitled Record'
  );
};

const getRecordDescription = (record) => {
  return (
    record.description ||
    record.message ||
    record.foodName ||
    record.title ||
    record.muscleGroup ||
    record.platform ||
    'No description available'
  );
};

const getRecordDate = (record) => {
  return (
    record.recordDate ||
    record.date ||
    record.plannedDate ||
    record.createdAt ||
    record.updatedAt
  );
};

const getRecordType = (record) => {
  if (record.category === 'finance') {
    return record.type || 'Transaction';
  }

  if (record.category === 'diet') {
    return record.mealType || 'Meal';
  }

  if (record.category === 'exercise') {
    return record.muscleGroup || 'Workout';
  }

  if (record.category === 'content') {
    if (record.publishedLink) return 'Published';
    if (record.shoot && record.edit) return 'Ready to Publish';
    if (record.shoot || record.edit) return 'In Production';
    return 'Idea';
  }

  return record.type || 'Log';
};

const getExportRows = (records) => {
  return records.map((record) => ({
    Category: CATEGORY_LABELS[record.category] || record.category,
    Title: getRecordTitle(record),
    Type: getRecordType(record),
    Date: formatDate(getRecordDate(record)),
    Description: getRecordDescription(record),
    Amount: record.amount ?? '',
    Source: record.sourceCollection || '',
    RecordID: record._id || ''
  }));
};

function URData() {
  const [category, setCategory] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const [records, setRecords] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: PAGE_SIZE,
    total: 0,
    totalPages: 0
  });

  const [loading, setLoading] = useState(true);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState('');

  const [selectedRecord, setSelectedRecord] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  const [showExportMenu, setShowExportMenu] = useState(false);

  const fetchRecords = useCallback(async () => {
    try {
      setLoading(true);
      setError('');

      const query = new URLSearchParams({
        category,
        page: String(page),
        limit: String(PAGE_SIZE),
        search: search.trim()
      });

      const response = await api(`/ur-data?${query.toString()}`);

      if (!response?.success) {
        throw new Error(
          response?.message || 'Unable to load your records.'
        );
      }

      setRecords(response.data?.records || []);

      setPagination(
        response.data?.pagination || {
          page,
          limit: PAGE_SIZE,
          total: 0,
          totalPages: 0
        }
      );
    } catch (err) {
      setError(err.message || 'Unable to load your records.');
      setRecords([]);
    } finally {
      setLoading(false);
    }
  }, [category, page, search]);

  useEffect(() => {
    fetchRecords();
  }, [fetchRecords]);

  useEffect(() => {
    setPage(1);
  }, [category, search]);

  const totalPages = pagination.totalPages || 0;

  const categoryCountLabel = useMemo(() => {
    return Number(pagination.total || 0).toLocaleString('en-IN');
  }, [pagination.total]);

  const fetchAllMatchingRecords = async () => {
    const allRecords = [];
    let currentPage = 1;
    let totalPagesToFetch = 1;

    do {
      const query = new URLSearchParams({
        category,
        page: String(currentPage),
        limit: '100',
        search: search.trim()
      });

      const response = await api(`/ur-data?${query.toString()}`);

      if (!response?.success) {
        throw new Error(
          response?.message || 'Unable to retrieve records for export.'
        );
      }

      const data = response.data || {};

      allRecords.push(...(data.records || []));

      totalPagesToFetch = data.pagination?.totalPages || 0;
      currentPage += 1;
    } while (currentPage <= totalPagesToFetch);

    return allRecords;
  };

  const downloadBlob = (blob, filename) => {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    link.href = url;
    link.download = filename;

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
  };

  const handleExportCSV = async () => {
    try {
      setExporting(true);
      setShowExportMenu(false);

      const allRecords = await fetchAllMatchingRecords();
      const rows = getExportRows(allRecords);

      const headers = Object.keys(
        rows[0] || {
          Category: '',
          Title: '',
          Type: '',
          Date: '',
          Description: '',
          Amount: '',
          Source: '',
          RecordID: ''
        }
      );

      const escapeCSV = (value) => {
        const text = String(value ?? '');
        return `"${text.replace(/"/g, '""')}"`;
      };

      const csv = [
        headers.map(escapeCSV).join(','),
        ...rows.map((row) =>
          headers.map((header) => escapeCSV(row[header])).join(',')
        )
      ].join('\r\n');

      downloadBlob(
        new Blob(['\uFEFF', csv], {
          type: 'text/csv;charset=utf-8;'
        }),
        `URAPP-UR-Data-${category}.csv`
      );
    } catch (err) {
      setError(err.message || 'CSV export failed.');
    } finally {
      setExporting(false);
    }
  };

  const handleExportExcel = async () => {
    try {
      setExporting(true);
      setShowExportMenu(false);

      const allRecords = await fetchAllMatchingRecords();
      const rows = getExportRows(allRecords);

      const worksheet = XLSX.utils.json_to_sheet(rows);

      worksheet['!cols'] = [
        { wch: 20 },
        { wch: 28 },
        { wch: 20 },
        { wch: 18 },
        { wch: 45 },
        { wch: 15 },
        { wch: 22 },
        { wch: 28 }
      ];

      const workbook = XLSX.utils.book_new();

      XLSX.utils.book_append_sheet(
        workbook,
        worksheet,
        'UR Data'
      );

      XLSX.writeFile(
        workbook,
        `URAPP-UR-Data-${category}.xlsx`
      );
    } catch (err) {
      setError(err.message || 'Excel export failed.');
    } finally {
      setExporting(false);
    }
  };

  const handleExportPDF = async () => {
    try {
      setExporting(true);
      setShowExportMenu(false);

      const allRecords = await fetchAllMatchingRecords();
      const rows = getExportRows(allRecords);

      const pdf = new jsPDF({
        orientation: 'landscape',
        unit: 'mm',
        format: 'a4'
      });

      // Header
      pdf.setFillColor(15, 15, 18);
      pdf.rect(0, 0, 297, 38, 'F');

      pdf.setTextColor(255, 255, 255);
      pdf.setFontSize(22);
      pdf.setFont('helvetica', 'bold');
      pdf.text('URAPP', 14, 16);

      pdf.setFontSize(12);
      pdf.setFont('helvetica', 'normal');
      pdf.text('UR Data Report', 14, 25);

      pdf.setTextColor(255, 85, 85);
      pdf.setFontSize(10);
      pdf.text(
        `CATEGORY: ${category.toUpperCase()}`,
        14,
        32
      );

      pdf.setTextColor(210, 210, 210);
      pdf.text(
        `Generated: ${new Date().toLocaleString('en-IN')}`,
        205,
        25
      );

      pdf.text(
        `Total Records: ${allRecords.length}`,
        205,
        32
      );

      const tableBody = rows.map((row) => [
        row.Category,
        row.Title,
        row.Type,
        row.Date,
        row.Description,
        row.Amount,
        row.Source
      ]);

      autoTable(pdf, {
        startY: 44,
        head: [[
          'Category',
          'Title',
          'Type',
          'Date',
          'Description',
          'Amount',
          'Source'
        ]],
        body: tableBody,
        theme: 'grid',
        styles: {
          fontSize: 8,
          cellPadding: 3,
          overflow: 'linebreak',
          textColor: [45, 45, 45]
        },
        headStyles: {
          fillColor: [190, 35, 55],
          textColor: [255, 255, 255],
          fontStyle: 'bold'
        },
        alternateRowStyles: {
          fillColor: [248, 242, 243]
        },
        margin: {
          left: 12,
          right: 12
        },
        didDrawPage: () => {
          const pageHeight = pdf.internal.pageSize.height;

          pdf.setFontSize(8);
          pdf.setTextColor(130, 130, 130);

          pdf.text(
            'URAPP - Personal Life Tracker',
            12,
            pageHeight - 7
          );

          pdf.text(
            `Page ${pdf.internal.getNumberOfPages()}`,
            280,
            pageHeight - 7,
            { align: 'right' }
          );
        }
      });

      pdf.save(`URAPP-UR-Data-${category}.pdf`);
    } catch (err) {
      setError(err.message || 'PDF export failed.');
    } finally {
      setExporting(false);
    }
  };

  const openRecordDetails = async (record) => {
    try {
      setSelectedRecord(record);
      setDetailsLoading(true);

      const response = await api(
        `/ur-data/${encodeURIComponent(record.sourceCollection)}/${record._id}`
      );

      if (response?.success && response.data) {
        setSelectedRecord(response.data);
      } else {
        throw new Error(
          response?.message || 'Unable to load record details.'
        );
      }
    } catch (err) {
      setError(err.message || 'Unable to load record details.');
    } finally {
      setDetailsLoading(false);
    }
  };

  const closeDetails = () => {
    setSelectedRecord(null);
    setDetailsLoading(false);
  };

  const getVisibleDetails = (record) => {
    if (!record) return [];

    const ignoredFields = [
      '__v',
      'userId',
      'password',
      'sourceCollection',
      'category',
      'recordDate'
    ];

    return Object.entries(record).filter(
      ([key, value]) =>
        !ignoredFields.includes(key) &&
        value !== undefined &&
        value !== null &&
        value !== ''
    );
  };

  return (
    <div className="urdata-page">

      {/* PAGE HEADER */}
      <section className="urdata-heading">
        <div>
          <div className="urdata-eyebrow">
            <span className="urdata-live-dot" />
            YOUR PERSONAL DATABASE
          </div>

          <h1>
            UR Data<span>.</span>
          </h1>

          <p>
            Every entry, every activity and every detail — in one place.
          </p>
        </div>

        <div className="urdata-heading-actions">
          <button
            className="urdata-refresh-btn"
            onClick={fetchRecords}
            disabled={loading || exporting}
          >
            <RefreshCw
              size={16}
              className={loading ? 'urdata-spin' : ''}
            />
            Refresh
          </button>

          <div className="urdata-export-wrapper">
            <button
              className="urdata-export-btn"
              onClick={() => setShowExportMenu((previous) => !previous)}
              disabled={exporting}
            >
              {exporting ? (
                <RefreshCw size={17} className="urdata-spin" />
              ) : (
                <Download size={17} />
              )}

              {exporting ? 'Preparing...' : 'Export Data'}
            </button>

            {showExportMenu && (
              <div className="urdata-export-menu">
                <button onClick={handleExportCSV}>
                  <FileText size={17} />
                  <span>
                    <strong>CSV File</strong>
                    <small>Comma-separated data</small>
                  </span>
                </button>

                <button onClick={handleExportExcel}>
                  <FileSpreadsheet size={17} />
                  <span>
                    <strong>Excel Workbook</strong>
                    <small>Editable spreadsheet</small>
                  </span>
                </button>

                <button onClick={handleExportPDF}>
                  <File size={17} />
                  <span>
                    <strong>PDF Report</strong>
                    <small>Colorful formatted report</small>
                  </span>
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* SUMMARY */}
      <section className="urdata-summary">
        <div className="urdata-summary-card">
          <div className="urdata-summary-icon">
            <Database size={20} />
          </div>

          <div>
            <span>Total Records</span>
            <strong>{categoryCountLabel}</strong>
          </div>
        </div>

        <div className="urdata-summary-card">
          <div className="urdata-summary-icon">
            <Filter size={20} />
          </div>

          <div>
            <span>Selected Category</span>
            <strong>
              {CATEGORIES.find((item) => item.id === category)?.label}
            </strong>
          </div>
        </div>

        <div className="urdata-summary-card">
          <div className="urdata-summary-icon">
            <CalendarDays size={20} />
          </div>

          <div>
            <span>Current Page</span>
            <strong>
              {totalPages ? `${page} / ${totalPages}` : '0 / 0'}
            </strong>
          </div>
        </div>
      </section>

      {/* CATEGORY TABS */}
      <section className="urdata-category-section">
        <div className="urdata-category-heading">
          <h3>Explore Records</h3>
          <span>{pagination.total || 0} records found</span>
        </div>

        <div className="urdata-category-tabs">
          {CATEGORIES.map((item) => {
            const Icon = item.icon;

            return (
              <button
                key={item.id}
                className={
                  category === item.id
                    ? 'urdata-category-tab active'
                    : 'urdata-category-tab'
                }
                onClick={() => setCategory(item.id)}
              >
                <Icon size={17} />
                {item.label}
              </button>
            );
          })}
        </div>
      </section>

      {/* SEARCH */}
      <section className="urdata-toolbar">
        <div className="urdata-search">
          <Search size={18} />

          <input
            type="text"
            placeholder="Search title, description, category..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
          />

          {search && (
            <button
              onClick={() => setSearch('')}
              aria-label="Clear search"
            >
              <X size={16} />
            </button>
          )}
        </div>

        <div className="urdata-page-size">
          Showing <strong>{records.length}</strong> of{' '}
          <strong>{pagination.total || 0}</strong> records
        </div>
      </section>

      {/* ERROR */}
      {error && (
        <div className="urdata-alert">
          <span>{error}</span>

          <button onClick={() => setError('')}>
            <X size={16} />
          </button>
        </div>
      )}

      {/* TABLE */}
      <section className="urdata-table-card">
        <div className="urdata-table-top">
          <div>
            <h3>
              {CATEGORIES.find((item) => item.id === category)?.label}
            </h3>

            <p>
              Select any record to inspect its complete information.
            </p>
          </div>

          <span className="urdata-record-count">
            {pagination.total || 0} RECORDS
          </span>
        </div>

        {loading ? (
          <div className="urdata-state">
            <RefreshCw size={25} className="urdata-spin" />
            <p>Loading your records...</p>
          </div>
        ) : records.length === 0 ? (
          <div className="urdata-state">
            <Database size={34} />
            <h3>No records found</h3>
            <p>
              There are no records in this category matching your search.
            </p>
          </div>
        ) : (
          <>
            <div className="urdata-table-scroll">
              <table className="urdata-table">
                <thead>
                  <tr>
                    <th>Record</th>
                    <th>Category</th>
                    <th>Type / Status</th>
                    <th>Date</th>
                    <th>Source</th>
                    <th className="urdata-action-column">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {records.map((record) => (
                    <tr
                      key={`${record.sourceCollection}-${record._id}`}
                      onClick={() => openRecordDetails(record)}
                    >
                      <td>
                        <div className="urdata-record-cell">
                          <div className="urdata-record-symbol">
                            {record.category === 'finance' && <Wallet size={17} />}
                            {record.category === 'diet' && <Utensils size={17} />}
                            {record.category === 'exercise' && <Dumbbell size={17} />}
                            {record.category === 'content' && <Clapperboard size={17} />}
                            {record.category === 'logs' && <MessageSquare size={17} />}
                          </div>

                          <div>
                            <strong>{getRecordTitle(record)}</strong>
                            <small>
                              {getRecordDescription(record)}
                            </small>
                          </div>
                        </div>
                      </td>

                      <td>
                        <span className={`urdata-category-badge ${record.category}`}>
                          {CATEGORY_LABELS[record.category] || record.category}
                        </span>
                      </td>

                      <td>
                        <span className="urdata-type-text">
                          {getRecordType(record)}
                        </span>
                      </td>

                      <td className="urdata-date-cell">
                        {formatDate(getRecordDate(record))}
                      </td>

                      <td>
                        <span className="urdata-source-text">
                          {record.sourceCollection}
                        </span>
                      </td>

                      <td>
                        <button
                          className="urdata-view-btn"
                          onClick={(event) => {
                            event.stopPropagation();
                            openRecordDetails(record);
                          }}
                          aria-label="View record details"
                        >
                          <Eye size={16} />
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* PAGINATION */}
            <div className="urdata-pagination">
              <span>
                Showing{' '}
                {pagination.total
                  ? (page - 1) * PAGE_SIZE + 1
                  : 0}
                {' '}to{' '}
                {Math.min(page * PAGE_SIZE, pagination.total || 0)}
                {' '}of {pagination.total || 0}
              </span>

              <div className="urdata-pagination-controls">
                <button
                  disabled={page <= 1}
                  onClick={() => setPage((previous) => Math.max(previous - 1, 1))}
                >
                  <ChevronLeft size={17} />
                  Previous
                </button>

                <span>
                  Page <strong>{page}</strong> of{' '}
                  <strong>{totalPages || 1}</strong>
                </span>

                <button
                  disabled={!totalPages || page >= totalPages}
                  onClick={() =>
                    setPage((previous) =>
                      Math.min(previous + 1, totalPages)
                    )
                  }
                >
                  Next
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </>
        )}
      </section>

      {/* RECORD DETAILS MODAL */}
      {selectedRecord && (
        <div
          className="urdata-modal-backdrop"
          onClick={closeDetails}
        >
          <div
            className="urdata-modal"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="urdata-modal-header">
              <div>
                <span>RECORD DETAILS</span>
                <h2>{getRecordTitle(selectedRecord)}</h2>
              </div>

              <button
                className="urdata-modal-close"
                onClick={closeDetails}
              >
                <X size={20} />
              </button>
            </div>

            {detailsLoading ? (
              <div className="urdata-state">
                <RefreshCw size={24} className="urdata-spin" />
                <p>Fetching complete record details...</p>
              </div>
            ) : (
              <>
                <div className="urdata-modal-meta">
                  <span className={`urdata-category-badge ${selectedRecord.category}`}>
                    {CATEGORY_LABELS[selectedRecord.category] || selectedRecord.category}
                  </span>

                  <span>
                    <CalendarDays size={14} />
                    {formatDate(getRecordDate(selectedRecord))}
                  </span>
                </div>

                <div className="urdata-detail-grid">
                  {getVisibleDetails(selectedRecord).map(([key, value]) => (
                    <div
                      className="urdata-detail-item"
                      key={key}
                    >
                      <span>
                        {key.replace(/([A-Z])/g, ' $1')}
                      </span>

                      <strong>
                        {formatValue(value)}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="urdata-modal-footer">
                  <span>
                    Source: {selectedRecord.sourceCollection}
                  </span>

                  <button onClick={closeDetails}>
                    Close
                  </button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

    </div>
  );
}

export default URData;
