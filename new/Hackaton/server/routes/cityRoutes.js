const express = require('express');
const router = express.Router();
const { getCities, getCity, getCountries } = require('../controllers/cityController');

router.get('/', getCities);
router.get('/countries', getCountries);
router.get('/:id', getCity);

module.exports = router;
