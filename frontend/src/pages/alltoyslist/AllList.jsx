import { useContext } from "react";
import { useSearchParams } from "react-router-dom";
import { categoryData } from "./list.js";
import { StoreContext } from "../../context/StoreContext.jsx";
import FoodItems from "../../components/fooditems/FoodItems.jsx";
import "./all-list.css";

const AllList = () => {
  const [searchParams] = useSearchParams();
  const { list, loading } = useContext(StoreContext);

  const selectedCategory = searchParams.get("category");

  const category = categoryData.find(
    (item) =>
      item.category?.trim().toLowerCase() ===
      selectedCategory?.trim().toLowerCase(),
  );

  if (loading) {
    return (
      <div className="all-list-page">
        <div className="all-list-empty">
          <h2>Loading Products...</h2>
          <p>
            Our server is hosted on Render and may take a few moments to wake up
            after a period of inactivity. Please wait while we fetch your
            products.
          </p>
        </div>
      </div>
    );
  }
  if (!category) {
    return (
      <div className="all-list-page">
        <div className="all-list-empty">
          <h2>Category not found</h2>
          <p>The category you are looking for does not exist.</p>
        </div>
      </div>
    );
  }

  const matchingToys = Array.isArray(list)
    ? list.filter(
        (toy) =>
          toy.Category?.trim().toLowerCase() ===
          category.category?.trim().toLowerCase(),
      )
    : [];

  return (
    <div className="all-list-page">
      <header className="all-list-hero">
        <span className="all-list-badge">{category.category}</span>
        <h1>{category.title}</h1>
        <p className="all-list-subtitle">{category.subtitle}</p>
        <p className="all-list-description">{category.description}</p>
      </header>

      <section className="all-list-intro">
        <h2>{category.introduction.heading}</h2>
        <p>{category.introduction.description}</p>
      </section>

      <section className="all-list-highlights">
        <h2>Why Choose This Category?</h2>
        <div className="highlights-grid">
          {category.highlights.map((highlight, index) => (
            <div key={index} className="highlight-card">
              <span className="highlight-check">✓</span>
              <p>{highlight}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="all-list-products">
        <div className="products-header">
          <h2>Explore {category.title}</h2>
          <span className="products-count">
            {matchingToys.length}{" "}
            {matchingToys.length === 1 ? "Product" : "Products"}
          </span>
        </div>

        {matchingToys.length === 0 ? (
          <div className="all-list-empty">
            <p>No products available in this category right now.</p>
          </div>
        ) : (
          <div className="category-products-grid">
            {matchingToys.map((toy) => (
              <FoodItems key={toy._id} item={toy} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
};

export default AllList;
