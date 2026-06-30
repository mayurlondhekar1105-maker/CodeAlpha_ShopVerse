import { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { fetchMyOrders } from '../store/slices/orderSlice.js';
import { PageSpinner } from '../components/Spinner.jsx';
import Pagination from '../components/Pagination.jsx';
import { FiPackage, FiShoppingBag, FiChevronRight } from 'react-icons/fi';

const STATUS_COLORS = {
  Pending: 'bg-yellow-950 text-yellow-400 border-yellow-800',
  Processing: 'bg-blue-950 text-blue-400 border-blue-800',
  Shipped: 'bg-purple-950 text-purple-400 border-purple-800',
  Delivered: 'bg-green-950 text-green-400 border-green-800',
  Cancelled: 'bg-red-950 text-red-400 border-red-800',
};

const OrdersPage = () => {
  const dispatch = useDispatch();
  const { orders, loading, page, pages } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchMyOrders({ page: 1, limit: 10 }));
  }, [dispatch]);

  if (loading) return <div className="pt-20"><PageSpinner /></div>;

  return (
    <div className="page-wrapper pt-20 min-h-screen">
      <div className="container-xl py-8 max-w-4xl">
        <h1 className="text-3xl font-bold text-white mb-8">My Orders</h1>

        {orders.length === 0 ? (
          <div className="flex flex-col items-center justify-center min-h-[400px] text-center">
            <FiPackage className="text-6xl text-slate-600 mb-4" />
            <h3 className="text-xl font-semibold text-white mb-2">No orders yet</h3>
            <p className="text-slate-400 mb-6">Start shopping to see your orders here</p>
            <Link to="/products" className="btn-primary">
              <FiShoppingBag /> Browse Products
            </Link>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              {orders.map(order => (
                <Link
                  key={order._id}
                  to={`/orders/${order._id}`}
                  className="card p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-700 transition-all group"
                >
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 bg-slate-800 rounded-xl flex items-center justify-center flex-shrink-0">
                      <FiPackage className="text-primary-400 text-xl" />
                    </div>
                    <div>
                      <p className="text-white font-semibold">Order #{order._id.slice(-8).toUpperCase()}</p>
                      <p className="text-slate-400 text-sm mt-0.5">
                        {order.orderItems?.length} item{order.orderItems?.length !== 1 ? 's' : ''} •{' '}
                        {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </p>
                      <span className={`badge text-xs border mt-2 ${STATUS_COLORS[order.status]}`}>{order.status}</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 sm:flex-col sm:items-end">
                    <span className="text-white font-bold text-lg">${order.totalPrice.toFixed(2)}</span>
                    <FiChevronRight className="text-slate-500 group-hover:text-white transition-colors text-xl" />
                  </div>
                </Link>
              ))}
            </div>
            <Pagination page={page} pages={pages} onPageChange={(p) => dispatch(fetchMyOrders({ page: p }))} />
          </>
        )}
      </div>
    </div>
  );
};

export default OrdersPage;
