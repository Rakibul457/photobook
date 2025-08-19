import { useState, useEffect } from "react"
import { useParams, Link, useNavigate } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import { api } from "../services/api"

const Profile = () => {
  const { userId } = useParams()
  const { user: currentUser } = useAuth()
  const navigate = useNavigate()
  const [profileData, setProfileData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  const isOwnProfile = !userId || userId === currentUser?._id

  useEffect(() => {
    fetchProfile()
  }, [userId, currentUser])

  const fetchProfile = async () => {
    try {
      setLoading(true)
      let response

      if (isOwnProfile && currentUser) {
        response = await api.get(`/posts/user/me`)
      } else if (userId) {
        response = await api.get(`/posts/user/${userId}`)
      } else {
        setError("User not found")
        return
      }

      setProfileData(response.data)
    } catch (error) {
      console.error("Failed to fetch profile:", error)
      setError("Failed to load profile")
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    )
  }

  if (error || !profileData) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Profile not found</h2>
          <p className="text-gray-500">{error}</p>
        </div>
      </div>
    )
  }

  const { user, posts, postsCount } = profileData

  return (
    <div className="main-container">
      <div className="profile-container">
        {/* Profile Header */}
        <div className="flex flex-col md:flex-row mb-10">
          {/* Profile Picture */}
          <div className="flex justify-items-end md:justify-start md:w-1/3 mb-6 md:mb-0 relative">
            <div className="w-24 h-24 md:w-36 md:h-36 rounded-full overflow-hidden border border-gray-300 mx-auto">
              <img
                src={user.avatar ? `http://localhost:3000/${user.avatar}` : "/placeholder.svg?height=144&width=144"}
                alt="Profile picture"
                className="w-full h-full object-cover"
              />
            </div>
          </div>

          {/* Profile Info */}
          <div className="md:w-2/3">
            {/* Username and Buttons */}
            <div className="flex flex-col sm:flex-row items-center sm:items-start mb-4">
              <h2 className="text-xl font-normal mb-4 sm:mb-0 sm:mr-4">{user.name}</h2>
              <p className="text-sm text-gray-500 h-full mt-1">@{user.email.split("@")[0]}</p>
            </div>

            {isOwnProfile && (
              <div className="flex space-x-2">
                <Link
                  to="/edit-profile"
                  className="bg-gray-100 px-4 py-1.5 rounded-md text-sm font-medium hover:bg-gray-200 transition"
                >
                  Edit profile
                </Link>
              </div>
            )}

            {/* Stats */}
            <div className="flex justify-center sm:justify-start space-x-8 mb-4 mt-2">
              <div>
                <span className="font-semibold">{postsCount}</span> posts
              </div>
              <div>
                <span className="font-semibold">0</span> followers
              </div>
              <div>
                <span className="font-semibold">0</span> following
              </div>
            </div>

            {/* Bio */}
            <div className="text-sm">
              {user.bio && <p>{user.bio}</p>}
              {user.website && (
                <p className="text-blue-900">
                  <a href={user.website} target="_blank" rel="noopener noreferrer" className="flex items-center">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-3 w-3 mr-1"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth="2"
                        d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1"
                      />
                    </svg>
                    {user.website}
                  </a>
                </p>
              )}
            </div>
          </div>
        </div>

        <section>
          <h3 className="font-semibold text-lg mb-4">Posts</h3>
          {/* Photo Grid */}
          {posts.length > 0 ? (
            <div className="grid grid-cols-3 gap-1">
              {posts.map((post) => (
                <Link key={post._id} to={`/post/${post._id}`}>
                  <div className="relative">
                    <img
                      src={post.image ? `http://localhost:3000/${post.image}` : "/placeholder.svg?height=300&width=300"}
                      alt="Post"
                      className="w-full grid-image"
                    />
                  </div>
                </Link>
              ))}
            </div>
          ) : (
            <div className="text-center py-8">
              <h4 className="text-lg font-semibold mb-2">No posts yet</h4>
              <p className="text-gray-500">
                {isOwnProfile ? "Share your first photo!" : "This user hasn't posted anything yet."}
              </p>
              {isOwnProfile && (
                <Link
                  to="/create-post"
                  className="inline-block mt-4 bg-blue-500 text-white px-6 py-2 rounded-md font-semibold hover:bg-blue-600 transition"
                >
                  Create your first post
                </Link>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  )
}

export default Profile
