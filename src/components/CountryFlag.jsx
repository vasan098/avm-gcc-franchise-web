import React from 'react';

export default function CountryFlag({ code, size = 24, className = '' }) {
  const key = String(code || '').toUpperCase().startsWith('SA') ? 'SA' : String(code || 'AE').toUpperCase();
  const h = Math.round((size * 2) / 3);
  const common = {
    width: size,
    height: h,
    viewBox: '0 0 30 20',
    className: `gcc-flag-svg ${className}`.trim(),
    'aria-hidden': 'true',
    style: {
      display: 'inline-block',
      flexShrink: 0,
      borderRadius: 3,
      boxShadow: '0 0 0 1px rgba(15, 23, 42, 0.12)',
      verticalAlign: 'middle',
    },
  };

  if (key === 'AE') {
    return (
      <svg {...common}>
        <rect width="30" height="20" fill="#FFFFFF" />
        <rect width="30" height="6.67" y="0" fill="#00732F" />
        <rect width="30" height="6.67" y="13.33" fill="#000000" />
        <rect width="7.5" height="20" x="0" y="0" fill="#FF0000" />
      </svg>
    );
  }

  if (key === 'SA') {
    return (
      <svg {...common}>
        <rect width="30" height="20" fill="#006C35" />
        {/* Official-style Saudi Shahada calligraphy silhouette + sword */}
        <path
          d="M6.2 7.6c0.8 0 1.2-0.9 1.6-1.6 0.3 0.7 0.7 1.6 1.5 1.6 0.6 0 1-0.5 1.3-1.1 0.4 0.6 0.9 1.1 1.6 1.1 0.8 0 1.3-0.8 1.7-1.6 0.3 0.8 0.9 1.6 1.8 1.6 0.8 0 1.4-0.6 1.8-1.4 0.4 0.8 1 1.4 1.8 1.4 0.9 0 1.5-0.8 2-1.6 0.4 0.8 0.9 1.6 1.9 1.6M6.8 10.6c1.1 0 1.7-0.8 2.3-1.3 0.6 0.5 1.2 1.3 2.2 1.3 1 0 1.6-0.7 2.2-1.3 0.6 0.6 1.2 1.3 2.3 1.3 1 0 1.6-0.7 2.2-1.3 0.6 0.6 1.3 1.3 2.4 1.3 1 0 1.7-0.7 2.6-1.3"
          stroke="#FFFFFF"
          strokeWidth="1.05"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
        <path
          d="M7.2 14.3h14.8M22 14.3l-1.9-1.1M22 14.3l-1.9 1.1M8.2 13.3v2"
          stroke="#FFFFFF"
          strokeWidth="1.25"
          strokeLinecap="round"
          strokeLinejoin="round"
          fill="none"
        />
      </svg>
    );
  }

  if (key === 'BH') {
    return (
      <svg {...common}>
        <rect width="30" height="20" fill="#CE1126" />
        <polygon points="0,0 9,0 12.5,2 9,4 12.5,6 9,8 12.5,10 9,12 12.5,14 9,16 12.5,18 9,20 0,20" fill="#FFFFFF" />
      </svg>
    );
  }

  if (key === 'OM') {
    return (
      <svg {...common}>
        <rect width="30" height="20" fill="#FFFFFF" />
        <rect width="30" height="6.67" y="6.67" fill="#DB161B" />
        <rect width="30" height="6.67" y="13.33" fill="#008000" />
        <rect width="8.5" height="20" x="0" y="0" fill="#DB161B" />
        {/* White crossed emblem */}
        <path
          d="M2.6 3.2l3.3 3.3M5.9 3.2l-3.3 3.3M4.25 2.6v4.4"
          stroke="#FFFFFF"
          strokeWidth="0.95"
          strokeLinecap="round"
        />
      </svg>
    );
  }

  return null;
}
