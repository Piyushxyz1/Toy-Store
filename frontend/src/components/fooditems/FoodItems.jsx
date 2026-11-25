
import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import './fooditem.css';
import { assets } from '../../assets/assets';
import { StoreContext } from '../../context/StoreContext';

const FoodItems = ({ item }) => {
  const {
    cartItems,
    addToCart,
    removeFromCart,
    url
  } = useContext(StoreContext);

  const navigate = useNavigate();

  const {
    _id,
    Name,
    Description,
    Image,
    Price,
    averageRating = 0,
    numReviews = 0
  } = item;

  const handleOpenDetails = () => {
    navigate(`/toy/${_id}`, { state: { item } });
  };

  return (
    <div className="food-item">

      <div className="food-item-img-container">

        <img
          className="food-item-img"
          src={`${url}/images/${Image}`}
          alt={Name}
          onClick={handleOpenDetails}
          style={{ cursor: 'pointer' }}
        />

        {!cartItems[_id] ? (
          <img
            className="add"
            src={assets.add_icon_white}
            onClick={() => addToCart(_id)}
            alt="Add to cart"
          />
        ) : (
          <div className="food-item-counter">

            <img
              src={assets.remove_icon_red}
              alt="Remove from cart"
              onClick={() => removeFromCart(_id)}
            />

            <p>{cartItems[_id]}</p>

            <img
              src={assets.add_icon_green}
              alt="Add more"
              onClick={() => addToCart(_id)}
            />

          </div>
        )}

      </div>

      <div className="food-item-info">

        <div className="food-item-name-rating">

          <h3
            onClick={handleOpenDetails}
            style={{ cursor: 'pointer' }}
          >
            {Name}
          </h3>

          <div className="food-item-rating">
            <span className="food-item-stars">
              ★
            </span>

            <span className="food-item-rating-value">
              {averageRating > 0
                ? Number(averageRating).toFixed(1)
                : 'No ratings'}
            </span>
          </div>

        </div>

        <p className="food-item-desc">{Description}</p>

        <div className="food-item-review-count">
          {numReviews} customer reviews
        </div>

        <p className="food-item-price">${Price}</p>

      </div>

    </div>
  );
};

export default FoodItems;