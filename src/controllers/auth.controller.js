/**
 * Auth Controller
 * Handles HTTP requests for user registration and login.
 */

const authService = require('../services/auth.service');
const catchAsync = require('../utils/catchAsync');
const ApiResponse = require('../utils/apiResponse');

class AuthController {
  /**
   * POST /register
   * Register a new user
   */
  register = catchAsync(async (req, res) => {
    const { username, email, password } = req.body;

    const result = await authService.register({ username, email, password });

    return ApiResponse.created(res, 'User registered successfully.', {
      user: result.user,
      token: result.token,
    });
  });

  /**
   * POST /login
   * Login a user and return JWT
   */
  login = catchAsync(async (req, res) => {
    const { email, password } = req.body;

    const result = await authService.login({ email, password });

    return ApiResponse.ok(res, 'Login successful.', {
      user: result.user,
      token: result.token,
    });
  });
}

module.exports = new AuthController();
