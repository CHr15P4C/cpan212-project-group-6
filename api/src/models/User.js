import mongoose from 'mongoose';
import { jsonOptions } from './toJSON.js';

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'name is required'],
      trim: true,
      minlength: [2, 'name must be 2 to 100 characters'],
      maxlength: [100, 'name must be 2 to 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [254, 'email must be 254 characters or fewer'],
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'email must look like name@example.com'],
    },
passwordHash: {
  type: String,
  required: true,
  select: false,
},
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
    toJSON: {
      transform(doc, ret) {
        delete ret.passwordHash;
        return jsonOptions.transform(doc, ret);
      },
    },
  },
);

export const User = mongoose.model('User', userSchema);
