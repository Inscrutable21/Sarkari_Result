/**
 * API Service for sarkari hith Frontend
 * Communicates with the Node.js backend endpoints with automatic cross-origin and offline fallback
 */

const isLocal = typeof window !== 'undefined' &&
  (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1');

// Always use same-origin /api first. Only fallback to explicit ports if in local development.
const API_BASE_CANDIDATES = isLocal
  ? ['/api', 'http://localhost:3000/api', 'http://127.0.0.1:3000/api']
  : ['/api'];
let resolvedApiBase = null;

async function fetchWithFallback(endpoint, options = {}) {
  // Automatically inject stored cryptographic session token if available
  const token = typeof window !== 'undefined'
    ? (localStorage.getItem('sarkari_admin_token') || sessionStorage.getItem('sarkari_admin_token'))
    : null;

  const headers = { ...(options.headers || {}) };
  if (token && !headers['Authorization'] && !headers['authorization']) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const finalOptions = { ...options, headers };

  // If we already know the working backend API base, try it first
  if (resolvedApiBase) {
    try {
      const res = await fetch(`${resolvedApiBase}${endpoint}`, finalOptions);
      return res;
    } catch {
      resolvedApiBase = null;
    }
  }

  // Probe candidates sequentially
  let lastError = null;
  const timeoutMs = options.timeout || (endpoint.includes('/scrape') ? 120000 : (endpoint.includes('/auth/') ? 15000 : 8000));

  for (const candidate of API_BASE_CANDIDATES) {
    try {
      const url = `${candidate}${endpoint}`;
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), timeoutMs);
      const res = await fetch(url, { ...finalOptions, signal: controller.signal });
      clearTimeout(timer);
      resolvedApiBase = candidate;
      return res;
    } catch (err) {
      lastError = err;
    }
  }

  throw new Error(`Unable to reach the backend server. Please ensure the backend is running on http://localhost:3000 (npm start). Detail: ${lastError?.message || 'Connection refused'}`);
}

export async function fetchHealth() {
  const response = await fetchWithFallback('/health');
  return response.json();
}

export async function fetchAllData() {
  const response = await fetchWithFallback('/all');
  return await response.json();
}

export async function fetchCategories() {
  const response = await fetchWithFallback('/categories');
  return await response.json();
}

export async function fetchRadarJobs(params = {}) {
  const qs = new URLSearchParams();
  if (params.tab) qs.set('tab', params.tab);
  if (params.q) qs.set('q', params.q);
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  const queryStr = qs.toString();
  const response = await fetchWithFallback(`/radar${queryStr ? `?${queryStr}` : ''}`);
  return await response.json();
}

export async function fetchSecondaryPage(params = {}) {
  const qs = new URLSearchParams();
  if (params.tab) qs.set('tab', params.tab);
  if (params.q) qs.set('q', params.q);
  if (params.sector && params.sector !== 'all') qs.set('sector', params.sector);
  if (params.state && params.state !== 'all') qs.set('state', params.state);
  if (params.qualification && params.qualification !== 'all') qs.set('qualification', params.qualification);
  if (params.page) qs.set('page', String(params.page));
  if (params.limit) qs.set('limit', String(params.limit));
  const response = await fetchWithFallback(`/secondary?${qs.toString()}`);
  return await response.json();
}

export async function subscribeToJobAlerts(data) {
  const response = await fetchWithFallback('/subscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || result.message || 'Subscription failed');
  }
  return result;
}

export async function getSubscriptionStatus(email) {
  if (!email) return null;
  try {
    const response = await fetchWithFallback(`/subscriptions?email=${encodeURIComponent(email)}`);
    const result = await response.json();
    return result.data || null;
  } catch {
    return null;
  }
}

export async function unsubscribeFromJobAlerts(email) {
  const response = await fetchWithFallback('/unsubscribe', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email })
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || result.message || 'Unsubscribe failed');
  }
  return result;
}

