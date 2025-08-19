import { useLocation } from "react-router-dom"
import Sidebar from "./Sidebar"
import Toast from "./Toast"

const Layout = ({ children }) => {
  const location = useLocation()
  const hideSidebar = ["/login", "/register"].includes(location.pathname)

  return (
    <div className="min-h-screen bg-white">
      {!hideSidebar && <Sidebar />}
      <main className={hideSidebar ? "" : "main-container"}>{children}</main>
      <Toast />
    </div>
  )
}

export default Layout
