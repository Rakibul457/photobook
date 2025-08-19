import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { useToast } from "../contexts/ToastContext";
import { api } from "../services/api";

const EditProfile = () => {
  const navigate = useNavigate();
  const { user, refreshAccessToken } = useAuth();
  const { success, error: showError } = useToast();
  const [formData, setFormData] = useState({
    name: "",
    bio: "",
    website: "",
    gender: "",
  });
  const [passwordData, setPasswordData] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [showPasswords, setShowPasswords] = useState({
    current: false,
    new: false,
    confirm: false,
  });
  const [loading, setLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [avatarFile, setAvatarFile] = useState(null);
  const [avatarPreview, setAvatarPreview] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        name: user.name || "",
        bio: user.bio || "",
        website: user.website || "",
        gender: user.gender || "",
      });
      setAvatarPreview(
        user.avatar ? `http://localhost:3000/${user.avatar}` : ""
      );
    }
  }, [user]);

  const getPasswordStrength = (password) => {
    if (password.length === 0) return 0;
    if (password.length < 6) return 1;
    if (password.length < 8) return 2;
    if (password.length >= 8 && /(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/.test(password))
      return 4;
    return 3;
  };

  const getPasswordStrengthColor = (strength) => {
    switch (strength) {
      case 1:
        return "bg-red-500";
      case 2:
        return "bg-orange-500";
      case 3:
        return "bg-yellow-500";
      case 4:
        return "bg-green-500";
      default:
        return "bg-gray-300";
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handlePasswordChange = (e) => {
    setPasswordData({
      ...passwordData,
      [e.target.name]: e.target.value,
    });
  };

  const handleAvatarChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setAvatarFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setAvatarPreview(reader.result);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      // Update profile info
      await api.patch("/users/me", formData);

      // Update avatar if selected
      if (avatarFile) {
        const avatarFormData = new FormData();
        avatarFormData.append("avatar", avatarFile);
        await api.patch("/users/me/avatar", avatarFormData, {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        });
      }

      success("Profile updated successfully! Redirecting to home...");
      // Refresh user data
      await refreshAccessToken();
      
      // Navigate to home page after a short delay
      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (error) {
      showError(error.response?.data?.message || "Failed to update profile");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setPasswordLoading(true);

    if (passwordData.newPassword !== passwordData.confirmPassword) {
      showError("Passwords do not match");
      setPasswordLoading(false);
      return;
    }

    if (passwordData.newPassword.length < 6) {
      showError("Password must be at least 6 characters long");
      setPasswordLoading(false);
      return;
    }

    try {
      await api.patch("/users/me/password", {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });

      success("Password changed successfully!");
      setPasswordData({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (error) {
      showError(error.response?.data?.message || "Failed to change password");
    } finally {
      setPasswordLoading(false);
    }
  };

  const passwordStrength = getPasswordStrength(passwordData.newPassword);

  return (
    <div className="edit-container">
      <h1 className="text-2xl font-bold mb-8">Edit profile</h1>

      {/* Profile Picture Section */}
      <div className="flex bg-white rounded items-center mb-8">
        <div className="w-16 h-16 rounded-full overflow-hidden mr-4">
          <img
            src={avatarPreview || "/placeholder.svg?height=64&width=64"}
            alt={user?.name}
            className="w-full h-full object-cover"
          />
        </div>
        <div>
          <h2 className="font-semibold text-base">{user?.name}</h2>
          <p className="text-gray-500">@{user?.email?.split("@")[0]}</p>
        </div>
        <label className="ml-auto btn-primary cursor-pointer">
          Change photo
          <input
            type="file"
            accept="image/*"
            onChange={handleAvatarChange}
            className="hidden"
          />
        </label>
      </div>

      <form id="profile-form" onSubmit={handleSubmit}>
        {/* Website Section */}
        <div className="mb-8">
          <label className="block mb-2 font-medium">Website</label>
          <input
            type="url"
            name="website"
            className="form-input mb-2 w-full"
            value={formData.website}
            onChange={handleChange}
            placeholder="https://example.com"
          />
          <p className="text-gray-500 text-xs">
            Editing your links is only available on mobile. Visit the PhotoBooth
            app and edit your profile to change the websites in your bio.
          </p>
        </div>

        {/* Bio Section */}
        <div className="mb-8">
          <label className="block mb-2 font-medium">Bio</label>
          <textarea
            name="bio"
            className="form-input resize-none h-24 mb-1 w-full"
            value={formData.bio}
            onChange={handleChange}
            maxLength={150}
            placeholder="Tell us about yourself..."
          />
          <div className="flex justify-end">
            <span className="text-gray-500 text-xs">
              {formData.bio.length} / 150
            </span>
          </div>
        </div>

        {/* Gender Section */}
        <div className="mb-8">
          <label className="block mb-2 font-medium">Gender</label>
          <div className="relative">
            <select
              name="gender"
              className="form-input appearance-none pr-8 w-full"
              value={formData.gender}
              onChange={handleChange}
            >
              <option value="">Select gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Prefer not to say</option>
              <option value="custom">Custom</option>
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
              <svg
                className="w-4 h-4 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M19 9l-7 7-7-7"
                ></path>
              </svg>
            </div>
          </div>
          <p className="text-gray-500 text-xs mt-2">
            This won't be part of your public profile.
          </p>
        </div>
      </form>

      {/* Password Change Section */}
      <div className="mb-8">
        <h2 className="font-medium text-lg mb-4">Change Password</h2>

        <form onSubmit={handlePasswordSubmit}>
          {/* Current Password */}
          <div className="mb-4">
            <label className="block mb-2 text-sm">Current Password</label>
            <div className="relative">
              <input
                type={showPasswords.current ? "text" : "password"}
                name="currentPassword"
                className="form-input pr-10 w-full"
                placeholder="Enter your current password"
                value={passwordData.currentPassword}
                onChange={handlePasswordChange}
                required
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 text-sm hover:text-gray-700 transition-colors"
                onClick={() =>
                  setShowPasswords({
                    ...showPasswords,
                    current: !showPasswords.current,
                  })
                }
              >
                {showPasswords.current ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* New Password */}
          <div className="mb-4">
            <label className="block mb-2 text-sm">New Password</label>
            <div className="relative">
              <input
                type={showPasswords.new ? "text" : "password"}
                name="newPassword"
                className="form-input pr-10 mb-1 w-full"
                placeholder="Enter new password"
                value={passwordData.newPassword}
                onChange={handlePasswordChange}
                required
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 text-sm hover:text-gray-700 transition-colors"
                onClick={() =>
                  setShowPasswords({
                    ...showPasswords,
                    new: !showPasswords.new,
                  })
                }
              >
                {showPasswords.new ? "Hide" : "Show"}
              </button>
            </div>

            {/* Password Strength Indicator */}
            <div className="flex w-full h-1 mb-1">
              {[1, 2, 3, 4].map((level) => (
                <div
                  key={level}
                  className={`password-strength w-1/4 ${
                    passwordStrength >= level
                      ? getPasswordStrengthColor(passwordStrength)
                      : "bg-gray-300"
                  }`}
                />
              ))}
            </div>
            <p className="text-xs text-gray-500 mb-3">
              For a strong password, use at least 8 characters with a mix of
              letters, numbers, and symbols.
            </p>
          </div>

          {/* Confirm New Password */}
          <div className="mb-4">
            <label className="block mb-2 text-sm">Confirm New Password</label>
            <div className="relative">
              <input
                type={showPasswords.confirm ? "text" : "password"}
                name="confirmPassword"
                className="form-input pr-10 w-full"
                placeholder="Confirm new password"
                value={passwordData.confirmPassword}
                onChange={handlePasswordChange}
                required
              />
              <button
                type="button"
                className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-500 text-sm hover:text-gray-700 transition-colors"
                onClick={() =>
                  setShowPasswords({
                    ...showPasswords,
                    confirm: !showPasswords.confirm,
                  })
                }
              >
                {showPasswords.confirm ? "Hide" : "Show"}
              </button>
            </div>
          </div>

          {/* Password Change Button */}
          <button
            type="submit"
            className="btn-primary"
            disabled={passwordLoading}
          >
            {passwordLoading ? "Changing Password..." : "Change Password"}
          </button>

          <div className="mt-4 pt-4 border-t border-gray-200">
            <p className="text-xs text-gray-500">
              After changing your password, you'll be logged out of all devices
              except the ones you're using now.
            </p>
          </div>
        </form>
      </div>

      {/* Privacy Note */}
      <div className="mb-6">
        <p className="text-gray-500 text-sm">
          Certain profile info, like your name, bio and links, is visible to
          everyone.{" "}
          <a href="#" className="text-blue-500 hover:text-blue-600 transition-colors">
            See what profile info is visible
          </a>
        </p>
      </div>

      {/* Submit Button - moved to bottom */}
      <div className="flex justify-end mb-6">
        <button
          type="submit"
          form="profile-form"
          className="btn-primary"
          disabled={loading}
        >
          {loading ? "Submitting..." : "Submit"}
        </button>
      </div>
    </div>
  );
};

export default EditProfile;
