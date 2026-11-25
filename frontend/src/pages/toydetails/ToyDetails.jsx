import React, { useContext, useEffect, useMemo, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { StoreContext } from '../../context/StoreContext';
import { toysData } from '../../assets/toydetail';
import './toydetails.css';

const resolveImageSrc = (img, url) => {
  if (!img) return '';
  if (/^https?:\/\//i.test(img) || img.startsWith('data:')) return img;
  const base = (url || '').replace(/\/+$/, '');
  const file = String(img).replace(/^\/+/, '');
  return base ? `${base}/images/${file}` : `/images/${file}`;
};

const ToyDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  const context = useContext(StoreContext) || {};
  const {
    url = '',
    food_list = [],
    toy_list = [],
    cartItems = {},
    addToCart,
    removeFromCart,
  } = context;

  const catalog = useMemo(() => {
    const combined = [
      ...(Array.isArray(toy_list) ? toy_list : []),
      ...(Array.isArray(food_list) ? food_list : []),
      ...toysData,
    ];
    const seen = new Set();
    return combined.filter((entry) => {
      const key = entry?._id || entry?.id;
      if (!key || seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [toy_list, food_list]);

  const [toy, setToy] = useState(() => {
    const stateItem = location.state?.item;
    if (stateItem && (stateItem._id === id || stateItem.id === id)) {
      return stateItem;
    }
    return catalog.find((entry) => (entry._id || entry.id) === id) || null;
  });

  const [activeImgIndex, setActiveImgIndex] = useState(0);
  const [loading, setLoading] = useState(!toy);
  const [error, setError] = useState(null);

  useEffect(() => {
    setActiveImgIndex(0);
    setError(null);

    const stateItem = location.state?.item;
    if (stateItem && (stateItem._id === id || stateItem.id === id)) {
      setToy(stateItem);
      setLoading(false);
      return;
    }

    const localMatch = catalog.find((entry) => (entry._id || entry.id) === id);
    if (localMatch) {
      setToy(localMatch);
      setLoading(false);
      return;
    }

    if (!url) {
      setLoading(false);
      return;
    }

    let active = true;
    setLoading(true);

    fetch(`${url}/api/food/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Could not load product details.');
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        setToy(data.data || data.toy || data);
      })
      .catch((err) => {
        if (!active) return;
        setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [id, url, catalog, location.state]);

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
        <button className="toy-back-btn" onClick={() => navigate(-1)}>
          Go Back
        </button>
      </div>
    );
  }

  if (!toy) {
    return (
      <div className="toy-details-state">
        <h2>Toy Not Found</h2>
        <p>The product you are looking for is unavailable or has been moved.</p>
        <button className="toy-back-btn" onClick={() => navigate('/')}>
          Back to Store
        </button>
      </div>
    );
  }

  const productId = toy._id || toy.id;
  const name = toy.Name || toy.name || 'Untitled Toy';
  const price = Number(toy.Price ?? toy.price ?? 0);
  const compareAtPrice = toy.CompareAtPrice ?? toy.compareAtPrice ?? null;
  const description = toy.Description || toy.description || '';
  const longDescription = toy.LongDescription || toy.longDescription || description;
  const category = toy.Category || toy.category || 'Toys';
  const brand = toy.Brand || toy.brand || 'Featured Brand';
  const ageRange = toy.AgeRange || toy.ageRange || 'All Ages';
  const material = toy.Material || toy.material || 'Standard Toy Grade';
  const dimensions = toy.Dimensions || toy.dimensions || 'Standard';
  const stock = typeof toy.Stock === 'number' ? toy.Stock : 15;
  const rating = toy.Rating ?? toy.rating ?? 4.8;
  const reviewCount = toy.ReviewCount ?? toy.reviewCount ?? 24;
  const sku = toy.sku || toy.SKU || productId;

  const rawGallery =
    Array.isArray(toy.Gallery) && toy.Gallery.length > 0
      ? toy.Gallery
      : Array.isArray(toy.gallery) && toy.gallery.length > 0
      ? toy.gallery
      : [toy.Image || toy.image].filter(Boolean);

  const galleryUrls = rawGallery.map((src) => resolveImageSrc(src, url));
  const mainImageSrc = galleryUrls[activeImgIndex] || galleryUrls[0] || '';
  const quantityInCart = cartItems[productId] || 0;
  const isOutOfStock = stock <= 0;

  return (
    <section className="toy-details-page">
      <button className="toy-back-btn" onClick={() => navigate(-1)}>
        &larr; Back
      </button>

      <div className="toy-details-grid">
        {/* Left: Image Gallery */}
        <div className="toy-gallery">
          <div className="toy-main-image-wrap">
            {mainImageSrc ? (
              <img
                src={mainImageSrc}
                alt={name}
                className="toy-main-image"
              />
            ) : (
              <div className="toy-image-placeholder">No image available</div>
            )}
          </div>

          {galleryUrls.length > 1 && (
            <div className="toy-thumbnails" role="list" aria-label="Product angles">
              {galleryUrls.map((imgSrc, idx) => (
                <button
                  key={`${imgSrc}-${idx}`}
                  type="button"
                  className={`toy-thumb-btn ${idx === activeImgIndex ? 'active' : ''}`}
                  onClick={() => setActiveImgIndex(idx)}
                  aria-label={`View image ${idx + 1} of ${name}`}
                >
                  <img src={imgSrc} alt={`${name} view ${idx + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Right: Product Info & Purchase Controls */}
        <div className="toy-info-panel">
          <div className="toy-meta-top">
            <span className="toy-category-badge">{category}</span>
            <span className="toy-brand-text">{brand}</span>
            <span className="toy-sku-text">SKU: {sku}</span>
          </div>

          <h1 className="toy-title">{name}</h1>

          <div className="toy-rating-row">
            <span className="toy-rating-score">&#9733; {rating}</span>
            <span className="toy-review-count">({reviewCount} verified reviews)</span>
            <span
              className={`toy-stock-pill ${
                isOutOfStock ? 'out' : stock <= 5 ? 'low' : 'in'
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
            <span className="toy-current-price">${price.toFixed(2)}</span>
            {compareAtPrice && Number(compareAtPrice) > price && (
              <>
                <span className="toy-compare-price">
                  ${Number(compareAtPrice).toFixed(2)}
                </span>
                <span className="toy-save-badge">
                  Save ${(Number(compareAtPrice) - price).toFixed(2)}
                </span>
              </>
            )}
          </div>

          <p className="toy-short-desc">{description}</p>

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

          <div className="toy-cart-actions">
            {quantityInCart === 0 ? (
              <button
                type="button"
                className="toy-add-btn"
                disabled={isOutOfStock}
                onClick={() => addToCart && addToCart(productId)}
              >
                {isOutOfStock ? 'Sold Out' : 'Add to Cart'}
              </button>
            ) : (
              <div className="toy-qty-stepper">
                <button
                  type="button"
                  className="qty-btn"
                  onClick={() => removeFromCart && removeFromCart(productId)}
                  aria-label="Decrease quantity"
                >
                  &minus;
                </button>
                <span className="qty-count">{quantityInCart} in cart</span>
                <button
                  type="button"
                  className="qty-btn"
                  disabled={quantityInCart >= stock}
                  onClick={() => addToCart && addToCart(productId)}
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>
            )}
          </div>

          {Array.isArray(toy.Highlights) && toy.Highlights.length > 0 && (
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

      {/* Bottom: Full Description & Specifications Table */}
      <div className="toy-details-lower">
        <div className="toy-long-description">
          <h2>About This Toy</h2>
          <p>{longDescription}</p>
        </div>

        {toy.Specifications && Object.keys(toy.Specifications).length > 0 && (
          <div className="toy-specs-card">
            <h2>Specifications</h2>
            <table className="toy-specs-table">
              <tbody>
                {Object.entries(toy.Specifications).map(([label, val]) => (
                  <tr key={label}>
                    <th>{label}</th>
                    <td>{String(val)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </section>
  );
};

export default ToyDetails;