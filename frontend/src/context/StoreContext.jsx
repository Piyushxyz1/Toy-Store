
import React, { useContext, useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { StoreContext } from '../../context/StoreContext';
import ReviewSection from '../../components/reviewsection/ReviewSection';
import './toydetails.css';

const FALLBACK_GALLERY = [
  'https://images.pexels.com/photos/163036/mario-luigi-yoschi-figures-163036.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/3661193/pexels-photo-3661193.jpeg?auto=compress&cs=tinysrgb&w=800',
  'https://images.pexels.com/photos/35619/capri-ford-oldtimer-automotive.jpg?auto=compress&cs=tinysrgb&w=800',
];

// Resolve backend image filenames into accessible image URLs
const resolveImageSrc = (img, url) => {
  if (!img || typeof img !== 'string') return '';

  const trimmed = img.trim();

  if (!trimmed) return '';

  // Already hosted image URL
  if (
    /^https?:\/\//i.test(trimmed) ||
    trimmed.startsWith('data:')
  ) {
    return trimmed;
  }

  const base = (url || '').replace(/\/+$/, '');
  const file = trimmed.replace(/^\/+/, '');

  return base
    ? `${base}/images/${file}`
    : `/images/${file}`;
};

// Use actual product data from MongoDB
const attachFrontendDetails = (backendItem) => {
  if (!backendItem) return null;

  const mainImage =
    backendItem.Image ||
    backendItem.image ||
    '';

  const gallery = Array.isArray(backendItem.Gallery)
    ? backendItem.Gallery
    : Array.isArray(backendItem.gallery)
    ? backendItem.gallery
    : [];

  // Main image first, followed by additional gallery images
  const combinedGallery = Array.from(
    new Set(
      [mainImage, ...gallery].filter(
        (img) => typeof img === 'string' && img.trim()
      )
    )
  );

  return {
    ...backendItem,

    Image: mainImage,
    Gallery: combinedGallery,

    Highlights: Array.isArray(backendItem.Highlights)
      ? backendItem.Highlights
      : [],

    Specifications:
      backendItem.Specifications &&
      typeof backendItem.Specifications === 'object'
        ? backendItem.Specifications
        : {},

    LongDescription:
      backendItem.LongDescription ||
      backendItem.Description ||
      '',
  };
};

const ToyDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const {
    url,
    list = [],
    cartItems = {},
    addToCart,
    removeFromCart,
    fetchList,
  } = useContext(StoreContext);

  const findInList = (items) =>
    Array.isArray(items)
      ? items.find(
          (entry) =>
            String(entry._id || entry.id) === String(id)
        )
      : null;

  const [toy, setToy] = useState(() => {
    const stateItem = location.state?.item;

    if (
      stateItem &&
      String(stateItem._id || stateItem.id) === String(id)
    ) {
      return attachFrontendDetails(stateItem);
    }

    const matched = findInList(list);

    return matched
      ? attachFrontendDetails(matched)
      : null;
  });

  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [loading, setLoading] = useState(!toy);
  const [error, setError] = useState(null);

  // Load product from StoreContext or fetch it from backend
  useEffect(() => {
    let active = true;

    setActiveImgIndex(0);
    setError(null);

    const stateItem = location.state?.item;

    if (
      stateItem &&
      String(stateItem._id || stateItem.id) === String(id)
    ) {
      setToy(attachFrontendDetails(stateItem));
      setLoading(false);

      return () => {
        active = false;
      };
    }

    const matched = findInList(list);

    if (matched) {
      setToy(attachFrontendDetails(matched));
      setLoading(false);

      return () => {
        active = false;
      };
    }

    const loadProduct = async () => {
      try {
        setLoading(true);

        let products = list;

        // Fetch product list if it is not available
        if (
          !Array.isArray(products) ||
          products.length === 0
        ) {
          if (typeof fetchList !== 'function') {
            throw new Error('Product service is unavailable.');
          }

          products = await fetchList();
        }

        if (!active) return;

        const foundProduct = findInList(products);

        if (foundProduct) {
          setToy(attachFrontendDetails(foundProduct));
        } else {
          setToy(null);
        }
      } catch (err) {
        if (!active) return;

        console.error('Product details error:', err);

        setError(
          err.message || 'Could not load product details.'
        );
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadProduct();

    return () => {
      active = false;
    };
  }, [id, list, location.state, fetchList]);

  // Update product rating after a customer submits a review
  const handleReviewSubmitted = (averageRating, numReviews) => {
    setToy((prev) => {
      if (!prev) return prev;

      return {
        ...prev,
        averageRating,
        numReviews,
      };
    });
  };

  if (loading) {
    return (
      <div className="toy-details-state">
        <p>Loading product details...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="toy-details-state">
        <p className="toy-error">{error}</p>

        <button
          className="toy-back-btn"
          onClick={() => navigate(-1)}
        >
          Go Back
        </button>
      </div>
    );
  }

  if (!toy) {
    return (
      <div className="toy-details-state">
        <h2>Toy Not Found</h2>

        <p>
          The product you are looking for is unavailable or has been moved.
        </p>

        <button
          className="toy-back-btn"
          onClick={() => navigate('/')}
        >
          Back to Store
        </button>
      </div>
    );
  }

  // Product information
  const productId = toy._id || toy.id;

  const name = toy.Name || toy.name || 'Untitled Toy';

  const price = Number(toy.Price ?? toy.price ?? 0);

  const compareAtPrice =
    toy.CompareAtPrice ??
    toy.compareAtPrice ??
    null;

  const description =
    toy.Description ||
    toy.description ||
    '';

  const longDescription =
    toy.LongDescription ||
    toy.longDescription ||
    description;

  const category =
    toy.Category ||
    toy.category ||
    'Toys';

  const brand =
    toy.Brand ||
    toy.brand ||
    'Featured Brand';

  const ageRange =
    toy.AgeRange ||
    toy.ageRange ||
    'All Ages';

  const material =
    toy.Material ||
    toy.material ||
    'Standard Toy Grade';

  const dimensions =
    toy.Dimensions ||
    toy.dimensions ||
    'Standard';

  const stock =
    typeof toy.Stock === 'number'
      ? toy.Stock
      : 15;

  // Dynamic ratings from MongoDB
  const rating = Number(toy.averageRating ?? 0);

  const reviewCount = Number(toy.numReviews ?? 0);

  const sku =
    toy.sku ||
    toy.SKU ||
    productId;

  // Resolve main image and gallery images
  const galleryUrls = (toy.Gallery || [])
    .map((src) => resolveImageSrc(src, url))
    .filter(Boolean);

  const mainImageSrc =
    galleryUrls[activeImgIndex] ||
    galleryUrls[0] ||
    '';

  const quantityInCart = cartItems[productId] || 0;

  const isOutOfStock = stock <= 0;

  return (
    <section className="toy-details-page">

      <button
        className="toy-back-btn"
        onClick={() => navigate(-1)}
      >
        &larr; Back
      </button>

      <div className="toy-details-grid">

        {/* Product Gallery */}
        <div className="toy-gallery">

          <div className="toy-main-image-wrap">
            {mainImageSrc ? (
              <img
                src={mainImageSrc}
                alt={name}
                className="toy-main-image"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = FALLBACK_GALLERY[0];
                }}
              />
            ) : (
              <div className="toy-image-placeholder">
                No image available
              </div>
            )}
          </div>

          {galleryUrls.length > 1 && (
            <div
              className="toy-thumbnails"
              style={{
                display: 'flex',
                gap: '10px',
                marginTop: '12px',
                flexWrap: 'wrap',
              }}
            >
              {galleryUrls.map((imgSrc, idx) => (
                <button
                  key={`${imgSrc}-${idx}`}
                  type="button"
                  className={`toy-thumb-btn ${
                    idx === activeImgIndex ? 'active' : ''
                  }`}
                  onClick={() => setActiveImgIndex(idx)}
                  style={{
                    width: '76px',
                    height: '64px',
                    padding: 0,
                    border:
                      idx === activeImgIndex
                        ? '2px solid #ea580c'
                        : '2px solid #cbd5e1',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    background: '#f1f5f9',
                  }}
                >
                  <img
                    src={imgSrc}
                    alt={`${name} view ${idx + 1}`}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                    }}
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src =
                        FALLBACK_GALLERY[
                          idx % FALLBACK_GALLERY.length
                        ];
                    }}
                  />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Product Information */}
        <div className="toy-info-panel">

          <div className="toy-meta-top">
            <span className="toy-category-badge">
              {category}
            </span>

            <span className="toy-brand-text">
              {brand}
            </span>

            <span className="toy-sku-text">
              SKU: {sku}
            </span>
          </div>

          <h1 className="toy-title">{name}</h1>

          {/* Dynamic Product Rating */}
          <div className="toy-rating-row">
            <span className="toy-rating-score">
              ★ {rating > 0 ? rating.toFixed(1) : 'No ratings'}
            </span>

            <span className="toy-review-count">
              ({reviewCount} customer reviews)
            </span>

            <span
              className={`toy-stock-pill ${
                isOutOfStock
                  ? 'out'
                  : stock <= 5
                  ? 'low'
                  : 'in'
              }`}
            >
              {isOutOfStock
                ? 'Out of Stock'
                : stock <= 5
                ? `Only ${stock} left`
                : `In Stock (${stock} available)`}
            </span>
          </div>

          <div className="toy-price-row">
            <span className="toy-current-price">
              ${price.toFixed(2)}
            </span>

            {compareAtPrice &&
              Number(compareAtPrice) > price && (
                <>
                  <span className="toy-compare-price">
                    ${Number(compareAtPrice).toFixed(2)}
                  </span>

                  <span className="toy-save-badge">
                    Save $
                    {(
                      Number(compareAtPrice) - price
                    ).toFixed(2)}
                  </span>
                </>
              )}
          </div>

          <p className="toy-short-desc">
            {description}
          </p>

          {/* Quick Specifications */}
          <div className="toy-quick-specs">

            <div className="toy-quick-spec-item">
              <span className="spec-label">Age Range</span>
              <span className="spec-value">{ageRange}</span>
            </div>

            <div className="toy-quick-spec-item">
              <span className="spec-label">Material</span>
              <span className="spec-value">{material}</span>
            </div>

            <div className="toy-quick-spec-item">
              <span className="spec-label">Dimensions</span>
              <span className="spec-value">{dimensions}</span>
            </div>

          </div>

          {/* Cart Actions */}
          <div className="toy-cart-actions">

            {quantityInCart === 0 ? (
              <button
                type="button"
                className="toy-add-btn"
                disabled={isOutOfStock}
                onClick={() =>
                  addToCart && addToCart(productId)
                }
              >
                {isOutOfStock ? 'Sold Out' : 'Add to Cart'}
              </button>
            ) : (
              <div className="toy-qty-stepper">

                <button
                  type="button"
                  className="qty-btn"
                  onClick={() =>
                    removeFromCart &&
                    removeFromCart(productId)
                  }
                  aria-label="Decrease quantity"
                >
                  &minus;
                </button>

                <span className="qty-count">
                  {quantityInCart} in cart
                </span>

                <button
                  type="button"
                  className="qty-btn"
                  disabled={quantityInCart >= stock}
                  onClick={() =>
                    addToCart && addToCart(productId)
                  }
                  aria-label="Increase quantity"
                >
                  +
                </button>

              </div>
            )}

          </div>

          {/* Highlights */}
          {Array.isArray(toy.Highlights) &&
            toy.Highlights.length > 0 && (
              <div className="toy-highlights">
                <h3>Key Highlights</h3>

                <ul>
                  {toy.Highlights.map((point, i) => (
                    <li key={i}>{point}</li>
                  ))}
                </ul>
              </div>
            )}

        </div>
      </div>

      {/* Product Description and Specifications */}
      <div className="toy-details-lower">

        <div className="toy-long-description">
          <h2>About This Toy</h2>
          <p>{longDescription}</p>
        </div>

        {toy.Specifications &&
          Object.keys(toy.Specifications).length > 0 && (
            <div className="toy-specs-card">
              <h2>Specifications</h2>

              <table className="toy-specs-table">
                <tbody>
                  {Object.entries(toy.Specifications).map(
                    ([label, val]) => (
                      <tr key={label}>
                        <th>{label}</th>
                        <td>{String(val)}</td>
                      </tr>
                    )
                  )}
                </tbody>
              </table>
            </div>
          )}

      </div>

      {/* Customer Reviews */}
      <ReviewSection
        onReviewSubmitted={handleReviewSubmitted}
      />

    </section>
  );
};

export default ToyDetails;