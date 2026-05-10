const City = require('../models/City');

// GET /api/cities
exports.getCities = async (req, res) => {
  try {
    const { search, country, region, tag, season, minCost, maxCost } = req.query;
    let filter = {};
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { country: { $regex: search, $options: 'i' } },
        { state: { $regex: search, $options: 'i' } },
        { region: { $regex: search, $options: 'i' } }
      ];
    }
    if (country) filter.country = { $regex: country, $options: 'i' };
    if (region) filter.region = { $regex: region, $options: 'i' };
    if (tag) filter.tags = { $in: [tag] };
    if (season) filter.bestSeasons = { $in: [season] };
    if (minCost || maxCost) {
      filter.costIndex = {};
      if (minCost) filter.costIndex.$gte = Number(minCost);
      if (maxCost) filter.costIndex.$lte = Number(maxCost);
    }
    const cities = await City.find(filter).sort('-popularity');
    res.json(cities);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/cities/countries — get list of all countries
exports.getCountries = async (req, res) => {
  try {
    const countries = await City.distinct('country');
    res.json(countries.sort());
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// GET /api/cities/:id
exports.getCity = async (req, res) => {
  try {
    const city = await City.findById(req.params.id);
    if (!city) return res.status(404).json({ message: 'City not found' });
    res.json(city);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
