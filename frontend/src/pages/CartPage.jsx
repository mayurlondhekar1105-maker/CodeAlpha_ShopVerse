import { useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import {
  fetchCart, updateCartItem, removeFromCart, clearCart,
  selectCartItems, selectCartTotal
} from '../store/slices/cartSlice.js';
import { PageSpinner } from '../components/Spinner.jsx';
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowRight } from 'react-icons/fi';

const CartPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const items = useSelector(selectCartItems);
  const total = useSelector(selectCartTotal);
  const { loading } = useSelector((state) => state.cart);

  useEffect(() => {
    dispatch(fetchCart());
  }, [dispatch]);

  const handleQtyChange = (itemId, qty) => {
    if (qty < 1) return;
    dispatch(updateCartItem({ itemId, qty }));
  };

  const handleRemove = (itemId) => {
    dispatch(removeFromCart(itemId));
  };

  const shipping = total > 100 ? 0 : 9.99;
  const tax = total * 0.1;
  const orderTotal = total + shipping + tax;

  if (loading) return <div className="pt-20"><PageSpinner /></div>;

  if (items.length === 0) {
    return (
      <div className="page-wrapper pt-20 min-h-screen flex items-center justify-center">
        <div className="text-center animate-fade-in">
          <div className="text-8xl mb-6">🛒</div>
          <h2 className="text-3xl font-bold text-white mb-3">Your cart is empty</h2>
          <p className="text-slate-400 mb-8">Looks like you haven't added anything yet.</p>
          <Link to="/products" className="btn-primary text-base px-8 py-3">
            <FiShoppingBag /> Start Shopping
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="page-wrapper pt-20 min-h-screen">
      <div className="container-xl py-8">
        <div className="flex items-center justify-between mb-8">
          <h1 className="text-3xl font-bold text-white">Shopping Cart</h1>
          <button
            onClick={() => dispatch(clearCart())}
            className="text-red-400 hover:text-red-300 text-sm flex items-center gap-1.5 transition-colors"
          >
            <FiTrash2 /> Clear All
          </button>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Cart Items */}
          <div className="lg:col-span-2 space-y-4">
            {items.map((item) => (
              <div key={item._id} className="card p-4 flex gap-4 animate-fade-in">
                {/* Image */}
                <Link to={`/products/${item.product?._id || item.product}`} className="flex-shrink-0">
                  <img
                    src={item.image || 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=200'}
                    alt={item.name}
                    className="w-24 h-24 object-cover rounded-xl bg-slate-800"
                    onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=200'; }}
                  />
                </Link>

                {/* Details */}
                <div className="flex-1 min-w-0">
                  <Link
                    to={`/products/${item.product?._id || item.product}`}
                    className="text-white font-semibold hover:text-primary-400 transition-colors line-clamp-2 text-sm"
                  >
                    {item.name}
                  </Link>
                  <p className="text-primary-400 font-bold text-lg mt-1">${item.price.toFixed(2)}</p>

                  {/* Controls */}
                  <div className="flex items-center justify-between mt-3">
                    <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl">
                      <button
                        onClick={() => handleQtyChange(item._id, item.qty - 1)}
                        disabled={item.qty <= 1}
                        className="p-2 text-slate-400 hover:text-white disabled:opacity-30 transition-colors"
                      >
                        <FiMinus className="text-sm" />
                      </button>
                      <span className="w-8 text-center text-white text-sm font-semibold">{item.qty}</span>
                      <button
                        onClick={() => handleQtyChange(item._id, item.qty + 1)}
                        className="p-2 text-slate-400 hover:text-white transition-colors"
                      >
                        <FiPlus className="text-sm" />
                      </button>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-slate-300 font-semibold text-sm">
                        ${(item.price * item.qty).toFixed(2)}
                      </span>
                      <button
                        onClick={() => handleRemove(item._id)}
                        className="text-red-400 hover:text-red-300 p-1.5 rounded-lg hover:bg-red-950 transition-all"
                      >
                        <FiTrash2 className="text-sm" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <div>
            <div className="card p-6 sticky top-24">
              <h2 className="text-lg font-bold text-white mb-6">Order Summary</h2>
              <div className="space-y-3 text-sm">
                <div className="flex justify-between text-slate-400">
                  <span>Subtotal ({items.reduce((t, i) => t + i.qty, 0)} items)</span>
                  <span className="text-white">${total.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Shipping</span>
                  <span className={shipping === 0 ? 'text-green-400 font-medium' : 'text-white'}>
                    {shipping === 0 ? 'FREE' : `$${shipping.toFixed(2)}`}
                  </span>
                </div>
                <div className="flex justify-between text-slate-400">
                  <span>Tax (10%)</span>
                  <span className="text-white">${tax.toFixed(2)}</span>
                </div>
                {total <= 100 && (
                  <p className="text-xs text-slate-500 bg-slate-800 rounded-lg p-2.5">
                    💡 Add ${(100 - total).toFixed(2)} more for free shipping!
                  </p>
                )}
                <div className="border-t border-slate-700 pt-3 flex justify-between">
                  <span className="font-bold text-white text-base">Total</span>
                  <span className="font-bold text-white text-xl">${orderTotal.toFixed(2)}</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="btn-primary w-full mt-6 py-3 text-base"
              >
                Proceed to Checkout <FiArrowRight />
              </button>
              <Link to="/products" className="btn-secondary w-full mt-3 py-2.5 text-sm">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CartPage;
