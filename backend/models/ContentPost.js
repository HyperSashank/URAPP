
const createModel = require('../utils/modelUtils');

const ContentPost = createModel('ContentPost');

module.exports = {
  ...ContentPost,

  async getByCategory(userId, category) {
    return ContentPost.findByUser(userId, {
      category
    });
  }
};
