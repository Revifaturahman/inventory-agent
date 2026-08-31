import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Boxes, AlertTriangle } from 'lucide-react';
import api from '../services/api';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Badge from '../components/common/Badge';
import Alert from '../components/common/Alert';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

export function VariantsPage() {
  const [variants, setVariants] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingVariant, setEditingVariant] = useState(null);
  const [formData, setFormData] = useState({
    productId: '',
    name: '',
    sku: '',
    stock: 0,
    minimumStock: 0,
  });
  const [formLoading, setFormLoading] = useState(false);

  // Delete Dialog State
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function loadData() {
    try {
      setLoading(true);
      const [varsData, prodsData] = await Promise.all([
        api.getVariants(),
        api.getProducts(),
      ]);
      setVariants(varsData);
      setProducts(prodsData);
    } catch (err) {
      setError(err.message || 'Failed to load variants');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleOpenAdd() {
    setEditingVariant(null);
    setFormData({
      productId: products.length > 0 ? products[0].id : '',
      name: '',
      sku: '',
      stock: 10,
      minimumStock: 10,
    });
    setError(null);
    setIsModalOpen(true);
  }

  function handleOpenEdit(variant) {
    setEditingVariant(variant);
    setFormData({
      productId: variant.productId || variant.product?.id || '',
      name: variant.name,
      sku: variant.sku,
      stock: variant.stock ?? 0,
      minimumStock: variant.minimumStock ?? 0,
    });
    setError(null);
    setIsModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.productId || !formData.name.trim() || !formData.sku.trim()) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      setFormLoading(true);
      setError(null);

      const payload = {
        productId: Number(formData.productId),
        name: formData.name.trim(),
        sku: formData.sku.trim(),
        stock: Number(formData.stock) || 0,
        minimumStock: Number(formData.minimumStock) || 0,
      };

      if (editingVariant) {
        await api.updateVariant(editingVariant.id, payload);
        setSuccessMsg(`Variant '${payload.name}' updated successfully.`);
      } else {
        await api.createVariant(payload);
        setSuccessMsg(`Variant '${payload.name}' created successfully.`);
      }

      setIsModalOpen(false);
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to save variant');
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteId) return;
    try {
      setDeleteLoading(true);
      setError(null);
      await api.deleteVariant(deleteId);
      setSuccessMsg('Variant deleted successfully.');
      setDeleteId(null);
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to delete variant');
      setDeleteId(null);
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Variants</h2>
          <p className="page-description">Manage product variations, SKUs, and stock thresholds</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={18} />
          <span>Add Variant</span>
        </button>
      </div>

      {successMsg && (
        <Alert type="success" message={successMsg} onClose={() => setSuccessMsg(null)} />
      )}
      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      <div className="card">
        <div className="card-body no-padding">
          {loading && variants.length === 0 ? (
            <LoadingSpinner message="Loading variants..." />
          ) : variants.length === 0 ? (
            <EmptyState
              title="No variants found"
              description="Create variations (sizes, flavors, weights) for your products."
              action={
                <button type="button" className="btn btn-primary btn-sm" onClick={handleOpenAdd}>
                  <Plus size={16} />
                  <span>Add Variant</span>
                </button>
              }
            />
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Variant Name</th>
                    <th>SKU</th>
                    <th style={{ textAlign: 'center' }}>Stock</th>
                    <th style={{ textAlign: 'center' }}>Min Stock</th>
                    <th>Stock Status</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {variants.map((v) => {
                    const isLow = v.stock < v.minimumStock;
                    return (
                      <tr key={v.id}>
                        <td style={{ fontWeight: 600 }}>{v.product?.name || '-'}</td>
                        <td>{v.name}</td>
                        <td>
                          <span className="sku-tag">{v.sku}</span>
                        </td>
                        <td
                          style={{
                            textAlign: 'center',
                            fontWeight: 700,
                            color: isLow ? 'var(--danger-text)' : 'inherit',
                          }}
                        >
                          {v.stock}
                        </td>
                        <td style={{ textAlign: 'center' }}>{v.minimumStock}</td>
                        <td>
                          <Badge status={isLow ? 'LOW STOCK' : 'NORMAL'} />
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                            <button
                              type="button"
                              className="btn-icon"
                              title="Edit Variant"
                              onClick={() => handleOpenEdit(v)}
                            >
                              <Edit2 size={16} />
                            </button>
                            <button
                              type="button"
                              className="btn-icon danger"
                              title="Delete Variant"
                              onClick={() => setDeleteId(v.id)}
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Add / Edit Variant Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingVariant ? 'Edit Variant' : 'Add New Variant'}
        footer={
          <>
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setIsModalOpen(false)}
              disabled={formLoading}
            >
              Cancel
            </button>
            <button
              type="submit"
              form="variant-form"
              className="btn btn-primary"
              disabled={formLoading}
            >
              {formLoading ? 'Saving...' : editingVariant ? 'Update Variant' : 'Create Variant'}
            </button>
          </>
        }
      >
        <form id="variant-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="var-prod">
              Product <span className="required">*</span>
            </label>
            <select
              id="var-prod"
              className="form-control"
              value={formData.productId}
              onChange={(e) => setFormData({ ...formData, productId: e.target.value })}
              required
            >
              <option value="">-- Select Product --</option>
              {products.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} ({p.sku})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="var-name">
              Variant Name <span className="required">*</span>
            </label>
            <input
              id="var-name"
              type="text"
              className="form-control"
              placeholder="e.g. 100g, 200g, Botol 500ml"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="var-sku">
              Variant SKU <span className="required">*</span>
            </label>
            <input
              id="var-sku"
              type="text"
              className="form-control"
              placeholder="e.g. VAR-KOPI-100G"
              value={formData.sku}
              onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="var-stock">
                Current Stock <span className="required">*</span>
              </label>
              <input
                id="var-stock"
                type="number"
                min="0"
                className="form-control"
                value={formData.stock}
                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="var-min">
                Minimum Stock <span className="required">*</span>
              </label>
              <input
                id="var-min"
                type="number"
                min="0"
                className="form-control"
                value={formData.minimumStock}
                onChange={(e) => setFormData({ ...formData, minimumStock: e.target.value })}
                required
              />
            </div>
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Variant"
        message="Are you sure you want to delete this variant? If the variant is referenced in Stock Opname or Purchase items, deletion will be rejected."
        confirmText="Delete"
        danger
        loading={deleteLoading}
      />
    </div>
  );
}

export default VariantsPage;
