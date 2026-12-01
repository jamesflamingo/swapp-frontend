
import { useContext, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import apiFetch from "../services/api";

function Profile() {
  const { user, logout } = useContext(AuthContext);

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

  return (
    <section className="profile-page">
      <h1>My Profile</h1>

      {user && (
        <div>
          <p><strong>Name:</strong> {user.name}</p>
          <p><strong>Email:</strong> {user.email}</p>
        </div>
      )}

      <button onClick={handleVerify}>Verify my session</button>

      {message && <p>{message}</p>}
      {error && <p>{error}</p>}
    </section>
  );
}

export default Profile;
