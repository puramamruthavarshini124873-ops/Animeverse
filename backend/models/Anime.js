
import mongoose from 'mongoose';

const animeSchema = new mongoose.Schema({
  userId: {
    type: String,
    required: true
  },
  animeId: {
    type: Number,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  image: {
    type: String
  },
  status: {
    type: String,
    default: 'Plan to Watch'
  }
}, {
  timestamps: true
});

animeSchema.index(
  { userId: 1, animeId: 1 },
  { unique: true }
);

const Anime = mongoose.model('Anime', animeSchema);

export default Anime;
