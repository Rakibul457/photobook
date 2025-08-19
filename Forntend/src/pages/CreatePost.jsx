import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { api } from "../services/api";

const CreatePost = () => {
  const { user } = useAuth();
  const { success, error: showError } = useToast();
  const navigate = useNavigate();
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [caption, setCaption] = useState("");
  const [loading, setLoading] = useState(false);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith("image/")) {
        showError("Please select a valid image file");
        return;
      }

      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        showError("Image size should be less than 10MB");
        return;
      }

      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!imageFile) {
      showError("Please select an image to share");
      return;
    }

    if (!caption.trim()) {
      showError("Please add a caption to your post");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      formData.append("image", imageFile);
      formData.append("caption", caption.trim());

      await api.post("/posts", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });

      success("🎉 Post created successfully! Your photo is now live!");
      // Show success message and redirect
      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (error) {
      console.error("Create post error:", error);
      showError(error.response?.data?.message || "Failed to create post. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Header */}
      <header className="h-14 border-b flex items-center justify-between px-4">
        <button onClick={() => navigate("/")} className="p-1 hover:bg-gray-100 rounded-full transition-colors">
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
              d="M10 19l-7-7m0 0l7-7m-7 7h18"
            />
          </svg>
        </button>
        <h1 className="text-base font-semibold">Create new post</h1>
        <button
          onClick={handleSubmit}
          disabled={loading || !imageFile || !caption.trim()}
          className="text-blue-500 font-semibold disabled:text-gray-400 hover:text-blue-600 transition-colors"
        >
          {loading ? "Posting..." : "Post"}
        </button>
      </header>

      {/* Main Content */}
      <div className="upload-container flex flex-col md:flex-row">
        {/* Left Side - Image Preview */}
        <div className="w-full md:w-1/2 bg-gray-100 flex items-center justify-center relative">
          {imagePreview ? (
            <>
              <img
                src={imagePreview || "/placeholder.svg"}
                alt="Upload preview"
                className="image-preview max-w-full max-h-full object-contain"
              />
              {/* Tag People Button */}
              <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                <button 
                  type="button"
                  onClick={(e) => e.preventDefault()}
                  className="bg-black bg-opacity-75 text-white text-sm py-1 px-3 rounded-md hover:bg-opacity-90 transition-all"
                >
                  Click photo to tag people
                </button>
              </div>
            </>
          ) : (
            <div className="text-center">
              <svg
                className="mx-auto h-12 w-12 text-gray-400"
                stroke="currentColor"
                fill="none"
                viewBox="0 0 48 48"
              >
                <path
                  d="M28 8H12a4 4 0 00-4 4v20m32-12v8m0 0v8a4 4 0 01-4 4H12a4 4 0 01-4-4v-4m32-4l-3.172-3.172a4 4 0 00-5.656 0L28 28M8 32l9.172-9.172a4 4 0 015.656 0L28 28m0 0l4 4m4-24h8m-4-4v8m-12 4h.02"
                  strokeWidth="2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
              <p className="mt-2 text-sm text-gray-600">
                Select a photo to share
              </p>
              <label className="mt-4 inline-block btn-primary cursor-pointer">
                Choose File
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
              </label>
            </div>
          )}
        </div>

        {/* Right Side - Post Details */}
        <div className="w-full md:w-1/2 bg-white flex flex-col">
          {/* User Info */}
          <div className="flex items-center p-4 border-b">
            <div className="w-8 h-8 rounded-full overflow-hidden bg-gray-300">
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
            <span className="ml-3 font-semibold text-sm">
              {user?.name || "User"}
            </span>
          </div>

          {/* Caption Section */}
          <div className="p-4 border-b flex-grow">
            <div className="mb-2">
              <p className="font-medium text-base mb-2">Caption Section</p>
              <textarea
                className="w-full caption-input border-0 outline-none text-sm resize-none min-h-[100px]"
                placeholder="Write a caption..."
                value={caption}
                onChange={(e) => setCaption(e.target.value)}
                maxLength={2200}
              />
            </div>

            {/* Character Count */}
            <div className="flex justify-between items-center">
              <button 
                type="button"
                onClick={(e) => e.preventDefault()}
                className="text-gray-400 hover:text-gray-600 transition-colors"
              >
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
                    d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </button>
              <span className="text-gray-400 text-xs">
                {caption.length}/2,200
              </span>
            </div>
          </div>

          {/* Additional Options */}
          <div className="flex flex-col">
            {/* Add Location */}
            <button 
              type="button"
              onClick={(e) => e.preventDefault()}
              className="flex items-center justify-between p-4 border-b hover:bg-gray-50 transition-colors"
            >
              <span className="text-base text-gray-600">Add location</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"
                />
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"
                />
              </svg>
            </button>

            {/* Add Collaborators */}
            <button 
              type="button"
              onClick={(e) => e.preventDefault()}
              className="flex items-center justify-between p-4 border-b hover:bg-gray-50 transition-colors"
            >
              <span className="text-base text-gray-600">Add collaborators</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"
                />
              </svg>
            </button>

            {/* Accessibility */}
            <button 
              type="button"
              onClick={(e) => e.preventDefault()}
              className="flex items-center justify-between p-4 border-b hover:bg-gray-50 transition-colors"
            >
              <span className="text-base text-gray-600">Accessibility</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>

            {/* Advanced Settings */}
            <button 
              type="button"
              onClick={(e) => e.preventDefault()}
              className="flex items-center justify-between p-4 border-b hover:bg-gray-50 transition-colors"
            >
              <span className="text-base text-gray-600">Advanced settings</span>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </button>
          </div>
        </div>
      </div>
    </>
  );
};

export default CreatePost;
