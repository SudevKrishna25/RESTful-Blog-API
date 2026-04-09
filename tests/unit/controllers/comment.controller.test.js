/**
 * Comment Controller Unit Tests
 */

const commentController = require('../../../src/controllers/comment.controller');
const commentService = require('../../../src/services/comment.service');

jest.mock('../../../src/services/comment.service');

describe('CommentController', () => {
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

  describe('createComment', () => {
    it('should return 201 with created comment', async () => {
      req.body = { post_id: 'post-1', content: 'Nice post!' };
      commentService.createComment.mockResolvedValue({
        id: 'comment-1',
        content: 'Nice post!',
      });

      await commentController.createComment(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({ success: true })
      );
    });
  });

  describe('getAllComments', () => {
    it('should return 200 with paginated comments', async () => {
      req.query = { post_id: 'post-1' };
      commentService.getAllComments.mockResolvedValue({
        comments: [{ id: 'c1' }],
        pagination: { page: 1, limit: 10, total: 1, totalPages: 1 },
      });

      await commentController.getAllComments(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe('getCommentById', () => {
    it('should return 200 with the comment', async () => {
      req.params.id = 'comment-1';
      commentService.getCommentById.mockResolvedValue({ id: 'comment-1' });

      await commentController.getCommentById(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe('updateComment', () => {
    it('should return 200 with updated comment', async () => {
      req.params.id = 'comment-1';
      req.body = { content: 'Updated comment' };
      commentService.updateComment.mockResolvedValue({
        id: 'comment-1',
        content: 'Updated comment',
      });

      await commentController.updateComment(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });

  describe('deleteComment', () => {
    it('should return 200 on successful delete', async () => {
      req.params.id = 'comment-1';
      commentService.deleteComment.mockResolvedValue();

      await commentController.deleteComment(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
    });
  });
});
