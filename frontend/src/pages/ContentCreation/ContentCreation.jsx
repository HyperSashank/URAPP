
import { useMemo, useState } from 'react';
import useContent from '../../hooks/useContent';
import { useSelectedDate } from '../../context/SelectedDateContext';
import './ContentCreation.css';

const PLATFORMS = [
  'Instagram',
  'YouTube',
  'Facebook',
  'Other'
];

const CATEGORIES = [
  'Reel',
  'Short',
  'Video',
  'Post',
  'Story',
  'Other'
];

const EMPTY_FORM = {
  title: '',
  shoot: false,
  edit: false,
  referenceLink: '',
  platform: 'Instagram',
  category: 'Reel',
  plannedDate: '',
  publishedLink: '',
  description: ''
};

const getStatus = (post) => {
  if (post.publishedLink?.trim()) return 'Published';
  if (post.shoot && post.edit) return 'Ready to Publish';
  if (post.shoot || post.edit) return 'In Production';
  return 'Idea';
};

const STATUS_CLASS = {
  'Idea': 'idea',
  'In Production': 'production',
  'Ready to Publish': 'ready',
  'Published': 'published'
};

const ContentCreation = () => {
  const { selectedDate } = useSelectedDate();

  const {
    posts,
    totals,
    loading,
    saving,
    error,
    addContent,
    editContent,
    removeContent
  } = useContent();

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState({ ...EMPTY_FORM });

  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');
  const [message, setMessage] = useState('');

  const filteredPosts = useMemo(() => {
    return posts.filter(post => {
      const status = getStatus(post);

      const matchesFilter =
        filter === 'All' || status === filter;

      const matchesSearch =
        post.title.toLowerCase().includes(search.toLowerCase()) ||
        post.category.toLowerCase().includes(search.toLowerCase()) ||
        post.platform.toLowerCase().includes(search.toLowerCase());

      return matchesFilter && matchesSearch;
    });
  }, [posts, filter, search]);

  const updateField = (field, value) => {
    setForm(previous => ({
      ...previous,
      [field]: value
    }));
  };

  const resetForm = () => {
    setForm({ ...EMPTY_FORM });
    setEditingId(null);
    setShowForm(false);
  };

  const openAddForm = () => {
    setMessage('');
    setForm({
      ...EMPTY_FORM,
      plannedDate: selectedDate || ''
    });
    setEditingId(null);
    setShowForm(true);
  };

  const openEditForm = (post) => {
    setMessage('');

    setForm({
      title: post.title || '',
      shoot: Boolean(post.shoot),
      edit: Boolean(post.edit),
      referenceLink: post.referenceLink || '',
      platform: post.platform || 'Instagram',
      category: post.category || 'Reel',
      plannedDate: post.plannedDate || '',
      publishedLink: post.publishedLink || '',
      description: post.description || ''
    });

    setEditingId(post._id);
    setShowForm(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setMessage('');

    if (!form.title.trim()) {
      setMessage('Please enter a content title.');
      return;
    }

    if (form.edit && !form.referenceLink.trim()) {
      setMessage('Reference link is mandatory when Edit is checked.');
      return;
    }

    const payload = {
      ...form,
      title: form.title.trim(),
      referenceLink: form.referenceLink.trim(),
      publishedLink: form.publishedLink.trim(),
      description: form.description.trim()
    };

    const result = editingId
      ? await editContent(editingId, payload)
      : await addContent(payload);

    if (result.success) {
      setMessage(
        editingId
          ? 'Content updated successfully.'
          : 'Content added successfully.'
      );
      resetForm();
    } else {
      setMessage(result.message || 'Unable to save content.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this content?')) {
      return;
    }

    const result = await removeContent(id);

    setMessage(
      result.success
        ? 'Content deleted successfully.'
        : result.message
    );
  };

  const handlePublishLink = async (post) => {
    const link = window.prompt(
      'Enter the published content URL:',
      post.publishedLink || ''
    );

    if (link === null) return;

    if (!link.trim()) {
      setMessage('Please enter a published link.');
      return;
    }

    const result = await editContent(post._id, {
      title: post.title,
      shoot: post.shoot,
      edit: post.edit,
      referenceLink: post.referenceLink || '',
      platform: post.platform,
      category: post.category,
      plannedDate: post.plannedDate || '',
      publishedLink: link.trim(),
      description: post.description || ''
    });

    setMessage(
      result.success
        ? 'Content marked as published.'
        : result.message
    );
  };

  if (loading) {
    return (
      <div className="content-loading">
        <div className="content-loader"></div>
        <p>Loading your content workspace...</p>
      </div>
    );
  }

  return (
    <div className="content-page">

      {/* Header */}
      <header className="content-header">
        <div>
          <span className="content-eyebrow">CREATOR WORKSPACE</span>
          <h1>Content <span>Creation</span></h1>
          <p>Plan, shoot, edit and publish your content.</p>
        </div>

        <button
          className="content-primary-btn"
          onClick={openAddForm}
        >
          + Add Content
        </button>
      </header>

      {error && (
        <div className="content-alert error">{error}</div>
      )}

      {message && (
        <div className="content-alert">{message}</div>
      )}

      {/* Statistics */}
      <section className="content-stats">
        <div className="content-stat-card">
          <span className="content-stat-icon">📋</span>
          <div>
            <span>Total Content</span>
            <h2>{totals.total}</h2>
          </div>
        </div>

        <div className="content-stat-card">
          <span className="content-stat-icon">💡</span>
          <div>
            <span>Ideas</span>
            <h2>{totals.ideas}</h2>
          </div>
        </div>

        <div className="content-stat-card">
          <span className="content-stat-icon">🎬</span>
          <div>
            <span>In Production</span>
            <h2>{totals.inProduction}</h2>
          </div>
        </div>

        <div className="content-stat-card">
          <span className="content-stat-icon">🚀</span>
          <div>
            <span>Ready to Publish</span>
            <h2>{totals.readyToPublish}</h2>
          </div>
        </div>

        <div className="content-stat-card">
          <span className="content-stat-icon">✅</span>
          <div>
            <span>Published</span>
            <h2>{totals.published}</h2>
          </div>
        </div>
      </section>

      {/* Add / Edit Form */}
      {showForm && (
        <section className="content-form-card">

          <div className="content-section-heading">
            <div>
              <span className="content-eyebrow">CONTENT DETAILS</span>
              <h2>{editingId ? 'Edit Content' : 'Add New Content'}</h2>
            </div>

            <button
              className="content-close-btn"
              type="button"
              onClick={resetForm}
            >
              ✕
            </button>
          </div>

          <form onSubmit={handleSubmit}>

            <div className="content-form-grid">

              <div className="content-field content-full">
                <label>Content Title *</label>
                <input
                  type="text"
                  placeholder="e.g. My Gym Transformation Reel"
                  value={form.title}
                  onChange={e => updateField('title', e.target.value)}
                  required
                />
              </div>

              <div className="content-field">
                <label>Platform</label>
                <select
                  value={form.platform}
                  onChange={e => updateField('platform', e.target.value)}
                >
                  {PLATFORMS.map(item => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div className="content-field">
                <label>Content Category</label>
                <select
                  value={form.category}
                  onChange={e => updateField('category', e.target.value)}
                >
                  {CATEGORIES.map(item => (
                    <option key={item} value={item}>{item}</option>
                  ))}
                </select>
              </div>

              <div className="content-field">
                <label>Planned Date</label>
                <input
                  type="date"
                  value={form.plannedDate}
                  onChange={e => updateField('plannedDate', e.target.value)}
                />
              </div>

              <div className="content-field">
                <label>Published Link</label>
                <input
                  type="url"
                  placeholder="https://..."
                  value={form.publishedLink}
                  onChange={e => updateField('publishedLink', e.target.value)}
                />
              </div>

            </div>

            <div className="content-progress-box">
              <h3>Production Checklist</h3>
              <p>Mark the tasks that have been completed.</p>

              <div className="content-checkbox-row">

                <label className={`content-check-option ${form.shoot ? 'checked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={form.shoot}
                    onChange={e => updateField('shoot', e.target.checked)}
                  />
                  <span className="content-custom-check"></span>
                  <span>
                    <strong>🎥 Shoot</strong>
                    <small>Video shooting completed</small>
                  </span>
                </label>

                <label className={`content-check-option ${form.edit ? 'checked' : ''}`}>
                  <input
                    type="checkbox"
                    checked={form.edit}
                    onChange={e => updateField('edit', e.target.checked)}
                  />
                  <span className="content-custom-check"></span>
                  <span>
                    <strong>✂️ Edit</strong>
                    <small>Video editing completed</small>
                  </span>
                </label>

              </div>

              {form.edit && (
                <div className="content-field content-reference-field">
                  <label>
                    Reference Link <span>* Required</span>
                  </label>

                  <input
                    type="url"
                    placeholder="Paste the reference or editing link"
                    value={form.referenceLink}
                    onChange={e => updateField('referenceLink', e.target.value)}
                    required
                  />

                  <small>
                    A reference link is mandatory when editing is marked complete.
                  </small>
                </div>
              )}

            </div>

            <div className="content-field content-description">
              <label>Description / Notes</label>
              <textarea
                rows="3"
                placeholder="Add your ideas, script, captions or other notes..."
                value={form.description}
                onChange={e => updateField('description', e.target.value)}
              />
            </div>

            <div className="content-form-actions">
              <button
                type="button"
                className="content-cancel-btn"
                onClick={resetForm}
              >
                Cancel
              </button>

              <button
                type="submit"
                className="content-primary-btn"
                disabled={saving}
              >
                {saving
                  ? 'Saving...'
                  : editingId
                    ? 'Update Content'
                    : 'Save Content'}
              </button>
            </div>

          </form>
        </section>
      )}

      {/* Content List */}
      <section className="content-list-section">

        <div className="content-section-heading content-list-heading">
          <div>
            <span className="content-eyebrow">YOUR WORKSPACE</span>
            <h2>Content Library</h2>
          </div>

          <span className="content-count">
            {filteredPosts.length} items
          </span>
        </div>

        <div className="content-toolbar">
          <input
            type="search"
            placeholder="Search by title, category or platform..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />

          <select
            value={filter}
            onChange={e => setFilter(e.target.value)}
          >
            <option value="All">All Status</option>
            <option value="Idea">Idea</option>
            <option value="In Production">In Production</option>
            <option value="Ready to Publish">Ready to Publish</option>
            <option value="Published">Published</option>
          </select>
        </div>

        {filteredPosts.length === 0 ? (
          <div className="content-empty">
            <div>🎬</div>
            <h3>No content found</h3>
            <p>Add a new content idea to start building your library.</p>

            <button
              className="content-secondary-btn"
              onClick={openAddForm}
            >
              + Add Content
            </button>
          </div>
        ) : (
          <div className="content-card-grid">

            {filteredPosts.map(post => {
              const status = getStatus(post);

              return (
                <article className="content-item-card" key={post._id}>

                  <div className="content-item-top">
                    <span className="content-platform">
                      {post.platform}
                    </span>

                    <span className={`content-status ${STATUS_CLASS[status]}`}>
                      {status}
                    </span>
                  </div>

                  <h3>{post.title}</h3>

                  <div className="content-item-meta">
                    <span>{post.category}</span>
                    {post.plannedDate && (
                      <span>📅 {post.plannedDate}</span>
                    )}
                  </div>

                  <div className="content-item-checklist">
                    <span className={post.shoot ? 'completed' : ''}>
                      {post.shoot ? '✓' : '○'} Shoot
                    </span>

                    <span className={post.edit ? 'completed' : ''}>
                      {post.edit ? '✓' : '○'} Edit
                    </span>
                  </div>

                  {post.edit && post.referenceLink && (
                    <a
                      className="content-link"
                      href={post.referenceLink}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View Reference Link ↗
                    </a>
                  )}

                  {post.publishedLink && (
                    <a
                      className="content-link published-link"
                      href={post.publishedLink}
                      target="_blank"
                      rel="noreferrer"
                    >
                      View Published Content ↗
                    </a>
                  )}

                  {post.description && (
                    <p className="content-item-description">
                      {post.description}
                    </p>
                  )}

                  <div className="content-item-actions">

                    {status === 'Ready to Publish' && (
                      <button
                        className="content-publish-btn"
                        onClick={() => handlePublishLink(post)}
                      >
                        Mark Published
                      </button>
                    )}

                    <button
                      onClick={() => openEditForm(post)}
                    >
                      ✎ Edit
                    </button>

                    <button
                      className="content-delete-btn"
                      onClick={() => handleDelete(post._id)}
                    >
                      🗑 Delete
                    </button>

                  </div>

                </article>
              );
            })}

          </div>
        )}

      </section>

    </div>
  );
};

export default ContentCreation;
