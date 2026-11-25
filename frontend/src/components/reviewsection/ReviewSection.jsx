
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { useContext } from "react";
import { StoreContext } from "../../context/StoreContext";
import "./ReviewSection.css";

const BACKEND_URL = import.meta.env.VITE_BACKEND_URL;

const ReviewSection = ({ onReviewSubmitted }) => {
  const { id } = useParams();
  const { token } = useContext(StoreContext);

  const [reviews, setReviews] = useState([]);
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");

  // Fetch customer reviews
  const fetchReviews = async () => {
    try {
      setLoading(true);

      const response = await fetch(
        `${BACKEND_URL}/api/reviews/${id}`
      );

      const data = await response.json();

      if (data.success) {
        setReviews(data.reviews);
      }
    } catch (error) {
      console.error("Error fetching reviews:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReviews();
  }, [id]);

  // Submit customer review
  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!token) {
      setError("Please login to submit a review.");
      return;
    }

    if (rating === 0) {
      setError("Please select a star rating.");
      return;
    }

    if (!comment.trim()) {
      setError("Please write your review.");
      return;
    }

    try {
      setSubmitting(true);

      const response = await fetch(
        `${BACKEND_URL}/api/reviews/add`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            token: token,
          },
          body: JSON.stringify({
            productId: id,
            rating,
            comment,
          }),
        }
      );

      const data = await response.json();

      if (!data.success) {
        setError(data.message || "Unable to submit review.");
        return;
      }

      setMessage("Your review has been submitted successfully!");
      setRating(0);
      setComment("");

      await fetchReviews();

      if (onReviewSubmitted) {
        onReviewSubmitted(data.averageRating, data.numReviews);
      }
    } catch (error) {
      console.error("Review submission error:", error);
      setError("Something went wrong. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="review-section">
      <div className="review-section-heading">
        <h2>Customer Reviews</h2>
        <p>What customers think about this product</p>
      </div>

      {/* Review Form */}
      <div className="review-form-container">
        <h3>Write a Review</h3>

        <form onSubmit={handleSubmit}>
          <label>Your Rating</label>

          <div className="review-star-input">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                type="button"
                key={star}
                className={
                  star <= (hoverRating || rating)
                    ? "review-star active"
                    : "review-star"
                }
                onClick={() => setRating(star)}
                onMouseEnter={() => setHoverRating(star)}
                onMouseLeave={() => setHoverRating(0)}
                aria-label={`Rate ${star} out of 5`}
              >
                ★
              </button>
            ))}
          </div>

          <label htmlFor="review-comment">
            Your Review
          </label>

          <textarea
            id="review-comment"
            placeholder="Share your experience with this product..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={1000}
            rows={4}
          />

          <div className="review-character-count">
            {comment.length}/1000
          </div>

          {error && <p className="review-error">{error}</p>}
          {message && <p className="review-success">{message}</p>}

          <button
            type="submit"
            className="review-submit-btn"
            disabled={submitting}
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      </div>

      {/* Existing Reviews */}
      <div className="customer-reviews">
        <h3>Customer Feedback ({reviews.length})</h3>

        {loading ? (
          <p>Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <p className="no-reviews">
            No reviews yet. Be the first to review this product!
          </p>
        ) : (
          reviews.map((review) => (
            <div className="customer-review-card" key={review._id}>
              <div className="customer-review-header">
                <div className="customer-review-avatar">
                  {review.userId?.Name?.charAt(0)?.toUpperCase() || "U"}
                </div>

                <div>
                  <h4>{review.userId?.Name || "Customer"}</h4>

                  <div className="customer-review-stars">
                    {"★".repeat(review.rating)}
                    <span>
                      {"☆".repeat(5 - review.rating)}
                    </span>
                  </div>
                </div>

                <time>
                  {new Date(review.createdAt).toLocaleDateString()}
                </time>
              </div>

              <p className="customer-review-comment">
                {review.comment}
              </p>
            </div>
          ))
        )}
      </div>
    </section>
  );
};

export default ReviewSection;