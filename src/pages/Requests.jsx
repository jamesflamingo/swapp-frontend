import { useState, useEffect, useContext } from "react";
import apiFetch from "../services/api";
import { AuthContext } from "../context/AuthContext";

function Requests() {
  const { user } = useContext(AuthContext);

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [editError, setEditError] = useState("");
  const [editingRequestId, setEditingRequestId] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    location: "",
  });

  const [editData, setEditData] = useState({
    title: "",
    description: "",
    category: "",
    location: "",
  });

  const fetchRequests = async () => {
    try {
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
      await apiFetch("/api/requests", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      await fetchRequests();

      setFormData({
        title: "",
        description: "",
        category: "",
        location: "",
      });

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
        previousRequests.filter((request) => request._id !== requestId)
      );
    } catch (error) {
      setDeleteError(error.message);
    }
  };

  const handleEditClick = (request) => {
    setEditingRequestId(request._id);
    setEditError("");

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
      await apiFetch(`/api/requests/${requestId}`, {
        method: "PUT",
        body: JSON.stringify(editData),
      });

      await fetchRequests();
      setEditingRequestId(null);
    } catch (error) {
      setEditError(error.message);
    }
  };

  const handleCancelEdit = () => {
    setEditingRequestId(null);
    setEditError("");
  };

  if (loading) {
    return <p>Loading requests...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <section className="requests-page">
      <h1>Community Requests</h1>

      {user ? (
        <section className="create-request">
          <h2>Ask the community</h2>

          <form onSubmit={handleSubmit}>
            <label htmlFor="title">Title</label>
            <input
              id="title"
              name="title"
              type="text"
              value={formData.title}
              onChange={handleChange}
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

            <label htmlFor="location">Location</label>
            <input
              id="location"
              name="location"
              type="text"
              value={formData.location}
              onChange={handleChange}
              required
            />

            <button type="submit">Publish request</button>
          </form>

          {formMessage && <p>{formMessage}</p>}
          {formError && <p>{formError}</p>}
        </section>
      ) : (
        <p>Log in to publish a community request.</p>
      )}

      {deleteError && <p>{deleteError}</p>}

      <section className="requests-list-section">
        <h2>Open requests</h2>

        {requests.length === 0 ? (
          <p>No community requests available yet.</p>
        ) : (
          <div className="requests-list">
            {requests.map((request) => (
              <article key={request._id} className="request-card">
                {editingRequestId === request._id ? (
                  <form
                    onSubmit={(event) =>
                      handleEditSubmit(event, request._id)
                    }
                  >
                    <h2>Edit request</h2>

                    <label htmlFor={`edit-title-${request._id}`}>
                      Title
                    </label>
                    <input
                      id={`edit-title-${request._id}`}
                      name="title"
                      type="text"
                      value={editData.title}
                      onChange={handleEditChange}
                      required
                    />

                    <label htmlFor={`edit-description-${request._id}`}>
                      Description
                    </label>
                    <textarea
                      id={`edit-description-${request._id}`}
                      name="description"
                      value={editData.description}
                      onChange={handleEditChange}
                      required
                    />

                    <label htmlFor={`edit-category-${request._id}`}>
                      Category
                    </label>
                    <input
                      id={`edit-category-${request._id}`}
                      name="category"
                      type="text"
                      value={editData.category}
                      onChange={handleEditChange}
                      required
                    />

                    <label htmlFor={`edit-location-${request._id}`}>
                      Location
                    </label>
                    <input
                      id={`edit-location-${request._id}`}
                      name="location"
                      type="text"
                      value={editData.location}
                      onChange={handleEditChange}
                      required
                    />

                    <button type="submit">Save changes</button>

                    <button type="button" onClick={handleCancelEdit}>
                      Cancel
                    </button>

                    {editError && <p>{editError}</p>}
                  </form>
                ) : (
                  <>
                    <h2>{request.title}</h2>
                    <p>{request.description}</p>
                    <p>Category: {request.category}</p>
                    <p>Location: {request.location}</p>
                    <p>Status: {request.status}</p>
                    <p>Posted by: {request.owner?.name || "Unknown user"}</p>

                    {user && request.owner?._id === user._id && (
                      <>
                        <button
                          onClick={() => handleEditClick(request)}
                        >
                          Edit request
                        </button>

                        <button
                          onClick={() => handleDelete(request._id)}
                        >
                          Delete request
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

export default Requests;