import { useState, useEffect, useCallback, useContext } from "react";
import apiFetch from "../services/api";
import { AuthContext } from "../context/AuthContext";
import "../styles/Comments.css";

function Comments({ itemId, itemType }) {
  const { user } = useContext(AuthContext);

  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [newComment, setNewComment] = useState("");
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyContent, setReplyContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // GET COMMENTS
  const loadComments = useCallback(async () => {
    try {
      setError("");
      const data = await apiFetch(`/api/${itemType.toLowerCase()}s/${itemId}/comments`);
      setComments(Array.isArray(data) ? data : []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [itemId, itemType]);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  // CHECK COMMENT OWNERSHIP
  const isCommentAuthor = (comment) => {
    const authorId = comment.author?._id || comment.author;

    return user && String(authorId) === String(user._id);
  };

  // CREATE COMMENT
  const handleCommentSubmit = async (event) => {
    event.preventDefault();

    if (!newComment.trim()) return;

    try {
      setSubmitting(true);
      setError("");

      await apiFetch(`/api/${itemType.toLowerCase()}s/${itemId}/comments`, {
        method: "POST",
        body: JSON.stringify({
          content: newComment.trim(),
        }),
      });

      setNewComment("");
      await loadComments();
    } catch (error) {
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  // CREATE REPLY
  const handleReplySubmit = async (event, parentCommentId) => {
    event.preventDefault();

    if (!replyContent.trim()) return;

    try {
      setSubmitting(true);
      setError("");

      await apiFetch(`/api/${itemType.toLowerCase()}s/${itemId}/comments`, {
        method: "POST",
        body: JSON.stringify({
          content: replyContent.trim(),
          parentComment: parentCommentId,
        }),
      });

      setReplyContent("");
      setReplyingTo(null);
      await loadComments();
    } catch (error) {
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  // DELETE COMMENT
  const handleDeleteComment = async (commentId) => {
    if (!window.confirm("Are you sure you want to delete this comment?")) {
      return;
    }

    try {
      setError("");

      await apiFetch(`/api/${itemType.toLowerCase()}s/${itemId}/comments/${commentId}`, {
        method: "DELETE",
      });

      await loadComments();
    } catch (error) {
      setError(error.message);
    }
  };

  if (loading) {
    return <p className="comments-loading">Loading community conversation...</p>;
  }

  return (
    <section className="comments-section">
      <h3>Community conversation</h3>

      {error && (
        <p className="comments-error" role="alert">
          {error}
        </p>
      )}

      {user && (
        <form className="comments-form" onSubmit={handleCommentSubmit}>
          <div className="comments-input-wrapper">
            <textarea
              className="comments-textarea"
              placeholder="Share your thoughts..."
              value={newComment}
              onChange={(event) => setNewComment(event.target.value)}
              maxLength={1000}
            />

            <div className="comments-form-footer">
              <span className="comments-char-count">
                {newComment.length}/1000
              </span>

              <button
                type="submit"
                className="comments-submit-button"
                disabled={!newComment.trim() || submitting}
              >
                {submitting ? "Posting..." : "Post comment"}
              </button>
            </div>
          </div>
        </form>
      )}

      {!user && (
        <p className="comments-login-message">
          Log in to participate in the community conversation.
        </p>
      )}

      <div className="comments-list">
        {comments.length === 0 ? (
          <p className="comments-empty">
            No comments yet. Be the first to start the conversation!
          </p>
        ) : (
          comments.map((comment) => (
            <div key={comment._id} className="comment-thread">
              <div className="comment">
                <div className="comment-header">
                  <span className="comment-author">{comment.author.name}</span>
                  <span className="comment-date">
                    {new Date(comment.createdAt).toLocaleDateString()}
                  </span>
                </div>

                <p className="comment-content">{comment.content}</p>

                <div className="comment-actions">
                  {user && (
                    <button
                      type="button"
                      className="comment-reply-button"
                      onClick={() => setReplyingTo(comment._id)}
                    >
                      Reply
                    </button>
                  )}

                  {isCommentAuthor(comment) && (
                    <button
                      type="button"
                      className="comment-delete-button"
                      onClick={() => handleDeleteComment(comment._id)}
                    >
                      Delete
                    </button>
                  )}
                </div>
              </div>

              {comment.replies?.length > 0 && (
                <div className="replies">
                  {comment.replies.map((reply) => (
                    <div key={reply._id} className="reply">
                      <div className="reply-header">
                        <span className="reply-author">{reply.author.name}</span>
                        <span className="reply-date">
                          {new Date(reply.createdAt).toLocaleDateString()}
                        </span>
                      </div>

                      <p className="reply-content">{reply.content}</p>

                      <div className="reply-actions">
                        {isCommentAuthor(reply) && (
                          <button
                            type="button"
                            className="reply-delete-button"
                            onClick={() => handleDeleteComment(reply._id)}
                          >
                            Delete
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {replyingTo === comment._id && (
                <form
                  className="reply-form"
                  onSubmit={(event) => handleReplySubmit(event, comment._id)}
                >
                  <textarea
                    className="reply-textarea"
                    placeholder="Write a reply..."
                    value={replyContent}
                    onChange={(event) => setReplyContent(event.target.value)}
                    maxLength={1000}
                  />

                  <div className="reply-form-actions">
                    <button
                      type="submit"
                      className="reply-submit-button"
                      disabled={!replyContent.trim() || submitting}
                    >
                      {submitting ? "Posting..." : "Post reply"}
                    </button>

                    <button
                      type="button"
                      className="reply-cancel-button"
                      onClick={() => {
                        setReplyingTo(null);
                        setReplyContent("");
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              )}
            </div>
          ))
        )}
      </div>
    </section>
  );
}

export default Comments;
