import { Link } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { FiShoppingCart, FiStar, FiEye } from 'react-icons/fi';
import { addToCart } from '../store/slices/cartSlice.js';
import toast from 'react-hot-toast';

const RatingStars = ({ rating, size = 'sm' }) => {
  const stars = [1, 2, 3, 4, 5];
  const s = size === 'sm' ? 'text-xs' : 'text-sm';
  return (
    <div className="flex items-center gap-0.5">
      {stars.map((star) => (
        <span
          key={star}
          className={`${s} ${star <= Math.round(rating) ? 'text-yellow-400' : 'text-slate-600'}`}
        >
          ★
        </span>
      ))}
    </div>
  );
};

const ProductCard = ({ product }) => {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const { loading } = useSelector((state) => state.cart);

  const handleAddToCart = (e) => {
    e.preventDefault();
    if (!user) {
      toast.error('Please login to add items to cart');
      return;
    }
    dispatch(addToCart({ productId: product._id, qty: 1, product }));
  };

  const discount = product.comparePrice > product.price
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100)
    : 0;

  const imageUrl = product.images?.[0]?.url || 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=500';

  return (
    <div className="group card hover:border-slate-700 hover:shadow-2xl hover:shadow-primary-950/30 transition-all duration-300 hover:-translate-y-1 flex flex-col">
      {/* Image */}
      <Link to={`/products/${product._id}`} className="block relative overflow-hidden aspect-[4/3] bg-slate-800">
        <img
          src={imageUrl}
          alt={product.images?.[0]?.alt || product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
          onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=500'; }}
        />
        {discount > 0 && (
          <span className="absolute top-3 left-3 badge bg-red-600 text-white">
            -{discount}%
          </span>
        )}
        {product.stock === 0 && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="badge bg-slate-700 text-slate-300 text-sm px-4 py-1">Out of Stock</span>
          </div>
        )}
        <div className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
          <Link
            to={`/products/${product._id}`}
            className="w-8 h-8 bg-slate-900/80 backdrop-blur-sm rounded-lg flex items-center justify-center text-slate-300 hover:text-white"
          >
            <FiEye className="text-sm" />
          </Link>
        </div>
      </Link>

      {/* Content */}
      <div className="p-4 flex flex-col flex-1">
        <div className="text-xs text-primary-400 font-medium mb-1">{product.category}</div>
        <Link
          to={`/products/${product._id}`}
          className="text-sm font-semibold text-slate-200 hover:text-white line-clamp-2 leading-snug mb-2 transition-colors"
        >
          {product.name}
        </Link>

        {/* Rating */}
        <div className="flex items-center gap-2 mb-3">
          <RatingStars rating={product.rating} />
          <span className="text-xs text-slate-400">({product.numReviews})</span>
        </div>

        {/* Price */}
        <div className="flex items-center gap-2 mt-auto mb-3">
          <span className="text-lg font-bold text-white">${product.price.toFixed(2)}</span>
          {product.comparePrice > product.price && (
            <span className="text-sm text-slate-500 line-through">${product.comparePrice.toFixed(2)}</span>
          )}
        </div>

        {/* Add to cart */}
        <button
          onClick={handleAddToCart}
          disabled={product.stock === 0 || loading}
          className="btn-primary w-full text-sm py-2.5 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FiShoppingCart className="text-base" />
          {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
        </button>
      </div>
    </div>
  );
};

export { RatingStars };
export default ProductCard;
