
import { useState, useEffect, useContext } from "react";
import { Link } from "react-router-dom";
import apiFetch from "../services/api";
import { AuthContext } from "../context/AuthContext";
import ItemComments from "../components/ItemComments";
import "../styles/Items.css";

function Items() {
  const { user } = useContext(AuthContext);

  const initialFormData = {
    title: "",
    description: "",
    category: "",
    type: "exchange",
    condition: "good",
  };

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [editError, setEditError] = useState("");
  const [editingItemId, setEditingItemId] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [searchInput, setSearchInput] = useState("");
  const [searchTerm, setSearchTerm] = useState("");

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

  const fetchItems = async () => {
    try {
      setError("");
      const data = await apiFetch("/api/items");
      setItems(data);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchItems();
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

      await apiFetch("/api/items", {
        method: "POST",
        body: payload,
      });

      await fetchItems();

      setFormData(initialFormData);
      setImageFile(null);
      setShowCreateForm(false);
      setFormMessage("Item published successfully!");
    } catch (error) {
      setFormError(error.message);
    }
  };

  const handleDelete = async (itemId) => {
    setDeleteError("");

    try {
      await apiFetch(`/api/items/${itemId}`, {
        method: "DELETE",
      });

      setItems((previousItems) =>
        previousItems.filter((item) => item._id !== itemId)
      );
    } catch (error) {
      setDeleteError(error.message);
    }
  };

  const handleEditClick = (item) => {
    setEditingItemId(item._id);
    setEditError("");
    setEditImageFile(null);

    setEditData({
      title: item.title,
      description: item.description,
      category: item.category,
      type: item.type,
      condition: item.condition,
    });
  };

  const handleEditChange = (event) => {
    setEditData({
      ...editData,
      [event.target.name]: event.target.value,
    });
  };

  const handleEditSubmit = async (event, itemId) => {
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

      await apiFetch(`/api/items/${itemId}`, {
        method: "PUT",
        body: payload,
      });

      await fetchItems();
      setEditingItemId(null);
      setEditImageFile(null);
    } catch (error) {
      setEditError(error.message);
    }
  };

  const handleCancelEdit = () => {
    setEditingItemId(null);
    setEditImageFile(null);
    setEditError("");
  };

  const handleSearch = (event) => {
    event.preventDefault();
    setSearchTerm(searchInput.trim().toLowerCase());
  };

  const handleClearSearch = () => {
    setSearchInput("");
    setSearchTerm("");
  };

  const filteredItems = items.filter((item) => {
    const searchableText = [
      item.title,
      item.description,
      item.category,
      item.type,
      item.condition,
      item.owner?.name,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return searchableText.includes(searchTerm);
  });

  const formatLabel = (value) => {
    if (!value) return "";

    return value
      .split("-")
      .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  const isItemOwner = (item) => {
    const ownerId = item.owner?._id || item.owner;
    return user && String(ownerId) === String(user._id);
  };

  if (loading) {
    return <p className="items-status">Loading items...<br /><small>Waking up the server, this can take up to a minute on the first visit.</small></p>;
  }

  if (error) {
    return <p className="items-status items-error">{error}</p>;
  }

  return (
    <main className="items-page">
      <section className="items-hero">
        <div className="items-hero-content">
          <p className="items-eyebrow">Community marketplace</p>

          <h1>
            Find something
            <span> worth sharing.</span>
          </h1>

          <p className="items-hero-description">
            Browse, exchange or give away items with people in Cádiz.
          </p>
        </div>
      </section>

      <section className="items-content">
        <form className="items-search" onSubmit={handleSearch}>
          <span className="items-search-icon">⌕</span>

          <input
            type="search"
            value={searchInput}
            onChange={(event) => setSearchInput(event.target.value)}
            placeholder="Search by title, category or description..."
            aria-label="Search items"
          />

          {searchTerm && (
            <button
              type="button"
              className="items-search-clear"
              onClick={handleClearSearch}
            >
              Clear
            </button>
          )}

          <button type="submit" className="items-search-button">
            Search
          </button>
        </form>

        <div className="items-toolbar">
          <div className="items-toolbar-text">
            <p className="items-eyebrow">Discover the community</p>
            <h2>Available items</h2>

            <p>
              {filteredItems.length}{" "}
              {filteredItems.length === 1 ? "item found" : "items found"}
            </p>
          </div>

          {user && (
            <button
              type="button"
              className="add-item-button"
              onClick={() => {
                setShowCreateForm(!showCreateForm);
                setFormError("");
                setFormMessage("");
              }}
            >
              <span className="add-item-icon">+</span>
              {showCreateForm ? "Close form" : "Add new item"}
            </button>
          )}
        </div>

        {!user && (
          <p className="items-login-message">
            Log in to share an item with the community.
          </p>
        )}

        {showCreateForm && user && (
          <section className="item-form-container">
            <div className="item-form-heading">
              <div>
                <p className="items-eyebrow">Share with the community</p>
                <h2>Publish a new item</h2>
              </div>

              <button
                type="button"
                className="close-form-button"
                onClick={() => setShowCreateForm(false)}
                aria-label="Close form"
              >
                ×
              </button>
            </div>

            <form className="item-form" onSubmit={handleSubmit}>
              <div className="form-field">
                <label htmlFor="title">Title</label>
                <input
                  id="title"
                  name="title"
                  type="text"
                  value={formData.title}
                  onChange={handleChange}
                  minLength="2"
                  placeholder="What are you sharing?"
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="description">Description</label>
                <textarea
                  id="description"
                  name="description"
                  value={formData.description}
                  onChange={handleChange}
                  placeholder="Tell us a little more about your item..."
                  required
                />
              </div>

              <div className="form-field">
                <label htmlFor="category">Category</label>
                <input
                  id="category"
                  name="category"
                  type="text"
                  value={formData.category}
                  onChange={handleChange}
                  placeholder="Books, clothing, electronics..."
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-field">
                  <label htmlFor="type">Type</label>
                  <select
                    id="type"
                    name="type"
                    value={formData.type}
                    onChange={handleChange}
                    required
                  >
                    <option value="exchange">Exchange</option>
                    <option value="giveaway">Giveaway</option>
                  </select>
                </div>

                <div className="form-field">
                  <label htmlFor="condition">Condition</label>
                  <select
                    id="condition"
                    name="condition"
                    value={formData.condition}
                    onChange={handleChange}
                    required
                  >
                    <option value="new">New</option>
                    <option value="like-new">Like new</option>
                    <option value="good">Good</option>
                    <option value="fair">Fair</option>
                    <option value="poor">Poor</option>
                  </select>
                </div>
              </div>

              <div className="form-field">
                <label htmlFor="item-image">Item photo</label>
                <input
                  id="item-image"
                  className="items-file-input"
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handleImageChange}
                />
                <p className="items-file-help">
                  JPG, PNG or WebP · Maximum 5 MB
                </p>

                {imagePreview && (
                  <div className="items-image-preview">
                    <img src={imagePreview} alt="Item preview" />
                    <button
                      type="button"
                      onClick={() => setImageFile(null)}
                      className="items-remove-image"
                    >
                      Remove photo
                    </button>
                  </div>
                )}
              </div>

              <div className="item-form-actions">
                <button type="submit" className="add-item-button">
                  Publish item
                </button>

                <button
                  type="button"
                  className="cancel-button"
                  onClick={() => setShowCreateForm(false)}
                >
                  Cancel
                </button>
              </div>

              {formError && (
                <p className="form-feedback error" role="alert">
                  {formError}
                </p>
              )}
            </form>
          </section>
        )}

        {formMessage && (
          <p className="form-feedback success" role="status">
            {formMessage}
          </p>
        )}

        {deleteError && (
          <p className="form-feedback error" role="alert">
            {deleteError}
          </p>
        )}

        <section className="items-list-section">
          {items.length === 0 ? (
            <div className="items-empty">
              <h3>No items available yet</h3>
              <p>Be the first to share something with the community.</p>
            </div>
          ) : filteredItems.length === 0 ? (
            <div className="items-empty">
              <h3>No items found</h3>
              <p>Try another title, category or keyword.</p>
              <button
                type="button"
                className="items-reset-search"
                onClick={handleClearSearch}
              >
                Show all items
              </button>
            </div>
          ) : (
            <div className="items-list">
              {filteredItems.map((item) => (
                <article key={item._id} className="item-card">
                  {editingItemId === item._id ? (
                    <form
                      className="item-form edit-item-form"
                      onSubmit={(event) =>
                        handleEditSubmit(event, item._id)
                      }
                    >
                      <h3>Edit item</h3>

                      <div className="form-field">
                        <label htmlFor={`edit-title-${item._id}`}>
                          Title
                        </label>
                        <input
                          id={`edit-title-${item._id}`}
                          name="title"
                          value={editData.title}
                          onChange={handleEditChange}
                          minLength="2"
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label htmlFor={`edit-description-${item._id}`}>
                          Description
                        </label>
                        <textarea
                          id={`edit-description-${item._id}`}
                          name="description"
                          value={editData.description}
                          onChange={handleEditChange}
                          required
                        />
                      </div>

                      <div className="form-field">
                        <label htmlFor={`edit-category-${item._id}`}>
                          Category
                        </label>
                        <input
                          id={`edit-category-${item._id}`}
                          name="category"
                          value={editData.category}
                          onChange={handleEditChange}
                          required
                        />
                      </div>

                      <div className="form-row">
                        <div className="form-field">
                          <label htmlFor={`edit-type-${item._id}`}>
                            Type
                          </label>
                          <select
                            id={`edit-type-${item._id}`}
                            name="type"
                            value={editData.type}
                            onChange={handleEditChange}
                            required
                          >
                            <option value="exchange">Exchange</option>
                            <option value="giveaway">Giveaway</option>
                          </select>
                        </div>

                        <div className="form-field">
                          <label htmlFor={`edit-condition-${item._id}`}>
                            Condition
                          </label>
                          <select
                            id={`edit-condition-${item._id}`}
                            name="condition"
                            value={editData.condition}
                            onChange={handleEditChange}
                            required
                          >
                            <option value="new">New</option>
                            <option value="like-new">Like new</option>
                            <option value="good">Good</option>
                            <option value="fair">Fair</option>
                            <option value="poor">Poor</option>
                          </select>
                        </div>
                      </div>

                      <div className="form-field">
                        <label htmlFor={`edit-image-${item._id}`}>
                          Change item photo
                        </label>
                        <input
                          id={`edit-image-${item._id}`}
                          className="items-file-input"
                          type="file"
                          accept="image/jpeg,image/png,image/webp"
                          onChange={handleEditImageChange}
                        />
                        <p className="items-file-help">
                          JPG, PNG or WebP · Maximum 5 MB
                        </p>

                        {(editImagePreview || item.imageUrl) && (
                          <div className="items-image-preview">
                            <img
                              src={editImagePreview || item.imageUrl}
                              alt="Current item"
                            />
                          </div>
                        )}
                      </div>

                      <div className="item-form-actions">
                        <button type="submit" className="save-button">
                          Save changes
                        </button>

                        <button
                          type="button"
                          className="cancel-button"
                          onClick={handleCancelEdit}
                        >
                          Cancel
                        </button>
                      </div>

                      {editError && (
                        <p className="form-feedback error" role="alert">
                          {editError}
                        </p>
                      )}
                    </form>
                  ) : (
                    <>
                      {item.imageUrl ? (
                        <div className="item-card-image">
                          <img src={item.imageUrl} alt={item.title} />
                        </div>
                      ) : (
                        <div className="item-card-placeholder">
                          <span className="item-placeholder-symbol">✳</span>
                          <span>No photo available</span>
                        </div>
                      )}

                      <div className="item-card-content">
                        <div className="item-card-tags">
                          <span className={`item-type-badge ${item.type}`}>
                            {formatLabel(item.type)}
                          </span>

                          <span className="item-condition-badge">
                            {formatLabel(item.condition)}
                          </span>
                        </div>

                        <p className="item-category">{item.category}</p>

                        <h3>{item.title}</h3>

                        <p className="item-description">
                          {item.description}
                        </p>

                        <p className="item-owner">
  <span className="owner-symbol">◉</span>

  {item.owner?._id ? (
    <Link
      to={`/users/${item.owner._id}`}
      className="item-owner-link"
    >
      {item.owner.name || "Community member"}
    </Link>
  ) : (
    item.owner?.name || "Community member"
  )}

  {" · Cádiz"}
</p>

                        {isItemOwner(item) && (
                          <div className="item-owner-actions">
                            <button
                              type="button"
                              onClick={() => handleEditClick(item)}
                              className="edit-item-button"
                            >
                              Edit item
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDelete(item._id)}
                              className="delete-item-button"
                            >
                              Delete
                            </button>
                          </div>
                        )}

                        <ItemComments itemId={item._id} />
                      </div>
                    </>
                  )}
                </article>
              ))}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

export default Items;
