
import { useState, useEffect, useContext } from "react";
import apiFetch from "../services/api";
import { AuthContext } from "../context/AuthContext";
import Comments from "../components/Comments";
import "../styles/Requests.css";
import "../styles/Comments.css";

function RequestFields({ data, onChange, prefix }) {
  return (
    <>
      <div className="request-form-field">
        <label htmlFor={`${prefix}-title`}>Title</label>
        <input
          id={`${prefix}-title`}
          name="title"
          value={data.title}
          onChange={onChange}
          placeholder="What do you need?"
          required
        />
      </div>

      <div className="request-form-field">
        <label htmlFor={`${prefix}-description`}>Description</label>
        <textarea
          id={`${prefix}-description`}
          name="description"
          value={data.description}
          onChange={onChange}
          placeholder="Explain how the community can help..."
          required
        />
      </div>

      <div className="request-form-row">
        <div className="request-form-field">
          <label htmlFor={`${prefix}-category`}>Category</label>
          <input
            id={`${prefix}-category`}
            name="category"
            value={data.category}
            onChange={onChange}
            placeholder="Community, transport, education..."
            required
          />
        </div>

        <div className="request-form-field">
          <label htmlFor={`${prefix}-location`}>Location</label>
          <input
            id={`${prefix}-location`}
            name="location"
            value={data.location}
            onChange={onChange}
            placeholder="Cádiz..."
            required
          />
        </div>
      </div>
    </>
  );
}

