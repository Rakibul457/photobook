import { useState, useEffect, useCallback } from "react"
import { useInView } from "react-intersection-observer"
import { useAuth } from "../contexts/AuthContext"
import { useToast } from "../contexts/ToastContext"
import { api } from "../services/api"
import PostCard from "../components/PostCard"
import AuthModal from "../components/AuthModal"

const Home = () => {
  const { isAuthenticated } = useAuth()
  const { error: showError } = useToast()
  const [posts, setPosts] = useState([])
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [page, setPage] = useState(1)
  const [hasMore, setHasMore] = useState(true)
  const [showAuthModal, setShowAuthModal] = useState(false)
  const [guestPostsViewed, setGuestPostsViewed] = useState(0)

  const { ref, inView } = useInView({
    threshold: 0,
  })

  const fetchPosts = useCallback(
    async (pageNum = 1, reset = false) => {
      try {
        if (pageNum === 1) setLoading(true)
        else setLoadingMore(true)

        const limit = isAuthenticated ? 10 : 4
        const response = await api.get(`/posts?page=${pageNum}&limit=${limit}`)
        const newPosts = response.data

        if (reset) {
          setPosts(newPosts)
        } else {
          setPosts((prev) => [...prev, ...newPosts])
        }

        setHasMore(newPosts.length === limit)

        if (!isAuthenticated) {
          setGuestPostsViewed((prev) => prev + newPosts.length)
        }
      } catch (error) {
        console.error("Failed to fetch posts:", error)
        showError("Failed to load posts. Please refresh the page.")
      } finally {
        setLoading(false)
        setLoadingMore(false)
      }
    },
    [isAuthenticated, showError],
  )

  useEffect(() => {
    fetchPosts(1, true)
    setPage(1)
  }, [fetchPosts])

  useEffect(() => {
    if (inView && hasMore && !loadingMore && !loading) {
      if (!isAuthenticated && guestPostsViewed >= 4) {
        setShowAuthModal(true)
        return
      }

      const nextPage = page + 1
      setPage(nextPage)
      fetchPosts(nextPage)
    }
  }, [inView, hasMore, loadingMore, loading, page, fetchPosts, isAuthenticated, guestPostsViewed])

  const handleAuthRequired = () => {
    setShowAuthModal(true)
  }

  const handlePostUpdate = () => {
    fetchPosts(1, true)
    setPage(1)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-500">Loading amazing posts...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-6xl mx-auto w-full py-10">
      <div>
        {posts.map((post) => (
          <PostCard key={post._id} post={post} onAuthRequired={handleAuthRequired} onPostUpdate={handlePostUpdate} />
        ))}

        {loadingMore && (
          <div className="flex justify-center py-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
              <p className="text-gray-500 text-sm">Loading more posts...</p>
            </div>
          </div>
        )}

        {hasMore && !loadingMore && <div ref={ref} className="h-10" />}

        {!hasMore && posts.length > 0 && (
          <div className="text-center py-12">
            <div className="text-gray-500">
              <svg className="w-12 h-12 mx-auto mb-4 text-gray-300" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <p className="text-lg font-medium">You've reached the end!</p>
              <p className="text-sm">Check back later for more amazing content</p>
            </div>
          </div>
        )}

        {posts.length === 0 && (
          <div className="text-center py-16">
            <div className="text-gray-400 mb-4">
              <svg className="w-16 h-16 mx-auto" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
              </svg>
            </div>
            <h2 className="text-xl font-semibold mb-2 text-gray-700">No posts yet</h2>
            <p className="text-gray-500 mb-4">Be the first to share something amazing!</p>
            {!isAuthenticated && (
              <button 
                onClick={() => setShowAuthModal(true)}
                className="btn-primary"
              >
                Join PhotoBooth
              </button>
            )}
          </div>
        )}
      </div>

      <AuthModal isOpen={showAuthModal} onClose={() => setShowAuthModal(false)} />
    </div>
  )
}

export default Home
