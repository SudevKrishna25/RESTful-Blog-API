/**
 * Post Service Unit Tests
 */

const postService = require('../../../src/services/post.service');
const postRepository = require('../../../src/repositories/post.repository');
const AppError = require('../../../src/utils/AppError');

// Mock dependencies
jest.mock('../../../src/repositories/post.repository');

describe('PostService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('createPost', () => {
    it('should create a post successfully', async () => {
      const mockPost = {
        id: 'post-id-1',
        title: 'Test Post',
        content: 'Test content here',
        author_id: 'user-id-1',
      };
      postRepository.create.mockResolvedValue(mockPost);

      const result = await postService.createPost(
        { title: 'Test Post', content: 'Test content here' },
        'user-id-1'
      );

      expect(result).toEqual(mockPost);
      expect(postRepository.create).toHaveBeenCalledWith({
        title: 'Test Post',
        content: 'Test content here',
        author_id: 'user-id-1',
      });
    });
  });

  describe('getAllPosts', () => {
    it('should return paginated posts', async () => {
      postRepository.findAll.mockResolvedValue({
        posts: [{ id: 'post-1' }, { id: 'post-2' }],
        total: 2,
      });

      const result = await postService.getAllPosts({ page: 1, limit: 10 });

      expect(result.posts).toHaveLength(2);
      expect(result.pagination).toHaveProperty('page', 1);
      expect(result.pagination).toHaveProperty('total', 2);
    });

    it('should pass search parameter to repository', async () => {
      postRepository.findAll.mockResolvedValue({ posts: [], total: 0 });

      await postService.getAllPosts({ page: 1, limit: 10, search: 'test' });

      expect(postRepository.findAll).toHaveBeenCalledWith(
        expect.objectContaining({ search: 'test' })
      );
    });
  });

  describe('getPostById', () => {
    it('should return a post when found', async () => {
      const mockPost = { id: 'post-id-1', title: 'Test' };
      postRepository.findById.mockResolvedValue(mockPost);

      const result = await postService.getPostById('post-id-1');

      expect(result).toEqual(mockPost);
    });

    it('should throw not found error when post does not exist', async () => {
      postRepository.findById.mockResolvedValue(null);

      await expect(postService.getPostById('non-existent')).rejects.toThrow(AppError);
      await expect(postService.getPostById('non-existent')).rejects.toMatchObject({
        statusCode: 404,
      });
    });
  });

  describe('updatePost', () => {
    const user = { id: 'user-id-1', role: 'USER' };

    it('should update post when user is owner', async () => {
      postRepository.findById.mockResolvedValue({
        id: 'post-id-1',
        author_id: 'user-id-1',
      });
      postRepository.update.mockResolvedValue({
        id: 'post-id-1',
        title: 'Updated',
      });

      const result = await postService.updatePost('post-id-1', { title: 'Updated' }, user);

      expect(result.title).toBe('Updated');
    });

    it('should update post when user is admin', async () => {
      const admin = { id: 'admin-id', role: 'ADMIN' };
      postRepository.findById.mockResolvedValue({
        id: 'post-id-1',
        author_id: 'other-user-id',
      });
      postRepository.update.mockResolvedValue({ id: 'post-id-1', title: 'Updated' });

      const result = await postService.updatePost('post-id-1', { title: 'Updated' }, admin);

      expect(result.title).toBe('Updated');
    });

    it('should throw forbidden when user is not owner or admin', async () => {
      const otherUser = { id: 'other-user', role: 'USER' };
      postRepository.findById.mockResolvedValue({
        id: 'post-id-1',
        author_id: 'user-id-1',
      });

      await expect(
        postService.updatePost('post-id-1', { title: 'Updated' }, otherUser)
      ).rejects.toMatchObject({ statusCode: 403 });
    });

    it('should throw not found when post does not exist', async () => {
      postRepository.findById.mockResolvedValue(null);

      await expect(
        postService.updatePost('non-existent', { title: 'Updated' }, user)
      ).rejects.toMatchObject({ statusCode: 404 });
    });
  });

  describe('deletePost', () => {
    it('should delete post when user is owner', async () => {
      const user = { id: 'user-id-1', role: 'USER' };
      postRepository.findById.mockResolvedValue({
        id: 'post-id-1',
        author_id: 'user-id-1',
      });
      postRepository.delete.mockResolvedValue({});

      await postService.deletePost('post-id-1', user);

      expect(postRepository.delete).toHaveBeenCalledWith('post-id-1');
    });

    it('should throw forbidden when user is not owner', async () => {
      const user = { id: 'other-user', role: 'USER' };
      postRepository.findById.mockResolvedValue({
        id: 'post-id-1',
        author_id: 'user-id-1',
      });

      await expect(postService.deletePost('post-id-1', user)).rejects.toMatchObject({
        statusCode: 403,
      });
    });
  });
});