function Requests() {
  const { user } = useContext(AuthContext);

  const initialFormData = {
    title: "",
    description: "",
    category: "",
    location: "",
  };

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [editError, setEditError] = useState("");
  const [editingRequestId, setEditingRequestId] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [editImageFile, setEditImageFile] = useState(null);
  const [editImagePreview, setEditImagePreview] = useState("");

  const [formData, setFormData] = useState(initialFormData);
  const [editData, setEditData] = useState(initialFormData);

  const fetchRequests = async () => {
    try {
      setError("");
      const data = await apiFetch("/api/requests");
      setRequests(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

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

      await apiFetch("/api/requests", {
        method: "POST",
        body: payload,
      });

      await fetchRequests();

      setFormData(initialFormData);
      setImageFile(null);
      setShowCreateForm(false);
      setFormMessage("Community request published successfully!");
    } catch (error) {
      setFormError(error.message);
    }
  };

  const handleDelete = async (requestId) => {
    setDeleteError("");

    try {
      await apiFetch(`/api/requests/${requestId}`, {
        method: "DELETE",
      });

      setRequests((previousRequests) =>
        previousRequests.filter(
          (request) => request._id !== requestId
        )
      );
    } catch (error) {
      setDeleteError(error.message);
    }
  };

  const handleEditClick = (request) => {
    setEditingRequestId(request._id);
    setEditError("");
    setEditImageFile(null);

    setEditData({
      title: request.title,
      description: request.description,
      category: request.category,
      location: request.location,
    });
  };

  const handleEditChange = (event) => {
    setEditData({
      ...editData,
      [event.target.name]: event.target.value,
    });
  };

  const handleEditSubmit = async (event, requestId) => {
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

      await apiFetch(`/api/requests/${requestId}`, {
        method: "PUT",
        body: payload,
      });

      await fetchRequests();
      setEditingRequestId(null);
      setEditImageFile(null);
    } catch (error) {
      setEditError(error.message);
    }
  };

  const handleCancelEdit = () => {
    setEditingRequestId(null);
    setEditImageFile(null);
    setEditError("");
  };

  const handleCreateButton = () => {
    setShowCreateForm((previous) => !previous);
    setFormError("");
    setFormMessage("");
  };

  const isRequestOwner = (request) => {
    const ownerId = request.owner?._id || request.owner;
    return user && String(ownerId) === String(user._id);
  };

  const formatLabel = (value) => {
    if (!value) return "Open";

    return value.charAt(0).toUpperCase() + value.slice(1);
  };

  if (loading) {
    return <p className="requests-status">Loading requests...<br /><small>Waking up the server, this can take up to a minute on the first visit.</small></p>;
  }

  if (error) {
    return <p className="requests-status requests-error">{error}</p>;
  }

  return (
    <main className="requests-page">
      <section className="requests-hero">
        <div className="requests-hero-content">
          <p className="requests-eyebrow">Community together</p>

          <h1>
            Together, we can
            <span> make a difference.</span>
          </h1>

          <p className="requests-hero-description">
            Ask for help, offer support and bring community
            ideas to life.
          </p>
        </div>
      </section>

      <section className="requests-content">
        <div className="requests-toolbar">
          <div className="requests-toolbar-text">
            <p className="requests-eyebrow">People helping people</p>
            <h2>Community requests</h2>
            <p>
              {requests.length}{" "}
              {requests.length === 1
                ? "request available"
                : "requests available"}
            </p>
          </div>

          {user && (
            <button
              type="button"
              className="add-request-button"
              onClick={handleCreateButton}
              aria-expanded={showCreateForm}
            >
              <span className="add-request-icon">+</span>
              {showCreateForm ? "Close form" : "Create a request"}
            </button>
          )}
        </div>

        {!user && (
          <p className="requests-login-message">
            Log in to publish a community request.
          </p>
        )}

        {showCreateForm && user && (
          <section className="request-form-container">
            <div className="request-form-heading">
              <div>
                <p className="requests-eyebrow">Ask your community</p>
                <h2>Create a request</h2>
              </div>

              <button
                type="button"
                className="close-request-form"
                onClick={handleCreateButton}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form className="request-form" onSubmit={handleSubmit}>
              <RequestFields
                data={formData}
                onChange={handleChange}
                prefix="new-request"
              />

              <div className="request-form-field">
                <label htmlFor="request-image">Request photo</label>
                <input
                  id="request-image"
                  className="requests-file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                />
                <p className="requests-file-help">
                  JPG, PNG or WebP · Maximum 5 MB
                </p>

                {imagePreview && (
                  <div className="requests-image-preview">
                    <img src={imagePreview} alt="Request preview" />
                    <button
                      type="button"
                      onClick={() => setImageFile(null)}
                      className="requests-remove-image"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div className="request-form-actions">
                <button type="submit" className="add-request-button">
                  Publish request
                </button>

                <button
                  type="button"
                  className="request-cancel-button"
                  onClick={handleCreateButton}
                >
                  Cancel
                </button>
              </div>

              {formError && (
                <p className="request-feedback error" role="alert">
                  {formError}
                </p>
              )}
            </form>
          </section>
        )}

        {formMessage && (
          <p className="request-feedback success" role="status">
            {formMessage}
          </p>
        )}

        {deleteError && (
          <p className="request-feedback error" role="alert">
            {deleteError}
          </p>
        )}

        <section className="requests-list-section">
          {requests.length === 0 ? (
            <div className="requests-empty">
              <span className="requests-empty-symbol">✳</span>
              <h3>No requests available yet</h3>
              <p>
                Be the first to ask the community for help.
              </p>
            </div>
          ) : (
            <div className="requests-grid">
              {requests.map((request) => (
                <article key={request._id} className="request-card">
                  {editingRequestId === request._id ? (
                    <form
                      className="request-form edit-request-form"
                      onSubmit={(event) =>
                        handleEditSubmit(event, request._id)
                      }
                    >
                      <h3>Edit request</h3>

                      <RequestFields
                        data={editData}
                        onChange={handleEditChange}
                        prefix={`edit-${request._id}`}
                      />

                      <div className="request-form-field">
                        <label htmlFor={`edit-image-${request._id}`}>
                          Request photo
                        </label>
                        <input
                          id={`edit-image-${request._id}`}
                          className="requests-file-input"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleEditImageChange}
                        />
                        <p className="requests-file-help">
                          JPG, PNG or WebP · Maximum 5 MB
                        </p>

                        {editImagePreview && (
                          <div className="requests-image-preview">
                            <img src={editImagePreview} alt="Request preview" />
                            <button
                              type="button"
                              onClick={() => setEditImageFile(null)}
                              className="requests-remove-image"
                            >
                              Remove
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="request-form-actions">
                        <button
                          type="submit"
                          className="save-request-button"
                        >
                          Save changes
                        </button>

                        <button
                          type="button"
                          className="request-cancel-button"
                          onClick={handleCancelEdit}
                        >
                          Cancel
                        </button>
                      </div>

                      {editError && (
                        <p className="request-feedback error" role="alert">
                          {editError}
                        </p>
                      )}
                    </form>
                  ) : (
                    <>
                      {request.imageUrl ? (
                        <div className="request-card-image">
                          <img src={request.imageUrl} alt={request.title} />
                        </div>
                      ) : (
                        <div className="request-card-visual">
                          <span className="request-card-symbol">✳</span>
                          <span>{request.category}</span>
                        </div>
                      )}

                      <div className="request-card-content">
                        <div className="request-card-badges">
                          <span
                            className={`request-status-badge ${
                              request.status === "fulfilled"
                                ? "fulfilled"
                                : "open"
                            }`}
                          >
                            {formatLabel(request.status)}
                          </span>
                        </div>

                        <p className="request-category">
                          {request.category}
                        </p>

                        <h3>{request.title}</h3>

                        <p className="request-description">
                          {request.description}
                        </p>

                        <p className="request-location">
                          <span>⌖</span>
                          {request.location}
                        </p>

                        <p className="request-owner">
                          <span>◉</span>
                          {request.owner?.name || "Community member"}
                        </p>

                        {isRequestOwner(request) && (
                          <div className="request-owner-actions">
                            <button
                              type="button"
                              className="edit-request-button"
                              onClick={() => handleEditClick(request)}
                            >
                              Edit request
                            </button>

                            <button
                              type="button"
                              className="delete-request-button"
                              onClick={() => handleDelete(request._id)}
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

      <section className="requests-comments-section">
        <div className="requests-comments-wrapper">
          <Comments itemId="requests-page" itemType="Request" />
        </div>
      </section>
    </main>
  );
}

export default Requests;
