
import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import apiFetch from "../services/api";
import "../styles/Profile.css";

function Profile() {
  const { user } = useContext(AuthContext);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const handleVerify = async () => {
    setMessage("");
    setError("");

    try {
      const data = await apiFetch("/auth/verify");
      setMessage(data.message || "Your session is active.");
    } catch (error) {
      setError(error.message);
    }
  };

  const getInitials = (name) => {
    if (!name) return "SW";

    return name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  };

  return (
    <main className="profile-page">
      <section className="profile-header">
        <p className="profile-eyebrow">Your account</p>
        <h1>Your profile</h1>
        <p>
          Manage your personal information and your SWAPP account.
        </p>
      </section>

      {user && (
        <section className="profile-card">
          <div className="profile-user-header">
            <div className="profile-avatar">
              {getInitials(user.name)}
            </div>

            <div className="profile-user-heading">
              <h2>{user.name}</h2>
              <p>SWAPP community member</p>
            </div>

            <span className="profile-member-badge">Member</span>
          </div>

          <div className="profile-divider"></div>

          <div className="profile-information">
            <div className="profile-section-heading">
              <h3>Personal information</h3>
              <p>Your account details</p>
            </div>

            <div className="profile-info-field">
              <span>Name</span>
              <p>{user.name}</p>
            </div>

            <div className="profile-info-field">
              <span>Email address</span>
              <p>{user.email}</p>
            </div>
          </div>

          <div className="profile-divider"></div>

          <div className="profile-security">
            <div>
              <h3>Account security</h3>
              <p>Check that your session is active.</p>
            </div>

            <button
              type="button"
              className="profile-verify-button"
              onClick={handleVerify}
            >
              Verify my session
            </button>
          </div>

          {message && (
            <p className="profile-feedback success" role="status">
              {message}
            </p>
          )}

          {error && (
            <p className="profile-feedback error" role="alert">
              {error}
            </p>
          )}
        </section>
      )}
    </main>
  );
}

export default Profile;
