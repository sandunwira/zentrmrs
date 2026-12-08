import { API, getJson } from './api';

const CACHE_STORAGE_KEY = 'zentrmrs.discover.cache.v1';
const inFlightByView = new Map();

export function readAllDiscoverCache() {
	try {
		const raw = window.localStorage.getItem(CACHE_STORAGE_KEY);
		if (!raw) return {};
		const parsed = JSON.parse(raw);
		return parsed && typeof parsed === 'object' ? parsed : {};
	} catch {
		return {};
	}
}

export function writeDiscoverCache(viewId, items) {
	if (!viewId) return {};
	const next = {
		...readAllDiscoverCache(),
		[viewId]: {
			items: Array.isArray(items) ? items : [],
			updatedAt: Date.now(),
		},
	};
	try {
		window.localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify(next));
	} catch {
		// Ignore storage quota / private-mode errors
	}
	return next;
}

export function fetchDiscoverRecommendations(viewId, libraryName, { force = false } = {}) {
	if (!force && inFlightByView.has(viewId)) {
		return inFlightByView.get(viewId);
	}

	const request = getJson(
		`${API}/api/discover?library=${encodeURIComponent(libraryName)}&previewLimit=20`
	)
		.then((data) => {
			const items = data.items || [];
			if (inFlightByView.get(viewId) === request) {
				writeDiscoverCache(viewId, items);
			}
			return items;
		})
		.finally(() => {
			if (inFlightByView.get(viewId) === request) {
				inFlightByView.delete(viewId);
			}
		});

	inFlightByView.set(viewId, request);
	return request;
}
