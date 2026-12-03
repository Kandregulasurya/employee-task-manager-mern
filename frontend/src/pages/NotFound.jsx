import { Link } from "react-router-dom";
import { FiArrowLeft, FiCompass } from "react-icons/fi";
import "../styles/login.css";

const NotFound = () => (
  <main id="main-content" className="auth-page">
    <div className="auth-shell" style={{ maxWidth: 460, minHeight: "auto" }}>
      <section className="auth-card" style={{ textAlign: "center" }}>
        <div className="empty-state-icon" style={{ margin: "0 auto 16px" }}>
          <FiCompass />
        </div>
        <h2 style={{ fontSize: 44, lineHeight: 1, marginBottom: 8 }}>404</h2>
        <p style={{ color: "var(--text-muted)", marginBottom: 22 }}>
          We couldn't find the page you're looking for. It may have moved or
          never existed.
        </p>
        <Link to="/" className="btn">
          <FiArrowLeft aria-hidden="true" /> Back to sign in
        </Link>
      </section>
    </div>
  </main>
);

export default NotFound;
