export const API = '';

export async function getJson(url, options) {
	const res = await fetch(url, options);
	if (!res.ok) {
		const text = await res.text();
		let message = text || `Request failed (${res.status})`;
		try {
			const parsed = JSON.parse(text);
			if (parsed?.error) message = parsed.error;
		} catch {
			// keep plain text message
		}
		throw new Error(message);
	}
	return res.json();
}

export function formatDuration(seconds) {
	if (!seconds || Number.isNaN(seconds)) return '—';
	const total = Math.max(0, Math.round(seconds));
	const hrs = Math.floor(total / 3600);
	const mins = Math.floor((total % 3600) / 60);
	const secs = total % 60;
	if (hrs > 0) {
		return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
	}
	return `${mins}:${String(secs).padStart(2, '0')}`;
}
