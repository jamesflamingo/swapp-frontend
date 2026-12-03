
import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import apiFetch from "../services/api";
import "../styles/PublicProfile.css";

function PublicProfile() {
  const { userId } = useParams();

  const [profile, setProfile] = useState(null);
  const [items, setItems] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiFetch(`/api/users/${userId}`);

        setProfile(data.user);
        setItems(data.items || []);
        setServices(data.services || []);
      } catch (error) {
        setError(error.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [userId]);

  if (loading) {
    return <p className="public-profile-status">Loading profile...</p>;
  }

  if (error || !profile) {
    return (
      <p className="public-profile-status public-profile-error">
        {error || "User not found"}
      </p>
    );
  }

  const getInitials = (name) =>
    name
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part[0].toUpperCase())
      .join("");

  const formatLabel = (value) =>
    value
      ? value
          .split("-")
          .map((word) => word[0].toUpperCase() + word.slice(1))
          .join(" ")
      : "";

  return (
    <main className="public-profile-page">
      <section className="public-profile-header">
        <p className="public-profile-eyebrow">SWAPP community</p>

        <div className="public-profile-card">
          <div className="public-profile-avatar">
            {profile.profileImageUrl ? (
              <img
                src={profile.profileImageUrl}
                alt={`${profile.name}'s profile`}
              />
            ) : (
              getInitials(profile.name)
            )}
          </div>

          <h1>{profile.name}</h1>

          <p className="public-profile-location">
            {profile.location || "Cádiz"}
          </p>

          <p className="public-profile-bio">
            {profile.bio || "This community member hasn't added a biography yet."}
          </p>
        </div>
      </section>

      <section className="public-profile-content">
        <div className="public-profile-section-heading">
          <p className="public-profile-eyebrow">Marketplace</p>
          <h2>Items shared</h2>
          <p>{items.length} items published</p>
        </div>

        {items.length === 0 ? (
          <p className="public-profile-empty">
            No items published yet.
          </p>
        ) : (
          <div className="public-profile-grid">
            {items.map((item) => (
              <article className="public-profile-item" key={item._id}>
                {item.imageUrl ? (
                  <img src={item.imageUrl} alt={item.title} />
                ) : (
                  <div className="public-profile-no-image">
                    No photo available
                  </div>
                )}

                <div className="public-profile-item-content">
                  <span className="public-profile-category">
                    {item.category}
                  </span>
                  <h3>{item.title}</h3>
                  <p>{item.description}</p>
                  <span className="public-profile-type">
                    {formatLabel(item.type)}
                  </span>
                </div>
              </article>
            ))}
          </div>
        )}

        <div className="public-profile-section-heading public-profile-services-heading">
          <p className="public-profile-eyebrow">Community skills</p>
          <h2>Services shared</h2>
          <p>{services.length} services published</p>
        </div>

        {services.length === 0 ? (
          <p className="public-profile-empty">
            No services published yet.
          </p>
        ) : (
          <div className="public-profile-grid">
            {services.map((service) => (
              <article className="public-profile-service" key={service._id}>
                <span className="public-profile-category">
                  {service.category}
                </span>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <span className="public-profile-type">
                  {formatLabel(service.type)}
                </span>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}

export default PublicProfile;
