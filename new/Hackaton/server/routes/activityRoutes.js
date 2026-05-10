const express = require('express');
const router = express.Router();
const { getActivities, getActivity, addActivityToStop, removeActivityFromStop } = require('../controllers/activityController');
const { protect } = require('../middleware/auth');

router.get('/', getActivities);
router.get('/:id', getActivity);
router.post('/stop/:stopId', protect, addActivityToStop);
router.delete('/stop/:stopId/:activityId', protect, removeActivityFromStop);

module.exports = router;
