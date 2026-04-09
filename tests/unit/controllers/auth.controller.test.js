/**
 * Auth Controller Unit Tests
 */

const authController = require('../../../src/controllers/auth.controller');
const authService = require('../../../src/services/auth.service');

jest.mock('../../../src/services/auth.service');

describe('AuthController', () => {
  let req, res, next;

  beforeEach(() => {
    jest.clearAllMocks();
    req = { body: {} };
    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
    };
    next = jest.fn();
  });

  describe('register', () => {
    it('should return 201 with user and token on successful registration', async () => {
      req.body = { username: 'test', email: 'test@test.com', password: 'pass123' };
      authService.register.mockResolvedValue({
        user: { id: '1', username: 'test', email: 'test@test.com', role: 'USER' },
        token: 'jwt-token',
      });

      await authController.register(req, res, next);

      expect(res.status).toHaveBeenCalledWith(201);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: 'User registered successfully.',
        })
      );
    });

    it('should call next with error on service failure', async () => {
      req.body = { username: 'test', email: 'test@test.com', password: 'pass123' };
      const error = new Error('Service failed');
      authService.register.mockRejectedValue(error);

      // catchAsync wraps in Promise.resolve().catch(next), so we await the handler
      const handler = authController.register;
      await handler(req, res, next);

      // Wait for microtask to settle
      await new Promise((r) => setImmediate(r));

      expect(next).toHaveBeenCalledWith(error);
    });
  });

  describe('login', () => {
    it('should return 200 with user and token on successful login', async () => {
      req.body = { email: 'test@test.com', password: 'pass123' };
      authService.login.mockResolvedValue({
        user: { id: '1', username: 'test', email: 'test@test.com', role: 'USER' },
        token: 'jwt-token',
      });

      await authController.login(req, res, next);

      expect(res.status).toHaveBeenCalledWith(200);
      expect(res.json).toHaveBeenCalledWith(
        expect.objectContaining({
          success: true,
          message: 'Login successful.',
        })
      );
    });

    it('should call next with error on invalid credentials', async () => {
      req.body = { email: 'test@test.com', password: 'wrong' };
      const error = new Error('Invalid credentials');
      authService.login.mockRejectedValue(error);

      const handler = authController.login;
      await handler(req, res, next);
      await new Promise((r) => setImmediate(r));

      expect(next).toHaveBeenCalledWith(error);
    });
  });
});
