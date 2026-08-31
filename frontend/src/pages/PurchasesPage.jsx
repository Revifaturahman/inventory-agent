import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Eye, ShoppingCart, Trash2 } from 'lucide-react';
import api from '../services/api';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import Alert from '../components/common/Alert';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

export function PurchasesPage() {
  const [purchases, setPurchases] = useState([]);
  const [variants, setVariants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const navigate = useNavigate();

  // New Purchase Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [notes, setNotes] = useState('');
  const [items, setItems] = useState([]);
  const [createLoading, setCreateLoading] = useState(false);

  async function loadData() {
    try {
      setLoading(true);
      const [purchasesData, variantsData] = await Promise.all([
        api.getPurchases(),
        api.getVariants(),
      ]);
      setPurchases(purchasesData);
      setVariants(variantsData);
    } catch (err) {
      setError(err.message || 'Failed to load purchases');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleOpenCreate() {
    setNotes('');
    setItems([
      {
        variantId: variants.length > 0 ? String(variants[0].id) : '',
        quantity: 10,
      },
    ]);
    setError(null);
    setIsModalOpen(true);
  }

  function handleAddItemRow() {
    setItems([
      ...items,
      {
        variantId: variants.length > 0 ? String(variants[0].id) : '',
        quantity: 10,
      },
    ]);
  }

  function handleRemoveItemRow(index) {
    setItems(items.filter((_, i) => i !== index));
  }

  function handleItemChange(index, field, value) {
    const updated = [...items];
    updated[index] = { ...updated[index], [field]: value };
    setItems(updated);
  }

  async function handleCreateSubmit(e) {
    e.preventDefault();

    if (items.length === 0) {
      setError('Please add at least one purchase item.');
      return;
    }

    for (const item of items) {
      if (!item.variantId) {
        setError('Each item row must have a selected variant.');
        return;
      }
      if (Number(item.quantity) <= 0) {
        setError('Quantity for each item must be greater than 0.');
        return;
      }
    }

    try {
      setCreateLoading(true);
      setError(null);

      const payload = {
        notes: notes.trim() || undefined,
        items: items.map((it) => ({
          variantId: Number(it.variantId),
          quantity: Number(it.quantity),
        })),
      };

      const created = await api.createPurchase(payload);
      setSuccessMsg(`Purchase order '${created.purchaseNumber}' created.`);
      setIsModalOpen(false);
      navigate(`/purchases/${created.id}`);
    } catch (err) {
      setError(err.message || 'Failed to create purchase');
    } finally {
      setCreateLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Purchases</h2>
          <p className="page-description">Manage supplier purchase orders and stock procurement</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleOpenCreate}>
          <Plus size={18} />
          <span>New Purchase</span>
        </button>
      </div>

      {successMsg && (
        <Alert type="success" message={successMsg} onClose={() => setSuccessMsg(null)} />
      )}
      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      <div className="card">
        <div className="card-body no-padding">
          {loading && purchases.length === 0 ? (
            <LoadingSpinner message="Loading purchase orders..." />
          ) : purchases.length === 0 ? (
            <EmptyState
              title="No purchase orders found"
              description="Create a new purchase order to order goods from suppliers."
              action={
                <button type="button" className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
                  <Plus size={16} />
                  <span>Create First Purchase</span>
                </button>
              }
            />
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Purchase Number</th>
                    <th>Status</th>
                    <th>Notes</th>
                    <th>Items Ordered</th>
                    <th>Created At</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {purchases.map((po) => (
                    <tr key={po.id}>
                      <td style={{ fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                        {po.purchaseNumber}
                      </td>
                      <td>
                        <Badge status={po.status} />
                      </td>
                      <td style={{ color: 'var(--text-secondary)' }}>{po.notes || '-'}</td>
                      <td>
                        <span className="badge badge-draft">
                          {po.items?.reduce((acc, it) => acc + (it.quantity || 0), 0) || 0} Units
                          ({po.items?.length || 0} items)
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                        {new Date(po.createdAt).toLocaleString()}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => navigate(`/purchases/${po.id}`)}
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

      {/* New Purchase Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Create New Purchase Order"
        large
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
              form="purchase-form"
              className="btn btn-primary"
              disabled={createLoading}
            >
              {createLoading ? 'Creating...' : 'Create Purchase Order'}
            </button>
          </>
        }
      >
        <form id="purchase-form" onSubmit={handleCreateSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="po-notes">
              Notes (Optional)
            </label>
            <input
              id="po-notes"
              type="text"
              className="form-control"
              placeholder="e.g. Supplier Restock, Urgent Weekly Order"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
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
                onClick={handleAddItemRow}
              >
                <Plus size={14} />
                <span>Add Row</span>
              </button>
            </div>

            {items.map((item, index) => (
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
                    onChange={(e) => handleItemChange(index, 'variantId', e.target.value)}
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
                    onChange={(e) => handleItemChange(index, 'quantity', e.target.value)}
                    required
                  />
                </div>

                <div style={{ alignSelf: 'flex-end', marginBottom: '2px' }}>
                  <button
                    type="button"
                    className="btn-icon danger"
                    title="Remove Item"
                    onClick={() => handleRemoveItemRow(index)}
                    disabled={items.length === 1}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </form>
      </Modal>
    </div>
  );
}

export default PurchasesPage;
