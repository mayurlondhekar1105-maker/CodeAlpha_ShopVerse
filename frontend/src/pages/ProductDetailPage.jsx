import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { fetchProductById, clearProduct, submitReview } from '../store/slices/productSlice.js';
import { addToCart } from '../store/slices/cartSlice.js';
import { PageSpinner, default as Spinner } from '../components/Spinner.jsx';
import { RatingStars } from '../components/ProductCard.jsx';
import {
  FiShoppingCart, FiStar, FiArrowLeft, FiPackage,
  FiTruck, FiShield, FiRefreshCw, FiMinus, FiPlus
} from 'react-icons/fi';
import toast from 'react-hot-toast';

const ProductDetailPage = () => {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { product, loading, error } = useSelector((state) => state.products);
  const { user } = useSelector((state) => state.auth);
  const { loading: cartLoading } = useSelector((state) => state.cart);

  const [qty, setQty] = useState(1);
  const [activeImage, setActiveImage] = useState(0);
  const [reviewForm, setReviewForm] = useState({ rating: 5, comment: '' });
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    dispatch(fetchProductById(id));
    return () => dispatch(clearProduct());
  }, [dispatch, id]);

  const handleAddToCart = () => {
    if (!user) { toast.error('Please login to add items to cart'); return; }
    dispatch(addToCart({ productId: product._id, qty, product }));
  };

  const handleQtyChange = (delta) => {
    const newQty = qty + delta;
    if (newQty >= 1 && newQty <= product.stock) setQty(newQty);
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    if (!reviewForm.comment.trim()) { toast.error('Please write a comment'); return; }
    setSubmittingReview(true);
    const result = await dispatch(submitReview({ id: product._id, review: reviewForm }));
    if (!result.error) {
      setShowReviewForm(false);
      setReviewForm({ rating: 5, comment: '' });
      dispatch(fetchProductById(id));
    }
    setSubmittingReview(false);
  };

  if (loading) return <div className="pt-20"><PageSpinner /></div>;
  if (error || !product) return (
    <div className="pt-20 min-h-screen flex items-center justify-center">
      <div className="text-center">
        <div className="text-6xl mb-4">😕</div>
        <h2 className="text-2xl font-bold text-white mb-2">Product Not Found</h2>
        <button onClick={() => navigate('/products')} className="btn-primary mt-4">Back to Products</button>
      </div>
    </div>
  );

  const imageUrl = product.images?.[activeImage]?.url || 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=600';
  const discount = product.comparePrice > product.price
    ? Math.round(((product.comparePrice - product.price) / product.comparePrice) * 100) : 0;

  return (
    <div className="page-wrapper pt-20 min-h-screen">
      <div className="container-xl py-8">
        {/* Breadcrumb */}
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-8 transition-colors group"
        >
          <FiArrowLeft className="group-hover:-translate-x-1 transition-transform" />
          Back to Products
        </button>

        <div className="grid lg:grid-cols-2 gap-12">
          {/* Images */}
          <div>
            <div className="aspect-square rounded-2xl overflow-hidden bg-slate-800 mb-4">
              <img
                src={imageUrl}
                alt={product.name}
                className="w-full h-full object-cover"
                onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1560393464-5c69a73c5770?w=600'; }}
              />
            </div>
            {product.images?.length > 1 && (
              <div className="flex gap-3">
                {product.images.map((img, i) => (
                  <button
                    key={i}
                    onClick={() => setActiveImage(i)}
                    className={`w-20 h-20 rounded-xl overflow-hidden border-2 transition-all ${
                      activeImage === i ? 'border-primary-500' : 'border-slate-700'
                    }`}
                  >
                    <img src={img.url} alt={img.alt} className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Details */}
          <div>
            <div className="text-primary-400 text-sm font-medium mb-2">{product.category}</div>
            <h1 className="text-3xl font-bold text-white mb-4 leading-tight">{product.name}</h1>

            {/* Rating */}
            <div className="flex items-center gap-3 mb-4">
              <RatingStars rating={product.rating} size="lg" />
              <span className="text-slate-400 text-sm">{product.rating.toFixed(1)} ({product.numReviews} reviews)</span>
            </div>

            {/* Price */}
            <div className="flex items-center gap-3 mb-6">
              <span className="text-4xl font-black text-white">${product.price.toFixed(2)}</span>
              {product.comparePrice > product.price && (
                <>
                  <span className="text-lg text-slate-500 line-through">${product.comparePrice.toFixed(2)}</span>
                  <span className="badge bg-red-900 text-red-400">Save {discount}%</span>
                </>
              )}
            </div>

            {/* Brand & Stock */}
            <div className="flex gap-4 mb-6">
              <div className="text-sm">
                <span className="text-slate-500">Brand:</span>{' '}
                <span className="text-slate-200 font-medium">{product.brand}</span>
              </div>
              <div className="text-sm">
                <span className="text-slate-500">Stock:</span>{' '}
                <span className={`font-medium ${product.stock > 0 ? 'text-green-400' : 'text-red-400'}`}>
                  {product.stock > 0 ? `${product.stock} available` : 'Out of stock'}
                </span>
              </div>
            </div>

            {/* Description */}
            <p className="text-slate-400 text-sm leading-relaxed mb-8">{product.description}</p>

            {/* Quantity & Add to Cart */}
            {product.stock > 0 && (
              <div className="flex items-center gap-4 mb-6">
                <div className="flex items-center gap-2 bg-slate-800 border border-slate-700 rounded-xl">
                  <button onClick={() => handleQtyChange(-1)} disabled={qty <= 1} className="p-3 text-slate-400 hover:text-white disabled:opacity-30 transition-colors">
                    <FiMinus />
                  </button>
                  <span className="w-10 text-center text-white font-semibold">{qty}</span>
                  <button onClick={() => handleQtyChange(1)} disabled={qty >= product.stock} className="p-3 text-slate-400 hover:text-white disabled:opacity-30 transition-colors">
                    <FiPlus />
                  </button>
                </div>
                <button
                  onClick={handleAddToCart}
                  disabled={cartLoading}
                  className="btn-primary flex-1 py-3"
                >
                  {cartLoading ? <Spinner size="sm" /> : <><FiShoppingCart /> Add to Cart</>}
                </button>
              </div>
            )}

            {product.stock === 0 && (
              <div className="bg-red-950 border border-red-800 rounded-xl p-4 mb-6 text-red-400 text-sm font-medium">
                This product is currently out of stock.
              </div>
            )}

            {/* Trust Badges */}
            <div className="grid grid-cols-3 gap-4 mt-8 pt-6 border-t border-slate-800">
              {[
                { icon: FiTruck, text: 'Free Shipping' },
                { icon: FiShield, text: 'Secure Payment' },
                { icon: FiRefreshCw, text: '30-Day Returns' },
              ].map(({ icon: Icon, text }) => (
                <div key={text} className="flex flex-col items-center gap-1.5 text-center">
                  <Icon className="text-primary-400 text-xl" />
                  <span className="text-xs text-slate-400">{text}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Reviews Section */}
        <div className="mt-16">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold text-white">Customer Reviews ({product.numReviews})</h2>
            {user && !showReviewForm && (
              <button onClick={() => setShowReviewForm(true)} className="btn-outline text-sm py-2">
                <FiStar /> Write a Review
              </button>
            )}
          </div>

          {/* Review Form */}
          {showReviewForm && (
            <form onSubmit={handleReviewSubmit} className="card p-6 mb-8 animate-fade-in">
              <h3 className="text-lg font-semibold text-white mb-4">Write Your Review</h3>
              <div className="mb-4">
                <label className="label">Rating</label>
                <div className="flex gap-2">
                  {[1, 2, 3, 4, 5].map(star => (
                    <button
                      key={star}
                      type="button"
                      onClick={() => setReviewForm(prev => ({ ...prev, rating: star }))}
                      className={`text-2xl transition-colors ${star <= reviewForm.rating ? 'text-yellow-400' : 'text-slate-600 hover:text-yellow-400'}`}
                    >
                      ★
                    </button>
                  ))}
                </div>
              </div>
              <div className="mb-4">
                <label className="label">Comment</label>
                <textarea
                  value={reviewForm.comment}
                  onChange={e => setReviewForm(prev => ({ ...prev, comment: e.target.value }))}
                  rows={4}
                  placeholder="Share your experience with this product..."
                  className="input resize-none"
                  required
                />
              </div>
              <div className="flex gap-3">
                <button type="submit" disabled={submittingReview} className="btn-primary">
                  {submittingReview ? <Spinner size="sm" /> : 'Submit Review'}
                </button>
                <button type="button" onClick={() => setShowReviewForm(false)} className="btn-secondary">
                  Cancel
                </button>
              </div>
            </form>
          )}

          {/* Reviews List */}
          {product.reviews?.length === 0 ? (
            <div className="card p-10 text-center text-slate-400">
              <FiPackage className="text-4xl mx-auto mb-3 opacity-50" />
              <p>No reviews yet. Be the first to review this product!</p>
            </div>
          ) : (
            <div className="space-y-4">
              {product.reviews.map(review => (
                <div key={review._id} className="card p-5">
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <div className="font-semibold text-white">{review.name}</div>
                      <div className="flex items-center gap-2 mt-1">
                        <RatingStars rating={review.rating} />
                        <span className="text-xs text-slate-500">
                          {new Date(review.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    </div>
                  </div>
                  <p className="text-slate-400 text-sm mt-2">{review.comment}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductDetailPage;
