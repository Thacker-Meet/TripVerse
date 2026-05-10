import { useState, useEffect } from 'react';
import API from '../api/axios';
import { FiSearch, FiMapPin, FiDollarSign, FiTrendingUp, FiStar, FiGlobe, FiChevronRight } from 'react-icons/fi';

const SEASON_INFO = {
  winter: { emoji: '❄️', label: 'Winter', color: '#60a5fa', bg: 'linear-gradient(135deg, #1e3a5f, #2d1b69)', desc: 'Perfect for heritage walks, desert safaris & sunny beaches' },
  summer: { emoji: '☀️', label: 'Summer', color: '#fbbf24', bg: 'linear-gradient(135deg, #92400e, #b45309)', desc: 'Beat the heat — hill stations, mountain treks & cool retreats' },
  monsoon: { emoji: '🌧️', label: 'Monsoon', color: '#34d399', bg: 'linear-gradient(135deg, #064e3b, #065f46)', desc: 'Lush greenery, waterfalls & magical backwater cruises' },
  'all-year': { emoji: '🌍', label: 'All Year', color: '#a78bfa', bg: 'linear-gradient(135deg, #4c1d95, #5b21b6)', desc: 'Great destinations any time of the year' },
};

const COUNTRY_TABS = [
  { key: '', label: '🌎 All', },
  { key: 'India', label: '🇮🇳 India' },
  { key: 'Japan', label: '🇯🇵 Japan' },
  { key: 'France', label: '🇫🇷 France' },
  { key: 'Italy', label: '🇮🇹 Italy' },
  { key: 'Thailand', label: '🇹🇭 Thailand' },
  { key: 'USA', label: '🇺🇸 USA' },
  { key: 'UK', label: '🇬🇧 UK' },
];

const TAG_COLORS = {
  beach: { bg: 'rgba(56,189,248,0.2)', color: '#38bdf8' },
  historic: { bg: 'rgba(251,191,36,0.2)', color: '#fbbf24' },
  food: { bg: 'rgba(251,146,60,0.2)', color: '#fb923c' },
  nature: { bg: 'rgba(74,222,128,0.2)', color: '#4ade80' },
  adventure: { bg: 'rgba(248,113,113,0.2)', color: '#f87171' },
  culture: { bg: 'rgba(196,181,253,0.2)', color: '#c4b5fd' },
  nightlife: { bg: 'rgba(244,114,182,0.2)', color: '#f472b6' },
  shopping: { bg: 'rgba(253,224,71,0.2)', color: '#fde047' },
  luxury: { bg: 'rgba(232,185,35,0.25)', color: '#e8b923' },
  romantic: { bg: 'rgba(251,113,133,0.2)', color: '#fb7185' },
  spiritual: { bg: 'rgba(192,132,252,0.2)', color: '#c084fc' },
  'hill-station': { bg: 'rgba(45,212,191,0.2)', color: '#2dd4bf' },
  desert: { bg: 'rgba(217,119,6,0.2)', color: '#d97706' },
  scenic: { bg: 'rgba(52,211,153,0.2)', color: '#34d399' },
  architecture: { bg: 'rgba(99,102,241,0.2)', color: '#818cf8' },
  heritage: { bg: 'rgba(245,158,11,0.2)', color: '#f59e0b' },
  art: { bg: 'rgba(167,139,250,0.2)', color: '#a78bfa' },
  urban: { bg: 'rgba(148,163,184,0.2)', color: '#94a3b8' },
  snow: { bg: 'rgba(186,230,253,0.25)', color: '#bae6fd' },
  diving: { bg: 'rgba(34,211,238,0.2)', color: '#22d3ee' },
  relaxation: { bg: 'rgba(134,239,172,0.2)', color: '#86efac' },
  temples: { bg: 'rgba(253,186,116,0.2)', color: '#fdba74' },
  budget: { bg: 'rgba(163,230,53,0.2)', color: '#a3e635' },
  technology: { bg: 'rgba(129,140,248,0.2)', color: '#818cf8' },
  cycling: { bg: 'rgba(52,211,153,0.2)', color: '#34d399' },
  wine: { bg: 'rgba(190,18,60,0.2)', color: '#e11d48' },
  ruins: { bg: 'rgba(180,83,9,0.2)', color: '#d97706' },
  coffee: { bg: 'rgba(180,83,9,0.2)', color: '#ca8a04' },
  modern: { bg: 'rgba(99,102,241,0.2)', color: '#818cf8' },
};

const getTagStyle = (tag) => TAG_COLORS[tag] || { bg: 'rgba(6,182,212,0.15)', color: '#06b6d4' };

