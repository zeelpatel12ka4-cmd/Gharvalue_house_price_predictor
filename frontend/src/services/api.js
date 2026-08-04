const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';

/**
 * Make a prediction request to the backend.
 * @param {Object} formData - The prediction input data
 * @returns {Promise<Object>} - The prediction result
 */
export async function predictPrice(formData) {
  const response = await fetch(`${API_BASE_URL}/predict`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  });

  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Prediction failed');
  }

  return data;
}

/**
 * Fetch prediction history from the backend.
 * @returns {Promise<Object>} - The history data
 */
export async function getHistory() {
  const response = await fetch(`${API_BASE_URL}/history`);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Failed to fetch history');
  }

  return data;
}

/**
 * Check backend health status.
 * @returns {Promise<Object>} - The health status
 */
export async function healthCheck() {
  const response = await fetch(`${API_BASE_URL}/health`);
  const data = await response.json();
  return data;
}

/**
 * Fetch the list of valid cities from the backend.
 * @returns {Promise<string[]>} - Sorted array of city names
 */
export async function getCities() {
  const response = await fetch(`${API_BASE_URL}/cities`);
  const data = await response.json();

  if (!response.ok || !data.success) {
    throw new Error(data.error || 'Failed to fetch cities');
  }

  return data.cities;
}

/**
 * Format a number in Indian numbering style.
 * e.g., 7250000 -> "72,50,000"
 */
export function formatIndianNumber(num) {
  num = Math.round(num);
  const str = num.toString();
  if (str.length <= 3) return str;

  const last3 = str.slice(-3);
  let remaining = str.slice(0, -3);
  const groups = [];

  while (remaining.length > 2) {
    groups.push(remaining.slice(-2));
    remaining = remaining.slice(0, -2);
  }
  if (remaining) groups.push(remaining);

  groups.reverse();
  return groups.join(',') + ',' + last3;
}
