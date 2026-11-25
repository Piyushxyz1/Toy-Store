import React, { useContext, useEffect, useState } from 'react';
import { useLocation, useParams } from 'react-router-dom';
import { StoreContext } from '../../context/StoreContext';

const ToyDetails = () => {
  const { id } = useParams();
  const location = useLocation();
  const { url, food_list, cartItems, addToCart, removeFromCart } = useContext(StoreContext);

  const [food, setFood] = useState(location.state?.item || null);
  const [loading, setLoading] = useState(!location.state?.item);
  const [error, setError] = useState(null);

  useEffect(() => {
    // 1. If already passed via navigation state for this exact _id, use it
    if (location.state?.item && location.state.item._id === id) {
      setFood(location.state.item);
      setLoading(false);
      return;
    }

    // 2. Otherwise check if food_list is already in StoreContext
    if (Array.isArray(food_list) && food_list.length > 0) {
      const matched = food_list.find((entry) => entry._id === id);
      if (matched) {
        setFood(matched);
        setLoading(false);
        return;
      }
    }

    // 3. Fallback to backend API for direct visits or page refreshes
    let active = true;
    setLoading(true);
    setError(null);

    fetch(`${url}/api/food/${id}`)
      .then((res) => {
        if (!res.ok) throw new Error('Failed to load item details');
        return res.json();
      })
      .then((data) => {
        if (!active) return;
        // Adjust depending on whether your backend returns { data: item } or item directly
        setFood(data.data || data);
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
  }, [id, url, food_list, location.state]);

  if (loading) return <p>Loading details...</p>;
  if (error) return <p>{error}</p>;
  if (!food) return <p>Item not found.</p>;

  const { _id, Name, Description, Image, Price } = food;

  return (
    <div className="food-details">
      <img src={`${url}/images/${Image}`} alt={Name} />
      <div className="food-details-info">
        <h1>{Name}</h1>
        <p>{Description}</p>
        <p>${Price}</p>

        {!cartItems[_id] ? (
          <button onClick={() => addToCart(_id)}>Add to Cart</button>
        ) : (
          <div>
            <button onClick={() => removeFromCart(_id)}>-</button>
            <span>{cartItems[_id]}</span>
            <button onClick={() => addToCart(_id)}>+</button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ToyDetails;