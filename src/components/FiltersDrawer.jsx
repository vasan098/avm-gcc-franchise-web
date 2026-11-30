import React, { useEffect, useMemo, useState } from 'react';
import { getPriceBands } from '../config/countries';
import { useApp } from '../context/AppContext';

const KEEP_UPPER = new Set(['BHCG', 'HB27', 'IFANA', 'TDM', 'TG', 'RH', 'HIV', 'CRP', 'ESR', 'CBC', 'LFT', 'KFT', 'RFT', 'TFT', 'PCOD', 'PCOS', 'STD', 'STI', 'TORCH', 'ANA', 'ENA', 'PSA', 'CEA', 'AFP', 'HBA1C']);

function formatGroupName(raw) {
  const s = String(raw || '').trim();
  if (!s) return '';
  if (s !== s.toUpperCase()) return s;
  return s
    .split(/\s+/)
    .map((word) => {
      if (KEEP_UPPER.has(word)) return word;
      if (word.includes('-')) {
        return word
          .split('-')
          .map((part) => (part.length <= 2 || KEEP_UPPER.has(part) ? part : part[0] + part.slice(1).toLowerCase()))
          .join('-');
      }
      if (word.length <= 2 && /^[A-Z0-9]+$/.test(word)) return word;
      return word[0] + word.slice(1).toLowerCase();
    })
    .join(' ');
}

