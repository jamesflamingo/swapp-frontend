
import { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import apiFetch from "../services/api";
import { AuthContext } from "../context/AuthContext";
import "../styles/Auth.css";

function Login() {
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });

  const [error, setError] = useState("");

  const { login } = useContext(AuthContext);
  const navigate = useNavigate();

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");

    try {
      const data = await apiFetch("/auth/login", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      login(data.user, data.token);
      navigate("/");
    } catch (error) {
      setError(error.message);
    }
  };

  return (
    <main className="auth-page">
      <section className="auth-card">
        <div className="auth-heading">
          <p className="auth-eyebrow">WELCOME BACK</p>
          <h1>Welcome back to SWAPP.</h1>
          <p className="auth-description">
            Your community is waiting for you.
          </p>
        </div>

        <form className="auth-form" onSubmit={handleSubmit}>
          <div className="auth-field">
            <label htmlFor="email">Email address</label>
            <input
              id="email"
              name="email"
              type="email"
              placeholder="Enter your email"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          <div className="auth-field">
            <label htmlFor="password">Password</label>
            <input
              id="password"
              name="password"
              type="password"
              placeholder="Enter your password"
              value={formData.password}
              onChange={handleChange}
              required
            />
          </div>

          {error && <p className="auth-feedback error">{error}</p>}

          <button className="auth-submit" type="submit">
            Log in
          </button>
        </form>

        <div className="auth-footer">
          <span>SWAPP · A community without currency</span>
        </div>
      </section>
    </main>
  );
}

export default Login;
