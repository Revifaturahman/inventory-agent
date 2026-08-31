import React, { useState, useEffect } from 'react';
import { Plus, Edit2, Trash2, Layers } from 'lucide-react';
import api from '../services/api';
import Modal from '../components/common/Modal';
import ConfirmDialog from '../components/common/ConfirmDialog';
import Alert from '../components/common/Alert';
import LoadingSpinner from '../components/common/LoadingSpinner';
import EmptyState from '../components/common/EmptyState';

export function CategoriesPage() {
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);

  // Form Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [formData, setFormData] = useState({ name: '' });
  const [formLoading, setFormLoading] = useState(false);

  // Delete Dialog State
  const [deleteId, setDeleteId] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);

  async function loadCategories() {
    try {
      setLoading(true);
      const data = await api.getCategories();
      setCategories(data);
    } catch (err) {
      setError(err.message || 'Failed to load categories');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCategories();
  }, []);

  function handleOpenAdd() {
    setEditingCategory(null);
    setFormData({ name: '' });
    setError(null);
    setIsModalOpen(true);
  }

  function handleOpenEdit(cat) {
    setEditingCategory(cat);
    setFormData({ name: cat.name });
    setError(null);
    setIsModalOpen(true);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    if (!formData.name.trim()) {
      setError('Category name cannot be empty');
      return;
    }

    try {
      setFormLoading(true);
      setError(null);

      if (editingCategory) {
        await api.updateCategory(editingCategory.id, { name: formData.name });
        setSuccessMsg(`Category '${formData.name}' updated successfully.`);
      } else {
        await api.createCategory({ name: formData.name });
        setSuccessMsg(`Category '${formData.name}' created successfully.`);
      }

      setIsModalOpen(false);
      loadCategories();
    } catch (err) {
      setError(err.message || 'Failed to save category');
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDeleteConfirm() {
    if (!deleteId) return;
    try {
      setDeleteLoading(true);
      setError(null);
      await api.deleteCategory(deleteId);
      setSuccessMsg('Category deleted successfully.');
      setDeleteId(null);
      loadCategories();
    } catch (err) {
      setError(err.message || 'Failed to delete category');
      setDeleteId(null);
    } finally {
      setDeleteLoading(false);
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Categories</h2>
          <p className="page-description">Manage product classifications and categories</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={handleOpenAdd}>
          <Plus size={18} />
          <span>Add Category</span>
        </button>
      </div>

      {successMsg && (
        <Alert type="success" message={successMsg} onClose={() => setSuccessMsg(null)} />
      )}
      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      <div className="card">
        <div className="card-body no-padding">
          {loading && categories.length === 0 ? (
            <LoadingSpinner message="Loading categories..." />
          ) : categories.length === 0 ? (
            <EmptyState
              title="No categories found"
              description="Get started by creating your first product category."
              action={
                <button type="button" className="btn btn-primary btn-sm" onClick={handleOpenAdd}>
                  <Plus size={16} />
                  <span>Create Category</span>
                </button>
              }
            />
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Category Name</th>
                    <th>Linked Products</th>
                    <th>Created At</th>
                    <th style={{ textAlign: 'right' }}>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {categories.map((cat) => (
                    <tr key={cat.id}>
                      <td style={{ color: 'var(--text-muted)', fontSize: '13px' }}>#{cat.id}</td>
                      <td style={{ fontWeight: 600 }}>{cat.name}</td>
                      <td>
                        <span className="badge badge-draft">
                          {cat._count?.products ?? cat.products?.length ?? 0} Products
                        </span>
                      </td>
                      <td style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
                        {new Date(cat.createdAt).toLocaleDateString()}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div className="table-actions" style={{ justifyContent: 'flex-end' }}>
                          <button
                            type="button"
                            className="btn-icon"
                            title="Edit Category"
                            onClick={() => handleOpenEdit(cat)}
                          >
                            <Edit2 size={16} />
                          </button>
                          <button
                            type="button"
                            className="btn-icon danger"
                            title="Delete Category"
                            onClick={() => setDeleteId(cat.id)}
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

      {/* Add / Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingCategory ? 'Edit Category' : 'Add New Category'}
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
              form="category-form"
              className="btn btn-primary"
              disabled={formLoading}
            >
              {formLoading ? 'Saving...' : editingCategory ? 'Update Category' : 'Create Category'}
            </button>
          </>
        }
      >
        <form id="category-form" onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="cat-name">
              Category Name <span className="required">*</span>
            </label>
            <input
              id="cat-name"
              type="text"
              className="form-control"
              placeholder="e.g. Minuman, Makanan, Sembako"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              autoFocus
              required
            />
          </div>
        </form>
      </Modal>

      {/* Delete Confirmation */}
      <ConfirmDialog
        isOpen={Boolean(deleteId)}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDeleteConfirm}
        title="Delete Category"
        message="Are you sure you want to delete this category? If the category contains linked products, deletion will be prevented to maintain relational integrity."
        confirmText="Delete"
        danger
        loading={deleteLoading}
      />
    </div>
  );
}

export default CategoriesPage;
