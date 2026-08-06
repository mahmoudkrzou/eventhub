import mongoose from 'mongoose';

const connectDatabase = async () => {
    
  const mongoUri = process.env.MONGODB_URI;

  if (!mongoUri) {
    throw new Error('MONGODB_URI is not defined');
  }

  const connection = await mongoose.connect(mongoUri, {
    serverSelectionTimeoutMS: 5000,
  });

  console.log(`MongoDB connected: ${connection.connection.host}`);
};

export default connectDatabase;


// mongoose.connect() is asynchronous because connecting takes time.
// await pauses startup until the connection succeeds or fails.
// Missing configuration produces a clear error.
// The five-second timeout prevents the application from hanging too long when MongoDB is unavailable.
// The connection function has one responsibility: connecting to MongoDB.