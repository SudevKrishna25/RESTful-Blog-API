/**
 * Post Controller Unit Tests
 */

const postController = require('../../../src/controllers/post.controller');
const postService = require('../../../src/services/post.service');

jest.mock('../../../src/services/post.service');

describe('PostController', () => {
  let req, res, next;

  beforeEach(() => {
    jest.clearAllMocks();
    req = { body: {}, params: {}, query: {}, user: { id: 'user-1', role: 'USER' } };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
  });

  describe('createPost', () => {
    it('should return 201 with created post', async () => {
      req.body = { title: 'Test', content: 'Test content here' };
      postService.createPost.mockResolvedValue({ id: 'post-1', title: 'Test' });

      await postController.createPost(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: true })
      );
    });
  });

  describe('getAllPosts', () => {
    it('should return 200 with paginated posts', async () => {
      postService.getAllPosts.mockResolvedValue({
        posts: [{ id: 'post-1' }],
        pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
      });

      await postController.getAllPosts(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          pagination: expect.any(Object),
        })
      );
    });
  });

  describe('getPostById', () => {
    it('should return 200 with the post', async () => {
      req.params.id = 'post-1';
      postService.getPostById.mockResolvedValue({ id: 'post-1', title: 'Test' });

      await postController.getPostById(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
    });

    it('should call next on error', async () => {
      req.params.id = 'non-existent';
      const error = new Error('Not found');
      postService.getPostById.mockRejectedValue(error);

      await postController.getPostById(req, res, next);
      await new Promise((r) => setImmediate(r));

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('updatePost', () => {
    it('should return 200 with updated post', async () => {
      req.params.id = 'post-1';
      req.body = { title: 'Updated' };
      postService.updatePost.mockResolvedValue({ id: 'post-1', title: 'Updated' });

      await postController.updatePost(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe('deletePost', () => {
    it('should return 200 on successful delete', async () => {
      req.params.id = 'post-1';
      postService.deletePost.mockResolvedValue();

      await postController.deletePost(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });
});
