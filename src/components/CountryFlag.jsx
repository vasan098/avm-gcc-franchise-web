import React from 'react';

const FLAG_FILES = {
  AE: '/assets/images/flags/ae.svg',
  SA: '/assets/images/flags/sa.svg',
  BH: '/assets/images/flags/bh.svg',
  OM: '/assets/images/flags/om.svg',
};

const FLAG_LABELS = {
  AE: 'UAE flag',
  SA: 'Saudi Arabia flag',
  BH: 'Bahrain flag',
  OM: 'Oman flag',
};

export default function CountryFlag({ code, size = 24, className = '' }) {
  const raw = String(code || 'AE').toUpperCase();
  const key = raw.startsWith('SA') ? 'SA' : FLAG_FILES[raw] ? raw : 'AE';
  const height = Math.round((size * 2) / 3);

  return (
    <img
      src={FLAG_FILES[key]}
      alt={FLAG_LABELS[key]}
      width={size}
      height={height}
      loading="eager"
      decoding="async"
      className={`gcc-flag-svg ${className}`.trim()}
      style={{
        display: 'inline-block',
        width: size,
        height,
        objectFit: 'cover',
        flexShrink: 0,
        borderRadius: 3,
        boxShadow: '0 0 0 1px rgba(15, 23, 42, 0.14)',
        verticalAlign: 'middle',
      }}
    />
  );
}