export async function sendTestJobAlert(data) {
  const response = await fetchWithFallback('/notifications/test', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || result.message || 'Failed to dispatch test alert');
  }
  return result;
}

export async function trackJobOpening(data) {
  const response = await fetchWithFallback('/track-job', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || result.message || 'Failed to track job');
  }
  return result;
}

export async function fetchTrackedJobs(email) {
  if (!email) return [];
  try {
    const response = await fetchWithFallback(`/track-job/list?email=${encodeURIComponent(email)}`);
    const result = await response.json();
    return result.data || [];
  } catch {
    return [];
  }
}

export async function updateTrackedJobStatus(trackId, status = 'applied') {
  const response = await fetchWithFallback('/track-job/apply', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ trackId, status })
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || result.message || 'Failed to update application status');
  }
  return result;
}

export async function scheduleJobReminderTimer({ trackId, email, delaySeconds = 60 }) {
  const response = await fetchWithFallback('/track-job/schedule-timer', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ trackId, email, delaySeconds })
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || result.message || 'Failed to schedule 1-minute reminder');
  }
  return result;
}

export async function sendJobReminderNow({ trackId, email }) {
  const response = await fetchWithFallback('/track-job/send-reminder-now', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ trackId, email })
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || result.message || 'Failed to send reminder now');
  }
  return result;
}

export async function fetchActiveReminderTimers(email = '') {
  try {
    const query = email ? `?email=${encodeURIComponent(email)}` : '';
    const response = await fetchWithFallback(`/track-job/active-timers${query}`);
    const result = await response.json();
    return result.data || [];
  } catch {
    return [];
  }
}

export async function triggerDailyReminders() {
  const response = await fetchWithFallback('/notifications/reminders/send', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' }
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || result.message || 'Failed to trigger reminders');
  }
  return result;
}

/**
 * Sends custom events to Vercel Web Analytics if available
 * @param {string} eventName - Name of the event (e.g. 'search', 'subscribe_alerts')
 * @param {Record<string, string|number|boolean>} [data] - Event metadata properties
 */
export function trackAnalyticsEvent(eventName, data = {}) {
  try {
    if (typeof window !== 'undefined' && typeof window.va === 'function') {
      window.va('event', { name: eventName, data });
    }
  } catch (err) {
    console.debug('[Vercel Analytics] Track event error:', err);
  }
}

export async function fetchMongoStatus() {
  try {
    const response = await fetchWithFallback('/mongodb/status');
    return await response.json();
  } catch (err) {
    return { success: false, connected: false, error: err.message };
  }
}

export async function triggerLiveScrape(options = {}) {
  const token = typeof options === 'string' ? options : (options.adminKey || options.token || '');
  const platforms = options.platforms || ['sarkariResult', 'sarkariRadar', 'contextDev'];
  const contextDevMode = options.contextDevMode || 'quick';
  const isAsync = options.async !== false;

  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['x-admin-key'] = token;
  }
  const query = token ? `?adminKey=${encodeURIComponent(token)}` : '';
  const response = await fetchWithFallback(`/scrape${query}`, {
    method: 'POST',
    headers,
    body: JSON.stringify({
      platforms,
      contextDevMode,
      async: isAsync
    }),
    timeout: 180000
  });
  const result = await response.json();
  if (!response.ok && response.status !== 202) {
    throw new Error(result.error || result.message || 'Scraping failed');
  }
  return result;
}

export async function fetchScraperStatus() {
  const response = await fetchWithFallback('/scrape/status');
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Failed to fetch scraper status');
  }
  return result;
}

export async function verifyAdminKey(adminKey = '') {
  const headers = { 'Content-Type': 'application/json' };
  if (adminKey) {
    headers['x-admin-key'] = adminKey;
  }
  const query = adminKey ? `?adminKey=${encodeURIComponent(adminKey)}` : '';
  const response = await fetchWithFallback(`/anandapkaproject/verify${query}`, {
    method: 'GET',
    headers
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Invalid Admin Authorization Key');
  }
  return result;
}

export async function fetchPostingDetails(targetUrl) {
  const response = await fetchWithFallback(`/details?url=${encodeURIComponent(targetUrl)}`);
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Failed to fetch posting details');
  }
  return result.data || null;
}


