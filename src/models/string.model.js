import mongoose from 'mongoose';

const stringSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
      unique: true,
    },
    value: {
      type: String,
      required: true,
      index: true,
    },
    properties: {
      length: {
        type: Number,
        required: true,
      },
      is_palindrome: {
        type: Boolean,
        required: true,
      },
      unique_characters: {
        type: Number,
        required: true,
      },
      word_count: {
        type: Number,
        required: true,
      },
      sha256_hash: {
        type: String,
        required: true,
      },
      character_frequency_map: {
        type: Map,
        of: Number,
        required: true,
      },
    },

    created_at: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

stringSchema.index({ 'properties.is_palindrome': 1 });
stringSchema.index({ 'properties.length': 1 });
stringSchema.index({ 'properties.word_count': 1 });

const StringModel =
  mongoose.models.String || mongoose.model('String', stringSchema);
export default StringModel;
