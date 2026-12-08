import { useEffect, useState } from 'react';
import { API, getJson } from '../utils/api';
import { LibraryContext } from './useLibrary';

export function LibraryProvider({ children }) {
	const [views, setViews] = useState([]);
	const [selectedViewId, setSelectedViewId] = useState('');
	const [loadingViews, setLoadingViews] = useState(true);
	const [viewsError, setViewsError] = useState('');

	useEffect(() => {
		let cancelled = false;
		getJson(`${API}/api/views`)
			.then((data) => {
				if (cancelled) return;
				const items = data.Items || [];
				setViews(items);
				setViewsError('');
				if (items.length > 0) {
					setSelectedViewId((prev) => prev || items[0].Id);
				}
			})
			.catch((err) => {
				if (cancelled) return;
				console.error(err);
				setViewsError(err.message || 'Unable to load Jellyfin libraries.');
			})
			.finally(() => {
				if (!cancelled) setLoadingViews(false);
			});

		return () => {
			cancelled = true;
		};
	}, []);

	const selectedLibrary = views.find((v) => v.Id === selectedViewId) || null;

	return (
		<LibraryContext.Provider
			value={{
				views,
				selectedViewId,
				setSelectedViewId,
				selectedLibrary,
				loadingViews,
				viewsError,
			}}
		>
			{children}
		</LibraryContext.Provider>
	);
}
