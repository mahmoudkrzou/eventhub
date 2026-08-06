import Venue from '../models/Venue.js';

const getVenues = async (request, response) => {
  const venues = await Venue.find()
    .select('name city address capacity')
    .sort({
      city: 1,
      name: 1,
    });

  response.status(200).json({
    data: venues,
  });
};

export { getVenues };