/**
 * Reactive Client State Management for sarkari hith
 */

export const state = {
  data: {
    trending: [],
    results: [],
    admitCards: [],
    latestJobs: [],
    answerKeys: [],
    syllabus: [],
    admissions: [],
    certificates: [],
    important: [],
    meta: {}
  },
  categories: {
    sectors: [],
    states: [],
    qualifications: [],
    disciplines: []
  },
  filters: {
    searchQuery: '',
    sector: 'all',
    state: 'all',
    qualification: 'all',
    degreeStream: localStorage.getItem('sr_degreeStream') || 'all',
    degreeScope: 'all', // 'all' (Field + General) | 'field' (Direct Field Only) | 'general' (General Degree Only)
    fee: 'all', // 'all' | 'free' | 'under_500' | 'over_500'
    activeOnly: true
  },
  activeMobileTab: 'latestJobs', // 'latestJobs' | 'admitCards' | 'results'
  activeSecondaryTab: 'answerKeys', // 'answerKeys' | 'syllabus' | 'admissions' | 'certificates'
  isScraping: false,
  selectedItem: null
};

// Cleanup any legacy theme settings
try {
  localStorage.removeItem('sr_theme');
  if (typeof document !== 'undefined' && document.documentElement) {
    document.documentElement.removeAttribute('data-theme');
  }
} catch (e) {
  // Ignore localStorage errors
}

const listeners = [];

export function subscribe(fn) {
  listeners.push(fn);
  return () => {
    const idx = listeners.indexOf(fn);
    if (idx > -1) listeners.splice(idx, 1);
  };
}

export function notify() {
  listeners.forEach(fn => fn(state));
}

export function setFilters(newFilters) {
  state.filters = { ...state.filters, ...newFilters };
  if (newFilters.degreeStream !== undefined) {
    localStorage.setItem('sr_degreeStream', newFilters.degreeStream);
  }
  notify();
}

export function resetFilters() {
  localStorage.removeItem('sr_degreeStream');
  state.filters = {
    searchQuery: '',
    sector: 'all',
    state: 'all',
    qualification: 'all',
    degreeStream: 'all',
    degreeScope: 'all',
    fee: 'all',
    activeOnly: true
  };
  notify();
}

export function setScraping(status) {
  state.isScraping = status;
  notify();
}

export function setSelectedItem(item) {
  state.selectedItem = item;
  notify();
}

export function getItemFeeAmount(item) {
  if (typeof item?.feeAmount === 'number' && !Number.isNaN(item.feeAmount)) {
    return item.feeAmount;
  }
  const feeObj = item?.details?.applicationFee;
  if (!feeObj || typeof feeObj !== 'object') return null;

  let generalFee = null;
  let maxFee = null;
  let sawExplicitFree = false;

  for (const [rawKey, rawVal] of Object.entries(feeObj)) {
    const key = String(rawKey || '').toLowerCase();
    const val = String(rawVal || '').toLowerCase();
    if (key.includes('pay the exam') || key.includes('payment mode') || key.includes('candidates can pay') || key.includes('last date')) {
      continue;
    }
    const combined = `${key} ${val}`;
    if (/\b(no\s*fee|free|nil|exempted|zero)\b/.test(combined) || /^\s*0\s*\/?-?\s*$/.test(val)) {
      sawExplicitFree = true;
      if (/\b(general|ur|unreserved|all\s*candidates|other)\b/.test(key)) generalFee = 0;
      continue;
    }
    const nums = [...val.matchAll(/(?:₹|rs\.?|inr)?\s*(\d{1,5})(?:\s*\/-)?/gi)]
      .map(m => parseInt(m[1], 10))
      .filter(n => !Number.isNaN(n) && !(n >= 2020 && n <= 2035));
    if (nums.length > 0) {
      const top = Math.max(...nums);
      if (maxFee === null || top > maxFee) maxFee = top;
      if (/\b(general|ur|unreserved|all\s*candidates|obc|ews)\b/.test(key)) {
        if (generalFee === null || top > generalFee) generalFee = top;
      }
    }
  }
  return generalFee !== null ? generalFee : (maxFee !== null ? maxFee : (sawExplicitFree ? 0 : null));
}

/**
 * Filter an array of items against the current active filter criteria
 */
export function filterItems(items) {
  if (!Array.isArray(items)) return [];
  const { searchQuery, sector, state: targetState, qualification, degreeStream, degreeScope, fee, activeOnly } = state.filters;
  const todayStr = new Date().toISOString().split('T')[0];

  return items.filter(item => {
    // 0. Active Only / Fillable Job Filter
    // Any job whose application deadline has passed or has been cancelled cannot be filled
    if (activeOnly || item.section === 'latestJobs') {
      if (item.isExpired === true || item.isActive === false) {
        return false;
      }
      if (item.status && (item.status.toLowerCase().includes('expired') || item.status.toLowerCase().includes('cancelled'))) {
        return false;
      }
      if (item.lastDate && item.lastDate < todayStr) {
        return false;
      }
    }

    // 1. Degree / Branch Eligibility & Scope Filter
    if (degreeStream && degreeStream !== 'all') {
      const isDirectField = Array.isArray(item.fieldDisciplines) && item.fieldDisciplines.includes(degreeStream);
      const isGeneral = Array.isArray(item.generalDisciplines) && item.generalDisciplines.includes(degreeStream);
      const isEligible = Array.isArray(item.eligibleDisciplines) && item.eligibleDisciplines.includes(degreeStream);

      if (degreeScope === 'field') {
        if (!isDirectField) return false;
      } else if (degreeScope === 'general') {
        if (!isGeneral) return false;
      } else {
        // 'all' scope: either direct field match or general graduate match
        if (!isEligible) return false;
      }
    }

    // 2. Sector Filter
    if (sector !== 'all') {
      const matchSector = item.sectorBadge === sector ||
        item.sector?.toLowerCase() === sector.toLowerCase();
      if (!matchSector) return false;
    }

    // 3. State Filter
    if (targetState !== 'all') {
      if (item.state !== targetState) return false;
    }

    // 4. Qualification Filter
    if (qualification !== 'all') {
      if (item.qualification !== qualification) return false;
    }

    // 4b. Exam Fee Filter
    if (fee && fee !== 'all') {
      const feeVal = getItemFeeAmount(item);
      if (feeVal === null) return false;
      if (fee === 'free' && feeVal !== 0) return false;
      if (fee === 'under_500' && feeVal > 500) return false;
      if (fee === 'over_500' && feeVal <= 500) return false;
    }

    // 5. Keyword Search
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const titleMatch = item.title?.toLowerCase().includes(q);
      const orgMatch = item.organization?.toLowerCase().includes(q);
      const sectorMatch = item.sector?.toLowerCase().includes(q);
      const tagMatch = item.tags?.some(t => t.toLowerCase().includes(q));
      if (!titleMatch && !orgMatch && !sectorMatch && !tagMatch) return false;
    }

    return true;
  });
}
