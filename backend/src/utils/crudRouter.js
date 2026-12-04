import express from 'express';
import mongoose from 'mongoose';

/**
 * Builds a user-scoped CRUD Express router for any Mongoose model with a `userId` field.
 */
export function createUserCrudRouter(Model, { sortField = 'date', limitDefault = 60 } = {}) {
  const router = express.Router();

  router.get('/', async (req, res, next) => {
    try {
      const limit = Math.min(Math.max(Number(req.query.limit) || limitDefault, 1), 200);
      const docs = await Model.find({ userId: req.userId })
        .sort({ [sortField]: -1, createdAt: -1 })
        .limit(limit);
      res.json(docs);
    } catch (err) {
      next(err);
    }
  });

  router.post('/', async (req, res, next) => {
    try {
      const payload = { ...req.body, userId: req.userId };
      delete payload._id;
      const doc = await Model.create(payload);
      res.status(201).json(doc);
    } catch (err) {
      next(err);
    }
  });

  router.put('/:id', async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: 'Invalid record id' });
      }
      const doc = await Model.findOne({ _id: req.params.id, userId: req.userId });
      if (!doc) {
        return res.status(404).json({ error: 'Record not found' });
      }
      const updates = { ...req.body };
      delete updates._id;
      delete updates.userId;
      Object.assign(doc, updates);
      await doc.save();
      res.json(doc);
    } catch (err) {
      next(err);
    }
  });

  router.delete('/:id', async (req, res, next) => {
    try {
      if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: 'Invalid record id' });
      }
      const deleted = await Model.findOneAndDelete({ _id: req.params.id, userId: req.userId });
      if (!deleted) {
        return res.status(404).json({ error: 'Record not found' });
      }
      res.json({ deleted: true, id: req.params.id });
    } catch (err) {
      next(err);
    }
  });

  return router;
}

