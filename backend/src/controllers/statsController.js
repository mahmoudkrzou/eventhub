import Registration from '../models/Registration.js';

const getTopVenues = async (request, response) => {
  const venues = await Registration.aggregate([
    {
      $lookup: {
        from: 'events',
        localField: 'event',
        foreignField: '_id',
        as: 'event',
      },
    },
    {
      $unwind: '$event',
    },
    {
      $group: {
        _id: '$event.venue',
        registrationCount: {
          $sum: 1,
        },
      },
    },
    {
      $sort: {
        registrationCount: -1,
      },
    },
    {
      $limit: 5,
    },
    {
      $lookup: {
        from: 'venues',
        localField: '_id',
        foreignField: '_id',
        as: 'venue',
      },
    },
    {
      $unwind: '$venue',
    },
    {
      $project: {
        _id: 0,
        venue: {
          _id: '$venue._id',
          name: '$venue.name',
          city: '$venue.city',
          address: '$venue.address',
          capacity: '$venue.capacity',
        },
        registrationCount: 1,
      },
    },
  ]);

  response.status(200).json({
    data: venues,
  });
};

export { getTopVenues };