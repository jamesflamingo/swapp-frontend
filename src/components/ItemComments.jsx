
import { useState, useEffect, useCallback, useContext } from "react";
import apiFetch from "../services/api";
import { AuthContext } from "../context/AuthContext";
import "../styles/ItemComments.css";

function ItemComments({ itemId }) {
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
      const data = await apiFetch(`/api/items/${itemId}/comments`);
      setComments(Array.isArray(data) ? data : []);
    } catch (error) {
      setError(error.message);
    } finally {
      setLoading(false);
    }
  }, [itemId]);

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

      await apiFetch(`/api/items/${itemId}/comments`, {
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

      await apiFetch(`/api/items/${itemId}/comments`, {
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

  // DELETE COMMENT OR REPLY
  const handleDelete = async (commentId) => {
    try {
      setError("");

      await apiFetch(
        `/api/items/${itemId}/comments/${commentId}`,
        {
          method: "DELETE",
        }
      );

      await loadComments();
    } catch (error) {
      setError(error.message);
    }
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <section className="item-comments">
      <div className="item-comments-header">
        <h4>Community conversation</h4>
        <span className="item-comments-count">
          {comments.length}{" "}
          {comments.length === 1 ? "comment" : "comments"}
        </span>
      </div>

      {user ? (
        <form
          className="item-comment-form"
          onSubmit={handleCommentSubmit}
        >
          <textarea
            value={newComment}
            onChange={(event) => setNewComment(event.target.value)}
            placeholder="Ask a question or leave a comment..."
            maxLength={1000}
            rows={3}
            required
          />

          <button
            type="submit"
            disabled={submitting || !newComment.trim()}
          >
            {submitting ? "Sending..." : "Post comment"}
          </button>
        </form>
      ) : (
        <p className="item-comments-login">
          Log in to leave a comment or reply.
        </p>
      )}

      {error && (
        <p className="item-comments-error" role="alert">
          {error}
        </p>
      )}

      {loading ? (
        <p className="item-comments-status">Loading comments...</p>
      ) : comments.length === 0 ? (
        <p className="item-comments-empty">
          No comments yet. Start the conversation!
        </p>
      ) : (
        <div className="item-comments-list">
          {comments.map((comment) => (
            <article
              className="item-comment"
              key={comment._id}
            >
              <div className="item-comment-main">
                <div className="item-comment-meta">
                  <strong>
                    {comment.author?.name || "Community member"}
                  </strong>

                  <time dateTime={comment.createdAt}>
                    {formatDate(comment.createdAt)}
                  </time>
                </div>

                <p className="item-comment-text">
                  {comment.content}
                </p>

                <div className="item-comment-actions">
                  {user && (
                    <button
                      type="button"
                      className="item-comment-reply-button"
                      onClick={() => {
                        setReplyingTo(
                          replyingTo === comment._id
                            ? null
                            : comment._id
                        );
                        setReplyContent("");
                      }}
                    >
                      {replyingTo === comment._id
                        ? "Cancel reply"
                        : "Reply"}
                    </button>
                  )}

                  {isCommentAuthor(comment) && (
                    <button
                      type="button"
                      className="item-comment-delete-button"
                      onClick={() => handleDelete(comment._id)}
                    >
                      Delete
                    </button>
                  )}
                </div>

                {replyingTo === comment._id && user && (
                  <form
                    className="item-reply-form"
                    onSubmit={(event) =>
                      handleReplySubmit(event, comment._id)
                    }
                  >
                    <textarea
                      value={replyContent}
                      onChange={(event) =>
                        setReplyContent(event.target.value)
                      }
                      placeholder="Write your reply..."
                      maxLength={1000}
                      rows={2}
                      required
                    />

                    <button
                      type="submit"
                      disabled={submitting || !replyContent.trim()}
                    >
                      {submitting ? "Sending..." : "Send reply"}
                    </button>
                  </form>
                )}
              </div>

              {comment.replies?.length > 0 && (
                <div className="item-comment-replies">
                  {comment.replies.map((reply) => (
                    <div
                      className="item-reply"
                      key={reply._id}
                    >
                      <div className="item-comment-meta">
                        <strong>
                          {reply.author?.name || "Community member"}
                        </strong>

                        <time dateTime={reply.createdAt}>
                          {formatDate(reply.createdAt)}
                        </time>
                      </div>

                      <p className="item-comment-text">
                        {reply.content}
                      </p>

                      {isCommentAuthor(reply) && (
                        <button
                          type="button"
                          className="item-comment-delete-button"
                          onClick={() => handleDelete(reply._id)}
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

export default ItemComments;
