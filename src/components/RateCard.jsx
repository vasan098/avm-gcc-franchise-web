import React, { useMemo } from 'react';
import { getPriceBands } from '../config/countries';
import { useApp } from '../context/AppContext';

export default function RateCard() {
  const {
    country,
    catalog,
    catalogLoading,
    catalogError,
    retryLoadCatalog,
    labFilter,
    setLabFilter,
    viewMode,
    setViewMode,
    searchTerm,
    setSearchTerm,
    sortMode,
    setSortMode,
    pageSize,
    setPageSize,
    currentPage,
    setCurrentPage,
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
    groupProductIds,
    groupLoading,
    resetAllFilters,
    setFiltersOpen,
    openDetail,
    cartTestCodes,
    cartPkgIds,
    conflictingCodeFor,
    toggleTest,
    togglePackage,
    money,
  } = useApp();

  const priceBands = useMemo(() => getPriceBands(country), [country]);

  const counts = useMemo(() => {
    if (!catalog) return { all: 0, lpl: 0, crl: 0, ost: 0 };
    const allItems = [...catalog.packages, ...catalog.tests];
    let lpl = 0;
    let crlOnly = 0;
    let ost = 0;
    allItems.forEach((it) => {
      if (it.processedAt === 'CRL') crlOnly += 1;
      else if (it.processedAt === 'OST') ost += 1;
      else lpl += 1;
    });
    return { all: allItems.length, lpl, crl: lpl + crlOnly, ost };
  }, [catalog]);

  const filteredItems = useMemo(() => {
    if (!catalog) return [];
    let base = [];
    if (viewMode === 'tests') {
      base = catalog.tests.map((t) => ({ isProfile: false, ...t }));
    } else if (viewMode === 'profiles') {
      base = catalog.packages.map((p) => ({ isProfile: true, ...p }));
    } else {
      base = [
        ...catalog.packages.map((p) => ({ isProfile: true, ...p })),
        ...catalog.tests.map((t) => ({ isProfile: false, ...t })),
      ];
    }

    const q = searchTerm.trim().toLowerCase();

    const matched = base.filter((item) => {
      if (labFilter !== 'ALL') {
        if (labFilter === 'CRL') {
          if (item.processedAt !== 'LPL' && item.processedAt !== 'CRL') return false;
        } else if (item.processedAt !== labFilter) {
          return false;
        }
      }

      if (selectedGroups.length > 0 && groupProductIds) {
        if (!groupProductIds.has(Number(item.productId))) return false;
      }

      if (selectedSampleTypes.length > 0) {
        if (!selectedSampleTypes.includes(String(item.sampleType || '').trim())) return false;
      }

      if (selectedTechnologies.length > 0) {
        if (!selectedTechnologies.includes(String(item.technology || '').trim())) return false;
      }

      if (selectedFasting.length > 0) {
        const wantFast = selectedFasting.includes('fasting');
        const wantNon = selectedFasting.includes('non-fasting');
        if (wantFast && !wantNon && !item.isFasting) return false;
        if (wantNon && !wantFast && item.isFasting) return false;
      }

      if (selectedPriceBands.length > 0) {
        const hit = selectedPriceBands.some((bandId) => {
          const band = priceBands.find((b) => b.id === bandId);
          if (!band) return false;
          if (band.min != null && item.b2c < band.min) return false;
          if (band.max != null && item.b2c > band.max) return false;
          return true;
        });
        if (!hit) return false;
      }

      const minP = minPrice !== '' ? parseFloat(minPrice) : NaN;
      const maxP = maxPrice !== '' ? parseFloat(maxPrice) : NaN;
      if (Number.isFinite(minP) && item.b2c < minP) return false;
      if (Number.isFinite(maxP) && item.b2c > maxP) return false;

      if (q) {
        const hay = [
          item.name,
          item.code,
          item.displayCode,
          item.categoryName,
          item.categoryCode,
          item.sampleType,
          item.technology,
          item.processedAt,
          item.labCode,
          item.labLabel,
          item.isOutLab ? 'outlab outsourced ost' : '',
        ]
          .filter(Boolean)
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      return true;
    });

    const parseTatHours = (item) => {
      const t = String(item.tat || '').toLowerCase();
      const num = parseFloat(t);
      if (!Number.isFinite(num)) return Number.MAX_SAFE_INTEGER;
      if (t.includes('day')) return num * 24;
      return num;
    };

    const sorted = [...matched];
    if (sortMode === 'name-asc' || sortMode === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    } else if (sortMode === 'name-desc') {
      sorted.sort((a, b) => b.name.localeCompare(a.name));
    } else if (sortMode === 'code-asc') {
      sorted.sort((a, b) => String(a.displayCode || '').localeCompare(String(b.displayCode || '')));
    } else if (sortMode === 'code-desc') {
      sorted.sort((a, b) => String(b.displayCode || '').localeCompare(String(a.displayCode || '')));
    } else if (sortMode === 'tat-asc') {
      sorted.sort((a, b) => parseTatHours(a) - parseTatHours(b));
    } else if (sortMode === 'tat-desc') {
      sorted.sort((a, b) => parseTatHours(b) - parseTatHours(a));
    } else if (sortMode === 'b2b-asc') {
      sorted.sort((a, b) => (a.b2b || 0) - (b.b2b || 0));
    } else if (sortMode === 'b2b-desc') {
      sorted.sort((a, b) => (b.b2b || 0) - (a.b2b || 0));
    } else if (sortMode === 'b2c-asc') {
      sorted.sort((a, b) => (a.b2c || 0) - (b.b2c || 0));
    } else if (sortMode === 'b2c-desc') {
      sorted.sort((a, b) => (b.b2c || 0) - (a.b2c || 0));
    } else if (sortMode === 'pcclm-asc') {
      sorted.sort((a, b) => (a.pcclm || 0) - (b.pcclm || 0));
    } else if (sortMode === 'pcclm-desc') {
      sorted.sort((a, b) => (b.pcclm || 0) - (a.pcclm || 0));
    } else {
      sorted.sort((a, b) => (a.sr || 0) - (b.sr || 0));
    }
    return sorted;
  }, [
    catalog,
    viewMode,
    labFilter,
    selectedGroups,
    groupProductIds,
    selectedSampleTypes,
    selectedTechnologies,
    selectedFasting,
    selectedPriceBands,
    minPrice,
    maxPrice,
    priceBands,
    searchTerm,
    sortMode,
  ]);

  const totalItems = filteredItems.length;
  const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * pageSize;
  const pageItems = filteredItems.slice(startIdx, startIdx + pageSize);

  const hasCustomPrice = minPrice !== '' || maxPrice !== '';
  const activeFilterCount =
    selectedGroups.length +
    selectedSampleTypes.length +
    selectedTechnologies.length +
    selectedPriceBands.length +
    (hasCustomPrice ? 1 : 0) +
    selectedFasting.length;
  const isFilterLoading = groupLoading;

  const handleLabClick = (lab) => {
    setLabFilter(lab);
    setCurrentPage(1);
  };

  const handleViewClick = (view) => {
    setViewMode(view);
    setCurrentPage(1);
  };

  const showSampleTech = viewMode !== 'profiles';

  const toggleHeaderSort = (field) => {
    setCurrentPage(1);
    if (sortMode === `${field}-asc`) setSortMode(`${field}-desc`);
    else if (sortMode === `${field}-desc`) setSortMode('sr');
    else setSortMode(`${field}-asc`);
  };

  const sortArrow = (field) => {
    if (sortMode === `${field}-asc`) return '▲';
    if (sortMode === `${field}-desc`) return '▼';
    return '⇅';
  };

  return (
    <section className="ratelist ratelist--page" id="ratelist">
      <div className="wrap">
        <div className="section-head">
          <p className="eyebrow">GCC DIAGNOSTIC RATE CARD</p>
          <h2>Transparent pricing across every test &amp; profile</h2>
          <p>
            Search diagnostic profiles and standalone tests, inspect included parameters and TAT, and assemble custom
            patient profiles.
          </p>
        </div>

        <div className="rl-shell">
          <div className="fr-sticky-controls">
            <div className="rl-card-container">
              <div className="rl-controls">
                <div className="rl-controls__nav">
                  <div className="rl-lab-toggle" role="group" aria-label="Filter by processing lab">
                    <button
                      type="button"
                      className={`rl-lab-toggle__btn rl-lab-toggle__btn--all${labFilter === 'ALL' ? ' active' : ''}`}
                      aria-pressed={labFilter === 'ALL'}
                      onClick={() => handleLabClick('ALL')}
                    >
                      <span>All ({counts.all})</span>
                    </button>
                    <button
                      type="button"
                      className={`rl-lab-toggle__btn rl-lab-toggle__btn--lpl${labFilter === 'LPL' ? ' active' : ''}`}
                      aria-pressed={labFilter === 'LPL'}
                      onClick={() => handleLabClick('LPL')}
                    >
                      <span>LPL ({counts.lpl})</span>
                    </button>
                    <button
                      type="button"
                      className={`rl-lab-toggle__btn rl-lab-toggle__btn--crl${labFilter === 'CRL' ? ' active' : ''}`}
                      aria-pressed={labFilter === 'CRL'}
                      onClick={() => handleLabClick('CRL')}
                    >
                      <span>CRL ({counts.crl})</span>
                    </button>
                    <button
                      type="button"
                      className={`rl-lab-toggle__btn rl-lab-toggle__btn--lct${labFilter === 'OST' ? ' active' : ''}`}
                      aria-pressed={labFilter === 'OST'}
                      onClick={() => handleLabClick('OST')}
                    >
                      <span>OST ({counts.ost})</span>
                    </button>
                  </div>

                  <div className="rl-nav-divider" aria-hidden="true" />

                  <div className="fr-view-toggle">
                    {[
                      { id: 'all', label: 'All' },
                      { id: 'tests', label: 'Tests' },
                      { id: 'profiles', label: 'Profiles' },
                    ].map((v) => (
                      <button
                        key={v.id}
                        type="button"
                        className={`fr-view-toggle__btn${viewMode === v.id ? ' active' : ''}`}
                        aria-pressed={viewMode === v.id}
                        onClick={() => handleViewClick(v.id)}
                      >
                        <span>{v.label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div className="rl-controls__tools">
                  <div className="rl-search">
                    <svg viewBox="0 0 24 24" fill="none" className="rl-search__icon">
                      <circle cx="11" cy="11" r="7" stroke="currentColor" strokeWidth="1.8" />
                      <path d="M21 21L16.5 16.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
                    </svg>
                    <input
                      type="text"
                      value={searchTerm}
                      onChange={(e) => {
                        setSearchTerm(e.target.value);
                        setCurrentPage(1);
                      }}
                      placeholder="Search tests, profiles or code..."
                      aria-label="Search tests and profiles"
                    />
                    {searchTerm && (
                      <button
                        type="button"
                        className="rl-search__clear"
                        aria-label="Clear search"
                        onClick={() => {
                          setSearchTerm('');
                          setCurrentPage(1);
                        }}
                      >
                        ×
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    className={`filters-toggle-btn${activeFilterCount > 0 ? ' active' : ''}`}
                    aria-label="Open filter drawer"
                    onClick={() => setFiltersOpen(true)}
                  >
                    <svg
                      viewBox="0 0 24 24"
                      width="15"
                      height="15"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
                    </svg>
                    <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ''}</span>
                  </button>

                  <span className="rl-count rl-count--inline">
                    {catalogLoading || isFilterLoading
                      ? 'Loading…'
                      : `${totalItems.toLocaleString()} ${totalItems === 1 ? 'item' : 'items'}`}
                  </span>
                </div>
              </div>

              {(activeFilterCount > 0 || labFilter !== 'ALL' || searchTerm) && (
                <div className="rl-active-filters-bar" style={{ display: 'flex' }}>
                  <span className="rl-active-filters__label">Active:</span>
                  <div className="rl-active-filters__list">
                    {labFilter !== 'ALL' && (
                      <button
                        type="button"
                        className="rl-filter-chip"
                        onClick={() => {
                          setLabFilter('ALL');
                          setCurrentPage(1);
                        }}
                      >
                        Lab: {labFilter} ×
                      </button>
                    )}
                    {selectedSampleTypes.map((st) => (
                      <button
                        key={st}
                        type="button"
                        className="rl-filter-chip"
                        onClick={() => {
                          setSelectedSampleTypes(selectedSampleTypes.filter((x) => x !== st));
                          setCurrentPage(1);
                        }}
                      >
                        Sample: {st} ×
                      </button>
                    ))}
                    {selectedTechnologies.map((tech) => (
                      <button
                        key={tech}
                        type="button"
                        className="rl-filter-chip"
                        onClick={() => {
                          setSelectedTechnologies(selectedTechnologies.filter((x) => x !== tech));
                          setCurrentPage(1);
                        }}
                      >
                        Tech: {tech} ×
                      </button>
                    ))}
                    {hasCustomPrice && (
                      <button
                        type="button"
                        className="rl-filter-chip"
                        onClick={() => {
                          setMinPrice('');
                          setMaxPrice('');
                          setCurrentPage(1);
                        }}
                      >
                        Price: {minPrice || '0'} – {maxPrice || '∞'} {country.currency} ×
                      </button>
                    )}
                    {selectedGroups.map((g) => (
                      <button
                        key={g}
                        type="button"
                        className="rl-filter-chip"
                        onClick={() => {
                          setSelectedGroups(selectedGroups.filter((x) => x !== g));
                          setCurrentPage(1);
                        }}
                      >
                        Group: {g} ×
                      </button>
                    ))}
                    {selectedPriceBands.map((id) => {
                      const band = priceBands.find((b) => b.id === id);
                      return (
                        <button
                          key={id}
                          type="button"
                          className="rl-filter-chip"
                          onClick={() => {
                            setSelectedPriceBands(selectedPriceBands.filter((x) => x !== id));
                            setCurrentPage(1);
                          }}
                        >
                          {band?.label || id} ×
                        </button>
                      );
                    })}
                    {selectedFasting.map((f) => (
                      <button
                        key={f}
                        type="button"
                        className="rl-filter-chip"
                        onClick={() => {
                          setSelectedFasting(selectedFasting.filter((x) => x !== f));
                          setCurrentPage(1);
                        }}
                      >
                        {f === 'fasting' ? 'Fasting Required' : 'Non-Fasting'} ×
                      </button>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="rl-active-filters__clear"
                    onClick={resetAllFilters}
                  >
                    Clear all
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className={`rl-table rl-table--full${showSampleTech ? '' : ' rl-table--no-sample-tech'}`}>
            <div className="rl-head">
              <button
                type="button"
                className={`rl-head-sort rl-head-sort--left${sortMode.startsWith('name-') ? ' is-active' : ''}`}
                onClick={() => toggleHeaderSort('name')}
              >
                <span>Test / Profile</span>
                <span className="rl-head-sort__icon" aria-hidden="true">{sortArrow('name')}</span>
              </button>
              <button
                type="button"
                className={`rl-head-sort rl-head-sort--left${sortMode.startsWith('code-') ? ' is-active' : ''}`}
                onClick={() => toggleHeaderSort('code')}
              >
                <span>Code</span>
                <span className="rl-head-sort__icon" aria-hidden="true">{sortArrow('code')}</span>
              </button>
              <span className="col-cat">Category</span>
              {showSampleTech && <span className="col-sample">Sample Type</span>}
              {showSampleTech && <span className="col-tech">Technology</span>}
              <span className="col-fast">Fasting</span>
              <button
                type="button"
                className={`rl-head-sort rl-head-sort--center col-tat${sortMode.startsWith('tat-') ? ' is-active' : ''}`}
                onClick={() => toggleHeaderSort('tat')}
              >
                <span>TAT</span>
                <span className="rl-head-sort__icon" aria-hidden="true">{sortArrow('tat')}</span>
              </button>
              <span>Lab</span>
              <button
                type="button"
                className={`rl-head-sort rl-head-sort--right${sortMode.startsWith('b2b-') ? ' is-active' : ''}`}
                onClick={() => toggleHeaderSort('b2b')}
              >
                <span>B2B</span>
                <span className="rl-head-sort__icon" aria-hidden="true">{sortArrow('b2b')}</span>
              </button>
              <button
                type="button"
                className={`rl-head-sort rl-head-sort--right${sortMode.startsWith('b2c-') ? ' is-active' : ''}`}
                onClick={() => toggleHeaderSort('b2c')}
              >
                <span>B2C</span>
                <span className="rl-head-sort__icon" aria-hidden="true">{sortArrow('b2c')}</span>
              </button>
              <button
                type="button"
                className={`rl-head-sort rl-head-sort--right${sortMode.startsWith('pcclm-') ? ' is-active' : ''}`}
                onClick={() => toggleHeaderSort('pcclm')}
              >
                <span>PCCLM</span>
                <span className="rl-head-sort__icon" aria-hidden="true">{sortArrow('pcclm')}</span>
              </button>
              <span />
            </div>

            <div className="rl-body">
              {catalogLoading ? (
                <div style={{ padding: '48px 20px', textAlign: 'center', color: 'var(--ax-muted)' }}>
                  Loading diagnostic catalog…
                </div>
              ) : catalogError ? (
                <div style={{ padding: '40px 20px', textAlign: 'center' }}>
                  <p style={{ color: '#B91C1C', fontWeight: 600, marginBottom: 12 }}>
                    Could not load catalog: {catalogError}
                  </p>
                  <button type="button" className="ax-btn ax-btn--primary" onClick={retryLoadCatalog}>
                    Retry
                  </button>
                </div>
              ) : isFilterLoading ? (
                <div style={{ padding: '40px 20px', textAlign: 'center', color: 'var(--ax-muted)' }}>
                  Applying filters…
                </div>
              ) : pageItems.length === 0 ? (
                <div style={{ padding: '44px 20px', textAlign: 'center', color: 'var(--ax-muted)' }}>
                  No tests or profiles match that filter. Try clearing search or adjusting filters.
                </div>
              ) : (
                pageItems.map((item) => {
                  const isAdded = item.isProfile
                    ? cartPkgIds.includes(item.id)
                    : cartTestCodes.includes(item.code);
                  const conflictCode = !item.isProfile && !isAdded ? conflictingCodeFor(item.code) : null;

                  let btnClass = 'add-btn';
                  let btnIcon = '+';
                  let btnLabel = 'Add to Profile';
                  if (conflictCode) {
                    btnClass += ' blocked';
                    btnIcon = '⊘';
                    btnLabel = 'Blocked';
                  } else if (isAdded) {
                    btnClass += ' added';
                    btnIcon = '✓';
                    btnLabel = 'Added';
                  }

                  const paramBadge =
                    (item.testCount || item.paramCount) > 1
                      ? item.testCount || item.paramCount
                      : null;

                  return (
                    <div
                      key={item.isProfile ? item.id : `T_${item.code}_${item.productId}`}
                      className={`rl-row${isAdded ? ' is-added' : ''}`}
                      style={{ cursor: 'pointer' }}
                      onClick={() => openDetail(item, item.isProfile)}
                    >
                      <div className="cell-name cell-name--clickable">
                        <span className="fr-profile-name">{item.name}</span>
                        {paramBadge && <span className="fr-profile-count" style={{ marginLeft: 8 }}>{paramBadge}</span>}
                      </div>

                      <div>
                        <span className="cell-code cell-name--clickable" title={item.displayCode}>
                          {item.displayCode}
                        </span>
                      </div>

                      <div className="col-cat">
                        <span className="rl-cat-pill">
                          {item.categoryName || (item.isProfile ? 'Profile' : 'Test')}
                        </span>
                      </div>

                      {showSampleTech && (
                        <div className="col-sample">
                          <span className="rl-meta-val" title={item.sampleType || '—'}>
                            {item.sampleType || '—'}
                          </span>
                        </div>
                      )}

                      {showSampleTech && (
                        <div className="col-tech">
                          <span className="rl-meta-val" title={item.technology || '—'}>
                            {item.technology || '—'}
                          </span>
                        </div>
                      )}

                      <div className="col-fast">
                        <span className={`rl-fast-pill ${item.isFasting ? 'is-fasting' : 'is-nonfasting'}`}>
                          {item.isFasting ? 'Fasting' : 'Non-Fasting'}
                        </span>
                      </div>

                      <div className="col-tat">
                        <span className="rl-tat-val">{item.tat || '—'}</span>
                      </div>

                      <div className="cell-lab-wrap">
                        <span className="mobile-label">Lab</span>
                        <span
                          className={`cell-lab ${
                            item.processedAt === 'CRL'
                              ? 'cell-lab--crl'
                              : item.processedAt === 'OST'
                              ? 'cell-lab--ost cell-lab--lct'
                              : 'cell-lab--lpl'
                          }`}
                          title={item.labLabel || item.labCode}
                        >
                          {item.processedAt}
                        </span>
                      </div>

                      <div className="cell-price">
                        <span className="mobile-label">B2B</span>
                        {money(item.b2b, false)}
                      </div>

                      <div className="cell-price is-b2c">
                        <span className="mobile-label">B2C</span>
                        {money(item.b2c, false)}
                      </div>

                      <div className="cell-margin-wrap">
                        <span className="mobile-label">PCCLM</span>
                        <span className="cell-margin">{money(item.pcclm, false)}</span>
                      </div>

                      <div className="cell-action" onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className={btnClass}
                          title={
                            conflictCode
                              ? `Conflicts with ${conflictCode} in your profile`
                              : isAdded
                              ? `Remove ${item.name}`
                              : `Add ${item.name}`
                          }
                          onClick={() => (item.isProfile ? togglePackage(item.id) : toggleTest(item.code))}
                        >
                          <span aria-hidden="true">{btnIcon}</span>
                          <span className="add-btn__label">{btnLabel}</span>
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="rl-foot">
              <div className="rl-foot__bar">
                <div className="rl-foot__spacer" aria-hidden="true" />

                {totalPages > 1 ? (
                  <div className="pagination">
                    <button
                      type="button"
                      className="page-btn"
                      disabled={safePage <= 1}
                      onClick={() => setCurrentPage(safePage - 1)}
                    >
                      ← Prev
                    </button>
                    <span style={{ fontSize: 13, fontWeight: 600, color: 'var(--ax-muted)', padding: '0 10px' }}>
                      Page {safePage} of {totalPages}
                    </span>
                    <button
                      type="button"
                      className="page-btn"
                      disabled={safePage >= totalPages}
                      onClick={() => setCurrentPage(safePage + 1)}
                    >
                      Next →
                    </button>
                  </div>
                ) : (
                  <div />
                )}

                <div className="rl-sort rl-sort--pagesize rl-foot__pagesize">
                  <select
                    aria-label="Results per page"
                    value={pageSize}
                    onChange={(e) => {
                      setPageSize(Number(e.target.value));
                      setCurrentPage(1);
                    }}
                  >
                    <option value={25}>Show 25</option>
                    <option value={50}>Show 50</option>
                    <option value={100}>Show 100</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
