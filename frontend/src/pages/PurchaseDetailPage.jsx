import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Edit2,
  Trash2,
  CheckCircle,
  XCircle,
  Plus,
  Lock,
  ShoppingCart,
} from 'lucide-react';
import api from '../services/api';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Badge from '../components/common/Badge';
import Alert from '../components/common/Alert';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

export function PurchaseDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [purchase, setPurchase] = useState(null);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Edit Modal State
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editNotes, setEditNotes] = useState('');
  const [editItems, setEditItems] = useState([]);
  const [editLoading, setEditLoading] = useState(false);

  // Status Dialog State
  const [statusConfirm, setStatusConfirm] = useState(null); // 'CONFIRMED' or 'CANCELLED'
  const [statusLoading, setStatusLoading] = useState(false);

  // Delete Dialog State
  const [isDeleteOpen, setIsDeleteOpen] = useState(false);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function loadData() {
    try {
      setLoading(true);
      const [poData, varsData] = await Promise.all([
        api.getPurchase(id),
        api.getVariants(),
      ]);
      setPurchase(poData);
      setVariants(varsData);
    } catch (err) {
      setError(err.message || 'Failed to load purchase detail');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, [id]);

  function handleOpenEdit() {
    if (!purchase || purchase.status !== 'DRAFT') return;
    setEditNotes(purchase.notes || '');
    setEditItems(
      purchase.items?.map((it) => ({
        variantId: String(it.variantId),
        quantity: it.quantity,
      })) || []
    );
    setError(null);
    setIsEditOpen(true);
  }

  function handleAddEditItemRow() {
    setEditItems([
      ...editItems,
      {
        variantId: variants.length > 0 ? String(variants[0].id) : '',
        quantity: 10,
      },
    ]);
  }

  function handleRemoveEditItemRow(index) {
    setEditItems(editItems.filter((_, i) => i !== index));
  }

  function handleEditItemChange(index, field, value) {
    const updated = [...editItems];
    updated[index] = { ...updated[index], [field]: value };
    setEditItems(updated);
  }

  async function handleEditSubmit(e) {
    e.preventDefault();
    if (editItems.length === 0) {
      setError('Purchase must contain at least one item.');
      return;
    }

    try {
      setEditLoading(true);
      setError(null);

      const payload = {
        notes: editNotes.trim() || null,
        items: editItems.map((it) => ({
          variantId: Number(it.variantId),
          quantity: Number(it.quantity),
        })),
      };

      const updated = await api.updatePurchase(id, payload);
      setPurchase(updated);
      setSuccessMsg('Purchase order updated successfully.');
      setIsEditOpen(false);
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to update purchase order');
    } finally {
      setEditLoading(false);
    }
  }

  async function handleStatusChangeConfirm() {
    if (!statusConfirm) return;
    try {
      setStatusLoading(true);
      setError(null);

      const updated = await api.updatePurchase(id, { status: statusConfirm });
      setPurchase(updated);
      setSuccessMsg(`Purchase status updated to ${statusConfirm}.`);
      setStatusConfirm(null);
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to update status');
      setStatusConfirm(null);
    } finally {
      setStatusLoading(false);
    }
  }

  async function handleDeleteConfirm() {
    try {
      setDeleteLoading(true);
      setError(null);

      await api.deletePurchase(id);
      setIsDeleteOpen(false);
      navigate('/purchases');
    } catch (err) {
      setError(err.message || 'Failed to delete purchase');
      setIsDeleteOpen(false);
    } finally {
      setDeleteLoading(false);
    }
  }

  if (loading && !purchase) {
    return <LoadingSpinner message="Loading purchase order..." />;
  }

  if (!purchase) {
    return (
      <EmptyState
        title="Purchase Order not found"
        description="The requested purchase order does not exist or has been deleted."
        action={
          <Link to="/purchases" className="btn btn-primary btn-sm">
            <ArrowLeft size={16} />
            <span>Back to Purchases</span>
          </Link>
        }
      />
    );
  }

  const isDraft = purchase.status === 'DRAFT';

  return (
    <div>
      <div style={{ marginBottom: '16px' }}>
        <Link
          to="/purchases"
          className="btn btn-ghost btn-sm"
          style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
        >
          <ArrowLeft size={16} />
          <span>Back to Purchases</span>
        </Link>
      </div>

      <div className="page-header">
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <h2 className="page-title" style={{ fontFamily: 'var(--font-mono)' }}>
              {purchase.purchaseNumber}
            </h2>
            <Badge status={purchase.status} />
          </div>
          <p className="page-description">Purchase order details and ordered items</p>
        </div>

        {isDraft && (
          <div style={{ display: 'flex', gap: '10px' }}>
            <button type="button" className="btn btn-secondary" onClick={handleOpenEdit}>
              <Edit2 size={16} />
              <span>Edit PO</span>
            </button>
            <button
              type="button"
              className="btn btn-success"
              onClick={() => setStatusConfirm('CONFIRMED')}
            >
              <CheckCircle size={16} />
              <span>Confirm Order</span>
            </button>
            <button
              type="button"
              className="btn btn-danger"
              onClick={() => setIsDeleteOpen(true)}
            >
              <Trash2 size={16} />
              <span>Delete</span>
            </button>
          </div>
        )}
      </div>

      {successMsg && (
        <Alert type="success" message={successMsg} onClose={() => setSuccessMsg(null)} />
      )}
      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      {!isDraft && (
        <Alert
          type="info"
          message={`This Purchase Order is ${purchase.status}. It is locked and cannot be modified or deleted.`}
        />
      )}

      {/* Info Card */}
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
                Purchase Number
              </div>
              <div style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                {purchase.purchaseNumber}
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
                <Badge status={purchase.status} />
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
                {new Date(purchase.createdAt).toLocaleString()}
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
                {purchase.notes || 'None'}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Ordered Items Table */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title">Ordered Items</h3>
            <p className="card-subtitle">Variants and quantities requested in this purchase order</p>
          </div>
          {isDraft && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={handleOpenEdit}>
              <Edit2 size={14} />
              <span>Modify Items</span>
            </button>
          )}
        </div>

        <div className="card-body no-padding">
          {!purchase.items || purchase.items.length === 0 ? (
            <EmptyState
              title="No items in this purchase order"
              description="Click Edit PO to add item lines."
            />
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Variant</th>
                    <th>SKU</th>
                    <th style={{ textAlign: 'center' }}>Current Stock</th>
                    <th style={{ textAlign: 'center' }}>Ordered Quantity</th>
                  </tr>
                </thead>
                <tbody>
                  {purchase.items.map((item) => (
                    <tr key={item.id}>
                      <td style={{ fontWeight: 600 }}>{item.variant?.product?.name || '-'}</td>
                      <td>{item.variant?.name || `Variant #${item.variantId}`}</td>
                      <td>
                        <span className="sku-tag">{item.variant?.sku || '-'}</span>
                      </td>
                      <td style={{ textAlign: 'center' }}>{item.variant?.stock ?? '-'}</td>
                      <td
                        style={{
                          textAlign: 'center',
                          fontWeight: 700,
                          color: 'var(--primary-text)',
                          fontSize: '15px',
                        }}
                      >
                        {item.quantity} Units
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Edit Purchase Modal */}
      <Modal
        isOpen={isEditOpen}
        onClose={() => setIsEditOpen(false)}
        title="Edit Purchase Order (DRAFT)"
        large
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsEditOpen(false)}
              disabled={editLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="edit-po-form"
              className="btn btn-primary"
              disabled={editLoading}
            >
              {editLoading ? 'Saving...' : 'Update Purchase Order'}
            </button>
          </>
        }
      >
        <form id="edit-po-form" onSubmit={handleEditSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="edit-po-notes">
              Notes
            </label>
            <input
              id="edit-po-notes"
              type="text"
              className="form-control"
              value={editNotes}
              onChange={(e) => setEditNotes(e.target.value)}
            />
          </div>

          <div style={{ marginTop: '24px' }}>
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '12px',
              }}
            >
              <h4 style={{ fontSize: '14px', fontWeight: 700 }}>Purchase Items</h4>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={handleAddEditItemRow}
              >
                <Plus size={14} />
                <span>Add Row</span>
              </button>
            </div>

            {editItems.map((item, index) => (
              <div
                key={index}
                style={{
                  display: 'flex',
                  gap: '12px',
                  alignItems: 'flex-start',
                  marginBottom: '12px',
                  backgroundColor: '#f8fafc',
                  padding: '12px',
                  borderRadius: 'var(--radius-md)',
                  border: '1px solid var(--border-color)',
                }}
              >
                <div style={{ flex: 3 }}>
                  <label className="form-label" style={{ fontSize: '12px' }}>
                    Variant
                  </label>
                  <select
                    className="form-control"
                    value={item.variantId}
                    onChange={(e) => handleEditItemChange(index, 'variantId', e.target.value)}
                    required
                  >
                    <option value="">-- Select Variant --</option>
                    {variants.map((v) => (
                      <option key={v.id} value={v.id}>
                        {v.product?.name} - {v.name} (Stock: {v.stock})
                      </option>
                    ))}
                  </select>
                </div>

                <div style={{ flex: 1 }}>
                  <label className="form-label" style={{ fontSize: '12px' }}>
                    Quantity
                  </label>
                  <input
                    type="number"
                    min="1"
                    className="form-control"
                    value={item.quantity}
                    onChange={(e) => handleEditItemChange(index, 'quantity', e.target.value)}
                    required
                  />
                </div>

                <div style={{ alignSelf: 'flex-end', marginBottom: '2px' }}>
                  <button
                    type="button"
                    className="btn-icon danger"
                    title="Remove Item"
                    onClick={() => handleRemoveEditItemRow(index)}
                    disabled={editItems.length === 1}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </form>
      </Modal>

      {/* Status Transition Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(statusConfirm)}
        onClose={() => setStatusConfirm(null)}
        onConfirm={handleStatusChangeConfirm}
        title="Confirm Status Change"
        message={`Are you sure you want to mark this purchase order as ${statusConfirm}? Once confirmed, the order will be locked and cannot be edited or deleted.`}
        confirmText={`Mark as ${statusConfirm}`}
        loading={statusLoading}
      />

      {/* Delete Confirmation Dialog */}
      <ConfirmDialog
        isOpen={isDeleteOpen}
        onClose={() => setIsDeleteOpen(false)}
        onConfirm={handleDeleteConfirm}
        title="Delete Purchase Order"
        message="Are you sure you want to delete this DRAFT purchase order? This action cannot be undone."
        confirmText="Delete"
        danger
        loading={deleteLoading}
      />
    </div>
  );
}

export default PurchaseDetailPage;
