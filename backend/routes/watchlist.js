
import express from 'express';
import Anime from '../models/Anime.js';

const router = express.Router();

// GET: Retrieve a user's watchlist
router.get('/:userId', async (req, res) => {
  try {
    const anime = await Anime.find({
      userId: req.params.userId
    });

    res.json(anime);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

// POST: Add anime to watchlist
router.post('/', async (req, res) => {
  try {
    const { userId, animeId, title, image } = req.body;

    const anime = await Anime.create({
      userId,
      animeId,
      title,
      image
    });

    res.status(201).json(anime);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// PATCH: Update watch status
router.patch('/:id', async (req, res) => {
  try {
    const anime = await Anime.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    );

    if (!anime) {
      return res.status(404).json({ message: 'Anime not found' });
    }

    res.json(anime);
  } catch (error) {
    res.status(400).json({ message: error.message });
  }
});

// DELETE: Remove anime from watchlist
router.delete('/:id', async (req, res) => {
  try {
    const anime = await Anime.findByIdAndDelete(req.params.id);

    if (!anime) {
      return res.status(404).json({ message: 'Anime not found' });
    }

    res.json({ message: 'Anime removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

export default router;
