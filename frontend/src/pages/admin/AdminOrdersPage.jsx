import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchAllOrders, updateOrderStatus } from '../../store/slices/orderSlice.js';
import { PageSpinner } from '../../components/Spinner.jsx';
import Pagination from '../../components/Pagination.jsx';
import { FiPackage, FiEye, FiChevronDown } from 'react-icons/fi';

const STATUS_OPTIONS = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
const STATUS_COLORS = {
  Pending: 'bg-yellow-950 text-yellow-400 border-yellow-800',
  Processing: 'bg-blue-950 text-blue-400 border-blue-800',
  Shipped: 'bg-purple-950 text-purple-400 border-purple-800',
  Delivered: 'bg-green-950 text-green-400 border-green-800',
  Cancelled: 'bg-red-950 text-red-400 border-red-800',
};

const AdminOrdersPage = () => {
  const dispatch = useDispatch();
  const { orders, loading, page, pages, total } = useSelector((state) => state.orders);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    dispatch(fetchAllOrders({ page: 1, limit: 10, status: statusFilter || undefined }));
  }, [dispatch, statusFilter]);

  const loadPage = (p) => {
    dispatch(fetchAllOrders({ page: p, limit: 10, status: statusFilter || undefined }));
  };

  const handleStatusChange = (orderId, newStatus) => {
    dispatch(updateOrderStatus({ id: orderId, status: newStatus }));
  };

  if (loading && orders.length === 0) return <div className="pt-20"><PageSpinner /></div>;

  return (
    <div className="page-wrapper pt-20 min-h-screen">
      <div className="container-xl py-8">
        <div className="flex items-center justify-between mb-8 gap-4 flex-wrap">
          <div>
            <h1 className="text-3xl font-bold text-white">Orders</h1>
            <p className="text-slate-400 text-sm mt-1">{total} orders total</p>
          </div>
          {/* Filter */}
          <div className="relative">
            <select
              value={statusFilter}
              onChange={e => setStatusFilter(e.target.value)}
              className="input text-sm py-2.5 pr-10 appearance-none min-w-[160px]"
            >
              <option value="">All Statuses</option>
              {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <FiChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none" />
          </div>
        </div>

        <div className="card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-slate-900 border-b border-slate-800">
                <tr className="text-slate-400 text-xs">
                  <th className="text-left px-5 py-4">Order ID</th>
                  <th className="text-left px-3 py-4">Customer</th>
                  <th className="text-left px-3 py-4">Date</th>
                  <th className="text-left px-3 py-4">Total</th>
                  <th className="text-left px-3 py-4">Status</th>
                  <th className="text-left px-3 py-4">Update Status</th>
                  <th className="text-left px-3 py-4">View</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800">
                {orders.map(order => (
                  <tr key={order._id} className="hover:bg-slate-800/40 transition-colors">
                    <td className="px-5 py-4 font-mono text-primary-400 text-xs">#{order._id.slice(-8).toUpperCase()}</td>
                    <td className="px-3 py-4">
                      <p className="text-white">{order.user?.name || 'N/A'}</p>
                      <p className="text-slate-500 text-xs">{order.user?.email}</p>
                    </td>
                    <td className="px-3 py-4 text-slate-400 text-xs">
                      {new Date(order.createdAt).toLocaleDateString()}
                    </td>
                    <td className="px-3 py-4 text-white font-semibold">${order.totalPrice.toFixed(2)}</td>
                    <td className="px-3 py-4">
                      <span className={`badge border text-xs ${STATUS_COLORS[order.status]}`}>{order.status}</span>
                    </td>
                    <td className="px-3 py-4">
                      <div className="relative">
                        <select
                          value={order.status}
                          onChange={e => handleStatusChange(order._id, e.target.value)}
                          className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-3 py-1.5 focus:outline-none focus:ring-1 focus:ring-primary-500 appearance-none pr-7"
                        >
                          {STATUS_OPTIONS.map(s => <option key={s} value={s}>{s}</option>)}
                        </select>
                        <FiChevronDown className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-xs" />
                      </div>
                    </td>
                    <td className="px-3 py-4">
                      <Link to={`/orders/${order._id}`} className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all inline-flex">
                        <FiEye />
                      </Link>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {orders.length === 0 && (
            <div className="flex flex-col items-center py-16 text-center">
              <FiPackage className="text-5xl text-slate-600 mb-3" />
              <p className="text-slate-400">No orders found</p>
            </div>
          )}
        </div>

        <Pagination page={page} pages={pages} onPageChange={loadPage} />
      </div>
    </div>
  );
};

export default AdminOrdersPage;
