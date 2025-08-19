
import { Link } from "react-router-dom"

const AuthModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-8 max-w-md w-full mx-4">
        <div className="text-center">
          <div className="mb-6">
            <img src="/logo-2.png" alt="PhotoBooth" className="h-12 mx-auto mb-4" />
            <h2 className="text-xl font-semibold mb-2">Join Photo Booth</h2>
            <p className="text-gray-600">Sign up to see photos and videos from your friends.</p>
          </div>

          <div className="space-y-3">
            <Link
              to="/register"
              className="block w-full bg-blue-500 text-white py-2 px-4 rounded-md font-semibold hover:bg-blue-600 transition"
              onClick={onClose}
            >
              Sign up
            </Link>
            <Link
              to="/login"
              className="block w-full border border-gray-300 text-gray-700 py-2 px-4 rounded-md font-semibold hover:bg-gray-50 transition"
              onClick={onClose}
            >
              Log in
            </Link>
          </div>

          <button onClick={onClose} className="mt-4 text-gray-500 text-sm hover:text-gray-700">
            Continue browsing
          </button>
        </div>
      </div>
    </div>
  )
}

export default AuthModal
