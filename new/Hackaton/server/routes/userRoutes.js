const express = require('express');
const router = express.Router();
const { updateProfile, changePassword, deleteAccount, getSavedDestinations, saveDestination } = require('../controllers/userController');
const { protect } = require('../middleware/auth');

router.use(protect);
router.put('/profile', updateProfile);
router.put('/password', changePassword);
router.delete('/account', deleteAccount);
router.get('/destinations', getSavedDestinations);
router.post('/destinations/:cityId', saveDestination);

module.exports = router;
