const express = require('express');
const router = express.Router();
const { createShareLink, getSharedTrip, revokeShareLink } = require('../controllers/shareController');
const { protect } = require('../middleware/auth');

router.get('/public/:token', getSharedTrip);
router.post('/trip/:tripId', protect, createShareLink);
router.delete('/:id', protect, revokeShareLink);

module.exports = router;
