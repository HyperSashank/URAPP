
import React, { useEffect, useRef } from 'react';
import { useSelectedDate } from '../../context/SelectedDateContext';
import useLogMessage from '../../hooks/useLogMessage';
import './LogMessages.css';

const escapeHtml = (value) =>
  value.replace(/[&<>"']/g, (char) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;'
  })[char]);

// Allow only text, line breaks, paragraphs and yellow-highlighted spans.
const sanitizeMessageHtml = (html) => {
  if (typeof window === 'undefined') return '';

  const doc = new DOMParser().parseFromString(html || '', 'text/html');

  const cleanNode = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      return escapeHtml(node.textContent || '');
    }

    if (node.nodeType !== Node.ELEMENT_NODE) return '';

    const tag = node.tagName.toLowerCase();

    if (tag === 'script' || tag === 'style') return '';

    const children = Array.from(node.childNodes)
      .map(cleanNode)
      .join('');

    if (tag === 'br') return '<br>';

    if (tag === 'span') {
      const color = node.style.backgroundColor;

      if (
        color === 'rgb(255, 235, 59)' ||
        color === '#ffeb3b'
      ) {
        return `<span style="background-color:#ffeb3b;color:#111">${children}</span>`;
      }
    }

    if (tag === 'div' || tag === 'p') {
      return `${children}<br>`;
    }

    return children;
  };

  return Array.from(doc.body.childNodes)
    .map(cleanNode)
    .join('');
};

const getPlainText = (html) => {
  if (typeof window === 'undefined') return '';

  const doc = new DOMParser().parseFromString(html || '', 'text/html');
  return doc.body.textContent || '';
};

const formatDate = (date) => {
  if (!date) return '';

  return new Date(`${date}T00:00:00`).toLocaleDateString('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
};

const LogMessages = () => {
  const { selectedDate } = useSelectedDate();

  const {
    entry,
    entries,
    message,
    setMessage,
    loading,
    saving,
    error,
    success,
    save,
    remove
  } = useLogMessage(selectedDate);

  const editorRef = useRef(null);

  // Load saved content into the editor when the selected date changes.
  useEffect(() => {
    if (!loading && editorRef.current) {
      editorRef.current.innerHTML = sanitizeMessageHtml(message);
    }
  }, [selectedDate, loading]);

  const handleInput = () => {
    if (editorRef.current) {
      setMessage(editorRef.current.innerHTML);
    }
  };

  const applyHighlight = () => {
    const editor = editorRef.current;

    if (!editor) return;

    editor.focus();

    const selection = window.getSelection();

    if (!selection || selection.isCollapsed) return;

    // Apply actual yellow highlighting to the selected text.
    document.execCommand('hiliteColor', false, '#ffeb3b');

    handleInput();
  };

  const handleSave = async () => {
    await save();
  };

  const handleDelete = async () => {
    if (
      window.confirm('Are you sure you want to delete this journal entry?')
    ) {
      await remove();
    }
  };

  const safePreview = sanitizeMessageHtml(message);
  const plainMessage = getPlainText(message);

  return (
    <div className="log-page">

      <div className="log-header">
        <div>
          <span className="log-eyebrow">PERSONAL SPACE</span>
          <h1>Daily Journal</h1>
          <p>Capture your thoughts and moments from the day.</p>
        </div>

        <div className="log-date-card">
          <span>SELECTED DATE</span>
          <strong>{formatDate(selectedDate)}</strong>
        </div>
      </div>

      <div className="log-editor-card">

        <div className="log-editor-heading">
          <div>
            <h2>{entry ? 'Edit your day' : 'How was your day?'}</h2>
            <p>Write freely. This entry belongs to the selected date.</p>
          </div>

          {entry && (
            <span className="log-existing-badge">
              Existing entry
            </span>
          )}
        </div>

        <div className="log-toolbar">
          <button
            type="button"
            className="log-highlight-button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={applyHighlight}
            title="Highlight selected text in yellow"
          >
            A
          </button>

          <span>Select text and click A to highlight it yellow</span>
        </div>

        <div
          ref={editorRef}
          className="log-textarea log-rich-editor"
          contentEditable={!loading}
          suppressContentEditableWarning
          onInput={handleInput}
          data-placeholder="Start writing about your day..."
          role="textbox"
          aria-label="Daily journal message"
          aria-multiline="true"
        />

        <div className="log-editor-footer">
          <span>{plainMessage.length}/20,000 characters</span>

          <div className="log-actions">
            {entry && (
              <button
                type="button"
                className="log-delete-button"
                onClick={handleDelete}
                disabled={loading || saving}
              >
                Delete
              </button>
            )}

            <button
              type="button"
              className="log-save-button"
              onClick={handleSave}
              disabled={loading || saving || !plainMessage.trim()}
            >
              {saving ? 'Saving...' : 'Save Entry'}
            </button>
          </div>
        </div>

        {error && <div className="log-error">{error}</div>}
        {success && <div className="log-success">{success}</div>}
      </div>

      {plainMessage.trim() && (
        <div className="log-preview-card">
          <div className="log-section-heading">
            <h2>Preview</h2>
            <span>How your saved entry will appear</span>
          </div>

          <div
            className="log-preview-content"
            dangerouslySetInnerHTML={{ __html: safePreview }}
          />
        </div>
      )}

      <div className="log-history-card">
        <div className="log-section-heading">
          <div>
            <h2>Previous Entries</h2>
            <p>Your journal history</p>
          </div>

          <span className="log-count">
            {entries.length} {entries.length === 1 ? 'entry' : 'entries'}
          </span>
        </div>

        {loading ? (
          <div className="log-empty-state">Loading journal...</div>
        ) : entries.length === 0 ? (
          <div className="log-empty-state">
            <span className="log-empty-icon">✍️</span>
            <h3>No entries yet</h3>
            <p>Your daily thoughts will appear here.</p>
          </div>
        ) : (
          <div className="log-history-list">
            {entries.map((item) => (
              <div
                className={`log-history-item ${
                  item.date === selectedDate ? 'active' : ''
                }`}
                key={item._id}
              >
                <div className="log-history-date">
                  <strong>{formatDate(item.date)}</strong>

                  {item.date === selectedDate && (
                    <span>Selected</span>
                  )}
                </div>

                <p>
                  {getPlainText(item.message).slice(0, 180)}
                  {getPlainText(item.message).length > 180 ? '...' : ''}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export default LogMessages;
