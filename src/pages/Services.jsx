import { useState, useEffect, useContext } from "react";
import apiFetch from "../services/api";
import { AuthContext } from "../context/AuthContext";

function Services() {
  const { user } = useContext(AuthContext);

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [formError, setFormError] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [deleteError, setDeleteError] = useState("");
  const [editError, setEditError] = useState("");
  const [editingServiceId, setEditingServiceId] = useState(null);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    type: "offer",
  });

  const [editData, setEditData] = useState({
    title: "",
    description: "",
    category: "",
    type: "offer",
  });

  const fetchServices = async () => {
    try {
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
      await apiFetch("/api/services", {
        method: "POST",
        body: JSON.stringify(formData),
      });

      await fetchServices();

      setFormData({
        title: "",
        description: "",
        category: "",
        type: "offer",
      });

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
        previousServices.filter((service) => service._id !== serviceId)
      );
    } catch (error) {
      setDeleteError(error.message);
    }
  };

  const handleEditClick = (service) => {
    setEditingServiceId(service._id);
    setEditError("");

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
      await apiFetch(`/api/services/${serviceId}`, {
        method: "PUT",
        body: JSON.stringify(editData),
      });

      await fetchServices();
      setEditingServiceId(null);
    } catch (error) {
      setEditError(error.message);
    }
  };

  const handleCancelEdit = () => {
    setEditingServiceId(null);
    setEditError("");
  };

  if (loading) {
    return <p>Loading services...</p>;
  }

  if (error) {
    return <p>{error}</p>;
  }

  return (
    <section className="services-page">
      <h1>Community Services</h1>

      {user ? (
        <section className="create-service">
          <h2>Share your skills or ask for help</h2>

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

            <label htmlFor="type">What would you like to do?</label>
            <select
              id="type"
              name="type"
              value={formData.type}
              onChange={handleChange}
              required
            >
              <option value="offer">Offer a service</option>
              <option value="request">Request a service</option>
            </select>

            <button type="submit">Publish service</button>
          </form>

          {formMessage && <p>{formMessage}</p>}
          {formError && <p>{formError}</p>}
        </section>
      ) : (
        <p>Log in to offer or request a service.</p>
      )}

      {deleteError && <p>{deleteError}</p>}

      <section className="services-list-section">
        <h2>Available services</h2>

        {services.length === 0 ? (
          <p>No services available yet.</p>
        ) : (
          <div className="services-list">
            {services.map((service) => (
              <article key={service._id} className="service-card">
                {editingServiceId === service._id ? (
                  <form
                    onSubmit={(event) =>
                      handleEditSubmit(event, service._id)
                    }
                  >
                    <h2>Edit service</h2>

                    <label htmlFor={`edit-title-${service._id}`}>
                      Title
                    </label>
                    <input
                      id={`edit-title-${service._id}`}
                      name="title"
                      type="text"
                      value={editData.title}
                      onChange={handleEditChange}
                      required
                    />

                    <label htmlFor={`edit-description-${service._id}`}>
                      Description
                    </label>
                    <textarea
                      id={`edit-description-${service._id}`}
                      name="description"
                      value={editData.description}
                      onChange={handleEditChange}
                      required
                    />

                    <label htmlFor={`edit-category-${service._id}`}>
                      Category
                    </label>
                    <input
                      id={`edit-category-${service._id}`}
                      name="category"
                      type="text"
                      value={editData.category}
                      onChange={handleEditChange}
                      required
                    />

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

                    <button type="submit">Save changes</button>

                    <button type="button" onClick={handleCancelEdit}>
                      Cancel
                    </button>

                    {editError && <p>{editError}</p>}
                  </form>
                ) : (
                  <>
                    <h2>{service.title}</h2>
                    <p>{service.description}</p>
                    <p>Category: {service.category}</p>
                    <p>Type: {service.type}</p>
                    <p>Posted by: {service.owner?.name || "Unknown user"}</p>

                    {user && service.owner?._id === user._id && (
                      <>
                        <button
                          onClick={() => handleEditClick(service)}
                        >
                          Edit service
                        </button>

                        <button
                          onClick={() => handleDelete(service._id)}
                        >
                          Delete service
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

export default Services;