/**
 * Logs in with credentials or Master Key and issues a signed session token
 */
export async function loginAdmin(credentials) {
  const response = await fetchWithFallback('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(credentials)
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Invalid credentials or master key');
  }
  return result;
}

/**
 * Rotates the active session token (revokes current, generates new generation)
 */
export async function rotateAdminToken(token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const response = await fetchWithFallback('/auth/rotate', {
    method: 'POST',
    headers,
    body: JSON.stringify({ token })
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Token rotation failed');
  }
  return result;
}

/**
 * Emergency revocation of all active sessions (Requires Master Key verification)
 */
export async function revokeAllAdminSessions(masterKey = '') {
  const headers = { 'Content-Type': 'application/json' };
  if (masterKey) {
    headers['x-admin-key'] = masterKey;
  }
  const response = await fetchWithFallback('/auth/revoke-all', {
    method: 'POST',
    headers,
    body: JSON.stringify({ masterKey })
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Revocation failed');
  }
  return result;
}

/**
 * Verifies active token validity and remaining expiration time
 */
export async function verifySessionToken(token) {
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const response = await fetchWithFallback('/auth/verify', {
    method: 'GET',
    headers
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Session token invalid or expired');
  }
  return result;
}

/**
 * Fetches the 7:00 PM reminder & alert status for all subscribers and tracked jobs
 */
export async function fetchSubscribersStatus(token) {
  const headers = {};
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const response = await fetchWithFallback('/anandapkaproject/subscribers-status', {
    method: 'GET',
    headers
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Failed to fetch subscriber dispatch status');
  }
  return result;
}

/**
 * Manually sends a reminder or job alert to an individual subscriber/candidate
 */
export async function sendIndividualSubscriberReminder(token, payload) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const response = await fetchWithFallback('/anandapkaproject/subscribers/send-reminder', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Failed to send individual reminder');
  }
  return result;
}

/**
 * Force dispatches all pending reminders and alerts right now
 */
export async function dispatchAllPendingReminders(token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const response = await fetchWithFallback('/anandapkaproject/subscribers/send-all-reminders', {
    method: 'POST',
    headers
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Failed to dispatch bulk reminders');
  }
  return result;
}

/**
 * Deletes an individual subscriber or tracked job record
 */
export async function deleteSubscriberRecord(token, payload) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const response = await fetchWithFallback('/anandapkaproject/subscribers/delete', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Failed to delete subscriber record');
  }
  return result;
}

/**
 * Clears all subscribers and tracked application records from cloud database
 */
export async function clearAllSubscribersRecords(token) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const response = await fetchWithFallback('/anandapkaproject/subscribers/clear-all', {
    method: 'POST',
    headers
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Failed to clear subscribers');
  }
  return result;
}

/**
 * Dispatches an on-demand test email notification to any designated recipient
 */
export async function sendAdminTestNotification(token, payload) {
  const headers = { 'Content-Type': 'application/json' };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  const response = await fetchWithFallback('/anandapkaproject/send-test-notification', {
    method: 'POST',
    headers,
    body: JSON.stringify(payload)
  });
  const result = await response.json();
  if (!response.ok) {
    throw new Error(result.error || 'Failed to dispatch test notification');
  }
  return result;
}



export async function matchStudyPackForJob({ id = '', title = '', sector = '' } = {}) {
  const params = new URLSearchParams({ jobId: id, title, sector });
  const response = await fetchWithFallback(`/study/match?${params.toString()}`);
  return response.json();
}

export async function requestStudyPackGeneration(payload) {
  const response = await fetchWithFallback('/study/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  return response.json();
}
