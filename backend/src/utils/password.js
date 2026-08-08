import bcrypt from 'bcryptjs';

const passwordSaltRounds = 10;

const hashPassword = async (plainPassword) => {
  return bcrypt.hash(plainPassword, passwordSaltRounds);
};

const verifyPassword = async (plainPassword, passwordHash) => {
  return bcrypt.compare(plainPassword, passwordHash);
};

export { hashPassword, verifyPassword };