export default function FiltersDrawer() {
  const {
    country,
    catalog,
    filtersOpen,
    setFiltersOpen,
    labFilter,
    setLabFilter,
    selectedGroups,
    setSelectedGroups,
    selectedSampleTypes,
    setSelectedSampleTypes,
    selectedTechnologies,
    setSelectedTechnologies,
    selectedPriceBands,
    setSelectedPriceBands,
    minPrice,
    setMinPrice,
    maxPrice,
    setMaxPrice,
    selectedFasting,
    setSelectedFasting,
    setCurrentPage,
    resetAllFilters,
  } = useApp();

  const [groupQuery, setGroupQuery] = useState('');
  const [techQuery, setTechQuery] = useState('');

  useEffect(() => {
    if (!filtersOpen) {
      setGroupQuery('');
      setTechQuery('');
      return;
    }
    const onKey = (e) => {
      if (e.key === 'Escape') setFiltersOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [filtersOpen, setFiltersOpen]);

  const toggleIn = (list, setList, val) => {
    setCurrentPage(1);
    setList(list.includes(val) ? list.filter((x) => x !== val) : [...list, val]);
  };

  const priceBands = getPriceBands(country);
  const filters = catalog?.filters || [];
  const hasCustomPrice = minPrice !== '' || maxPrice !== '';
  const totalSelected =
    (labFilter !== 'ALL' ? 1 : 0) +
    selectedSampleTypes.length +
    selectedTechnologies.length +
    selectedGroups.length +
    selectedPriceBands.length +
    (hasCustomPrice ? 1 : 0) +
    selectedFasting.length;

  const labOptions = [
    { id: 'LPL', label: 'LPL — Local Lab' },
    { id: 'CRL', label: 'CRL — Reference Lab (LPL + CRL)' },
    { id: 'OST', label: 'OST — Outsourced Lab' },
  ];

  const { sampleTypeOptions, technologyOptions } = useMemo(() => {
    if (!catalog) return { sampleTypeOptions: [], technologyOptions: [] };
    const sampleMap = new Map();
    const techMap = new Map();
    const allItems = [...(catalog.packages || []), ...(catalog.tests || [])];
    allItems.forEach((it) => {
      const st = String(it.sampleType || '').trim();
      if (st) sampleMap.set(st, (sampleMap.get(st) || 0) + 1);
      const tech = String(it.technology || '').trim();
      if (tech) techMap.set(tech, (techMap.get(tech) || 0) + 1);
    });
    const toSorted = (m) =>
      [...m.entries()]
        .map(([name, count]) => ({ id: name, label: name, count }))
        .sort((a, b) => b.count - a.count || a.label.localeCompare(b.label));
    return {
      sampleTypeOptions: toSorted(sampleMap),
      technologyOptions: toSorted(techMap),
    };
  }, [catalog]);

  const visibleTechs = useMemo(() => {
    const q = techQuery.trim().toLowerCase();
    if (!q) return technologyOptions;
    return technologyOptions.filter((t) => t.label.toLowerCase().includes(q));
  }, [technologyOptions, techQuery]);

  const visibleGroups = useMemo(() => {
    const q = groupQuery.trim().toLowerCase();
    if (!q) return filters;
    return filters.filter((f) => String(f.name || '').toLowerCase().includes(q));
  }, [filters, groupQuery]);

  return (
    <>
      <div
        className={`cart-overlay${filtersOpen ? ' open' : ''}`}
        onClick={() => setFiltersOpen(false)}
      />
      <aside
        className={`cart-drawer filters-drawer${filtersOpen ? ' open' : ''}`}
        role="dialog"
        aria-label="Filter Tests"
        aria-hidden={!filtersOpen}
      >
        <div className="cart-head">
          <div className="cart-head__left">
            <div>
              <h3>Filter Tests &amp; Profiles</h3>
              <p className="sub">
                Filter by sample type, technology, fasting, price ({country.currency}) or lab
              </p>
            </div>
          </div>
          <button
            type="button"
            className="cart-close"
            aria-label="Close filters"
            onClick={() => setFiltersOpen(false)}
          >
            ✕
          </button>
        </div>

        <div className="cart-body filters-drawer__body">
          <div className="filter-group">
            <div className="filter-group__head">
              <p className="filter-group__label">Processed At</p>
              {labFilter !== 'ALL' && (
                <button
                  type="button"
                  className="filter-group__clear"
                  onClick={() => {
                    setLabFilter('ALL');
                    setCurrentPage(1);
                  }}
                >
                  Clear (1)
                </button>
              )}
            </div>
            <div className="rl-filters">
              {labOptions.map((opt) => {
                const active = labFilter === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`filter-chip${active ? ' active' : ''}`}
                    aria-pressed={active}
                    onClick={() => {
                      setLabFilter(active ? 'ALL' : opt.id);
                      setCurrentPage(1);
                    }}
                  >
                    {active && <span className="filter-chip__check" aria-hidden="true">✓</span>}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="filter-group">
            <div className="filter-group__head">
              <p className="filter-group__label">
                Sample Type
                <span className="filter-group__total">{sampleTypeOptions.length}</span>
              </p>
              {selectedSampleTypes.length > 0 && (
                <button
                  type="button"
                  className="filter-group__clear"
                  onClick={() => {
                    setSelectedSampleTypes([]);
                    setCurrentPage(1);
                  }}
                >
                  Clear ({selectedSampleTypes.length})
                </button>
              )}
            </div>
            <div className="rl-filters rl-filters--scrollable">
              {sampleTypeOptions.map((opt) => {
                const active = selectedSampleTypes.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`filter-chip${active ? ' active' : ''}`}
                    aria-pressed={active}
                    onClick={() => toggleIn(selectedSampleTypes, setSelectedSampleTypes, opt.id)}
                  >
                    {active && <span className="filter-chip__check" aria-hidden="true">✓</span>}
                    <span>{opt.label}</span>
                    <small className="filter-chip__count">{opt.count}</small>
                  </button>
                );
              })}
              {!sampleTypeOptions.length && (
                <span className="filter-empty">Loading sample types…</span>
              )}
            </div>
          </div>

          <div className="filter-group">
            <div className="filter-group__head">
              <p className="filter-group__label">
                Technology
                <span className="filter-group__total">{technologyOptions.length}</span>
              </p>
              {selectedTechnologies.length > 0 && (
                <button
                  type="button"
                  className="filter-group__clear"
                  onClick={() => {
                    setSelectedTechnologies([]);
                    setCurrentPage(1);
                  }}
                >
                  Clear ({selectedTechnologies.length})
                </button>
              )}
            </div>
            {technologyOptions.length > 8 && (
              <div className="filter-search">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
                </svg>
                <input
                  type="text"
                  value={techQuery}
                  onChange={(e) => setTechQuery(e.target.value)}
                  placeholder="Search technology…"
                  aria-label="Search technologies"
                />
                {techQuery && (
                  <button
                    type="button"
                    className="filter-search__clear"
                    aria-label="Clear search"
                    onClick={() => setTechQuery('')}
                  >
                    ×
                  </button>
                )}
              </div>
            )}
            <div className="rl-filters rl-filters--scrollable">
              {visibleTechs.map((opt) => {
                const active = selectedTechnologies.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`filter-chip${active ? ' active' : ''}`}
                    aria-pressed={active}
                    onClick={() => toggleIn(selectedTechnologies, setSelectedTechnologies, opt.id)}
                  >
                    {active && <span className="filter-chip__check" aria-hidden="true">✓</span>}
                    <span>{opt.label}</span>
                    <small className="filter-chip__count">{opt.count}</small>
                  </button>
                );
              })}
              {!technologyOptions.length && (
                <span className="filter-empty">Loading technologies…</span>
              )}
              {technologyOptions.length > 0 && visibleTechs.length === 0 && (
                <span className="filter-empty">No technologies match “{techQuery}”.</span>
              )}
            </div>
          </div>

          <div className="filter-group">
            <div className="filter-group__head">
              <p className="filter-group__label">Fasting Requirement</p>
              {selectedFasting.length > 0 && (
                <button
                  type="button"
                  className="filter-group__clear"
                  onClick={() => {
                    setSelectedFasting([]);
                    setCurrentPage(1);
                  }}
                >
                  Clear ({selectedFasting.length})
                </button>
              )}
            </div>
            <div className="rl-filters rl-filters--grid-2">
              {[
                { id: 'fasting', label: 'Fasting Required' },
                { id: 'non-fasting', label: 'Non-Fasting' },
              ].map((opt) => {
                const active = selectedFasting.includes(opt.id);
                return (
                  <button
                    key={opt.id}
                    type="button"
                    className={`filter-chip filter-chip--block${active ? ' active' : ''}`}
                    aria-pressed={active}
                    onClick={() => toggleIn(selectedFasting, setSelectedFasting, opt.id)}
                  >
                    {active && <span className="filter-chip__check" aria-hidden="true">✓</span>}
                    <span>{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="filter-group">
            <div className="filter-group__head">
              <p className="filter-group__label">Price Range ({country.currency})</p>
              {(selectedPriceBands.length > 0 || hasCustomPrice) && (
                <button
                  type="button"
                  className="filter-group__clear"
                  onClick={() => {
                    setSelectedPriceBands([]);
                    setMinPrice('');
                    setMaxPrice('');
                    setCurrentPage(1);
                  }}
                >
                  Clear
                </button>
              )}
            </div>
            <div className="filter-price-inputs">
              <input
                type="number"
                inputMode="decimal"
                min="0"
                placeholder={`Min (${country.currency})`}
                value={minPrice}
                onChange={(e) => {
                  setMinPrice(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Minimum price"
              />
              <span className="filter-price-inputs__sep">–</span>
              <input
                type="number"
                inputMode="decimal"
                min="0"
                placeholder={`Max (${country.currency})`}
                value={maxPrice}
                onChange={(e) => {
                  setMaxPrice(e.target.value);
                  setCurrentPage(1);
                }}
                aria-label="Maximum price"
              />
            </div>
            <div className="rl-filters rl-filters--grid-2">
              {priceBands.map((band) => {
                const active = selectedPriceBands.includes(band.id);
                return (
                  <button
                    key={band.id}
                    type="button"
                    className={`filter-chip filter-chip--block${active ? ' active' : ''}`}
                    aria-pressed={active}
                    onClick={() => toggleIn(selectedPriceBands, setSelectedPriceBands, band.id)}
                  >
                    {active && <span className="filter-chip__check" aria-hidden="true">✓</span>}
                    <span>{band.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="filter-group">
            <div className="filter-group__head">
              <p className="filter-group__label">
                Health Condition / Organ Group
                <span className="filter-group__total">{filters.length}</span>
              </p>
              {selectedGroups.length > 0 && (
                <button
                  type="button"
                  className="filter-group__clear"
                  onClick={() => {
                    setSelectedGroups([]);
                    setCurrentPage(1);
                  }}
                >
                  Clear ({selectedGroups.length})
                </button>
              )}
            </div>

            {filters.length > 8 && (
              <div className="filter-search">
                <svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
                  <circle cx="11" cy="11" r="7" />
                  <path d="M21 21l-4.35-4.35" strokeLinecap="round" />
                </svg>
                <input
                  type="text"
                  value={groupQuery}
                  onChange={(e) => setGroupQuery(e.target.value)}
                  placeholder="Search organ or condition…"
                  aria-label="Search health groups"
                />
                {groupQuery && (
                  <button
                    type="button"
                    className="filter-search__clear"
                    aria-label="Clear search"
                    onClick={() => setGroupQuery('')}
                  >
                    ×
                  </button>
                )}
              </div>
            )}

            <div className="rl-filters rl-filters--scrollable">
              {visibleGroups.map((f) => {
                const active = selectedGroups.includes(f.name);
                return (
                  <button
                    key={f.name}
                    type="button"
                    className={`filter-chip${active ? ' active' : ''}`}
                    aria-pressed={active}
                    onClick={() => toggleIn(selectedGroups, setSelectedGroups, f.name)}
                  >
                    {active && <span className="filter-chip__check" aria-hidden="true">✓</span>}
                    <span>{formatGroupName(f.name)}</span>
                    {typeof f.count === 'number' && (
                      <small className="filter-chip__count">{f.count}</small>
                    )}
                  </button>
                );
              })}
              {!filters.length && (
                <span className="filter-empty">Loading health groups…</span>
              )}
              {filters.length > 0 && visibleGroups.length === 0 && (
                <span className="filter-empty">No groups match “{groupQuery}”.</span>
              )}
            </div>
          </div>
        </div>

        <div className="cart-foot filters-drawer__foot">
          <div className="filters-drawer__actions">
            <button
              type="button"
              className="btn btn--outline btn--sm"
              disabled={totalSelected === 0}
              onClick={() => {
                resetAllFilters();
              }}
            >
              Reset Filters
            </button>
            <button
              type="button"
              className="btn btn--navy btn--sm filters-drawer__apply"
              onClick={() => setFiltersOpen(false)}
            >
              Apply Filters{totalSelected > 0 ? ` (${totalSelected})` : ''}
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
