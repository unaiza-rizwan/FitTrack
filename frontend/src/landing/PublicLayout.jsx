import { Outlet } from "react-router-dom";
import Navbar from "./Navbar.jsx";
import Footer from "./Footer.jsx";
import "./landing.css";

/** Marketing pages (landing, features, programs, about). Everything is scoped under .lp so it cannot affect the app. */
export default function PublicLayout({ children }) {
  return (
    <div className="lp">
      <Navbar />
      <main className="page-fade">{children ?? <Outlet />}</main>
      <Footer />
    </div>
  );
}
