/**
 * Auth Service Unit Tests
 */

const authService = require('../../../src/services/auth.service');
const userRepository = require('../../../src/repositories/user.repository');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const AppError = require('../../../src/utils/AppError');

// Mock dependencies
jest.mock('../../../src/repositories/user.repository');
jest.mock('bcryptjs');
jest.mock('jsonwebtoken');

describe('AuthService', () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('register', () => {
    const registerData = {
      username: 'testuser',
      email: 'test@example.com',
      password: 'password123',
    };

    it('should register a new user successfully', async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.findByUsername.mockResolvedValue(null);
      bcrypt.hash.mockResolvedValue('hashed_password');
      userRepository.create.mockResolvedValue({
        id: 'user-id-1',
        username: 'testuser',
        email: 'test@example.com',
        role: 'USER',
        created_at: new Date(),
      });
      jwt.sign.mockReturnValue('mock-jwt-token');

      const result = await authService.register(registerData);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('token');
      expect(result.user.username).toBe('testuser');
      expect(userRepository.findByEmail).toHaveBeenCalledWith('test@example.com');
      expect(userRepository.findByUsername).toHaveBeenCalledWith('testuser');
      expect(bcrypt.hash).toHaveBeenCalled();
      expect(userRepository.create).toHaveBeenCalled();
    });

    it('should throw conflict error if email already exists', async () => {
      userRepository.findByEmail.mockResolvedValue({ id: 'existing-id' });

      await expect(authService.register(registerData)).rejects.toThrow(AppError);
      await expect(authService.register(registerData)).rejects.toMatchObject({
        statusCode: 409,
      });
    });

    it('should throw conflict error if username already exists', async () => {
      userRepository.findByEmail.mockResolvedValue(null);
      userRepository.findByUsername.mockResolvedValue({ id: 'existing-id' });

      await expect(authService.register(registerData)).rejects.toThrow(AppError);
      await expect(authService.register(registerData)).rejects.toMatchObject({
        statusCode: 409,
      });
    });
  });

  describe('login', () => {
    const loginData = {
      email: 'test@example.com',
      password: 'password123',
    };

    it('should login successfully with valid credentials', async () => {
      userRepository.findByEmail.mockResolvedValue({
        id: 'user-id-1',
        username: 'testuser',
        email: 'test@example.com',
        password_hash: 'hashed_password',
        role: 'USER',
        created_at: new Date(),
      });
      bcrypt.compare.mockResolvedValue(true);
      jwt.sign.mockReturnValue('mock-jwt-token');

      const result = await authService.login(loginData);

      expect(result).toHaveProperty('user');
      expect(result).toHaveProperty('token');
      expect(result.user).not.toHaveProperty('password_hash');
      expect(bcrypt.compare).toHaveBeenCalledWith('password123', 'hashed_password');
    });

    it('should throw unauthorized error for non-existent email', async () => {
      userRepository.findByEmail.mockResolvedValue(null);

      await expect(authService.login(loginData)).rejects.toThrow(AppError);
      await expect(authService.login(loginData)).rejects.toMatchObject({
        statusCode: 401,
      });
    });

    it('should throw unauthorized error for wrong password', async () => {
      userRepository.findByEmail.mockResolvedValue({
        id: 'user-id-1',
        password_hash: 'hashed_password',
      });
      bcrypt.compare.mockResolvedValue(false);

      await expect(authService.login(loginData)).rejects.toThrow(AppError);
      await expect(authService.login(loginData)).rejects.toMatchObject({
        statusCode: 401,
      });
    });
  });
});
