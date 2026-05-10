const express = require('express');
const router = express.Router();
const { createStop, updateStop, deleteStop, reorderStops } = require('../controllers/stopController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.post('/', createStop);
router.put('/reorder', reorderStops);
router.route('/:id').put(updateStop).delete(deleteStop);

module.exports = router;
