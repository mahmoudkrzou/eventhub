import mongoose from 'mongoose';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'User name is required'],
    trim: true,
    maxlength: [100, 'User name cannot exceed 100 characters'],
  },
  email: {
    type: String,
    required: [true, 'User email is required'],
    trim: true,
    lowercase: true,
    unique: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
  },
});

const User = mongoose.model('User', userSchema);

export default User;


// For name:

// type: String: only string values are accepted.
// required: rejects a missing or empty name.
// trim: removes surrounding spaces.
// maxlength: prevents unreasonable values.

// For email:

// lowercase: stores USER@EXAMPLE.COM as user@example.com.
// unique: creates a unique MongoDB index for email.
// match: applies basic email-format validation.

// unique: true is an index instruction, not a normal Mongoose validator. MongoDB ultimately enforces email uniqueness.