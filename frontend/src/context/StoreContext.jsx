
import { createContext, useEffect, useState } from "react";
import { menu_list} from "../assets/assets";
import axios from "axios";
import { toast } from "react-toastify";

export const StoreContext = createContext(null);

const StoreContextProvider = ({ children }) => {
  const [cartItems, setCartItems] = useState({});
  const [loading, setLoading] = useState(true);
  const [list, setList] = useState([]);

  const url = import.meta.env.VITE_BACKEND_URL || "http://localhost:5000";

  const [token, setToken] = useState(
    localStorage.getItem("token") || ""
  );

  // Fetch all products
const fetchList = async () => {
  try {
    setLoading(true);

    const response = await axios.get(url + "/api/toys/lists");

    setList(response.data);
    return response.data;
  } catch (error) {
    console.error("Error fetching products:", error);
    throw error;
  } finally {
    setLoading(false);
  }
};

  // Fetch user's cart
  const fetchCartData = async (authToken) => {
    try {
      const response = await axios.post(
        url + "/api/cart/getcart",
        {},
        {
          headers: { token: authToken },
        }
      );

      const cartDetails = response.data?.getCartDetails;

      // Ensure cartItems always remains an object
      if (
        cartDetails &&
        typeof cartDetails === "object" &&
        !Array.isArray(cartDetails)
      ) {
        setCartItems(cartDetails);
      } else {
        setCartItems({});
        console.error("Invalid cart response:", response.data);
      }
    } catch (error) {
      console.error("Error fetching cart:", error);
      setCartItems({});
    }
  };

  // Calculate total cart amount
  const totalAmount = () => {
    let totalPrice = 0;

    for (let item in cartItems) {
      if (cartItems[item] > 0) {
        const product = list.find((p) => p._id === item);

        if (product) {
          totalPrice += Number(product.Price) * cartItems[item];
        }
      }
    }

    return totalPrice;
  };

  // Load products and cart when application starts
  useEffect(() => {
    const loadItems = async () => {
      try {
        await fetchList();

        const savedToken = localStorage.getItem("token");

        if (savedToken) {
          setToken(savedToken);
          await fetchCartData(savedToken);
        }
      } catch (error) {
        console.error("Error loading store data:", error);
      }
    };

    loadItems();
  }, []);

  // Add product to cart
  const addToCart = async (itemId) => {
    if (!token) {
      toast.error(
        "Please create an account or login to add products to your cart"
      );
      return;
    }

    setCartItems((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1,
    }));

    try {
      await axios.post(
        url + "/api/cart/addtocart",
        { itemId },
        {
          headers: { token },
        }
      );

      toast.success("Item added to cart");
    } catch (error) {
      console.error("Error adding item to cart:", error);

      // Restore previous cart state if API request fails
      setCartItems((prev) => ({
        ...prev,
        [itemId]: Math.max((prev[itemId] || 1) - 1, 0),
      }));

      toast.error("Could not add item to cart");
    }
  };

  // Remove product from cart
  const removeFromCart = async (itemId) => {
    if (!token) {
      toast.error("Please create an account or login to continue");
      return;
    }

    if (!cartItems[itemId]) return;

    setCartItems((prev) => ({
      ...prev,
      [itemId]: Math.max((prev[itemId] || 0) - 1, 0),
    }));

    try {
      await axios.post(
        url + "/api/cart/removefromcart",
        { itemId },
        {
          headers: { token },
        }
      );

      toast.success("Item removed from cart");
    } catch (error) {
      console.error("Error removing item from cart:", error);

      // Restore previous quantity if API request fails
      setCartItems((prev) => ({
        ...prev,
        [itemId]: (prev[itemId] || 0) + 1,
      }));

      toast.error("Could not remove item from cart");
    }
  };

  const contextValue = {
    menu_list,
    cartItems,
    setCartItems,
    addToCart,
    removeFromCart,
    totalAmount,
    url,
    token,
    setToken,
    list,
    fetchList,
     loading,
  };

  return (
    <StoreContext.Provider value={contextValue}>
      {children}
    </StoreContext.Provider>
  );
};

export default StoreContextProvider;