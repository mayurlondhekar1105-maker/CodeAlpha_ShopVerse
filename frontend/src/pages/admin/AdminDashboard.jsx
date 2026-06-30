import { useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchAllOrders } from '../../store/slices/orderSlice.js';
import { fetchProducts } from '../../store/slices/productSlice.js';
import api from '../../services/api.js';
import { PageSpinner } from '../../components/Spinner.jsx';
import {
  FiPackage, FiUsers, FiShoppingBag, FiDollarSign,
  FiTrendingUp, FiArrowRight, FiBox
} from 'react-icons/fi';
import { useState } from 'react';

const STATUS_COLORS = {
  Pending: 'bg-yellow-950 text-yellow-400 border-yellow-800',
  Processing: 'bg-blue-950 text-blue-400 border-blue-800',
  Shipped: 'bg-purple-950 text-purple-400 border-purple-800',
  Delivered: 'bg-green-950 text-green-400 border-green-800',
  Cancelled: 'bg-red-950 text-red-400 border-red-800',
};

const AdminDashboard = () => {
  const dispatch = useDispatch();
  const { orders, loading } = useSelector((state) => state.orders);
  const { products, total: productTotal } = useSelector((state) => state.products);
  const [stats, setStats] = useState(null);
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    dispatch(fetchAllOrders({ limit: 5 }));
    dispatch(fetchProducts({ limit: 1 }));
    api.get('/admin/stats').then(res => {
      setStats(res.data.data);
    }).finally(() => setStatsLoading(false));
  }, [dispatch]);

  if (statsLoading) return <div className="pt-20"><PageSpinner /></div>;

  const statCards = [
    { label: 'Total Revenue', value: `$${(stats?.totalRevenue || 0).toFixed(2)}`, icon: FiDollarSign, color: 'text-green-400', bg: 'bg-green-950 border-green-900' },
    { label: 'Total Orders', value: stats?.totalOrders || 0, icon: FiPackage, color: 'text-blue-400', bg: 'bg-blue-950 border-blue-900' },
    { label: 'Total Products', value: stats?.totalProducts || 0, icon: FiBox, color: 'text-purple-400', bg: 'bg-purple-950 border-purple-900' },
    { label: 'Total Users', value: stats?.totalUsers || 0, icon: FiUsers, color: 'text-orange-400', bg: 'bg-orange-950 border-orange-900' },
  ];

  return (
    <div className="page-wrapper pt-20 min-h-screen">
      <div className="container-xl py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white">Admin Dashboard</h1>
            <p className="text-slate-400 text-sm mt-1">Overview of your store's performance</p>
          </div>
          <span className="badge bg-yellow-950 text-yellow-400 border border-yellow-800 text-sm px-4 py-1.5">
            👑 Admin Panel
          </span>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-10">
          {statCards.map(({ label, value, icon: Icon, color, bg }) => (
            <div key={label} className={`card border p-5 ${bg}`}>
              <div className="flex items-center justify-between mb-3">
                <span className="text-slate-400 text-sm">{label}</span>
                <div className={`w-10 h-10 ${bg} rounded-xl flex items-center justify-center border`}>
                  <Icon className={`${color} text-xl`} />
                </div>
              </div>
              <p className={`text-3xl font-black ${color}`}>{value}</p>
              <div className="flex items-center gap-1 mt-2 text-xs text-slate-500">
                <FiTrendingUp className="text-green-400" /> <span className="text-green-400">Live data</span>
              </div>
            </div>
          ))}
        </div>

        {/* Quick Actions + Recent Orders */}
        <div className="grid lg:grid-cols-3 gap-6">
          {/* Quick Actions */}
          <div className="card p-5">
            <h2 className="font-semibold text-white mb-4 flex items-center gap-2">
              <FiTrendingUp className="text-primary-400" /> Quick Actions
            </h2>
            <div className="space-y-2">
              {[
                { to: '/admin/products', label: 'Manage Products', icon: FiBox, color: 'text-purple-400' },
                { to: '/admin/orders', label: 'Manage Orders', icon: FiPackage, color: 'text-blue-400' },
                { to: '/admin/users', label: 'Manage Users', icon: FiUsers, color: 'text-orange-400' },
              ].map(({ to, label, icon: Icon, color }) => (
                <Link
                  key={to}
                  to={to}
                  className="flex items-center justify-between p-3.5 bg-slate-800 hover:bg-slate-700 rounded-xl transition-all group"
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`${color} text-xl`} />
                    <span className="text-slate-200 text-sm font-medium">{label}</span>
                  </div>
                  <FiArrowRight className="text-slate-500 group-hover:text-white transition-colors" />
                </Link>
              ))}
            </div>

            {/* Order Status Breakdown */}
            {stats?.ordersByStatus?.length > 0 && (
              <div className="mt-6 pt-5 border-t border-slate-800">
                <h3 className="text-sm font-semibold text-white mb-3">Orders by Status</h3>
                <div className="space-y-2">
                  {stats.ordersByStatus.map(({ _id: status, count }) => (
                    <div key={status} className="flex items-center justify-between">
                      <span className={`badge text-xs border ${STATUS_COLORS[status] || 'bg-slate-800 text-slate-400'}`}>{status}</span>
                      <span className="text-white text-sm font-semibold">{count}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Recent Orders */}
          <div className="lg:col-span-2 card p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-white flex items-center gap-2">
                <FiPackage className="text-primary-400" /> Recent Orders
              </h2>
              <Link to="/admin/orders" className="text-primary-400 text-xs hover:text-primary-300">View All</Link>
            </div>
            {loading ? (
              <div className="py-8 flex justify-center"><PageSpinner /></div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="text-slate-500 text-xs border-b border-slate-800">
                      <th className="text-left pb-3">Order ID</th>
                      <th className="text-left pb-3">Customer</th>
                      <th className="text-left pb-3">Total</th>
                      <th className="text-left pb-3">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-800">
                    {orders.slice(0, 5).map(order => (
                      <tr key={order._id} className="hover:bg-slate-800/50 transition-colors">
                        <td className="py-3">
                          <Link to={`/orders/${order._id}`} className="text-primary-400 hover:underline font-mono text-xs">
                            #{order._id.slice(-8).toUpperCase()}
                          </Link>
                        </td>
                        <td className="py-3 text-slate-300">{order.user?.name || 'N/A'}</td>
                        <td className="py-3 text-white font-semibold">${order.totalPrice.toFixed(2)}</td>
                        <td className="py-3">
                          <span className={`badge border text-xs ${STATUS_COLORS[order.status]}`}>{order.status}</span>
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
    </div>
  );
};

export default AdminDashboard;
