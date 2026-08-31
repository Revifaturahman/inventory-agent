import React, { useState, useEffect } from 'react';
import { Package, Boxes, AlertTriangle, Layers, RefreshCw, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import StatCard from '../components/common/StatCard';
import Badge from '../components/common/Badge';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Alert from '../components/common/Alert';
import EmptyState from '../components/common/EmptyState';

export function DashboardPage() {
  const [stats, setStats] = useState({
    productsCount: 0,
    variantsCount: 0,
    categoriesCount: 0,
    lowStockCount: 0,
  });
  const [lowStockItems, setLowStockItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function fetchDashboardData() {
    try {
      setLoading(true);
      setError(null);

      // Fetch all required data concurrently from backend API
      const [categories, products, variants, lowStock] = await Promise.all([
        api.getCategories(),
        api.getProducts(),
        api.getVariants(),
        api.getLowStockVariants(),
      ]);

      setStats({
        categoriesCount: categories.length,
        productsCount: products.length,
        variantsCount: variants.length,
        lowStockCount: lowStock.length,
      });

      setLowStockItems(lowStock);
    } catch (err) {
      setError(err.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading && !stats.productsCount) {
    return <LoadingSpinner message="Loading dashboard statistics..." />;
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h2 className="page-title">Inventory Dashboard</h2>
          <p className="page-description">Overview of inventory levels, products, and stock status</p>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          onClick={fetchDashboardData}
          disabled={loading}
        >
          <RefreshCw size={15} className={loading ? 'spin' : ''} />
          <span>Refresh</span>
        </button>
      </div>

      {error && <Alert type="error" message={error} onClose={() => setError(null)} />}

      {/* Summary Cards */}
      <div className="stat-grid">
        <StatCard
          label="Total Products"
          value={stats.productsCount}
          icon={<Package size={26} />}
          color="blue"
        />
        <StatCard
          label="Total Variants"
          value={stats.variantsCount}
          icon={<Boxes size={26} />}
          color="purple"
        />
        <StatCard
          label="Low Stock Items"
          value={stats.lowStockCount}
          icon={<AlertTriangle size={26} />}
          color="amber"
        />
        <StatCard
          label="Total Categories"
          value={stats.categoriesCount}
          icon={<Layers size={26} />}
          color="green"
        />
      </div>

      {/* Low Stock Items Section */}
      <div className="card">
        <div className="card-header">
          <div>
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <AlertTriangle size={18} color="var(--warning)" />
              Low Stock Items
            </h3>
            <p className="card-subtitle">
              Variants currently running below minimum threshold that need restocking
            </p>
          </div>
          <Link to="/purchases" className="btn btn-primary btn-sm">
            <span>Create Purchase Order</span>
            <ArrowRight size={14} />
          </Link>
        </div>

        <div className="card-body no-padding">
          {lowStockItems.length === 0 ? (
            <EmptyState
              title="All stock levels are healthy"
              description="No variant is currently running below its minimum stock threshold."
            />
          ) : (
            <div className="table-responsive">
              <table className="table">
                <thead>
                  <tr>
                    <th>Product</th>
                    <th>Variant</th>
                    <th style={{ textAlign: 'center' }}>Current Stock</th>
                    <th style={{ textAlign: 'center' }}>Minimum Stock</th>
                    <th style={{ textAlign: 'center' }}>Shortage</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {lowStockItems.map((item) => (
                    <tr key={item.variantId}>
                      <td style={{ fontWeight: 600 }}>{item.productName || '-'}</td>
                      <td>{item.variantName}</td>
                      <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--danger-text)' }}>
                        {item.stock}
                      </td>
                      <td style={{ textAlign: 'center' }}>{item.minimumStock}</td>
                      <td style={{ textAlign: 'center', fontWeight: 700, color: 'var(--warning-text)' }}>
                        {item.shortage}
                      </td>
                      <td>
                        <Badge status="LOW STOCK" />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default DashboardPage;
