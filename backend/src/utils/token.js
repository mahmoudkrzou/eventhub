import jwt from 'jsonwebtoken';

const tokenIssuer = 'eventhub-api';
const tokenAudience = 'eventhub-client';

const getTokenConfiguration = () => {
  const secret = process.env.JWT_SECRET;
  const expiresIn = process.env.JWT_EXPIRES_IN || '1h';

  if (!secret || secret.length < 32) {
    throw new Error(
      'JWT_SECRET must contain at least 32 characters',
    );
  }

  return {
    expiresIn,
    secret,
  };
};

const createAccessToken = (userId) => {
  const { expiresIn, secret } = getTokenConfiguration();

  return jwt.sign({}, secret, {
    subject: userId.toString(),
    expiresIn,
    issuer: tokenIssuer,
    audience: tokenAudience,
  });
};

const verifyAccessToken = (token) => {
  const { secret } = getTokenConfiguration();

  return jwt.verify(token, secret, {
    issuer: tokenIssuer,
    audience: tokenAudience,
  });
};

export { createAccessToken, verifyAccessToken };