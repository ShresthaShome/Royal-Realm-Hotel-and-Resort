"use client";

import { useEffect, useState } from "react";
import axios from "axios";
import Cookies from "js-cookie";
import { toast } from "react-hot-toast";
import { Star } from "lucide-react";
import Link from "next/link";
import { type Review } from "@/types/app";
import { useAppHook } from "@/context/AppProvider";

function ReviewForm({
  myRating,
  myComment,
  setMyRating,
  setMyComment,
  submitReview,
  isSubmitting,
  id,
  isEditingReview,
  disabled,
}: any) {
  return (
    <>
      <div className="flex gap-2 items-center mt-3">
        <span className="text-xl">Rate:</span>
        <div className="flex gap-2 mt-1">
          {[1, 2, 3, 4, 5].map((s) => (
            <Star
              key={`star-${s}`}
              onClick={() => !disabled && setMyRating(s)}
              className={`h-6 w-6 cursor-pointer transition ${
                s <= myRating
                  ? "text-yellow-500 fill-yellow-500"
                  : "text-gray-400 hover:text-yellow-500"
              }`}
            />
          ))}
        </div>
      </div>

      <textarea
        value={myComment}
        onChange={(e) => setMyComment(e.target.value)}
        placeholder="Write your experience..."
        className="w-full mt-4 border rounded-lg p-3 text-sm focus:ring focus:ring-blue-200"
        rows={4}
        disabled={disabled}
      />

      <button
        onClick={() => (isEditingReview ? submitReview(id) : submitReview())}
        disabled={isSubmitting}
        className="mt-4 px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-400 cursor-pointer"
      >
        {isSubmitting ? "Submitting..." : "Submit Review"}
      </button>
    </>
  );
}

export default function ReviewSection({
  slug,
  reviews: reviewsArg,
}: {
  slug: string;
  reviews: Review[];
}) {
  const API_URL = process.env.NEXT_PUBLIC_API_URL;

  const [reviews, setReviews] = useState<Review[]>(reviewsArg || []);
  const [loading, setLoading] = useState(false);

  const [myRating, setMyRating] = useState(0);
  const [myComment, setMyComment] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const token = Cookies.get("authToken");

  const { user } = useAppHook();

  const [username, setUsername] = useState("");
  const [userReviewExists, setUserReviewExists] = useState(false);

  useEffect(() => {
    if (user) {
      setUsername(user.username || "");
    }
  }, [user]);

  useEffect(() => {
    if (username) {
      setUserReviewExists(
        reviews.some((r: Review) => r.user.username === username)
      );
    }
  }, [username, reviews]);

  const [isEditingReview, setIsEditingReview] = useState(false);

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await axios.get(`${API_URL}/${slug}/reviews`);
      setReviews(res.data.reviews || []);

      if (token && username) {
        setUserReviewExists(
          res.data.reviews.some((r: Review) => r.user.username === username)
        );
      }
    } catch {
      toast.error("Failed to load reviews.");
    } finally {
      setLoading(false);
    }
  };

  const submitReview = async (id?: number) => {
    if (!token) {
      toast.error("Login to write a review.");
      return;
    }
    if (myRating === 0) {
      toast.error("Select a rating.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (!isEditingReview) {
        await axios.post(
          `${API_URL}/${slug}/reviews`,
          { rating: myRating, comment: myComment },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      } else {
        await axios.patch(
          `${API_URL}/reviews/${id}`,
          { rating: myRating, comment: myComment },
          { headers: { Authorization: `Bearer ${token}` } }
        );
      }

      toast.success("Review submitted.");
      setMyRating(0);
      setMyComment("");
      setUserReviewExists(true);
      loadReviews();
    } catch {
      toast.error("Unable to submit review.");
    } finally {
      setIsSubmitting(false);
      setIsEditingReview(false);
    }
  };

  const renderStars = (count: number) => (
    <div className="flex">
      {[1, 2, 3, 4, 5].map((s) => (
        <Star
          key={`star-${s}`}
          className={`h-5 w-5 ${
            s <= count ? "text-yellow-500 fill-yellow-500" : "text-gray-400"
          }`}
        />
      ))}
    </div>
  );

  if (loading) return <></>;

  return (
    <section className="mt-10 bg-white shadow-lg p-6 rounded-xl">
      <h2 className="text-2xl font-semibold mb-4">Guest Reviews </h2>

      <div className="space-y-4">
        {reviews.length === 0 ? (
          <p className="text-gray-500">No reviews yet.</p>
        ) : (
          reviews.map((r) => (
            <div
              key={r.id}
              className="border border-gray-200 rounded-xl p-4 shadow-sm"
            >
              <div className="flex justify-between">
                <div className="flex gap-4 items-center">
                  <Link
                    href={`/user/@${r.user.username}`}
                    className="font-semibold text-black"
                  >
                    {r.user.name}
                  </Link>

                  <span
                    className="text-xs text-gray-600"
                    title={
                      "Last Updated: " +
                      new Date(r.updated_at).toLocaleDateString()
                    }
                  >
                    {new Date(r.created_at).toLocaleDateString()}
                  </span>

                  {r.user.username === username && (
                    <button
                      onClick={() => {
                        setMyRating(r.rating);
                        setMyComment(r.comment ?? "");
                        setIsEditingReview(!isEditingReview);
                      }}
                      className={`${
                        !isEditingReview ? "text-green-700" : "text-red-700"
                      } cursor-pointer`}
                    >
                      {isEditingReview && "Cancel"} Edit
                    </button>
                  )}
                </div>

                {username === r.user.username
                  ? !isEditingReview && renderStars(r.rating)
                  : renderStars(r.rating)}
              </div>

              {username === r.user.username && isEditingReview ? (
                <div className="pt-2 p-2">
                  <h3 className="text-lg font-semibold text-yellow-900">
                    Edit your Review
                  </h3>

                  <ReviewForm
                    id={r.id}
                    myRating={myRating}
                    myComment={myComment}
                    setMyRating={setMyRating}
                    setMyComment={setMyComment}
                    isSubmitting={isSubmitting}
                    submitReview={submitReview}
                    isEditingReview={isEditingReview}
                    disabled={!token || !username}
                  />
                </div>
              ) : (
                <p className="text-gray-700 mt-2 pl-2">{r.comment}</p>
              )}
            </div>
          ))
        )}
      </div>

      {!userReviewExists && (
        <div className="mt-8 border-t pt-6">
          <h3 className="text-lg font-semibold">Write a Review </h3>

          <ReviewForm
            myRating={myRating}
            myComment={myComment}
            setMyRating={setMyRating}
            setMyComment={setMyComment}
            isSubmitting={isSubmitting}
            submitReview={submitReview}
            isEditingReview={isEditingReview}
            disabled={!token || !username}
          />
        </div>
      )}
    </section>
  );
}
