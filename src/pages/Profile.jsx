
import { useContext, useRef, useState } from "react";
import { AuthContext } from "../context/AuthContext";
import apiFetch from "../services/api";
import "../styles/Profile.css";

function Profile() {
  const { user, setUser } = useContext(AuthContext);
  const fileInputRef = useRef(null);

  const [isEditing, setIsEditing] = useState(false);
  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [location, setLocation] = useState(user?.location || "Cádiz");

  const [selectedImage, setSelectedImage] = useState(null);
  const [previewImage, setPreviewImage] = useState("");
  const [photoLoading, setPhotoLoading] = useState(false);

  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const getInitials = (value) => {
    if (!value) return "SW";

    return value
      .trim()
      .split(/\s+/)
      .slice(0, 2)
      .map((part) => part.charAt(0).toUpperCase())
      .join("");
  };

  const clearImageSelection = () => {
    setSelectedImage(null);
    setPreviewImage("");

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  };

  const handleImageSelection = (event) => {
    const file = event.target.files?.[0];

    if (!file) return;

    const allowedTypes = ["image/jpeg", "image/png", "image/webp"];

    if (!allowedTypes.includes(file.type)) {
      setError("Only JPG, PNG and WebP images are allowed.");
      clearImageSelection();
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("The image must be smaller than 5MB.");
      clearImageSelection();
      return;
    }

    setError("");
    setMessage("");
    setSelectedImage(file);
    setPreviewImage(URL.createObjectURL(file));
  };

  const handleUploadPhoto = async () => {
    if (!selectedImage) return;

    setPhotoLoading(true);
    setMessage("");
    setError("");

    try {
      const formData = new FormData();
      formData.append("image", selectedImage);

      const data = await apiFetch("/api/users/me/photo", {
        method: "POST",
        body: formData,
      });

      setUser(data.user);
      clearImageSelection();
      setMessage("Profile photo updated successfully.");
    } catch (error) {
      setError(error.message);
    } finally {
      setPhotoLoading(false);
    }
  };

  const handleDeletePhoto = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete your profile photo?"
    );

    if (!confirmed) return;

    setPhotoLoading(true);
    setMessage("");
    setError("");

    try {
      const data = await apiFetch("/api/users/me/photo", {
        method: "DELETE",
      });

      setUser(data.user);
      clearImageSelection();
      setMessage("Profile photo deleted successfully.");
    } catch (error) {
      setError(error.message);
    } finally {
      setPhotoLoading(false);
    }
  };

  const handleEdit = () => {
    setName(user?.name || "");
    setBio(user?.bio || "");
    setLocation(user?.location || "Cádiz");
    setMessage("");
    setError("");
    setIsEditing(true);
  };

  const handleCancel = () => {
    setIsEditing(false);
    setName(user?.name || "");
    setBio(user?.bio || "");
    setLocation(user?.location || "Cádiz");
    setError("");
  };

  const handleSave = async (event) => {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      const data = await apiFetch("/api/users/me", {
        method: "PUT",
        body: JSON.stringify({
          name: name.trim(),
          bio: bio.trim(),
          location: location.trim(),
        }),
      });

      setUser(data.user);
      setIsEditing(false);
      setMessage("Your profile has been updated successfully.");
    } catch (error) {
      setError(error.message);
    } finally {
      setSaving(false);
    }
  };

  if (!user) return null;

  const displayedImage = previewImage || user.profileImageUrl;

  return (
    <main className="profile-page">
      <section className="profile-header">
        <p className="profile-eyebrow">Your account</p>
        <h1>Your profile</h1>
        <p>
          Manage your personal information and your SWAPP account.
        </p>
      </section>

      <section className="profile-card">
        <div className="profile-user-header">
          <div className="profile-avatar">
            {displayedImage ? (
              <img src={displayedImage} alt={`${user.name}'s profile`} />
            ) : (
              getInitials(user.name)
            )}
          </div>

          <div className="profile-user-heading">
            <h2>{user.name}</h2>
            <p>SWAPP community member</p>
          </div>

          <span className="profile-member-badge">Member</span>
        </div>

        <div className="profile-photo-actions">
          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={handleImageSelection}
            hidden
          />

          <button
            type="button"
            className="profile-verify-button"
            onClick={() => fileInputRef.current?.click()}
            disabled={photoLoading}
          >
            {user.profileImageUrl ? "Change photo" : "Add profile photo"}
          </button>

          {selectedImage && (
            <>
              <button
                type="button"
                className="profile-save-button"
                onClick={handleUploadPhoto}
                disabled={photoLoading}
              >
                {photoLoading ? "Uploading..." : "Save photo"}
              </button>

              <button
                type="button"
                className="profile-cancel-button"
                onClick={clearImageSelection}
                disabled={photoLoading}
              >
                Cancel
              </button>
            </>
          )}

          {user.profileImageUrl && !selectedImage && (
            <button
              type="button"
              className="profile-cancel-button"
              onClick={handleDeletePhoto}
              disabled={photoLoading}
            >
              Delete photo
            </button>
          )}
        </div>

        <p className="profile-photo-hint">
          JPG, PNG or WebP · Maximum 5MB
        </p>

        <div className="profile-divider"></div>

        {isEditing ? (
          <form className="profile-edit-form" onSubmit={handleSave}>
            <div className="profile-section-heading">
              <h3>Edit your profile</h3>
              <p>Tell the community a little about yourself.</p>
            </div>

            <label htmlFor="profile-name">Name</label>
            <input
              id="profile-name"
              type="text"
              value={name}
              onChange={(event) => setName(event.target.value)}
              minLength={2}
              required
            />

            <label htmlFor="profile-bio">About me</label>
            <textarea
              id="profile-bio"
              value={bio}
              onChange={(event) => setBio(event.target.value)}
              maxLength={300}
              rows={4}
              placeholder="Tell the community about yourself..."
            />
            <small>{bio.length}/300 characters</small>

            <label htmlFor="profile-location">Location</label>
            <input
              id="profile-location"
              type="text"
              value={location}
              onChange={(event) => setLocation(event.target.value)}
              maxLength={100}
              placeholder="Your city or neighbourhood"
            />

            <div className="profile-edit-actions">
              <button
                type="button"
                className="profile-cancel-button"
                onClick={handleCancel}
                disabled={saving}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="profile-save-button"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save changes"}
              </button>
            </div>
          </form>
        ) : (
          <>
            <div className="profile-information">
              <div className="profile-section-heading">
                <h3>Personal information</h3>
                <p>Your account details</p>
              </div>

              <div className="profile-info-field">
                <span>Name</span>
                <p>{user.name}</p>
              </div>

              <div className="profile-info-field">
                <span>Email address</span>
                <p>{user.email}</p>
              </div>

              <div className="profile-info-field">
                <span>Location</span>
                <p>{user.location || "Cádiz"}</p>
              </div>

              <div className="profile-info-field">
                <span>About me</span>
                <p>{user.bio || "You haven't added a biography yet."}</p>
              </div>
            </div>

            <div className="profile-divider"></div>

            <div className="profile-security">
              <div>
                <h3>Your profile</h3>
                <p>Keep your information up to date.</p>
              </div>

              <button
                type="button"
                className="profile-verify-button"
                onClick={handleEdit}
              >
                Edit profile
              </button>
            </div>
          </>
        )}

        {message && (
          <p className="profile-feedback success" role="status">
            {message}
          </p>
        )}

        {error && (
          <p className="profile-feedback error" role="alert">
            {error}
          </p>
        )}
      </section>
    </main>
  );
}

export default Profile;
