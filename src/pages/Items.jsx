
import { useState, useEffect, useContext } from "react";
import apiFetch from "../services/api";
import { AuthContext } from "../context/AuthContext";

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

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    type: "exchange",
    condition: "good",
  });

  const [editData, setEditData] = useState({
    title: "",
    description: "",
    category: "",
    type: "exchange",
    condition: "good",
  });

  const fetchItems = async () => {
    try {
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

      setFormData({
        title: "",
        description: "",
        category: "",
        type: "exchange",
        condition: "good",
      });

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
    return <p>Loading items...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <section className="items-page">
      <h1>Explore Items</h1>

      {user && (
        <section className="create-item">
          <h2>Share an item</h2>

          <form onSubmit={handleSubmit}>
            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
              minLength="2"
              required
            />

            <label htmlFor="description">Description</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
            />

            <label htmlFor="category">Category</label>
            <input
              id="category"
              name="category"
              type="text"
              value={formData.category}
              onChange={handleChange}
              required
            />

            <label htmlFor="type">What would you like to do?</label>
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

            <button type="submit">Publish item</button>
          </form>

          {formMessage && <p>{formMessage}</p>}
          {formError && <p>{formError}</p>}
        </section>
      )}

      {!user && (
        <p>Log in to share an item with the community.</p>
      )}

      {deleteError && <p>{deleteError}</p>}

      <section className="items-list-section">
        <h2>Available items</h2>

        {items.length === 0 ? (
          <p>No items available yet.</p>
        ) : (
          <div className="items-list">
            {items.map((item) => (
              <article key={item._id} className="item-card">
                {editingItemId === item._id ? (
                  <form onSubmit={(event) => handleEditSubmit(event, item._id)}>
                    <h2>Edit item</h2>

                    <label htmlFor={`edit-title-${item._id}`}>
                      Title
                    </label>
                    <input
                      id={`edit-title-${item._id}`}
                      name="title"
                      type="text"
                      value={editData.title}
                      onChange={handleEditChange}
                      minLength="2"
                      required
                    />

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

                    <label htmlFor={`edit-category-${item._id}`}>
                      Category
                    </label>
                    <input
                      id={`edit-category-${item._id}`}
                      name="category"
                      type="text"
                      value={editData.category}
                      onChange={handleEditChange}
                      required
                    />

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

                    <button type="submit">Save changes</button>
                    <button type="button" onClick={handleCancelEdit}>
                      Cancel
                    </button>

                    {editError && <p>{editError}</p>}
                  </form>
                ) : (
                  <>
                    <h2>{item.title}</h2>
                    <p>{item.description}</p>
                    <p>Category: {item.category}</p>
                    <p>Type: {item.type}</p>
                    <p>Condition: {item.condition}</p>
                    <p>Posted by: {item.owner?.name || "Unknown user"}</p>

                    {user && item.owner?._id === user._id && (
                      <>
                        <button onClick={() => handleEditClick(item)}>
                          Edit item
                        </button>

                        <button onClick={() => handleDelete(item._id)}>
                          Delete item
                        </button>
                      </>
                    )}
                  </>
                )}
              </article>
            ))}
          </div>
        )}
      </section>
    </section>
  );
}

export default Items;
