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
        {/* Stylized white Shahada script bars + sword */}
        <path
          d="M7 7.2h16M8.5 9.6h13M10 11.8h10"
          stroke="#FFFFFF"
          strokeWidth="1.25"
          strokeLinecap="round"
        />
        <path
          d="M8 14.8h13.5M20.5 13.7l1.8 1.1-1.8 1.1"
          stroke="#FFFFFF"
          strokeWidth="1.2"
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
