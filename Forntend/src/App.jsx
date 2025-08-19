import { BrowserRouter as Router, Routes, Route } from "react-router-dom"
import Layout from "./components/Layout"
import Home from "./pages/Home"
import Login from "./pages/Login"
import Register from "./pages/Register"
import Profile from "./pages/Profile"
import EditProfile from "./pages/EditProfile"
import CreatePost from "./pages/CreatePost"
import PostDetails from "./pages/PostDetails"
import Notifications from "./pages/Notifications"
import ProtectedRoute from "./components/ProtectedRoute"

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route
          path="/"
          element={
            <Layout>
              <Home />
            </Layout>
          }
        />
        <Route
          path="/profile/:userId?"
          element={
            <Layout>
              <Profile />
            </Layout>
          }
        />
        <Route
          path="/edit-profile"
          element={
            <Layout>
              <ProtectedRoute>
                <EditProfile />
              </ProtectedRoute>
            </Layout>
          }
        />
        <Route
          path="/create-post"
          element={
            <Layout>
              <ProtectedRoute>
                <CreatePost />
              </ProtectedRoute>
            </Layout>
          }
        />
        <Route
          path="/post/:postId"
          element={
            <Layout>
              <PostDetails />
            </Layout>
          }
        />
        <Route
          path="/notifications"
          element={
            <Layout>
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            </Layout>
          }
        />
      </Routes>
    </Router>
  )
}

export default App
