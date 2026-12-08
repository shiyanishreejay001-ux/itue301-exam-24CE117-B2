const express = require('express');
const NodeCache = require('node-cache');
const Hub = require('../models/Hub');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();
const hubCache = new NodeCache({ stdTTL: 60, checkperiod: 120 });
const CACHE_KEY = 'hubs:all';

router.get('/', async (req, res, next) => {
  try {
    const cached = hubCache.get(CACHE_KEY);
    if (cached) {
      res.set('X-Cache', 'HIT');
      return res.json({ success: true, hubs: cached });
    }
    const hubs = await Hub.find().sort({ name: 1 });
    hubCache.set(CACHE_KEY, hubs);
    res.set('X-Cache', 'MISS');
    res.json({ success: true, hubs });
  } catch (error) {
    next(error);
  }
});

router.patch('/:id', authGuard, authorize('agent', 'admin'), async (req, res, next) => {
  try {
    const hub = await Hub.findById(req.params.id);
    if (!hub) return res.status(404).json({ success: false, message: 'Hub not found' });
    hub.isOperational = !hub.isOperational;
    await hub.save();
    hubCache.del(CACHE_KEY);
    res.json({ success: true, hub });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
