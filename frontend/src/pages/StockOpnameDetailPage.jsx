import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Plus,
  CheckCircle,
  Lock,
  Edit2,
  Calendar,
  FileText,
  AlertTriangle,
} from 'lucide-react';
import api from '../services/api';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Badge from '../components/common/Badge';
import Alert from '../components/common/Alert';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

export function StockOpnameDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [opname, setOpname] = useState(null);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Add Item Modal
  const [isAddItemOpen, setIsAddItemOpen] = useState(false);
  const [selectedVariantId, setSelectedVariantId] = useState('');
  const [initialActualStock, setInitialActualStock] = useState('');
  const [addItemLoading, setAddItemLoading] = useState(false);

  // Edit Item Actual Stock Modal
  const [editingItem, setEditingItem] = useState(null);
  const [editActualStock, setEditActualStock] = useState('');
  const [editItemLoading, setEditItemLoading] = useState(false);

  // Complete Dialog
  const [isCompleteDialogOpen, setIsCompleteDialogOpen] = useState(false);
  const [completeLoading, setCompleteLoading] = useState(false);

  async function loadDetail() {
    try {
      setLoading(true);
      const [opnameData, variantsData] = await Promise.all([
        api.getStockOpname(id),
        api.getVariants(),
      ]);
      setOpname(opnameData);
      setVariants(variantsData);
    } catch (err) {
      setError(err.message || 'Failed to load stock opname detail');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadDetail();
  }, [id]);

  function handleOpenAddItem() {
    setSelectedVariantId(variants.length > 0 ? variants[0].id : '');
    setInitialActualStock('');
    setError(null);
    setIsAddItemOpen(true);
  }

  async function handleAddItemSubmit(e) {
    e.preventDefault();
    if (!selectedVariantId) {
      setError('Please select a variant');
      return;
    }

    try {
      setAddItemLoading(true);
      setError(null);

      const payload = {
        variantId: Number(selectedVariantId),
      };
      if (initialActualStock !== '') {
        payload.actualStock = Number(initialActualStock);
      }

      await api.addStockOpnameItem(id, payload);
      setSuccessMsg('Item added to Stock Opname.');
      setIsAddItemOpen(false);
      loadDetail();
    } catch (err) {
      setError(err.message || 'Failed to add item');
    } finally {
      setAddItemLoading(false);
    }
  }

  function handleOpenEditItem(item) {
    setEditingItem(item);
    setEditActualStock(item.actualStock ?? item.systemStock ?? 0);
    setError(null);
  }

  async function handleEditItemSubmit(e) {
    e.preventDefault();
    if (!editingItem) return;

    try {
      setEditItemLoading(true);
      setError(null);

      await api.updateStockOpnameItem(id, editingItem.id, {
        actualStock: Number(editActualStock),
      });

      setSuccessMsg('Actual stock updated.');
      setEditingItem(null);
      loadDetail();
    } catch (err) {
      setError(err.message || 'Failed to update item actual stock');
    } finally {
      setEditItemLoading(false);
    }
  }

  async function handleCompleteConfirm() {
    try {
      setCompleteLoading(true);
      setError(null);

      const updated = await api.completeStockOpname(id);
      setOpname(updated);
      setSuccessMsg('Stock Opname COMPLETED successfully! Variant stocks have been updated.');
      setIsCompleteDialogOpen(false);
      loadDetail();
    } catch (err) {
      setError(err.message || 'Failed to complete stock opname');
      setIsCompleteDialogOpen(false);
    } finally {
      setCompleteLoading(false);
    }
  }

  if (loading && !opname) {
    return <LoadingSpinner message="Loading stock opname audit details..." />;
  }

  if (!opname) {
    return (
      <EmptyState
        title="Stock Opname not found"
        description="The requested audit record does not exist or has been deleted."
        action={
          <Link to="/stock-opnames" className="btn btn-primary btn-sm">
            <ArrowLeft size={16} />
            <span>Back to Stock Opnames</span>
          </Link>
        }
      />
    );
  }

  const isDraft = opname.status === 'DRAFT';
  const isCompleted = opname.status === 'COMPLETED';

  return (
    <div>
      <div style={{ marginBottom: '16px' }}>
        <Link
          to="/stock-opnames"
          className="btn btn-ghost btn-sm"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <ArrowLeft size={16} />
          <span>Back to Stock Opnames</span>
        </Link>
      </div>

      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h2 className="page-title" style={{ fontFamily: 'var(--font-mono)' }}>
              {opname.opnameNumber}
            </h2>
            <Badge status={opname.status} />
          </div>
          <p className="page-description">Physical inventory count reconciliation</p>
        </div>

        {isDraft && (
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" className="btn btn-secondary" onClick={handleOpenAddItem}>
              <Plus size={16} />
              <span>Add Variant</span>
            </button>
            <button
              type="button"
              className="btn btn-success"
              onClick={() => setIsCompleteDialogOpen(true)}
              disabled={!opname.items || opname.items.length === 0}
            >
              <CheckCircle size={16} />
              <span>Complete Stock Opname</span>
            </button>
          </div>
        )}
      </div>

      {successMsg && (
        <Alert type="success" message={successMsg} onClose={() => setSuccessMsg(null)} />
      )}
      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      {isCompleted && (
        <Alert
          type="info"
          message="This Stock Opname is COMPLETED and locked. Variant stocks have been adjusted and no further changes are permitted."
        />
      )}

      {/* Overview Info Card */}
      <div className="card">
        <div className="card-body">
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
              gap: '20px',
            }}
          >
            <div>
              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--text-secondary)',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  marginBottom: '4px',
                }}
              >
                Opname Number
              </div>
              <div style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                {opname.opnameNumber}
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--text-secondary)',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  marginBottom: '4px',
                }}
              >
                Status
              </div>
              <div>
                <Badge status={opname.status} />
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--text-secondary)',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  marginBottom: '4px',
                }}
              >
                Created Date
              </div>
              <div style={{ color: 'var(--text-primary)', fontSize: '14px' }}>
                {new Date(opname.createdAt).toLocaleString()}
              </div>
            </div>

            <div>
              <div
                style={{
                  fontSize: '12px',
                  color: 'var(--text-secondary)',
                  fontWeight: 600,
                  textTransform: 'uppercase',
                  marginBottom: '4px',
                }}
              >
                Notes
              </div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '14px' }}>
                {opname.notes || 'None'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Items Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Audited Items</h3>
            <p className="card-subtitle">
              Comparison between recorded system stock and physical actual count
            </p>
          </div>
          {isDraft && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleOpenAddItem}>
              <Plus size={14} />
              <span>Add Item</span>
            </button>
          )}
        </div>

        <div className="card-body no-padding">
          {!opname.items || opname.items.length === 0 ? (
            <EmptyState
              title="No items in this audit yet"
              description="Add variants to record system stock and enter actual physical counts."
              action={
                isDraft && (
                  <button type="button" className="btn btn-primary btn-sm" onClick={handleOpenAddItem}>
                    <Plus size={16} />
                    <span>Add First Item</span>
                  </button>
                )
              }
            />
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Variant</th>
                    <th>SKU</th>
                    <th style={{ textAlign: 'center' }}>System Stock</th>
                    <th style={{ textAlign: 'center' }}>Actual Stock</th>
                    <th style={{ textAlign: 'center' }}>Difference</th>
                    {isDraft && <th style={{ textAlign: 'right' }}>Action</th>}
                  </tr>
                </thead>
                <tbody>
                  {opname.items.map((item) => {
                    const diff = item.actualStock - item.systemStock;
                    const isMismatch = diff !== 0;
                    return (
                      <tr key={item.id}>
                        <td style={{ fontWeight: 600 }}>
                          {item.variant?.product?.name || '-'}
                        </td>
                        <td>{item.variant?.name || `Variant #${item.variantId}`}</td>
                        <td>
                          <span className="sku-tag">{item.variant?.sku || '-'}</span>
                        </td>
                        <td style={{ textAlign: 'center', fontWeight: 600 }}>
                          {item.systemStock}
                        </td>
                        <td
                          style={{
                            textAlign: 'center',
                            fontWeight: 700,
                            color: isMismatch ? 'var(--primary-text)' : 'inherit',
                          }}
                        >
                          {item.actualStock}
                        </td>
                        <td
                          style={{
                            textAlign: 'center',
                            fontWeight: 700,
                            color:
                              diff > 0
                                ? 'var(--success-text)'
                                : diff < 0
                                ? 'var(--danger-text)'
                                : 'var(--text-muted)',
                          }}
                        >
                          {diff > 0 ? `+${diff}` : diff}
                        </td>
                        {isDraft && (
                          <td style={{ textAlign: 'right' }}>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleOpenEditItem(item)}
                            >
                              <Edit2 size={13} />
                              <span>Set Actual</span>
                            </button>
                          </td>
                        )}
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add Item Modal */}
      <Modal
        isOpen={isAddItemOpen}
        onClose={() => setIsAddItemOpen(false)}
        title="Add Variant to Opname"
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsAddItemOpen(false)}
              disabled={addItemLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="add-item-form"
              className="btn btn-primary"
              disabled={addItemLoading}
            >
              {addItemLoading ? 'Adding...' : 'Add Item'}
            </button>
          </>
        }
      >
        <form id="add-item-form" onSubmit={handleAddItemSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="op-var">
              Select Variant <span className="required">*</span>
            </label>
            <select
              id="op-var"
              className="form-control"
              value={selectedVariantId}
              onChange={(e) => setSelectedVariantId(e.target.value)}
              required
            >
              <option value="">-- Choose Variant --</option>
              {variants.map((v) => (
                <option key={v.id} value={v.id}>
                  {v.product?.name} - {v.name} (Current System Stock: {v.stock})
                </option>
              ))}
            </select>
            <div className="form-help">
              System stock is automatically snapshotted from the database.
            </div>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="op-actual">
              Actual Physical Stock (Optional, can be updated later)
            </label>
            <input
              id="op-actual"
              type="number"
              min="0"
              className="form-control"
              placeholder="Leave empty to use current system stock"
              value={initialActualStock}
              onChange={(e) => setInitialActualStock(e.target.value)}
            />
          </div>
        </form>
      </Modal>

      {/* Edit Item Actual Stock Modal */}
      <Modal
        isOpen={Boolean(editingItem)}
        onClose={() => setEditingItem(null)}
        title={`Update Count: ${editingItem?.variant?.product?.name || ''} - ${
          editingItem?.variant?.name || ''
        }`}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setEditingItem(null)}
              disabled={editItemLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="edit-item-form"
              className="btn btn-primary"
              disabled={editItemLoading}
            >
              {editItemLoading ? 'Saving...' : 'Update Actual Stock'}
            </button>
          </>
        }
      >
        {editingItem && (
          <form id="edit-item-form" onSubmit={handleEditItemSubmit}>
            <div
              style={{
                backgroundColor: '#f8fafc',
                padding: '14px',
                borderRadius: 'var(--radius-md)',
                marginBottom: '18px',
                border: '1px solid var(--border-color)',
                fontSize: '14px',
              }}
            >
              <div>
                <strong>Recorded System Stock:</strong> {editingItem.systemStock}
              </div>
              <div style={{ marginTop: '4px' }}>
                <strong>Difference:</strong>{' '}
                {(Number(editActualStock) || 0) - editingItem.systemStock}
              </div>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="edit-actual-stock">
                Actual Physical Stock Count <span className="required">*</span>
              </label>
              <input
                id="edit-actual-stock"
                type="number"
                min="0"
                className="form-control"
                value={editActualStock}
                onChange={(e) => setEditActualStock(e.target.value)}
                autoFocus
                required
              />
            </div>
          </form>
        )}
      </Modal>

      {/* Complete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isCompleteDialogOpen}
        onClose={() => setIsCompleteDialogOpen(false)}
        onConfirm={handleCompleteConfirm}
        title="Complete Stock Opname"
        message="Are you sure you want to complete this stock opname? All variant stocks in the database will be adjusted to the actual stock counts, and this audit will become read-only."
        confirmText="Complete Opname"
        cancelText="Keep Draft"
        loading={completeLoading}
      />
    </div>
  );
}

export default StockOpnameDetailPage;
