
const { ObjectId } = require('mongodb');
const { getDB } = require('../config/database');
const ContentPost = require('../models/ContentPost');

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

const isValidDate = (date) => {
  if (!date) return true;

  if (
    typeof date !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(date)
  ) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00.000Z`);

  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date;
};

const getUserId = (req) => new ObjectId(req.user.id);

const getProductionStatus = (post) => {
  if (post.publishedLink && post.publishedLink.trim()) {
    return 'Published';
  }

  if (post.shoot && post.edit) {
    return 'Ready to Publish';
  }

  if (post.shoot || post.edit) {
    return 'In Production';
  }

  return 'Idea';
};

const validateContent = (body) => {
  const {
    title,
    shoot,
    edit,
    referenceLink,
    platform,
    category,
    plannedDate,
    publishedLink,
    description
  } = body;

  if (
    typeof title !== 'string' ||
    !title.trim() ||
    typeof shoot !== 'boolean' ||
    typeof edit !== 'boolean' ||
    !PLATFORMS.includes(platform) ||
    !CATEGORIES.includes(category) ||
    !isValidDate(plannedDate) ||
    (
      referenceLink !== undefined &&
      typeof referenceLink !== 'string'
    ) ||
    (
      publishedLink !== undefined &&
      typeof publishedLink !== 'string'
    ) ||
    (
      description !== undefined &&
      typeof description !== 'string'
    )
  ) {
    return false;
  }

  if (edit && !referenceLink?.trim()) {
    return false;
  }

  return true;
};

const normalizeContent = (body) => ({
  title: body.title.trim(),
  shoot: body.shoot,
  edit: body.edit,
  referenceLink: (body.referenceLink || '').trim(),
  platform: body.platform,
  category: body.category,
  plannedDate: body.plannedDate || '',
  publishedLink: (body.publishedLink || '').trim(),
  description: (body.description || '').trim()
});

const serializePost = (post) => ({
  ...post,
  _id: post._id.toString(),
  status: getProductionStatus(post)
});

// GET /api/content/overview
const getOverview = async (req, res, next) => {
  try {
    const userId = getUserId(req);

    const posts = await ContentPost.collection()
      .find({ userId })
      .sort({ createdAt: -1 })
      .toArray();

    const serializedPosts = posts.map(serializePost);

    const totals = {
      total: serializedPosts.length,
      ideas: 0,
      inProduction: 0,
      readyToPublish: 0,
      published: 0
    };

    serializedPosts.forEach((post) => {
      switch (post.status) {
        case 'Idea':
          totals.ideas++;
          break;

        case 'In Production':
          totals.inProduction++;
          break;

        case 'Ready to Publish':
          totals.readyToPublish++;
          break;

        case 'Published':
          totals.published++;
          break;

        default:
          break;
      }
    });

    return res.status(200).json({
      success: true,
      data: {
        posts: serializedPosts,
        totals
      }
    });

  } catch (error) {
    next(error);
  }
};

// POST /api/content
const createContent = async (req, res, next) => {
  try {
    if (!validateContent(req.body || {})) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid content details. Reference link is required when editing is completed.'
      });
    }

    const now = new Date();

    const document = {
      userId: getUserId(req),
      ...normalizeContent(req.body),
      createdAt: now,
      updatedAt: now
    };

    const result = await ContentPost.collection().insertOne(document);

    return res.status(201).json({
      success: true,
      message: 'Content added successfully.',
      data: serializePost({
        ...document,
        _id: result.insertedId
      })
    });

  } catch (error) {
    next(error);
  }
};

// PUT /api/content/:id
const updateContent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid content ID.'
      });
    }

    if (!validateContent(req.body || {})) {
      return res.status(400).json({
        success: false,
        message: 'Please provide valid content details. Reference link is required when editing is completed.'
      });
    }

    const result = await ContentPost.collection().findOneAndUpdate(
      {
        _id: new ObjectId(id),
        userId: getUserId(req)
      },
      {
        $set: {
          ...normalizeContent(req.body),
          updatedAt: new Date()
        }
      },
      {
        returnDocument: 'after'
      }
    );

    const updatedPost = result?.value || result;

    if (!updatedPost) {
      return res.status(404).json({
        success: false,
        message: 'Content not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Content updated successfully.',
      data: serializePost(updatedPost)
    });

  } catch (error) {
    next(error);
  }
};

// DELETE /api/content/:id
const deleteContent = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (!ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid content ID.'
      });
    }

    const result = await ContentPost.collection().deleteOne({
      _id: new ObjectId(id),
      userId: getUserId(req)
    });

    if (!result.deletedCount) {
      return res.status(404).json({
        success: false,
        message: 'Content not found.'
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Content deleted successfully.'
    });

  } catch (error) {
    next(error);
  }
};

module.exports = {
  getOverview,
  createContent,
  updateContent,
  deleteContent
};
