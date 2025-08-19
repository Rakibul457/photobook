import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { api } from "../services/api";

const PostCard = ({ post, onAuthRequired, onPostUpdate }) => {
  const { isAuthenticated, user } = useAuth();
  const { success, error: toastError } = useToast();
  const navigate = useNavigate();
  const [isLiked, setIsLiked] = useState(
    post.likes?.some((like) => like._id === user?._id) || false
  );
  const [likesCount, setLikesCount] = useState(post.likesCount || 0);
  const [showFullCaption, setShowFullCaption] = useState(false);
  const [comment, setComment] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);

  const handleLike = async () => {
    if (!isAuthenticated) {
      onAuthRequired?.();
      return;
    }

    try {
      await api.post(`/posts/${post._id}/like`);
      setIsLiked(!isLiked);
      setLikesCount((prev) => (isLiked ? prev - 1 : prev + 1));
      onPostUpdate?.();
    } catch (error) {
      console.error("Failed to toggle like:", error);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      onAuthRequired?.();
      return;
    }

    if (!comment.trim()) return;

    setIsSubmittingComment(true);
    try {
      await api.post(`/posts/${post._id}/comment`, { text: comment });
      setComment("");
      onPostUpdate?.();
      success("Comment added!");
    } catch (err) {
      console.error("Failed to add comment:", err);
      toastError("Failed to add comment");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleShare = async () => {
    const postUrl = `${window.location.origin}/post/${post._id}`;
    try {
      await navigator.clipboard.writeText(postUrl);
      success("📋 Post link copied to clipboard!");
    } catch (error) {
      console.error("Failed to copy link:", error);
    }
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const postDate = new Date(dateString);
    const diffInMinutes = Math.floor((now - postDate) / (1000 * 60));

    if (diffInMinutes < 1) return "now";
    if (diffInMinutes < 60) return `${diffInMinutes}m`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h`;
    return `${Math.floor(diffInMinutes / 1440)}d`;
  };

  const truncateCaption = (text, maxLength = 100) => {
    if (text.length <= maxLength) return text;
    return text.substring(0, maxLength);
  };

  return (
    <article className="border pb-4 mb-4 max-w-[560px] mx-auto border-gray-100 rounded-md bg-white hover:shadow-md transition-shadow">
      {/* Post Header */}
      <div className="flex items-center p-3">
        <Link
          to={`/profile/${post.user._id}`}
          className="w-8 h-8 rounded-full overflow-hidden flex items-center justify-center text-white text-xs hover:opacity-80 transition-opacity"
        >
          <img
            src={
              post.user.avatar
                ? `http://localhost:3000/${post.user.avatar}`
                : "/placeholder.svg?height=32&width=32"
            }
            className="w-full h-full object-cover"
            alt={post.user.name}
          />
        </Link>
        <div className="ml-2">
          <Link
            to={`/profile/${post.user._id}`}
            className="font-semibold text-sm hover:text-gray-600 transition-colors"
          >
            {post.user.name}
          </Link>
          <span className="text-gray-500 text-xs">
            {" "}
            • {formatTimeAgo(post.createdAt)}
          </span>
        </div>
      </div>

      {/* Post Image */}
      <div className="relative">
        <Link to={`/post/${post._id}`}>
          <img
            src={
              post.image
                ? `http://localhost:3000/${post.image}`
                : "/placeholder.svg?height=400&width=400"
            }
            alt="Post image"
            className="w-full object-cover max-h-[1000px] hover:opacity-95 transition-opacity"
          />
        </Link>
      </div>

      {/* Post Actions */}
      <div className="flex justify-between p-3">
        <div className="flex space-x-4">
          <button className="like-button hover:scale-110 transition-transform" onClick={handleLike}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className={`h-6 w-6 ${
                isLiked ? "fill-red-500 stroke-red-500" : "stroke-zinc-600"
              }`}
              fill={isLiked ? "currentColor" : "none"}
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
              />
            </svg>
          </button>
          <button 
            onClick={() => navigate(`/post/${post._id}`)}
            className="hover:scale-110 transition-transform"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 stroke-zinc-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="1.5"
                d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
              />
            </svg>
          </button>
        </div>
        <button 
          onClick={handleShare}
          className="hover:scale-110 transition-transform"
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-6 w-6 stroke-zinc-600"
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.5"
              d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
            />
          </svg>
        </button>
      </div>

      {/* Likes */}
      <div className="px-3">
        <div className="flex items-center">
          {post.likes && post.likes.length > 0 && (
            <div className="h-6 flex -space-x-2">
              {post.likes.slice(0, 3).map((like, index) => (
                <img
                  key={like._id}
                  src={
                    like.avatar
                      ? `http://localhost:3000/${like.avatar}`
                      : "/placeholder.svg?height=24&width=24"
                  }
                  alt="User avatar"
                  className="w-6 h-6 rounded-full"
                />
              ))}
            </div>
          )}
          <p className="text-sm ml-2">
            <span className="font-semibold">{likesCount} likes</span>
          </p>
        </div>
      </div>

      {/* Caption */}
      {post.caption && (
        <div className="px-3 mt-2">
          <p className="text-sm">
            <Link to={`/profile/${post.user._id}`} className="font-semibold hover:text-gray-600 transition-colors">
              {post.user.name}
            </Link>
            <span className="caption-text ml-1">
              {showFullCaption ? post.caption : truncateCaption(post.caption)}
            </span>
            {post.caption.length > 100 && (
              <>
                <span className="text-gray-500">... </span>
                <button
                  className="text-gray-500 text-sm hover:text-gray-700 transition-colors"
                  onClick={() => setShowFullCaption(!showFullCaption)}
                >
                  {showFullCaption ? "less" : "more"}
                </button>
              </>
            )}
          </p>
        </div>
      )}

      {/* Comments */}
      {post.commentsCount > 0 && (
        <div className="px-3 mt-1">
          <Link to={`/post/${post._id}`} className="text-gray-500 text-sm hover:text-gray-700 transition-colors">
            View all {post.commentsCount} comments
          </Link>
        </div>
      )}

      {/* Add Comment */}
      <div className="px-3 mt-2 flex justify-between items-center">
        <input
          type="text"
          placeholder={
            isAuthenticated ? "Add a comment..." : "Login to comment"
          }
          className="text-sm w-full outline-none"
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          onClick={() => !isAuthenticated && onAuthRequired?.()}
          disabled={!isAuthenticated || isSubmittingComment}
          onKeyPress={(e) => e.key === "Enter" && handleComment(e)}
        />
        {comment.trim() && isAuthenticated && (
          <button 
            onClick={handleComment} 
            disabled={isSubmittingComment}
            className="hover:scale-110 transition-transform disabled:opacity-50"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6 stroke-zinc-600"
              fill="none"
              viewBox="0 0 24 24"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M3.714 3.048a.498.498 0 0 0-.683.627l2.843 7.627a2 2 0 0 1 0 1.396l-2.842 7.627a.498.498 0 0 0 .682.627l18-8.5a.5.5 0 0 0 0-.904z" />
              <path d="M6 12h16" />
            </svg>
          </button>
        )}
      </div>
    </article>
  );
};

export default PostCard;