export default function CitySearchPage() {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [country, setCountry] = useState('');
  const [tag, setTag] = useState('');
  const [season, setSeason] = useState('');

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (country) params.set('country', country);
    if (tag) params.set('tag', tag);
    if (season) params.set('season', season);
    API.get(`/cities?${params}`)
      .then(r => setCities(r.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, [search, country, tag, season]);

  const allTags = ['beach', 'historic', 'food', 'nature', 'adventure', 'culture', 'nightlife', 'shopping', 'luxury', 'romantic', 'spiritual', 'hill-station', 'desert', 'scenic'];

  const seasonBanner = season && SEASON_INFO[season];

  return (
    <div className="page-container animate-fadeIn">
      <div className="page-header">
        <h1>🌍 Discover Destinations</h1>
        <p>Find your perfect travel destination by season, country & interest</p>
      </div>

      {/* Season Filter */}
      <div className="city-season-bar">
        {Object.entries(SEASON_INFO).map(([key, info]) => (
          <button
            key={key}
            className={`city-season-pill ${season === key ? 'active' : ''}`}
            onClick={() => setSeason(season === key ? '' : key)}
            style={season === key ? { background: info.bg, borderColor: info.color, boxShadow: `0 0 20px ${info.color}33` } : {}}
          >
            <span className="city-season-emoji">{info.emoji}</span>
            <span>{info.label}</span>
          </button>
        ))}
      </div>

      {/* Season Banner */}
      {seasonBanner && (
        <div className="city-season-banner" style={{ background: seasonBanner.bg }}>
          <div className="city-season-banner-content">
            <span className="city-season-banner-emoji">{seasonBanner.emoji}</span>
            <div>
              <h3>Best places to visit in {seasonBanner.label}</h3>
              <p>{seasonBanner.desc}</p>
            </div>
          </div>
        </div>
      )}

      {/* Country Tabs */}
      <div className="city-country-tabs">
        {COUNTRY_TABS.map(tab => (
          <button
            key={tab.key}
            className={`city-country-tab ${country === tab.key ? 'active' : ''}`}
            onClick={() => setCountry(country === tab.key ? '' : tab.key)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Search & Filters */}
      <div className="glass-card" style={{ marginBottom: 24, padding: 20 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 2, minWidth: 200 }}>
            <FiSearch style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              placeholder="Search cities, states or countries... (e.g. Gujarat, Kerala, Japan)"
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ paddingLeft: 42 }}
            />
          </div>
          <select value={tag} onChange={e => setTag(e.target.value)} style={{ flex: 1, minWidth: 140 }}>
            <option value="">All Interests</option>
            {allTags.map(t => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1).replace('-', ' ')}</option>)}
          </select>
        </div>
      </div>

      {/* Results Count */}
      {!loading && (
        <div className="city-results-info">
          <FiGlobe size={16} />
          <span>
            Showing <strong>{cities.length}</strong> destination{cities.length !== 1 ? 's' : ''}
            {country ? ` in ${country}` : ''}
            {season ? ` for ${SEASON_INFO[season]?.label}` : ''}
            {tag ? ` • ${tag}` : ''}
          </span>
        </div>
      )}

      {/* City Grid */}
      {loading ? (
        <div className="loader"><div className="spinner" /></div>
      ) : cities.length === 0 ? (
        <div className="empty-state">
          <FiMapPin size={48} />
          <h3>No destinations found</h3>
          <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>Try adjusting your filters or search terms</p>
        </div>
      ) : (
        <div className="grid-3">
          {cities.map(city => (
            <div key={city._id} className="city-card glass-card" style={{ padding: 0, overflow: 'hidden' }}>
              <div className="city-card-img">
                {city.image ? (
                  <img
                    src={city.image}
                    alt={city.name}
                    className="city-card-photo"
                    loading="lazy"
                    onError={e => { e.target.style.display = 'none'; e.target.parentElement.classList.add('city-card-img-fallback'); }}
                  />
                ) : null}
                <div className="city-card-img-overlay" />
                <div className="city-card-badges">
                  <span className="badge badge-emerald"><FiTrendingUp size={10} /> {city.popularity}%</span>
                  {city.bestSeasons?.map(s => (
                    <span key={s} className="badge" style={{ background: `${SEASON_INFO[s]?.color}22`, color: SEASON_INFO[s]?.color }}>
                      {SEASON_INFO[s]?.emoji} {SEASON_INFO[s]?.label}
                    </span>
                  ))}
                </div>
              </div>
              <div className="city-card-body">
                <h3 className="city-card-title">{city.name}</h3>
                <p className="city-card-location">
                  <FiMapPin size={12} />
                  {city.state ? `${city.state}, ` : ''}{city.country}{city.region ? ` • ${city.region}` : ''}
                </p>
                <p className="city-card-desc">{city.description}</p>

                {/* Highlights */}
                {city.highlights?.length > 0 && (
                  <div className="city-card-highlights">
                    <FiStar size={12} style={{ color: 'var(--accent-orange)', flexShrink: 0, marginTop: 2 }} />
                    <span>{city.highlights.join(' • ')}</span>
                  </div>
                )}

                {/* Cost */}
                <div className="city-card-cost">
                  <span>Cost:</span>
                  {[1,2,3,4,5].map(n => <FiDollarSign key={n} size={13} style={{ color: n <= city.costIndex ? 'var(--accent-orange)' : 'var(--text-muted)' }} />)}
                </div>

                {/* Tags */}
                <div className="city-card-tags">
                  {city.tags?.map(t => {
                    const ts = getTagStyle(t);
                    return <span key={t} className="badge" style={{ background: ts.bg, color: ts.color, border: `1px solid ${ts.color}33` }}>{t}</span>;
                  })}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
