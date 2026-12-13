"use client";
import { useId, useState, type FormEvent } from "react";
import { ProfileAvatar } from "./profile/avatar";
import type { Review } from "./watchlist-types";
export function ReviewsPanel({ reviews, loading, error, text, rating, saving, onTextChange, onRatingChange, onSave, onDelete }: {
  reviews: Review[];
  loading: boolean;
  error: string;
  text: string;
  rating: number | null;
  saving: boolean;
  onTextChange: (text: string) => void;
  onRatingChange: (rating: number | null) => void;
  onSave: (event: FormEvent<HTMLFormElement>) => void;
  onDelete: () => void;
}) {
  const hasOwnReview = reviews.some((review) => review.own);

  return (
    <section className="details-section reviews-section" aria-labelledby="reviews-title">
      <h3 id="reviews-title">Reviews</h3>
      {loading ? <p className="reviews-state" role="status">Loading reviews…</p> : null}
      {error ? <p className="reviews-state reviews-error" role="alert">{error}</p> : null}
      <div className="reviews-list">
        {reviews.filter((review) => !review.own).map((review) => (
          <article className="review-card" key={review.id}>
            <div className="review-card-heading">
              {review.profile ? <span className="review-author"><ProfileAvatar displayName={review.profile.displayName} small /><strong>{review.profile.displayName}</strong></span> : <strong>Watchlist member</strong>}
              {review.rating ? <RatingStars rating={review.rating} label={formatReviewRating(review.rating)} /> : null}
            </div>
            <p>{review.text}</p>
          </article>
        ))}
        {!loading && !reviews.some((review) => !review.own) ? <p className="reviews-empty">No reviews from other members yet.</p> : null}
      </div>
      <form className="review-form" onSubmit={onSave}>
        <label htmlFor="review-text">Your review</label>
        <textarea
          id="review-text"
          value={text}
          onChange={(event) => onTextChange(event.target.value)}
          maxLength={5000}
          required
          disabled={saving || loading}
          placeholder="What did you think?"
        />
        <div className="review-rating-field">
          <span className="review-rating-label">Rating <span>(optional)</span></span>
          <select className="touch-rating" aria-label="Your rating" disabled={saving || loading}
            value={rating ?? ""} onChange={event => onRatingChange(event.target.value ? Number(event.target.value) : null)}>
            <option value="">No rating</option>
            {Array.from({ length: 10 }, (_, index) => (
              <option key={index} value={index + 1}>{formatReviewRating(index + 1)}</option>
            ))}
          </select>
          <StarRating value={rating} onChange={onRatingChange} disabled={saving || loading} />
        </div>
        <div className="review-actions">
          <button type="submit" disabled={saving || loading || !text.trim()}>{saving ? "Saving…" : hasOwnReview ? "Update review" : "Add review"}</button>
          {hasOwnReview ? <button className="review-delete" type="button" onClick={onDelete} disabled={saving || loading}>Delete</button> : null}
        </div>
      </form>
    </section>
  );
}

function StarRating({ value, onChange, disabled }: { value: number | null; onChange: (rating: number | null) => void; disabled: boolean }) {
  const label = value ? `${formatReviewRating(value)} selected` : "No rating selected";
  const [hoverRating, setHoverRating] = useState<number | null>(null);
  const displayedRating = hoverRating ?? value;

  return (
    <div className="star-rating" role="group" aria-label={`Film rating: ${label}`}>
      <div className="star-rating-control" onMouseLeave={() => setHoverRating(null)}>
        <RatingStars rating={displayedRating} />
        <div className="star-rating-options" role="radiogroup" aria-label="Choose a rating from half to five stars">
        {Array.from({ length: 10 }, (_, index) => {
          const rating = index + 1;
          return (
            <button
              key={rating}
              type="button"
              className="star-rating-option"
              aria-label={`Rate ${formatReviewRating(rating)}`}
              aria-checked={value === rating}
              role="radio"
              data-rating={rating}
              tabIndex={value === rating || (!value && rating === 1) ? 0 : -1}
              disabled={disabled}
              onMouseEnter={() => setHoverRating(rating)}
              onFocus={() => setHoverRating(rating)}
              onBlur={() => setHoverRating(null)}
              onKeyDown={(event) => {
                const direction = event.key === "ArrowRight" || event.key === "ArrowUp" ? 1 : event.key === "ArrowLeft" || event.key === "ArrowDown" ? -1 : 0;
                if (!direction) return;
                event.preventDefault();
                const nextRating = Math.min(10, Math.max(1, rating + direction));
                onChange(nextRating);
                (event.currentTarget.parentElement?.querySelector(`[data-rating="${nextRating}"]`) as HTMLButtonElement | null)?.focus();
              }}
              onClick={() => onChange(rating)}
            />
          );
        })}
        </div>
      </div>
      {value ? (
        <button type="button" className="clear-rating" onClick={() => onChange(null)} disabled={disabled}>
          Clear
        </button>
      ) : null}
      <output className="star-rating-value" aria-live="polite">{value ? formatReviewRating(value) : "No rating"}</output>
    </div>
  );
}

function RatingStars({ rating, label }: { rating: number | null; label?: string }) {
  return (
    <span className="rating-stars" aria-label={label} aria-hidden={label ? undefined : true}>
      {Array.from({ length: 5 }, (_, index) => {
        const step = index + 1;
        const fill = !rating ? "empty" : rating >= step * 2 ? "full" : rating === step * 2 - 1 ? "half" : "empty";
        return <StarIcon className={`rating-star rating-star-${fill}`} key={step} />;
      })}
    </span>
  );
}

function StarIcon({ className }: { className: string }) {
  const halfStarId = useId();
  const isHalf = className.includes("rating-star-half");

  return (
    <svg className={className} viewBox="0 0 24 24" focusable="false" aria-hidden="true">
      <defs>
        <linearGradient id={halfStarId} x1="0" x2="1">
          <stop offset="50%" stopColor="var(--accent)" />
          <stop offset="50%" stopColor="var(--border)" />
        </linearGradient>
      </defs>
      <path fill={isHalf ? `url(#${halfStarId})` : "currentColor"} d="m12 2.7 2.85 5.77 6.37.93-4.61 4.49 1.09 6.34L12 17.23 6.3 20.23l1.09-6.34L2.78 9.4l6.37-.93L12 2.7Z" />
    </svg>
  );
}

function formatReviewRating(rating: number) {
  return `${(rating / 2).toFixed(1)} / 5`;
}

