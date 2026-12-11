import { Router } from 'express';
import mongoose from 'mongoose';
import Resume from '../models/Resume.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.use(protect);

const valid = (id) => mongoose.isValidObjectId(id);

router.get('/', async (req, res) => {
  const list = await Resume.find({ user: req.user._id })
    .select('title template personal.fullName updatedAt')
    .sort({ updatedAt: -1 });
  res.json(list);
});

router.post('/', async (req, res) => {
  const resume = await Resume.create({
    user: req.user._id,
    title: req.body.title || 'Untitled resume',
    personal: { fullName: req.user.name, email: req.user.email },
  });
  res.status(201).json(resume);
});

router.get('/:id', async (req, res) => {
  if (!valid(req.params.id)) return res.status(404).json({ message: 'Resume not found.' });
  const resume = await Resume.findOne({ _id: req.params.id, user: req.user._id });
  if (!resume) return res.status(404).json({ message: 'Resume not found.' });
  res.json(resume);
});

router.put('/:id', async (req, res) => {
  if (!valid(req.params.id)) return res.status(404).json({ message: 'Resume not found.' });
  const { _id, user, createdAt, updatedAt, __v, ...data } = req.body;
  const resume = await Resume.findOneAndUpdate(
    { _id: req.params.id, user: req.user._id },
    data,
    { new: true, runValidators: true }
  );
  if (!resume) return res.status(404).json({ message: 'Resume not found.' });
  res.json(resume);
});

router.delete('/:id', async (req, res) => {
  if (!valid(req.params.id)) return res.status(404).json({ message: 'Resume not found.' });
  await Resume.deleteOne({ _id: req.params.id, user: req.user._id });
  res.json({ ok: true });
});

export default router;
