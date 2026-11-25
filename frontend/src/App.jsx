import React, { useState, useContext } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import AllList from "./pages/alltoyslist/AllList";
import Navbar from "./components/navbar/Navbar";
import Footer from "./components/footer/Footer";
import ScrollToTop from "./components/scroll-top/ScrollToTop";

import Home from "./pages/home/Home";
import Welcome from "./pages/welcome/Welcome";
import Login from "./components/login/Login";

import Order from "./pages/orders/Order";
import Cart from "./pages/cart/Cart";
import Verify from "./pages/verify/Verify";
import MyOrders from "./pages/myorders/MyOrders";

import BlogDetail from "./pages/blogdetail/BlogDetail";
import Blogs from "./pages/blogdetail/blogpage/Blogs";
import Contact from "./pages/contact/contact";
import ToyMenu from "./pages/toymenu/ToyMenu";
import ToyDetails from "./pages/toydetails/ToyDetails";

import { ToastContainer } from "react-toastify";

import { StoreContext } from "./context/StoreContext";
import ProtectedRoute from "./routes/ProtectedRoute";

const App = () => {
  const [showLogin, setShowLogin] = useState(false);

  const { token } = useContext(StoreContext);

  return (
    <>
      {/* LOGIN MODAL */}

      {showLogin && <Login showLogin={showLogin} setShowLogin={setShowLogin} />}

      <ScrollToTop />

      <div className="app">
        {/* TOAST NOTIFICATIONS */}

        <ToastContainer
          position="top-center"
          autoClose={2000}
          newestOnTop
          closeOnClick
          pauseOnHover
          limit={1}
        />

        {/* NAVBAR */}

        <Navbar showLogin={showLogin} setShowLogin={setShowLogin} />

        {/* PAGE CONTENT */}

        <div style={{ width: "80%", margin: "auto" }}>
          <Routes>
            {/* WELCOME PAGE */}

            <Route
              path="/welcome"
              element={<Welcome setShowLogin={setShowLogin} />}
            />

            {/* HOME PAGE */}

            <Route
              path="/"
              element={token ? <Home /> : <Navigate to="/welcome" replace />}
            />

            {/* PUBLIC ROUTES */}

            <Route path="/blogs" element={<Blogs />} />

            <Route path="/blogs/:id" element={<BlogDetail />} />

            <Route path="/contact" element={<Contact />} />

            {/* PROTECTED ROUTES */}

            <Route element={<ProtectedRoute />}>
              <Route path="/menu" element={<ToyMenu />} />

              <Route path="/orders" element={<Order />} />

              <Route path="/cart" element={<Cart />} />

              <Route path="/verify" element={<Verify />} />

              <Route path="/myorders" element={<MyOrders />} />

              <Route path="/toy/:id" element={<ToyDetails />} />
            </Route>
            <Route path="/category" element={<AllList />} />
          </Routes>
        </div>

        {/* FOOTER */}

        <Footer />
      </div>
    </>
  );
};

export default App;
