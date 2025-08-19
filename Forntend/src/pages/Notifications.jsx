import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../contexts/AuthContext";
import { api } from "../services/api";

const Notifications = () => {
  const { isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (isAuthenticated) {
      fetchNotifications();
    }
  }, [isAuthenticated]);

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const response = await api.get("/notifications");
      const notificationsData = response.data;

      // Fetch post data for each notification that has a postId
      const notificationsWithPostData = await Promise.all(
        notificationsData.map(async (notification) => {
          if (notification.postId) {
            try {
              const postResponse = await api.get(
                `/posts/${notification.postId}`
              );
              return {
                ...notification,
                post: postResponse.data,
              };
            } catch (error) {
              console.error(
                `Failed to fetch post ${notification.postId}:`,
                error
              );
              return notification;
            }
          }
          return notification;
        })
      );

      setNotifications(notificationsWithPostData);
    } catch (error) {
      console.error("Failed to fetch notifications:", error);
      setError("Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      await api.patch(`/notifications/${notificationId}/read`);
      setNotifications((prev) =>
        prev.map((notif) =>
          notif._id === notificationId ? { ...notif, isRead: true } : notif
        )
      );
    } catch (error) {
      console.error("Failed to mark notification as read:", error);
    }
  };

  const formatTimeAgo = (dateString) => {
    const now = new Date();
    const notifDate = new Date(dateString);
    const diffInMinutes = Math.floor((now - notifDate) / (1000 * 60));

    if (diffInMinutes < 1) return "now";
    if (diffInMinutes < 60) return `${diffInMinutes}m`;
    if (diffInMinutes < 1440) return `${Math.floor(diffInMinutes / 60)}h`;
    if (diffInMinutes < 10080) return `${Math.floor(diffInMinutes / 1440)}d`;
    return `${Math.floor(diffInMinutes / 10080)}w`;
  };

  const groupNotificationsByDate = (notifications) => {
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const yesterday = new Date(today.getTime() - 24 * 60 * 60 * 1000);
    const thisWeek = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    const groups = {
      today: [],
      yesterday: [],
      thisWeek: [],
      older: [],
    };

    notifications.forEach((notification) => {
      const notifDate = new Date(notification.createdAt);
      const notifDay = new Date(
        notifDate.getFullYear(),
        notifDate.getMonth(),
        notifDate.getDate()
      );

      if (notifDay.getTime() === today.getTime()) {
        groups.today.push(notification);
      } else if (notifDay.getTime() === yesterday.getTime()) {
        groups.yesterday.push(notification);
      } else if (notifDate >= thisWeek) {
        groups.thisWeek.push(notification);
      } else {
        groups.older.push(notification);
      }
    });

    return groups;
  };

  const getNotificationText = (notification) => {
    switch (notification.type) {
      case "like":
        return "liked your photo.";
      case "comment":
        return "commented on your photo.";
      case "poke":
        return "poked you.";
      default:
        return "interacted with your content.";
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <h2 className="text-xl font-semibold mb-2">Login Required</h2>
          <p className="text-gray-500 mb-4">
            Please login to view your notifications
          </p>
          <Link
            to="/login"
            className="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600 transition"
          >
            Login
          </Link>
        </div>
      </div>
    );
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  const groupedNotifications = groupNotificationsByDate(notifications);

  return (
    <div className="notifications-container">
      {/* Header */}
      <header className="sticky top-0 bg-white z-10">
        <div className="flex items-center justify-between p-4">
          <h1 className="text-lg font-semibold">Notifications</h1>
        </div>
      </header>

      {/* Notifications List */}
      <div className="notifications-list">
        {error && <div className="p-4 bg-red-100 text-red-700">{error}</div>}

        {notifications.length === 0 ? (
          <div className="text-center py-8">
            <h2 className="text-xl font-semibold mb-2">No notifications yet</h2>
            <p className="text-gray-500">
              When someone likes or comments on your posts, you'll see it here.
            </p>
          </div>
        ) : (
          <>
            {/* Today Section */}
            {groupedNotifications.today.length > 0 && (
              <>
                <div className="px-4 py-3 border-b border-gray-100">
                  <h2 className="text-base font-semibold">Today</h2>
                </div>
                {groupedNotifications.today.map((notification) => (
                  <Link
                    key={notification._id}
                    to={
                      notification.postId ? `/post/${notification.postId}` : "#"
                    }
                    onClick={() =>
                      !notification.isRead && markAsRead(notification._id)
                    }
                    className="notification-item flex items-center p-4 border-b border-gray-100 block"
                  >
                    <div className="relative">
                      <div className="w-11 h-11 rounded-full overflow-hidden mr-3">
                        <img
                          src={
                            notification.fromUser?.avatar
                              ? `http://localhost:3000/${notification.fromUser.avatar}`
                              : "/placeholder.svg?height=44&width=44"
                          }
                          alt="User avatar"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {!notification.isRead && (
                        <div className="notification-dot absolute top-0 right-2"></div>
                      )}
                    </div>
                    <div className="flex-1 mr-3">
                      <p className="text-sm">
                        <span className="font-semibold">
                          {notification.fromUser?.name || "Someone"}
                        </span>{" "}
                        {getNotificationText(notification)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatTimeAgo(notification.createdAt)}
                      </p>
                    </div>
                    {notification.postId && notification.post && (
                      <div className="w-11 h-11 rounded overflow-hidden">
                        <img
                          src={`http://localhost:3000/${notification.post.image}`}
                          alt="Post"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src =
                              "/placeholder.svg?height=44&width=44";
                          }}
                        />
                      </div>
                    )}
                  </Link>
                ))}
              </>
            )}

            {/* Yesterday Section */}
            {groupedNotifications.yesterday.length > 0 && (
              <>
                <div className="px-4 py-3 border-b border-gray-100">
                  <h2 className="text-base font-semibold">Yesterday</h2>
                </div>
                {groupedNotifications.yesterday.map((notification) => (
                  <Link
                    key={notification._id}
                    to={
                      notification.postId ? `/post/${notification.postId}` : "#"
                    }
                    onClick={() =>
                      !notification.isRead && markAsRead(notification._id)
                    }
                    className="notification-item flex items-center p-4 border-b border-gray-100 block"
                  >
                    <div className="relative">
                      <div className="w-11 h-11 rounded-full overflow-hidden mr-3">
                        <img
                          src={
                            notification.fromUser?.avatar
                              ? `http://localhost:3000/${notification.fromUser.avatar}`
                              : "/placeholder.svg?height=44&width=44"
                          }
                          alt="User avatar"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {!notification.isRead && (
                        <div className="notification-dot absolute top-0 right-2"></div>
                      )}
                    </div>
                    <div className="flex-1 mr-3">
                      <p className="text-sm">
                        <span className="font-semibold">
                          {notification.fromUser?.name || "Someone"}
                        </span>{" "}
                        {getNotificationText(notification)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatTimeAgo(notification.createdAt)}
                      </p>
                    </div>
                    {notification.postId && notification.post && (
                      <div className="w-11 h-11 rounded overflow-hidden">
                        <img
                          src={`http://localhost:3000/${notification.post.image}`}
                          alt="Post"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src =
                              "/placeholder.svg?height=44&width=44";
                          }}
                        />
                      </div>
                    )}
                  </Link>
                ))}
              </>
            )}

            {/* This Week Section */}
            {groupedNotifications.thisWeek.length > 0 && (
              <>
                <div className="px-4 py-3 border-b border-gray-100">
                  <h2 className="text-base font-semibold">This Week</h2>
                </div>
                {groupedNotifications.thisWeek.map((notification) => (
                  <Link
                    key={notification._id}
                    to={
                      notification.postId ? `/post/${notification.postId}` : "#"
                    }
                    onClick={() =>
                      !notification.isRead && markAsRead(notification._id)
                    }
                    className="notification-item flex items-center p-4 border-b border-gray-100 block"
                  >
                    <div className="relative">
                      <div className="w-11 h-11 rounded-full overflow-hidden mr-3">
                        <img
                          src={
                            notification.fromUser?.avatar
                              ? `http://localhost:3000/${notification.fromUser.avatar}`
                              : "/placeholder.svg?height=44&width=44"
                          }
                          alt="User avatar"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {!notification.isRead && (
                        <div className="notification-dot absolute top-0 right-2"></div>
                      )}
                    </div>
                    <div className="flex-1 mr-3">
                      <p className="text-sm">
                        <span className="font-semibold">
                          {notification.fromUser?.name || "Someone"}
                        </span>{" "}
                        {getNotificationText(notification)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatTimeAgo(notification.createdAt)}
                      </p>
                    </div>
                    {notification.postId && notification.post && (
                      <div className="w-11 h-11 rounded overflow-hidden">
                        <img
                          src={`http://localhost:3000/${notification.post.image}`}
                          alt="Post"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src =
                              "/placeholder.svg?height=44&width=44";
                          }}
                        />
                      </div>
                    )}
                  </Link>
                ))}
              </>
            )}

            {/* Older Section */}
            {groupedNotifications.older.length > 0 && (
              <>
                <div className="px-4 py-3 border-b border-gray-100">
                  <h2 className="text-base font-semibold">Earlier</h2>
                </div>
                {groupedNotifications.older.map((notification) => (
                  <Link
                    key={notification._id}
                    to={
                      notification.postId ? `/post/${notification.postId}` : "#"
                    }
                    onClick={() =>
                      !notification.isRead && markAsRead(notification._id)
                    }
                    className="notification-item flex items-center p-4 border-b border-gray-100 block"
                  >
                    <div className="relative">
                      <div className="w-11 h-11 rounded-full overflow-hidden mr-3">
                        <img
                          src={
                            notification.fromUser?.avatar
                              ? `http://localhost:3000/${notification.fromUser.avatar}`
                              : "/placeholder.svg?height=44&width=44"
                          }
                          alt="User avatar"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {!notification.isRead && (
                        <div className="notification-dot absolute top-0 right-2"></div>
                      )}
                    </div>
                    <div className="flex-1 mr-3">
                      <p className="text-sm">
                        <span className="font-semibold">
                          {notification.fromUser?.name || "Someone"}
                        </span>{" "}
                        {getNotificationText(notification)}
                      </p>
                      <p className="text-xs text-gray-500 mt-1">
                        {formatTimeAgo(notification.createdAt)}
                      </p>
                    </div>
                    {notification.postId && notification.post && (
                      <div className="w-11 h-11 rounded overflow-hidden">
                        <img
                          src={`http://localhost:3000/${notification.post.image}`}
                          alt="Post"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.src =
                              "/placeholder.svg?height=44&width=44";
                          }}
                        />
                      </div>
                    )}
                  </Link>
                ))}
              </>
            )}
          </>
        )}

        {/* Padding at bottom for scroll */}
        <div className="h-20"></div>
      </div>
    </div>
  );
};

export default Notifications;
