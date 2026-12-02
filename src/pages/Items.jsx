
import { useState, useEffect, useContext } from "react";
import apiFetch from "../services/api";
import { AuthContext } from "../context/AuthContext";
import "../styles/Items.css";

function Items() {
  const { user } = useContext(AuthContext);

  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [formError, setFormError] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [editError, setEditError] = useState("");
  const [editingItemId, setEditingItemId] = useState(null);
  const [showCreateForm, setShowCreateForm] = useState(false);

  const initialFormData = {
    title: "",
    description: "",
    category: "",
    type: "exchange",
    condition: "good",
  };

  const [formData, setFormData] = useState(initialFormData);
  const [editData, setEditData] = useState(initialFormData);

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
      await apiFetch("/api/items", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      await fetchItems();

      setFormData(initialFormData);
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
      await apiFetch(`/api/items/${itemId}`, {
        method: "PUT",
        body: JSON.stringify(editData),
      });

      await fetchItems();
      setEditingItemId(null);
    } catch (error) {
      setEditError(error.message);
    }
  };

  const handleCancelEdit = () => {
    setEditingItemId(null);
    setEditError("");
  };

  if (loading) {
    return <p className="items-status">Loading items...</p>;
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
            Browse, exchange or give away items
            with people in Cádiz.
          </p>
        </div>
      </section>

      <section className="items-content">
        <div className="items-toolbar">
          <div className="items-toolbar-text">
            <p className="items-eyebrow">Discover the community</p>
            <h2>Available items</h2>
            <p>
              {items.length} {items.length === 1 ? "item" : "items"} available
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
                <p className="form-feedback error">{formError}</p>
              )}
            </form>
          </section>
        )}

        {formMessage && (
          <p className="form-feedback success">{formMessage}</p>
        )}

        {deleteError && (
          <p className="form-feedback error">{deleteError}</p>
        )}

        <section className="items-list-section">
          {items.length === 0 ? (
            <div className="items-empty">
              <h3>No items available yet</h3>
              <p>Be the first to share something with the community.</p>
            </div>
          ) : (
            <div className="items-list">
              {items.map((item) => {
                const isOwner =
                  user && String(item.owner?._id) === String(user._id);

                return (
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
                            >
                              <option value="new">New</option>
                              <option value="like-new">Like new</option>
                              <option value="good">Good</option>
                              <option value="fair">Fair</option>
                              <option value="poor">Poor</option>
                            </select>
                          </div>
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
                          <p className="form-feedback error">{editError}</p>
                        )}
                      </form>
                    ) : (
                      <>
                        <div className="item-card-placeholder">
                          <span className="item-placeholder-symbol">✳</span>
                          <span>Item photo</span>
                        </div>

                        <div className="item-card-content">
                          <div className="item-card-tags">
                            <span
                              className={`item-type-badge ${item.type}`}
                            >
                              {item.type === "giveaway"
                                ? "Giveaway"
                                : "Exchange"}
                            </span>

                            <span className="item-condition-badge">
                              {(item.condition || "good").replace("-", " ")}
                            </span>
                          </div>

                          <p className="item-category">
                            {item.category}
                          </p>

                          <h3>{item.title}</h3>
                          <p className="item-description">
                            {item.description}
                          </p>

                          <p className="item-owner">
                            <span className="owner-symbol">◉</span>
                            {item.owner?.name || "Community member"} · Cádiz
                          </p>

                          {isOwner && (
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
                        </div>
                      </>
                    )}
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </section>
    </main>
  );
}

export default Items;
