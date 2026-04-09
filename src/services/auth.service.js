/**
 * Auth Service
 * Business logic for user registration and authentication.
 */

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const env = require('../config/env');
const userRepository = require('../repositories/user.repository');
const AppError = require('../utils/AppError');

class AuthService {
  /**
   * Register a new user
   * @param {object} data - { username, email, password }
   * @returns {Promise<{ user: object, token: string }>}
   */
  async register({ username, email, password }) {
    // Check if email already exists
    const existingEmail = await userRepository.findByEmail(email);
    if (existingEmail) {
      throw AppError.conflict('A user with this email already exists.');
    }

    // Check if username already exists
    const existingUsername = await userRepository.findByUsername(username);
    if (existingUsername) {
      throw AppError.conflict('A user with this username already exists.');
    }

    // Hash password
    const password_hash = await bcrypt.hash(password, env.BCRYPT_SALT_ROUNDS);

    // Create user
    const user = await userRepository.create({
      username,
      email,
      password_hash,
    });

    // Generate JWT
    const token = this._generateToken(user);

    return { user, token };
  }

  /**
   * Login a user
   * @param {object} data - { email, password }
   * @returns {Promise<{ user: object, token: string }>}
   */
  async login({ email, password }) {
    // Find user by email (includes password_hash)
    const user = await userRepository.findByEmail(email);
    if (!user) {
      throw AppError.unauthorized('Invalid email or password.');
    }

    // Compare passwords
    const isPasswordValid = await bcrypt.compare(password, user.password_hash);
    if (!isPasswordValid) {
      throw AppError.unauthorized('Invalid email or password.');
    }

    // Generate JWT
    const token = this._generateToken(user);

    // Remove password_hash from response
    const { password_hash, ...userWithoutPassword } = user;

    return { user: userWithoutPassword, token };
  }

  /**
   * Generate JWT token for a user
   * @param {object} user - User object with id, email, role
   * @returns {string} JWT token
   * @private
   */
  _generateToken(user) {
    return jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      env.JWT_SECRET,
      { expiresIn: env.JWT_EXPIRES_IN }
    );
  }
}

module.exports = new AuthService();
