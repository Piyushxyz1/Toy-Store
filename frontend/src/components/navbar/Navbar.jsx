
import React, { useContext, useEffect, useRef, useState } from "react";
import "./navbar.css";

import { assets } from "../../assets/assets";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { StoreContext } from "../../context/StoreContext";
import { toast } from "react-toastify";

const TOY_CATEGORIES = [
  {
    name: "Building Blocks & Legos",
    badge: "Popular",
    tagline: "Creative bricks, city sets & STEM builds",
    ages: "Ages 5+",
    path: "/category?category=Building%20Blocks",
    categoryKey: "Building Blocks",
  },
  {
    name: "Action Figures",
    badge: "Hot",
    tagline: "Heroes, mechs, collectibles & battle sets",
    ages: "Ages 4+",
    path: "/category?category=Action%20Figures",
    categoryKey: "Action Figures",
  },
  {
    name: "Dolls & Plush",
    badge: "Soft & Cozy",
    tagline: "Cuddly companions, plushies & playsets",
    ages: "Ages 0+",
    path: "/category?category=Dolls%20%26%20Plush",
    categoryKey: "Dolls & Plush",
  },
  {
    name: "Board Games",
    badge: "Family Pick",
    tagline: "Strategy tabletops, party cards & family nights",
    ages: "Ages 6+",
    path: "/category?category=Board%20Games",
    categoryKey: "Board Games",
  },
  {
    name: "Educational",
    badge: "Smart Play",
    tagline: "Puzzles, science kits, math & early learning",
    ages: "Ages 3+",
    path: "/category?category=Educational",
    categoryKey: "Educational",
  },
  {
    name: "RC & Vehicles",
    badge: "Fast",
    tagline: "Remote-control cars, tracks, drones & die-cast",
    ages: "Ages 5+",
    path: "/category?category=RC%20%26%20Vehicles",
    categoryKey: "RC & Vehicles",
  },
  {
    name: "Outdoor",
    badge: "Active",
    tagline: "Blasters, sports gear, scooters & backyard fun",
    ages: "Ages 4+",
    path: "/category?category=Outdoor",
    categoryKey: "Outdoor",
  },
];

const AGE_GROUPS = [
  { label: "0–2 Yrs (Toddler)", path: "/menu?age=0-2" },
  { label: "3–5 Yrs (Preschool)", path: "/menu?age=3-5" },
  { label: "6–8 Yrs (Kids)", path: "/menu?age=6-8" },
  { label: "9+ Yrs (Collectors & Big Kids)", path: "/menu?age=9-plus" },
];

