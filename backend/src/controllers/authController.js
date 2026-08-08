import User from '../models/User.js';
import { verifyPassword } from '../utils/password.js';
import { createAccessToken } from '../utils/token.js';

const login = async (request, response) => {
  const { email, password } = request.body;

  const user = await User.findOne({
    email,
  }).select('+passwordHash');

  const passwordIsValid =
    user &&
    (await verifyPassword(password, user.passwordHash));

  if (!passwordIsValid) {
    const error = new Error('Invalid email or password');
    error.statusCode = 401;
    throw error;
  }

  const accessToken = createAccessToken(user._id);

  response.status(200).json({
    data: {
      accessToken,
      tokenType: 'Bearer',
      expiresIn: process.env.JWT_EXPIRES_IN || '1h',
      user: {
        _id: user._id,
        name: user.name,
        email: user.email,
      },
    },
  });
};

const getCurrentUser = async (request, response) => {
  response.status(200).json({
    data: {
      user: request.auth.user,
    },
  });
};

export { getCurrentUser, login };