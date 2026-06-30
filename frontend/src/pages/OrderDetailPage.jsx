import { useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchOrderById } from '../store/slices/orderSlice.js';
import { PageSpinner } from '../components/Spinner.jsx';
import {
  FiArrowLeft, FiPackage, FiMapPin, FiCheckCircle,
  FiClock, FiTruck, FiX
} from 'react-icons/fi';

const STATUS_ICONS = { Pending: FiClock, Processing: FiCheckCircle, Shipped: FiTruck, Delivered: FiCheckCircle, Cancelled: FiX };
const STATUS_COLORS = {
  Pending: 'bg-yellow-950 text-yellow-400 border-yellow-800',
  Processing: 'bg-blue-950 text-blue-400 border-blue-800',
  Shipped: 'bg-purple-950 text-purple-400 border-purple-800',
  Delivered: 'bg-green-950 text-green-400 border-green-800',
  Cancelled: 'bg-red-950 text-red-400 border-red-800',
};

const OrderDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { order, loading } = useSelector((state) => state.orders);

  useEffect(() => {
    dispatch(fetchOrderById(id));
  }, [dispatch, id]);

  if (loading) return <div className="pt-20"><PageSpinner /></div>;
  if (!order) return null;

  const StatusIcon = STATUS_ICONS[order.status] || FiPackage;

  return (
    <div className="page-wrapper pt-20 min-h-screen">
      <div className="container-xl py-8 max-w-4xl">
        <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-6 transition-colors group">
          <FiArrowLeft className="group-hover:-translate-x-1 transition-transform" /> Back
        </button>

        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Order #{order._id.slice(-8).toUpperCase()}</h1>
            <p className="text-slate-400 text-sm mt-1">
              Placed on {new Date(order.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}
            </p>
          </div>
          <span className={`badge border text-sm px-4 py-1.5 ${STATUS_COLORS[order.status]}`}>
            <StatusIcon className="mr-1" /> {order.status}
          </span>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Order Items */}
            <div className="card p-5">
              <h2 className="font-semibold text-white flex items-center gap-2 mb-4">
                <FiPackage className="text-primary-400" /> Order Items ({order.orderItems?.length})
              </h2>
              <div className="space-y-4">
                {order.orderItems?.map((item, i) => (
                  <div key={i} className="flex items-center gap-4 py-3 border-b border-slate-800 last:border-0">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-xl bg-slate-800 flex-shrink-0"
                      onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=100'; }}
                    />
                    <div className="flex-1">
                      <p className="text-white font-medium text-sm">{item.name}</p>
                      <p className="text-slate-400 text-xs">Qty: {item.qty}</p>
                    </div>
                    <p className="text-white font-semibold">${(item.price * item.qty).toFixed(2)}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Shipping Address */}
            <div className="card p-5">
              <h2 className="font-semibold text-white flex items-center gap-2 mb-4">
                <FiMapPin className="text-primary-400" /> Shipping Address
              </h2>
              <div className="text-sm text-slate-300 space-y-1">
                <p className="font-semibold text-white">{order.shippingAddress?.fullName}</p>
                <p>{order.shippingAddress?.address}</p>
                <p>{order.shippingAddress?.city}, {order.shippingAddress?.state} {order.shippingAddress?.zipCode}</p>
                <p>{order.shippingAddress?.country}</p>
                <p className="text-slate-400">{order.shippingAddress?.phone}</p>
              </div>
            </div>
          </div>

          {/* Price Summary */}
          <div>
            <div className="card p-5 sticky top-24">
              <h2 className="font-semibold text-white mb-4">Price Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span><span className="text-white">${order.itemsPrice?.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Shipping</span>
                  <span className={order.shippingPrice === 0 ? 'text-green-400' : 'text-white'}>
                    {order.shippingPrice === 0 ? 'FREE' : `$${order.shippingPrice?.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Tax</span><span className="text-white">${order.taxPrice?.toFixed(2)}</span>
                </div>
                <div className="border-t border-slate-700 pt-3 flex justify-between">
                  <span className="font-bold text-white">Total</span>
                  <span className="font-black text-white text-xl">${order.totalPrice?.toFixed(2)}</span>
                </div>
              </div>

              <div className="mt-6 space-y-2">
                <div className="flex items-center justify-between p-3 bg-slate-800 rounded-xl text-sm">
                  <span className="text-slate-400">Payment</span>
                  <span className="text-white">{order.paymentMethod}</span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-800 rounded-xl text-sm">
                  <span className="text-slate-400">Paid</span>
                  <span className={order.isPaid ? 'text-green-400' : 'text-red-400'}>
                    {order.isPaid ? 'Yes' : 'No'}
                  </span>
                </div>
                <div className="flex items-center justify-between p-3 bg-slate-800 rounded-xl text-sm">
                  <span className="text-slate-400">Delivered</span>
                  <span className={order.isDelivered ? 'text-green-400' : 'text-yellow-400'}>
                    {order.isDelivered ? 'Yes' : 'Pending'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetailPage;