const Navbar = ({ setShowLogin, showLogin }) => {
  const [menu, setMenu] = useState("home");
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);

  const navRef = useRef(null);
  const closeTimeoutRef = useRef(null);

  const {
    totalAmount,
    token,
    setToken,
    cartItems = {},
    setCartItems,
  } = useContext(StoreContext);

  const navigate = useNavigate();
  const location = useLocation();

  // Calculate total number of cart items
  const cartCount = Object.values(cartItems).reduce(
    (total, quantity) => total + Number(quantity || 0),
    0
  );

  // Calculate cart amount
  const cartTotal =
    typeof totalAmount === "function"
      ? Number(totalAmount()) || 0
      : Number(totalAmount) || 0;

  // Update active navigation item based on current URL
  useEffect(() => {
    const path = location.pathname;

    if (path === "/" || path === "/welcome") {
      setMenu("home");
    } else if (
      path.startsWith("/menu") ||
      path.startsWith("/category") ||
      path.startsWith("/toy/")
    ) {
      setMenu("menu");
    } else if (path.startsWith("/blogs")) {
      setMenu("blog");
    } else if (path === "/contact") {
      setMenu("contact");
    }

    setMegaMenuOpen(false);
  }, [location.pathname, location.search]);

  // Logout
  const logout = () => {
    localStorage.removeItem("token");

    setToken("");

    if (typeof setCartItems === "function") {
      setCartItems({});
    }

    setMegaMenuOpen(false);
    setMenu("home");

    navigate("/welcome");

    toast.success("Logged out successfully");
  };

  // Open category or age-group page
  const handleMegaNavigate = (path, categoryKey = null) => {
    setMenu("menu");
    setMegaMenuOpen(false);

    navigate(path, {
      state: categoryKey
        ? { selectedCategory: categoryKey }
        : undefined,
    });
  };

  // Mega-menu hover handling
  const openMegaMenu = () => {
    if (closeTimeoutRef.current) {
      clearTimeout(closeTimeoutRef.current);
    }

    setMegaMenuOpen(true);
  };

  const scheduleCloseMegaMenu = () => {
    closeTimeoutRef.current = setTimeout(() => {
      setMegaMenuOpen(false);
    }, 140);
  };

  // Close mega-menu when clicking outside or pressing Escape
  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        navRef.current &&
        !navRef.current.contains(event.target)
      ) {
        setMegaMenuOpen(false);
      }
    };

    const handleEscape = (event) => {
      if (event.key === "Escape") {
        setMegaMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", handleOutsideClick);
    document.addEventListener("keydown", handleEscape);

    return () => {
      if (closeTimeoutRef.current) {
        clearTimeout(closeTimeoutRef.current);
      }

      document.removeEventListener("mousedown", handleOutsideClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, []);

  return (
    <nav
      ref={navRef}
      className="navbar"
      onMouseLeave={scheduleCloseMegaMenu}
    >
      {/* LOGO */}
      <Link
        to="/"
        className="logo-link"
        onClick={() => {
          setMenu("home");
          setMegaMenuOpen(false);
        }}
      >
        <div className="toy-logo-css">
          <div className="toy-block">
            <div className="dot"></div>
            <div className="dot"></div>
            <div className="dot"></div>
            <div className="dot"></div>
            <div className="dot"></div>
            <div className="dot"></div>
          </div>

          <span className="brand-name">ToyVerse</span>
        </div>
      </Link>

      {/* MAIN NAVIGATION */}
      <div className="navbar-menu">
        <Link
          to="/"
          className={menu === "home" ? "active" : ""}
          onClick={() => {
            setMenu("home");
            setMegaMenuOpen(false);
          }}
        >
          Home
        </Link>

        {/* MEGA MENU */}
        <div
          className="mega-menu-trigger-wrap"
          onMouseEnter={openMegaMenu}
        >
          <Link
            to="/menu"
            className={`mega-menu-link ${
              menu === "menu" ? "active" : ""
            }`}
            onClick={(event) => {
              event.preventDefault();
              setMenu("menu");
              setMegaMenuOpen((prev) => !prev);
            }}
            aria-expanded={megaMenuOpen}
          >
            <span>Menu</span>

            <span
              className={`mega-chevron ${
                megaMenuOpen ? "open" : ""
              }`}
              aria-hidden="true"
            >
              ▾
            </span>
          </Link>
        </div>

        <Link
          to="/blogs"
          className={`nav-link-button ${
            menu === "blog" ? "active" : ""
          }`}
          onClick={() => {
            setMenu("blog");
            setMegaMenuOpen(false);
          }}
        >
          Blogs
        </Link>

        <Link
          to="/contact"
          className={`nav-link-button ${
            menu === "contact" ? "active" : ""
          }`}
          onClick={() => {
            setMenu("contact");
            setMegaMenuOpen(false);
          }}
        >
          Contact
        </Link>
      </div>

      {/* RIGHT SIDE */}
      <div className="navbar-right">
        {/* CART */}
        <div className="navbar-cart-icon">
          <Link
            to="/cart"
            onClick={() => setMegaMenuOpen(false)}
          >
            <img src={assets.basket_icon} alt="Cart" />

            {cartCount > 0 && (
              <span className="cart-count">{cartCount}</span>
            )}
          </Link>
        </div>

        {/* AUTHENTICATION */}
        {!token ? (
          <button
            className="navbar-signin"
            onClick={() => {
              setMegaMenuOpen(false);
              setShowLogin(!showLogin);
            }}
          >
            Sign In
          </button>
        ) : (
          <div className="navbar-profile">
            <button
              type="button"
              className="profile-button"
              onClick={() => setMegaMenuOpen(false)}
            >
              <img src={assets.profile_icon} alt="Profile" />
            </button>

            {/* PROFILE DROPDOWN */}
            <ul className="nav-profile-dropdown">
              <li
                onClick={() => {
                  setMegaMenuOpen(false);
                  navigate("/myorders");
                }}
              >
                <img src={assets.bag_icon} alt="" />
                <p>My Orders</p>
              </li>

              <hr />

              <li onClick={logout}>
                <img src={assets.logout_icon} alt="" />
                <p>Logout</p>
              </li>
            </ul>
          </div>
        )}
      </div>

      {/* MEGA MENU PANEL */}
      {megaMenuOpen && (
        <div
          className="mega-menu-panel"
          onMouseEnter={openMegaMenu}
        >
          <div className="mega-menu-inner">
            {/* TOY CATEGORIES */}
            <div className="mega-col-categories">
              <div className="mega-section-header">
                <span className="mega-kicker">
                  Explore ToyVerse
                </span>

                <h4>Shop Toy Categories</h4>

                <Link
                  to="/menu"
                  className="mega-view-all"
                  onClick={() => {
                    setMenu("menu");
                    setMegaMenuOpen(false);
                  }}
                >
                  View All Toys →
                </Link>
              </div>

              <div className="mega-category-grid">
                {TOY_CATEGORIES.map((item) => (
                  <button
                    key={item.name}
                    type="button"
                    className="mega-category-card"
                    onClick={() =>
                      handleMegaNavigate(
                        item.path,
                        item.categoryKey
                      )
                    }
                  >
                    <div className="mega-card-top">
                      <span className="mega-card-title">
                        {item.name}
                      </span>

                      <span className="mega-card-badge">
                        {item.badge}
                      </span>
                    </div>

                    <p className="mega-card-desc">
                      {item.tagline}
                    </p>

                    <span className="mega-card-meta">
                      {item.ages} • Browse →
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* AGE GROUPS AND STORE PAGES */}
            <div className="mega-col-sidebar">
              {/* SHOP BY AGE */}
              <div className="mega-subblock">
                <h5 className="mega-subblock-title">
                  Shop by Age
                </h5>

                <div className="mega-age-list">
                  {AGE_GROUPS.map((age) => (
                    <button
                      key={age.label}
                      type="button"
                      className="mega-age-item"
                      onClick={() =>
                        handleMegaNavigate(age.path)
                      }
                    >
                      <span>{age.label}</span>
                      <span>→</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* STORE PAGES */}
              <div className="mega-subblock">
                <h5 className="mega-subblock-title">
                  Store Pages
                </h5>

                <div className="mega-quick-links">
                  <Link
                    to="/menu"
                    className="mega-quick-link"
                    onClick={() => {
                      setMenu("menu");
                      setMegaMenuOpen(false);
                    }}
                  >
                    <span>All Toys Catalog</span>
                    <span className="mega-pill-tag">
                      Full Store
                    </span>
                  </Link>

                  <Link
                    to="/cart"
                    className="mega-quick-link"
                    onClick={() => setMegaMenuOpen(false)}
                  >
                    <span>Shopping Cart</span>

                    <span className="mega-pill-tag">
                      {cartCount}{" "}
                      {cartCount === 1 ? "item" : "items"}

                      {cartTotal > 0
                        ? ` • ₹${cartTotal.toFixed(2)}`
                        : ""}
                    </span>
                  </Link>

                  {token && (
                    <Link
                      to="/myorders"
                      className="mega-quick-link"
                      onClick={() => setMegaMenuOpen(false)}
                    >
                      <span>My Orders</span>

                      <span className="mega-pill-tag">
                        Track
                      </span>
                    </Link>
                  )}

                  <Link
                    to="/blogs"
                    className="mega-quick-link"
                    onClick={() => {
                      setMenu("blog");
                      setMegaMenuOpen(false);
                    }}
                  >
                    <span>Toy Guides & Blogs</span>

                    <span className="mega-pill-tag">
                      Tips
                    </span>
                  </Link>
                </div>
              </div>

              {/* FEATURED PROMOTION */}
              <div
                className="mega-feature-box"
                onClick={() =>
                  handleMegaNavigate(
                    "/category?category=Building%20Blocks",
                    "Building Blocks"
                  )
                }
                role="button"
                tabIndex={0}
                onKeyDown={(event) => {
                  if (
                    event.key === "Enter" ||
                    event.key === " "
                  ) {
                    event.preventDefault();

                    handleMegaNavigate(
                      "/category?category=Building%20Blocks",
                      "Building Blocks"
                    );
                  }
                }}
              >
                <span className="mega-feature-badge">
                  Spotlight
                </span>

                <h6>Master Brick & Mech Drops</h6>

                <p>
                  Discover top-rated Building Blocks, Action
                  Figures & Plush bundles.
                </p>

                <span className="mega-feature-cta">
                  Explore Collection →
                </span>
              </div>
            </div>
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;