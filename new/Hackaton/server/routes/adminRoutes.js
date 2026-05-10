const express = require('express');
const router = express.Router();
const { getStats, getUsers, getTrends, deleteUser } = require('../controllers/adminController');
const { protect, admin } = require('../middleware/auth');

router.use(protect, admin);
router.get('/stats', getStats);
router.get('/users', getUsers);
router.get('/trends', getTrends);
router.delete('/users/:id', deleteUser);

module.exports = router;
