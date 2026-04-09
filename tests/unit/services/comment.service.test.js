/**
 * Comment Service Unit Tests
 */

const commentService = require('../../../src/services/comment.service');
const commentRepository = require('../../../src/repositories/comment.repository');
const postRepository = require('../../../src/repositories/post.repository');
const AppError = require('../../../src/utils/AppError');

// Mock dependencies
jest.mock('../../../src/repositories/comment.repository');
jest.mock('../../../src/repositories/post.repository');

describe('CommentService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createComment', () => {
    it('should create a comment successfully', async () => {
      postRepository.findById.mockResolvedValue({ id: 'post-id-1' });
      const mockComment = {
        id: 'comment-id-1',
        post_id: 'post-id-1',
        content: 'Great post!',
        author_id: 'user-id-1',
      };
      commentRepository.create.mockResolvedValue(mockComment);

      const result = await commentService.createComment(
        { post_id: 'post-id-1', content: 'Great post!' },
        'user-id-1'
      );

      expect(result).toEqual(mockComment);
    });

    it('should throw not found when post does not exist', async () => {
      postRepository.findById.mockResolvedValue(null);

      await expect(
        commentService.createComment(
          { post_id: 'non-existent', content: 'Comment' },
          'user-id-1'
        )
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('getAllComments', () => {
    it('should return paginated comments', async () => {
      commentRepository.findAll.mockResolvedValue({
        comments: [{ id: 'c1' }],
        total: 1,
      });

      const result = await commentService.getAllComments({ page: 1, limit: 10 });

      expect(result.comments).toHaveLength(1);
      expect(result.pagination).toHaveProperty('total', 1);
    });

    it('should filter by post_id', async () => {
      commentRepository.findAll.mockResolvedValue({ comments: [], total: 0 });

      await commentService.getAllComments({ page: 1, limit: 10, post_id: 'post-id-1' });

      expect(commentRepository.findAll).toHaveBeenCalledWith(
        expect.objectContaining({ post_id: 'post-id-1' })
      );
    });
  });

  describe('getCommentById', () => {
    it('should return a comment when found', async () => {
      const mockComment = { id: 'comment-id-1' };
      commentRepository.findById.mockResolvedValue(mockComment);

      const result = await commentService.getCommentById('comment-id-1');

      expect(result).toEqual(mockComment);
    });

    it('should throw not found when comment does not exist', async () => {
      commentRepository.findById.mockResolvedValue(null);

      await expect(commentService.getCommentById('non-existent')).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });

  describe('updateComment', () => {
    it('should update comment when user is owner', async () => {
      const user = { id: 'user-id-1', role: 'USER' };
      commentRepository.findById.mockResolvedValue({
        id: 'comment-id-1',
        author_id: 'user-id-1',
      });
      commentRepository.update.mockResolvedValue({
        id: 'comment-id-1',
        content: 'Updated',
      });

      const result = await commentService.updateComment(
        'comment-id-1', { content: 'Updated' }, user
      );

      expect(result.content).toBe('Updated');
    });

    it('should throw forbidden when user is not owner', async () => {
      const user = { id: 'other-user', role: 'USER' };
      commentRepository.findById.mockResolvedValue({
        id: 'comment-id-1',
        author_id: 'user-id-1',
      });

      await expect(
        commentService.updateComment('comment-id-1', { content: 'Updated' }, user)
      ).rejects.toMatchObject({ statusCode: 403 });
    });
  });

  describe('deleteComment', () => {
    it('should delete comment when user is owner', async () => {
      const user = { id: 'user-id-1', role: 'USER' };
      commentRepository.findById.mockResolvedValue({
        id: 'comment-id-1',
        author_id: 'user-id-1',
      });
      commentRepository.delete.mockResolvedValue({});

      await commentService.deleteComment('comment-id-1', user);

      expect(commentRepository.delete).toHaveBeenCalledWith('comment-id-1');
    });

    it('should allow admin to delete any comment', async () => {
      const admin = { id: 'admin-id', role: 'ADMIN' };
      commentRepository.findById.mockResolvedValue({
        id: 'comment-id-1',
        author_id: 'other-user',
      });
      commentRepository.delete.mockResolvedValue({});

      await commentService.deleteComment('comment-id-1', admin);

      expect(commentRepository.delete).toHaveBeenCalledWith('comment-id-1');
    });
  });
});
