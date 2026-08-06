import User from '../models/User.js';

const getUsers = async (request, response) => {
  const users = await User.find()
    .select('name email')
    .sort({ name: 1 });

  response.status(200).json({
    data: users,
  });
};

export { getUsers };