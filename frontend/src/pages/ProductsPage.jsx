import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Package } from 'lucide-react';
import api from '../services/api';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Alert from '../components/common/Alert';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

export function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Form State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [formData, setFormData] = useState({
    categoryId: '',
    name: '',
    sku: '',
    minimumStock: 0,
  });
  const [formLoading, setFormLoading] = useState(false);

  // Delete Dialog State
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function loadData() {
    try {
      setLoading(true);
      const [prodsData, catsData] = await Promise.all([
        api.getProducts(),
        api.getCategories(),
      ]);
      setProducts(prodsData);
      setCategories(catsData);
    } catch (err) {
      setError(err.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleOpenAdd() {
    setEditingProduct(null);
    setFormData({
      categoryId: categories.length > 0 ? categories[0].id : '',
      name: '',
      sku: '',
      minimumStock: 10,
    });
    setError(null);
    setIsModalOpen(true);
  }

  function handleOpenEdit(prod) {
    setEditingProduct(prod);
    setFormData({
      categoryId: prod.categoryId || prod.category?.id || '',
      name: prod.name,
      sku: prod.sku,
      minimumStock: prod.minimumStock ?? 0,
    });
    setError(null);
    setIsModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.name.trim() || !formData.sku.trim() || !formData.categoryId) {
      setError('Please fill in all required fields.');
      return;
    }

    try {
      setFormLoading(true);
      setError(null);

      const payload = {
        categoryId: Number(formData.categoryId),
        name: formData.name.trim(),
        sku: formData.sku.trim(),
        minimumStock: Number(formData.minimumStock) || 0,
      };

      if (editingProduct) {
        await api.updateProduct(editingProduct.id, payload);
        setSuccessMsg(`Product '${payload.name}' updated successfully.`);
      } else {
        await api.createProduct(payload);
        setSuccessMsg(`Product '${payload.name}' created successfully.`);
      }

      setIsModalOpen(false);
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to save product');
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteId) return;
    try {
      setDeleteLoading(true);
      setError(null);
      await api.deleteProduct(deleteId);
      setSuccessMsg('Product deleted successfully.');
      setDeleteId(null);
      loadData();
    } catch (err) {
      setError(err.message || 'Failed to delete product');
      setDeleteId(null);
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Products</h2>
          <p className="page-description">Manage main inventory products and their classifications</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={18} />
          <span>Add Product</span>
        </button>
      </div>

      {successMsg && (
        <Alert type="success" message={successMsg} onClose={() => setSuccessMsg(null)} />
      )}
      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      <div className="card">
        <div className="card-body no-padding">
          {loading && products.length === 0 ? (
            <LoadingSpinner message="Loading products..." />
          ) : products.length === 0 ? (
            <EmptyState
              title="No products found"
              description="Get started by adding your first product."
              action={
                <button type="button" className="btn btn-primary btn-sm" onClick={handleOpenAdd}>
                  <Plus size={16} />
                  <span>Add Product</span>
                </button>
              }
            />
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Product Name</th>
                    <th>SKU</th>
                    <th>Category</th>
                    <th style={{ textAlign: 'center' }}>Minimum Stock</th>
                    <th>Variants</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {products.map((prod) => (
                    <tr key={prod.id}>
                      <td style={{ fontWeight: 600 }}>{prod.name}</td>
                      <td>
                        <span className="sku-tag">{prod.sku}</span>
                      </td>
                      <td>
                        <span className="badge badge-primary">{prod.category?.name || '-'}</span>
                      </td>
                      <td style={{ textAlign: 'center', fontWeight: 600 }}>{prod.minimumStock}</td>
                      <td>
                        <span className="badge badge-draft">
                          {prod.variants?.length || 0} Variants
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="btn-icon"
                            title="Edit Product"
                            onClick={() => handleOpenEdit(prod)}
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon danger"
                            title="Delete Product"
                            onClick={() => setDeleteId(prod.id)}
                          >
                            <Trash2 size={16} />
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

      {/* Add / Edit Product Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingProduct ? 'Edit Product' : 'Add New Product'}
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
              form="product-form"
              className="btn btn-primary"
              disabled={formLoading}
            >
              {formLoading ? 'Saving...' : editingProduct ? 'Update Product' : 'Create Product'}
            </button>
          </>
        }
      >
        <form id="product-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="prod-cat">
              Category <span className="required">*</span>
            </label>
            <select
              id="prod-cat"
              className="form-control"
              value={formData.categoryId}
              onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
              required
            >
              <option value="">-- Select Category --</option>
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="prod-name">
              Product Name <span className="required">*</span>
            </label>
            <input
              id="prod-name"
              type="text"
              className="form-control"
              placeholder="e.g. Kopi Arabika, Teh Melati"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label" htmlFor="prod-sku">
                Product SKU <span className="required">*</span>
              </label>
              <input
                id="prod-sku"
                type="text"
                className="form-control"
                placeholder="e.g. PROD-KOPI-01"
                value={formData.sku}
                onChange={(e) => setFormData({ ...formData, sku: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prod-min">
                Minimum Stock <span className="required">*</span>
              </label>
              <input
                id="prod-min"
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
        title="Delete Product"
        message="Are you sure you want to delete this product? If the product contains variants, deletion will be rejected to protect data integrity."
        confirmText="Delete"
        danger
        loading={deleteLoading}
      />
    </div>
  );
}

export default ProductsPage;
