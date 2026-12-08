import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import apiFetch from "../services/api";
import { AuthContext } from "../context/AuthContext";
import Comments from "../components/Comments";
import "../styles/Services.css";
import "../styles/Comments.css";

function Services() {
  const { user } = useContext(AuthContext);

  const initialFormData = {
    title: "",
    description: "",
    category: "",
    type: "offer",
  };

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [editError, setEditError] = useState("");
  const [editingServiceId, setEditingServiceId] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [editImageFile, setEditImageFile] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState("");

  const [formData, setFormData] = useState(initialFormData);
  const [editData, setEditData] = useState(initialFormData);

  // Create image preview
  useEffect(() => {
    if (!imageFile) {
      setImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(imageFile);
    setImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [imageFile]);

  // Edit image preview
  useEffect(() => {
    if (!editImageFile) {
      setEditImagePreview("");
      return;
    }

    const previewUrl = URL.createObjectURL(editImageFile);
    setEditImagePreview(previewUrl);

    return () => URL.revokeObjectURL(previewUrl);
  }, [editImageFile]);

  const fetchServices = async () => {
    try {
      setError("");
      const data = await apiFetch("/api/services");
      setServices(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchServices();
  }, []);

  const validateImage = (file) => {
    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];
    const maxSize = 5 * 1024 * 1024;

    if (!allowedTypes.includes(file.type)) {
      return "Please choose a JPG, PNG or WebP image.";
    }

    if (file.size > maxSize) {
      return "The image must be smaller than 5 MB.";
    }

    return "";
  };

  const handleImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const validationError = validateImage(file);

    if (validationError) {
      setFormError(validationError);
      setImageFile(null);
      event.target.value = "";
      return;
    }

    setFormError("");
    setImageFile(file);
  };

  const handleEditImageChange = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const validationError = validateImage(file);

    if (validationError) {
      setEditError(validationError);
      setEditImageFile(null);
      event.target.value = "";
      return;
    }

    setEditError("");
    setEditImageFile(file);
  };

  const handleChange = (event) => {
    setFormData({
      ...formData,
      [event.target.name]: event.target.value,
    });
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    setFormMessage("");

    try {
      const payload = new FormData();

      Object.entries(formData).forEach(([key, value]) => {
        payload.append(key, value);
      });

      if (imageFile) {
        payload.append("image", imageFile);
      }

      await apiFetch("/api/services", {
        method: "POST",
        body: payload,
      });

      await fetchServices();

      setFormData(initialFormData);
      setImageFile(null);
      setShowCreateForm(false);
      setFormMessage("Service published successfully!");
    } catch (error) {
      setFormError(error.message);
    }
  };

  const handleDelete = async (serviceId) => {
    setDeleteError("");

    try {
      await apiFetch(`/api/services/${serviceId}`, {
        method: "DELETE",
      });

      setServices((previousServices) =>
        previousServices.filter(
          (service) => service._id !== serviceId
        )
      );
    } catch (error) {
      setDeleteError(error.message);
    }
  };

  const handleEditClick = (service) => {
    setEditingServiceId(service._id);
    setEditError("");
    setEditImageFile(null);

    setEditData({
      title: service.title,
      description: service.description,
      category: service.category,
      type: service.type,
    });
  };

  const handleEditChange = (event) => {
    setEditData({
      ...editData,
      [event.target.name]: event.target.value,
    });
  };

  const handleEditSubmit = async (event, serviceId) => {
    event.preventDefault();
    setEditError("");

    try {
      const payload = new FormData();

      Object.entries(editData).forEach(([key, value]) => {
        payload.append(key, value);
      });

      if (editImageFile) {
        payload.append("image", editImageFile);
      }

      await apiFetch(`/api/services/${serviceId}`, {
        method: "PUT",
        body: payload,
      });

      await fetchServices();
      setEditingServiceId(null);
      setEditImageFile(null);
    } catch (error) {
      setEditError(error.message);
    }
  };

  const handleCancelEdit = () => {
    setEditingServiceId(null);
    setEditImageFile(null);
    setEditError("");
  };

  const handleCreateButton = () => {
    setShowCreateForm((previous) => !previous);
    setFormError("");
    setFormMessage("");
  };

  const formatLabel = (value) => {
    if (!value) return "";

    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  const isServiceOwner = (service) => {
    const ownerId = service.owner?._id || service.owner;

    return user && String(ownerId) === String(user._id);
  };

  if (loading) {
    return <p className="services-status">Loading services...<br /><small>Waking up the server, this can take up to a minute on the first visit.</small></p>;
  }

  if (error) {
    return <p className="services-status services-error">{error}</p>;
  }

  return (
    <main className="services-page">
      <section className="services-hero">
        <div className="services-hero-content">
          <p className="services-eyebrow">Community skills</p>

          <h1>
            Share what
            <span> you know.</span>
          </h1>

          <p className="services-hero-description">
  Share your skills. Learn together.
</p>
        </div>
      </section>

      <section className="services-content">
        <div className="services-toolbar">
          <div className="services-toolbar-text">
            <p className="services-eyebrow">
              Skills and knowledge
            </p>

            <h2>Community services</h2>

            <p>
              {services.length}{" "}
              {services.length === 1
                ? "service available"
                : "services available"}
            </p>
          </div>

          {user && (
            <button
              type="button"
              className="add-service-button"
              onClick={handleCreateButton}
              aria-expanded={showCreateForm}
            >
              <span className="add-service-icon">+</span>
              {showCreateForm ? "Close form" : "Add new service"}
            </button>
          )}
        </div>

        {!user && (
          <p className="services-login-message">
            Log in to offer or request a service.
          </p>
        )}

        {showCreateForm && user && (
          <section className="service-form-container">
            <div className="service-form-heading">
              <div>
                <p className="services-eyebrow">
                  Share with the community
                </p>
                <h2>Publish a service</h2>
              </div>

              <button
                type="button"
                className="close-service-form"
                onClick={handleCreateButton}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form className="service-form" onSubmit={handleSubmit}>
              <div className="service-form-field">
                <label htmlFor="service-title">Title</label>
                <input
                  id="service-title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleChange}
                  placeholder="What skill can you share?"
                  required
                />
              </div>

              <div className="service-form-field">
                <label htmlFor="service-description">
                  Description
                </label>
                <textarea
                  id="service-description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Describe the service or help you need..."
                  required
                />
              </div>

              <div className="service-form-field">
                <label htmlFor="service-category">Category</label>
                <input
                  id="service-category"
                  name="category"
                  type="text"
                  value={formData.category}
                  onChange={handleChange}
                  placeholder="Education, repairs, arts..."
                  required
                />
              </div>

              <div className="service-form-field">
                <label htmlFor="service-type">
                  What would you like to do?
                </label>
                <select
                  id="service-type"
                  name="type"
                  value={formData.type}
                  onChange={handleChange}
                  required
                >
                  <option value="offer">Offer a service</option>
                  <option value="request">Request a service</option>
                </select>
              </div>

              <div className="service-form-field">
                <label htmlFor="service-image">Service photo</label>
                <input
                  id="service-image"
                  className="services-file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                />
                <p className="services-file-help">
                  JPG, PNG or WebP · Maximum 5 MB
                </p>

                {imagePreview && (
                  <div className="services-image-preview">
                    <img src={imagePreview} alt="Service preview" />
                    <button
                      type="button"
                      onClick={() => setImageFile(null)}
                      className="services-remove-image"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div className="service-form-actions">
                <button type="submit" className="add-service-button">
                  Publish service
                </button>

                <button
                  type="button"
                  className="service-cancel-button"
                  onClick={handleCreateButton}
                >
                  Cancel
                </button>
              </div>

              {formError && (
                <p className="service-feedback error" role="alert">
                  {formError}
                </p>
              )}
            </form>
          </section>
        )}

        {formMessage && (
          <p className="service-feedback success" role="status">
            {formMessage}
          </p>
        )}

        {deleteError && (
          <p className="service-feedback error" role="alert">
            {deleteError}
          </p>
        )}

        <section className="services-list-section">
          {services.length === 0 ? (
            <div className="services-empty">
              <h3>No services available yet</h3>
              <p>
                Be the first to share your skills with the community.
              </p>
            </div>
          ) : (
            <div className="services-grid">
              {services.map((service) => (
                <article key={service._id} className="service-card">
                  {editingServiceId === service._id ? (
                    <form
                      className="service-form edit-service-form"
                      onSubmit={(event) =>
                        handleEditSubmit(event, service._id)
                      }
                    >
                      <h3>Edit service</h3>

                      <div className="service-form-field">
                        <label htmlFor={`edit-title-${service._id}`}>
                          Title
                        </label>
                        <input
                          id={`edit-title-${service._id}`}
                          name="title"
                          value={editData.title}
                          onChange={handleEditChange}
                          required
                        />
                      </div>

                      <div className="service-form-field">
                        <label
                          htmlFor={`edit-description-${service._id}`}
                        >
                          Description
                        </label>
                        <textarea
                          id={`edit-description-${service._id}`}
                          name="description"
                          value={editData.description}
                          onChange={handleEditChange}
                          required
                        />
                      </div>

                      <div className="service-form-field">
                        <label htmlFor={`edit-category-${service._id}`}>
                          Category
                        </label>
                        <input
                          id={`edit-category-${service._id}`}
                          name="category"
                          value={editData.category}
                          onChange={handleEditChange}
                          required
                        />
                      </div>

                      <div className="service-form-field">
                        <label htmlFor={`edit-type-${service._id}`}>
                          Type
                        </label>
                        <select
                          id={`edit-type-${service._id}`}
                          name="type"
                          value={editData.type}
                          onChange={handleEditChange}
                          required
                        >
                          <option value="offer">Offer a service</option>
                          <option value="request">Request a service</option>
                        </select>
                      </div>

                      <div className="service-form-field">
                        <label htmlFor={`edit-image-${service._id}`}>
                          Service photo
                        </label>
                        <input
                          id={`edit-image-${service._id}`}
                          className="services-file-input"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleEditImageChange}
                        />
                        <p className="services-file-help">
                          JPG, PNG or WebP · Maximum 5 MB
                        </p>

                        {editImagePreview && (
                          <div className="services-image-preview">
                            <img src={editImagePreview} alt="Service preview" />
                            <button
                              type="button"
                              onClick={() => setEditImageFile(null)}
                              className="services-remove-image"
                            >
                              Remove
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="service-form-actions">
                        <button
                          type="submit"
                          className="save-service-button"
                        >
                          Save changes
                        </button>

                        <button
                          type="button"
                          className="service-cancel-button"
                          onClick={handleCancelEdit}
                        >
                          Cancel
                        </button>
                      </div>

                      {editError && (
                        <p className="service-feedback error" role="alert">
                          {editError}
                        </p>
                      )}
                    </form>
                  ) : (
                    <>
                      {service.imageUrl ? (
                        <div className="service-card-image">
                          <img src={service.imageUrl} alt={service.title} />
                        </div>
                      ) : (
                        <div className="service-card-visual">
                          <span className="service-card-symbol">✳</span>
                          <span>{formatLabel(service.category)}</span>
                        </div>
                      )}

                      <div className="service-card-content">
                        <span
                          className={`service-type-badge ${service.type}`}
                        >
                          {service.type === "offer"
                            ? "Offering help"
                            : "Looking for help"}
                        </span>

                        <p className="service-category">
                          {service.category}
                        </p>

                        <h3>{service.title}</h3>

                        <p className="service-description">
                          {service.description}
                        </p>

                        <p className="service-owner">
  <span className="service-owner-symbol">◉</span>

  {service.owner?._id ? (
    <Link
      to={`/users/${service.owner._id}`}
      className="service-owner-link"
    >
      {service.owner.name || "Community member"}
    </Link>
  ) : (
    service.owner?.name || "Community member"
  )}
</p>

                        {isServiceOwner(service) && (
                          <div className="service-owner-actions">
                            <button
                              type="button"
                              onClick={() => handleEditClick(service)}
                              className="edit-service-button"
                            >
                              Edit service
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(service._id)}
                              className="delete-service-button"
                            >
                              Delete
                            </button>
                          </div>
                        )}
                      </div>
                    </>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </section>

      <section className="services-comments-section">
        <div className="services-comments-wrapper">
          <Comments itemId="services-page" itemType="Service" />
        </div>
      </section>
    </main>
  );
}

export default Services;
