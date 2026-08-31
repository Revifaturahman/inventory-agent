import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Eye, ClipboardCheck } from 'lucide-react';
import api from '../services/api';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import Alert from '../components/common/Alert';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

export function StockOpnamesPage() {
  const [opnames, setOpnames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  // Create Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [createLoading, setCreateLoading] = useState(false);

  async function loadOpnames() {
    try {
      setLoading(true);
      const data = await api.getStockOpnames();
      setOpnames(data);
    } catch (err) {
      setError(err.message || 'Failed to load stock opnames');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadOpnames();
  }, []);

  async function handleCreate(e) {
    e.preventDefault();
    try {
      setCreateLoading(true);
      setError(null);

      const created = await api.createStockOpname({
        notes: notes.trim() || undefined,
      });

      setIsModalOpen(false);
      navigate(`/stock-opnames/${created.id}`);
    } catch (err) {
      setError(err.message || 'Failed to create stock opname');
    } finally {
      setCreateLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Stock Opname</h2>
          <p className="page-description">Physical inventory count audits, reconciliation, and adjustments</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => {
            setNotes('');
            setError(null);
            setIsModalOpen(true);
          }}
        >
          <Plus size={18} />
          <span>New Stock Opname</span>
        </button>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      <div className="card">
        <div className="card-body no-padding">
          {loading && opnames.length === 0 ? (
            <LoadingSpinner message="Loading stock opnames..." />
          ) : opnames.length === 0 ? (
            <EmptyState
              title="No stock opnames recorded"
              description="Start a new physical inventory audit to reconcile actual vs recorded stock."
              action={
                <button
                  type="button"
                  className="btn btn-primary btn-sm"
                  onClick={() => setIsModalOpen(true)}
                >
                  <Plus size={16} />
                  <span>Start First Opname</span>
                </button>
              }
            />
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Opname Number</th>
                    <th>Status</th>
                    <th>Notes</th>
                    <th>Items Audited</th>
                    <th>Created At</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {opnames.map((op) => (
                    <tr key={op.id}>
                      <td style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                        {op.opnameNumber}
                      </td>
                      <td>
                        <Badge status={op.status} />
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{op.notes || '-'}</td>
                      <td>
                        <span className="badge badge-draft">{op.items?.length || 0} Items</span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                        {new Date(op.createdAt).toLocaleString()}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => navigate(`/stock-opnames/${op.id}`)}
                          >
                            <Eye size={15} />
                            <span>View Details</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* New Opname Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Start New Stock Opname"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsModalOpen(false)}
              disabled={createLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="opname-form"
              className="btn btn-primary"
              disabled={createLoading}
            >
              {createLoading ? 'Creating...' : 'Create & Open Audit'}
            </button>
          </>
        }
      >
        <form id="opname-form" onSubmit={handleCreate}>
          <p style={{ fontSize: '14px', color: 'var(--text-secondary)', marginBottom: '16px' }}>
            A new Stock Opname will be initiated with status <strong>DRAFT</strong>. The Opname Number
            will be automatically generated by the backend.
          </p>

          <div className="form-group">
            <label className="form-label" htmlFor="op-notes">
              Notes (Optional)
            </label>
            <textarea
              id="op-notes"
              className="form-control"
              rows={3}
              placeholder="e.g. End of Month Audit, Warehouse Shelf A Reconciliation"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
            />
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default StockOpnamesPage;
