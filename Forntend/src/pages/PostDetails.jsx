import { useState, useEffect } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../services/api";
import AuthModal from "../components/AuthModal";
import { useToast } from "../contexts/ToastContext";

const PostDetails = () => {
  const { postId } = useParams();
  const { isAuthenticated, user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState(null);
  const [userPosts, setUserPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [comment, setComment] = useState("");
  const [isSubmittingComment, setIsSubmittingComment] = useState(false);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [editingComment, setEditingComment] = useState(null);
  const [editCommentText, setEditCommentText] = useState("");
  const [showLikedUsers, setShowLikedUsers] = useState(false);
  const { success, error: toastError } = useToast();

  useEffect(() => {
    fetchPost();
  }, [postId]);

  const fetchPost = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/posts/${postId}`);
      setPost(response.data);

      // Fetch more posts from the same user
      if (response.data.user._id) {
        const userPostsResponse = await api.get(
          `/posts/user/${response.data.user._id}`
        );
        setUserPosts(
          userPostsResponse.data.posts.filter((p) => p._id !== postId)
        );
      }
    } catch (error) {
      console.error("Failed to fetch post:", error);
      setError("Post not found");
    } finally {
      setLoading(false);
    }
  };

  const handleLike = async () => {
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }

    try {
      await api.post(`/posts/${postId}/like`);
      fetchPost(); // Refresh post data
    } catch (error) {
      console.error("Failed to toggle like:", error);
    }
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setShowAuthModal(true);
      return;
    }

    if (!comment.trim()) return;

    setIsSubmittingComment(true);
    try {
      await api.post(`/posts/${postId}/comment`, { text: comment });
      setComment("");
      fetchPost(); // Refresh post data
      success("Comment added!");
    } catch (err) {
      console.error("Failed to add comment:", err);
      toastError("Failed to add comment");
    } finally {
      setIsSubmittingComment(false);
    }
  };

  const handleEditComment = async (commentId) => {
    if (!editCommentText.trim()) return;

    try {
      await api.patch(`/posts/comment/${commentId}`, { text: editCommentText });
      setEditingComment(null);
      setEditCommentText("");
      fetchPost(); // Refresh post data
      success("Comment updated!");
    } catch (err) {
      console.error("Failed to edit comment:", err);
      toastError("Failed to update comment");
    }
  };

  const handleDeleteComment = async (commentId) => {
    try {
      await api.delete(`/posts/comment/${commentId}`);
      fetchPost(); // Refresh post data
      success("Comment deleted successfully!");
    } catch (err) {
      console.error("Failed to delete comment:", err);
      toastError("Failed to delete comment");
    }
  };

  const handleShare = async () => {
    const postUrl = `${window.location.origin}/post/${postId}`;
    try {
      await navigator.clipboard.writeText(postUrl);
      success("📋 Post link copied to clipboard!");
    } catch (err) {
      console.error("Failed to copy link:", err);
      toastError("Failed to copy link");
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

  const isLiked = post?.likes?.some((like) => like._id === user?._id) || false;

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Post not found</h2>
          <p className="text-gray-500">{error}</p>
          <button
            onClick={() => navigate("/")}
            className="mt-4 bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition"
          >
            Go Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl w-full py-10 ml-[var(--sidebar-width)] px-4">
      {/* Post Details Section */}
      <div className="bg-white border border-gray-100 rounded-sm overflow-hidden mb-8 mx-auto max-w-5xl">
        <div className="flex flex-col md:flex-row">
          {/* Left Side - Post Image */}
          <div className="w-full md:w-1/2 bg-black flex items-center">
            <img
              src={
                post.image
                  ? `http://localhost:3000/${post.image}`
                  : "/placeholder.svg?height=600&width=600"
              }
              alt="Post image"
              className="w-full post-image"
            />
          </div>

          {/* Right Side - Post Info and Comments */}
          <div className="w-full md:w-1/2 flex flex-col">
            {/* Post Header */}
            <div className="flex items-center justify-between p-3 border-b border-gray-100">
              <Link to={`/profile/${post.user._id}`}>
                <div className="flex items-center">
                  <div className="w-8 h-8 rounded-full overflow-hidden">
                    <img
                      src={
                        post.user.avatar
                          ? `http://localhost:3000/${post.user.avatar}`
                          : "/placeholder.svg?height=32&width=32"
                      }
                      alt="User avatar"
                      className="w-full h-full object-cover rounded-full"
                    />
                  </div>
                  <div className="ml-2">
                    <div className="flex items-center">
                      <span className="font-semibold text-sm">
                        {post.user.name}
                      </span>
                    </div>
                    <div className="flex items-center">
                      <span className="text-[10px] text-gray-600">
                        {new Date(post.createdAt).toLocaleDateString("en-US", {
                          year: "numeric",
                          month: "long",
                          day: "numeric",
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            </div>

            {/* Caption */}
            {post.caption && (
              <div className="p-3">
                <p className="text-sm">
                  <Link
                    to={`/profile/${post.user._id}`}
                    className="font-semibold"
                  >
                    {post.user.name}
                  </Link>
                  <span className="ml-1">{post.caption}</span>
                </p>
              </div>
            )}

            {/* Comments Section */}
            <div className="comments-section flex-grow p-3 border-b border-gray-100">
              <h3 className="font-bold pb-4">Comments</h3>

              {post.comments && post.comments.length > 0 ? (
                post.comments.map((comment) => (
                  <div key={comment._id} className="flex mb-4">
                    <div className="w-8 h-8 rounded-full overflow-hidden bg-gradient-to-r mr-2">
                      <div className="w-full h-full rounded-full overflow-hidden bg-white p-[1px] mr-2">
                        <img
                          src={
                            comment.user.avatar
                              ? `http://localhost:3000/${comment.user.avatar}`
                              : "/placeholder.svg?height=32&width=32"
                          }
                          alt={comment.user.name}
                          className="w-full h-full object-cover rounded-full"
                        />
                      </div>
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center">
                          <Link
                            to={`/profile/${comment.user._id}`}
                            className="font-semibold text-sm"
                          >
                            {comment.user.name}
                          </Link>
                          <span className="text-xs text-gray-500 ml-2">
                            {formatTimeAgo(comment.createdAt)}
                          </span>
                        </div>
                        {comment.user._id === user?._id && (
                          <div className="flex space-x-2">
                            <button
                              onClick={() => {
                                setEditingComment(comment._id);
                                setEditCommentText(comment.text);
                              }}
                              className="text-xs text-blue-500 hover:text-blue-700"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDeleteComment(comment._id)}
                              className="text-xs text-red-500 hover:text-red-700"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>

                      {editingComment === comment._id ? (
                        <div className="mt-2">
                          <input
                            type="text"
                            value={editCommentText}
                            onChange={(e) => setEditCommentText(e.target.value)}
                            className="w-full text-sm border border-gray-200 rounded px-2 py-1"
                            onKeyPress={(e) => {
                              if (e.key === "Enter") {
                                handleEditComment(comment._id);
                              }
                            }}
                          />
                          <div className="flex space-x-2 mt-1">
                            <button
                              onClick={() => handleEditComment(comment._id)}
                              className="text-xs text-blue-500"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => {
                                setEditingComment(null);
                                setEditCommentText("");
                              }}
                              className="text-xs text-gray-500"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="text-sm mt-2 text-gray-800">
                          {comment.text}
                        </p>
                      )}
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500 text-sm">
                  No comments yet. Be the first to comment!
                </p>
              )}
            </div>

            {/* Post Actions */}
            <div className="p-3 border-b border-gray-100">
              <div className="flex justify-between mb-2">
                <div className="flex space-x-4">
                  <button
                    onClick={handleLike}
                    className={isLiked ? "text-red-500" : "text-gray-600"}
                  >
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6"
                      fill={isLiked ? "currentColor" : "none"}
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                      />
                    </svg>
                  </button>
                  <button>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z"
                      />
                    </svg>
                  </button>
                  <button onClick={handleShare}>
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-6 w-6"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M8.684 13.342C8.886 12.938 9 12.482 9 12c0-.482-.114-.938-.316-1.342m0 2.684a3 3 0 110-2.684m0 2.684l6.632 3.316m-6.632-6l6.632-3.316m0 0a3 3 0 105.367-2.684 3 3 0 00-5.367 2.684zm0 9.316a3 3 0 105.368 2.684 3 3 0 00-5.368-2.684z"
                      />
                    </svg>
                  </button>
                </div>
              </div>

              {/* Likes */}
              <div className="mb-1">
                <button
                  onClick={() => setShowLikedUsers(!showLikedUsers)}
                  className="text-sm font-semibold hover:text-gray-600"
                >
                  {post.likesCount} likes
                </button>

                {showLikedUsers && post.likes && post.likes.length > 0 && (
                  <div className="mt-2 p-3 bg-gray-50 rounded-md">
                    <h4 className="font-semibold text-sm mb-2">Liked by:</h4>
                    <div className="space-y-2">
                      {post.likes.map((like) => (
                        <Link
                          key={like._id}
                          to={`/profile/${like._id}`}
                          className="flex items-center space-x-2 hover:bg-gray-100 p-1 rounded"
                        >
                          <img
                            src={
                              like.avatar
                                ? `http://localhost:3000/${like.avatar}`
                                : "/placeholder.svg?height=24&width=24"
                            }
                            alt={like.name}
                            className="w-6 h-6 rounded-full"
                          />
                          <span className="text-sm">{like.name}</span>
                        </Link>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Post Time */}
              <div className="mb-2">
                <p className="text-xs text-gray-500">
                  {formatTimeAgo(post.createdAt)}
                </p>
              </div>
            </div>

            {/* Add Comment */}
            <div className="p-3">
              <form onSubmit={handleComment} className="flex items-center">
                <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-300 mr-2">
                  <img
                    src={
                      user?.avatar
                        ? `http://localhost:3000/${user.avatar}`
                        : "/placeholder.svg?height=32&width=32"
                    }
                    alt="User avatar"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 flex items-center justify-between">
                  <input
                    type="text"
                    placeholder={
                      isAuthenticated ? "Add a comment..." : "Login to comment"
                    }
                    className="text-sm w-full outline-none"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    onClick={() => !isAuthenticated && setShowAuthModal(true)}
                    disabled={!isAuthenticated || isSubmittingComment}
                  />
                  {comment.trim() && isAuthenticated ? (
                    <button
                      type="submit"
                      disabled={isSubmittingComment}
                      className="ml-2"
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
                  ) : (
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5 text-gray-400"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                      />
                    </svg>
                  )}
                </div>
              </form>
            </div>
          </div>
        </div>
      </div>

      {/* More Posts Section */}
      {userPosts.length > 0 && (
        <div className="mb-8 mx-auto max-w-5xl">
          <h2 className="text-sm text-gray-500 font-normal mb-4">
            More posts from{" "}
            <Link
              to={`/profile/${post.user._id}`}
              className="font-semibold text-black hover:text-gray-600"
            >
              {post.user.name}
            </Link>
          </h2>

          <div className="grid grid-cols-3 gap-1">
            {userPosts.slice(0, 6).map((userPost) => (
              <Link key={userPost._id} to={`/post/${userPost._id}`}>
                <div className="relative">
                  <img
                    src={
                      userPost.image
                        ? `http://localhost:3000/${userPost.image}`
                        : "/placeholder.svg?height=300&width=300"
                    }
                    alt="Grid image"
                    className="w-full grid-image"
                  />
                </div>
              </Link>
            ))}
          </div>
        </div>
      )}

      <AuthModal
        isOpen={showAuthModal}
        onClose={() => setShowAuthModal(false)}
      />
    </div>
  );
};

export default PostDetails;
