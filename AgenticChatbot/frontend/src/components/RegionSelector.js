import React from 'react';
import '../styles/RegionSelector.css';

const regions = [
  { code: 'US', name: 'United States', flag: '🇺🇸' },
  { code: 'UK', name: 'United Kingdom', flag: '🇬🇧' },
  { code: 'DE', name: 'Germany', flag: '🇩🇪' },
  { code: 'FR', name: 'France', flag: '🇫🇷' },
  { code: 'JP', name: 'Japan', flag: '🇯🇵' },
  { code: 'CA', name: 'Canada', flag: '🇨🇦' },
  { code: 'AU', name: 'Australia', flag: '🇦🇺' },
];

function RegionSelector({ selectedRegion, onRegionChange }) {
  return (
    <div className="region-selector">
      <h3 className="region-selector-title">Select Region</h3>
      <div className="region-list">
        {regions.map((region) => (
          <button
            key={region.code}
            className={`region-item ${selectedRegion === region.code ? 'active' : ''}`}
            onClick={() => onRegionChange(region.code)}
          >
            <span className="region-flag">{region.flag}</span>
            <span className="region-name">{region.name}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

export default RegionSelector;
