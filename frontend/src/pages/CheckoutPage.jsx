import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { createOrder, resetOrderSuccess } from '../store/slices/orderSlice.js';
import { selectCartItems, selectCartTotal } from '../store/slices/cartSlice.js';
import Spinner from '../components/Spinner.jsx';
import { FiCheckCircle, FiPackage, FiMapPin, FiArrowRight } from 'react-icons/fi';

const CheckoutPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const subtotal = useSelector(selectCartTotal);
  const { loading, success, order } = useSelector((state) => state.orders);

  const shipping = subtotal > 100 ? 0 : 9.99;
  const tax = subtotal * 0.1;
  const total = subtotal + shipping + tax;

  const [step, setStep] = useState(1); // 1 = address, 2 = review
  const [address, setAddress] = useState({
    fullName: '', address: '', city: '', state: '',
    zipCode: '', country: '', phone: '',
  });

  useEffect(() => {
    if (items.length === 0 && !success) navigate('/cart');
  }, [items, success, navigate]);

  useEffect(() => {
    if (success && order) {
      setTimeout(() => {
        dispatch(resetOrderSuccess());
        navigate(`/orders/${order._id}`);
      }, 2000);
    }
  }, [success, order, dispatch, navigate]);

  const handleAddressChange = (e) => {
    setAddress(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAddressSubmit = (e) => {
    e.preventDefault();
    setStep(2);
  };

  const handlePlaceOrder = () => {
    dispatch(createOrder({ shippingAddress: address }));
  };

  if (success) {
    return (
      <div className="page-wrapper pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <FiCheckCircle className="text-green-400 text-8xl mx-auto mb-6" />
          <h2 className="text-3xl font-bold text-white mb-3">Order Placed!</h2>
          <p className="text-slate-400 mb-2">Thank you for your purchase.</p>
          <p className="text-slate-500 text-sm">Redirecting to your order details...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper pt-20 min-h-screen">
      <div className="container-xl py-8 max-w-5xl">
        <h1 className="text-3xl font-bold text-white mb-8">Checkout</h1>

        {/* Steps */}
        <div className="flex items-center gap-4 mb-10">
          {[1, 2].map((s) => (
            <div key={s} className="flex items-center gap-2">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold transition-all ${
                s <= step ? 'bg-primary-600 text-white' : 'bg-slate-800 text-slate-500'
              }`}>
                {s < step ? '✓' : s}
              </div>
              <span className={`text-sm font-medium ${s <= step ? 'text-white' : 'text-slate-500'}`}>
                {s === 1 ? 'Shipping' : 'Review & Pay'}
              </span>
              {s < 2 && <FiArrowRight className="text-slate-600" />}
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-5 gap-8">
          {/* Left: Form */}
          <div className="lg:col-span-3">
            {step === 1 ? (
              <form onSubmit={handleAddressSubmit} className="card p-6 space-y-4">
                <div className="flex items-center gap-2 text-white font-semibold text-lg mb-2">
                  <FiMapPin className="text-primary-400" /> Shipping Address
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="sm:col-span-2">
                    <label className="label">Full Name *</label>
                    <input name="fullName" value={address.fullName} onChange={handleAddressChange} required className="input" placeholder="John Doe" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">Street Address *</label>
                    <input name="address" value={address.address} onChange={handleAddressChange} required className="input" placeholder="123 Main Street, Apt 4" />
                  </div>
                  <div>
                    <label className="label">City *</label>
                    <input name="city" value={address.city} onChange={handleAddressChange} required className="input" placeholder="New York" />
                  </div>
                  <div>
                    <label className="label">State *</label>
                    <input name="state" value={address.state} onChange={handleAddressChange} required className="input" placeholder="NY" />
                  </div>
                  <div>
                    <label className="label">ZIP Code *</label>
                    <input name="zipCode" value={address.zipCode} onChange={handleAddressChange} required className="input" placeholder="10001" />
                  </div>
                  <div>
                    <label className="label">Country *</label>
                    <input name="country" value={address.country} onChange={handleAddressChange} required className="input" placeholder="United States" />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="label">Phone Number *</label>
                    <input name="phone" value={address.phone} onChange={handleAddressChange} required className="input" placeholder="+1 (555) 000-0000" />
                  </div>
                </div>
                <button type="submit" className="btn-primary w-full py-3 mt-2">
                  Continue to Review <FiArrowRight />
                </button>
              </form>
            ) : (
              <div className="card p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2 text-white font-semibold text-lg">
                    <FiMapPin className="text-primary-400" /> Delivery Address
                  </div>
                  <button onClick={() => setStep(1)} className="text-primary-400 hover:text-primary-300 text-sm transition-colors">
                    Edit
                  </button>
                </div>
                <div className="bg-slate-800 rounded-xl p-4 text-sm text-slate-300 space-y-1">
                  <p className="font-semibold text-white">{address.fullName}</p>
                  <p>{address.address}</p>
                  <p>{address.city}, {address.state} {address.zipCode}</p>
                  <p>{address.country}</p>
                  <p className="text-slate-400">{address.phone}</p>
                </div>

                <div className="mt-6">
                  <div className="flex items-center gap-2 text-white font-semibold text-lg mb-4">
                    <FiPackage className="text-primary-400" /> Order Items ({items.length})
                  </div>
                  <div className="space-y-3 max-h-64 overflow-y-auto">
                    {items.map(item => (
                      <div key={item._id} className="flex items-center gap-3 bg-slate-800 rounded-xl p-3">
                        <img src={item.image} alt={item.name} className="w-12 h-12 object-cover rounded-lg bg-slate-700"
                          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=100'; }} />
                        <div className="flex-1 min-w-0">
                          <p className="text-white text-sm font-medium truncate">{item.name}</p>
                          <p className="text-slate-400 text-xs">Qty: {item.qty}</p>
                        </div>
                        <span className="text-white font-semibold text-sm">${(item.price * item.qty).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-6">
                  <label className="label">Payment Method</label>
                  <div className="bg-slate-800 border border-slate-700 rounded-xl p-4 flex items-center gap-3">
                    <div className="w-5 h-5 rounded-full border-2 border-primary-500 bg-primary-500 flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full" />
                    </div>
                    <span className="text-white text-sm font-medium">Cash on Delivery</span>
                  </div>
                </div>

                <button
                  onClick={handlePlaceOrder}
                  disabled={loading}
                  className="btn-primary w-full py-3.5 mt-6 text-base"
                >
                  {loading ? <Spinner size="sm" /> : <><FiCheckCircle /> Place Order</>}
                </button>
              </div>
            )}
          </div>

          {/* Right: Summary */}
          <div className="lg:col-span-2">
            <div className="card p-6 sticky top-24">
              <h2 className="text-lg font-bold text-white mb-4">Price Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal</span><span className="text-white">${subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-green-400' : 'text-white'}>
                    {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Tax (10%)</span><span className="text-white">${tax.toFixed(2)}</span>
                </div>
                <div className="border-t border-slate-700 pt-3 flex justify-between">
                  <span className="font-bold text-white text-base">Total</span>
                  <span className="font-black text-white text-xl">${total.toFixed(2)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
