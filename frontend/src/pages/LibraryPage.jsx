import { useEffect, useMemo, useState } from 'react';
import { API, formatDuration, getJson } from '../utils/api';
import { useLibrary } from '../context/useLibrary';
import {
	IconAlert,
	IconChevronDown,
	IconClose,
	IconGrid,
	IconLibrary,
	IconList,
	IconSearch,
} from '../components/Icons';

export default function LibraryPage() {
	const { views, selectedViewId, setSelectedViewId, selectedLibrary, loadingViews, viewsError } = useLibrary();
	const [fetchState, setFetchState] = useState({ viewId: '', items: [], error: '' });
	const [searchQuery, setSearchQuery] = useState('');
	const [viewMode, setViewMode] = useState('grid');

	useEffect(() => {
		if (!selectedViewId) return;
		let cancelled = false;

		getJson(`${API}/api/library/${selectedViewId}/items`)
			.then((data) => {
				if (cancelled) return;
				setFetchState({
					viewId: selectedViewId,
					items: data.Items || [],
					error: '',
				});
			})
			.catch((err) => {
				if (cancelled) return;
				console.error(err);
				setFetchState({
					viewId: selectedViewId,
					items: [],
					error: err.message || 'Failed to load library tracks.',
				});
			});

		return () => {
			cancelled = true;
		};
	}, [selectedViewId]);

	const loadingItems = Boolean(selectedViewId && fetchState.viewId !== selectedViewId);
	const itemsError = fetchState.viewId === selectedViewId ? fetchState.error : '';

	const libraryCards = useMemo(() => {
		const items = fetchState.viewId === selectedViewId ? fetchState.items : [];
		return items.map((item) => ({
			id: item.Id,
			title: item.Name || 'Untitled Track',
			artist: item.Artists?.[0] || item.AlbumArtist || 'Unknown Artist',
			album: item.Album || '',
			durationSec: item.RunTimeTicks ? Math.round(item.RunTimeTicks / 10000000) : 0,
		}));
	}, [fetchState, selectedViewId]);

	const filteredCards = useMemo(() => {
		const q = searchQuery.trim().toLowerCase();
		if (!q) return libraryCards;
		return libraryCards.filter(
			(t) =>
				t.title.toLowerCase().includes(q) ||
				t.artist.toLowerCase().includes(q) ||
				t.album.toLowerCase().includes(q)
		);
	}, [libraryCards, searchQuery]);

	const combinedError = viewsError || itemsError;

	return (
		<section className="space-y-5">
			{/* Control Bar */}
			<div className="flex flex-col gap-3 border border-white/[0.1] bg-[#101013] p-3.5 lg:flex-row lg:items-center">
				<div className="flex items-center gap-2.5 lg:min-w-[260px]">
					<div className="flex h-9 w-9 shrink-0 items-center justify-center border border-white/10 bg-[#17171b] text-neutral-300">
						<IconLibrary className="w-4 h-4" />
					</div>
					<div className="relative flex-1">
						<select
							aria-label="Select Jellyfin music library"
							className="w-full appearance-none rounded-none border border-white/10 bg-[#151519] py-2 pl-3.5 pr-9 text-sm text-neutral-100 outline-none transition-colors focus:border-white/40 disabled:opacity-50"
							value={selectedViewId}
							disabled={loadingViews || views.length === 0}
							onChange={(e) => setSelectedViewId(e.target.value)}
						>
							{loadingViews ? (
								<option value="">Loading libraries...</option>
							) : views.length === 0 ? (
								<option value="">No music libraries found</option>
							) : (
								views.map((v) => (
									<option key={v.Id} value={v.Id} className="bg-[#121215] text-neutral-100">
										{v.Name} ({v.ItemCount ?? v.ChildCount ?? 0})
									</option>
								))
							)}
						</select>
						<IconChevronDown className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
					</div>
				</div>

				<div className="relative flex-1">
					<IconSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
					<input
						type="text"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						placeholder="Filter by title, artist, or album..."
						aria-label="Filter library tracks"
						className="w-full rounded-none border border-white/10 bg-[#151519] py-2 pl-10 pr-9 text-sm text-neutral-100 placeholder:text-neutral-600 outline-none transition-colors focus:border-white/40"
					/>
					{searchQuery && (
						<button
							type="button"
							onClick={() => setSearchQuery('')}
							aria-label="Clear filter"
							className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-neutral-500 hover:bg-white/10 hover:text-white transition-colors"
						>
							<IconClose className="w-3.5 h-3.5" />
						</button>
					)}
				</div>

				<div className="flex items-center justify-between gap-3 lg:justify-end">
					{selectedLibrary && !loadingItems && (
						<span className="font-mono text-xs tabular-nums text-neutral-400">
							{filteredCards.length}
							{filteredCards.length !== libraryCards.length ? ` / ${libraryCards.length}` : ''} tracks
						</span>
					)}

					<div
						role="group"
						aria-label="Layout mode"
						className="inline-flex items-center border border-white/10 bg-[#151519] p-1 gap-1"
					>
						<button
							type="button"
							onClick={() => setViewMode('grid')}
							className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${
								viewMode === 'grid'
									? 'bg-neutral-100 text-neutral-950'
									: 'text-neutral-400 hover:bg-white/[0.06] hover:text-white'
							}`}
						>
							<IconGrid className="w-3.5 h-3.5" />
							<span>Grid</span>
						</button>
						<button
							type="button"
							onClick={() => setViewMode('list')}
							className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium transition-colors ${
								viewMode === 'list'
									? 'bg-neutral-100 text-neutral-950'
									: 'text-neutral-400 hover:bg-white/[0.06] hover:text-white'
							}`}
						>
							<IconList className="w-3.5 h-3.5" />
							<span>List</span>
						</button>
					</div>
				</div>
			</div>

			{/* Error Banner */}
			{combinedError && (
				<div
					role="alert"
					className="flex items-start gap-3 border border-white/25 bg-neutral-900 px-4 py-3 text-sm text-neutral-200"
				>
					<IconAlert className="w-4 h-4 mt-0.5 shrink-0 text-white" />
					<p className="text-xs text-neutral-300">{combinedError}</p>
				</div>
			)}

			{/* Loading Skeletons */}
			{loadingItems && (
				<div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					{Array.from({ length: 8 }).map((_, i) => (
						<div
							key={i}
							className="border border-white/[0.06] bg-[#111114] p-4 animate-pulse space-y-3"
						>
							<div className="h-4 w-3/4 bg-neutral-800" />
							<div className="h-3 w-1/2 bg-neutral-800/80" />
							<div className="h-3 w-2/3 bg-neutral-900" />
						</div>
					))}
				</div>
			)}

			{/* Grid View */}
			{!loadingItems && filteredCards.length > 0 && viewMode === 'grid' && (
				<div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
					{filteredCards.map((t) => (
						<article
							key={t.id}
							className="group flex flex-col justify-between border border-white/[0.09] bg-[#111114] p-4 transition-colors duration-150 hover:border-white/35 hover:bg-[#17171c]"
						>
							<div>
								<h2 className="line-clamp-2 text-sm sm:text-base font-semibold tracking-tight text-neutral-100 group-hover:text-white transition-colors">
									{t.title}
								</h2>
								<p className="mt-1.5 truncate text-sm text-neutral-400 group-hover:text-neutral-300 transition-colors">
									{t.artist}
								</p>
							</div>

							<div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.06] pt-3 text-xs">
								<span className="truncate text-neutral-500">{t.album || '—'}</span>
								<span className="shrink-0 font-mono tabular-nums text-neutral-400">
									{formatDuration(t.durationSec)}
								</span>
							</div>
						</article>
					))}
				</div>
			)}

			{/* List View */}
			{!loadingItems && filteredCards.length > 0 && viewMode === 'list' && (
				<div className="overflow-hidden border border-white/[0.1] bg-[#101013]">
					<div className="overflow-x-auto">
						<table className="w-full text-left border-collapse">
							<thead>
								<tr className="border-b border-white/[0.08] bg-white/[0.02] font-mono text-[11px] uppercase tracking-wider text-neutral-500">
									<th className="py-3 pl-4 pr-3">Track</th>
									<th className="py-3 px-3">Artist</th>
									<th className="hidden md:table-cell py-3 px-3">Album</th>
									<th className="py-3 pl-3 pr-4 text-right w-24">Length</th>
								</tr>
							</thead>
							<tbody className="divide-y divide-white/[0.05] text-sm">
								{filteredCards.map((t) => (
									<tr
										key={t.id}
										className="group transition-colors hover:bg-white/[0.05]"
									>
										<td className="py-3 pl-4 pr-3 font-medium text-neutral-100 group-hover:text-white">
											<div className="max-w-[260px] sm:max-w-xs truncate">{t.title}</div>
										</td>
										<td className="py-3 px-3 text-neutral-400 group-hover:text-neutral-200">
											<div className="max-w-[180px] truncate">{t.artist}</div>
										</td>
										<td className="hidden md:table-cell py-3 px-3 text-neutral-500">
											<div className="max-w-[220px] truncate">{t.album || '—'}</div>
										</td>
										<td className="py-3 pl-3 pr-4 text-right font-mono text-xs tabular-nums text-neutral-400">
											{formatDuration(t.durationSec)}
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				</div>
			)}

			{/* Empty State */}
			{!loadingItems && !loadingViews && filteredCards.length === 0 && !combinedError && (
				<div className="border border-white/10 bg-[#0e0e11] px-6 py-12 text-center">
					<p className="text-sm text-neutral-400">
						{searchQuery ? `No tracks matched "${searchQuery}".` : 'No tracks found in this library.'}
					</p>
					{searchQuery && (
						<button
							type="button"
							onClick={() => setSearchQuery('')}
							className="mt-3 border border-white/20 bg-white/[0.06] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white hover:text-black transition-colors"
						>
							Clear filter
						</button>
					)}
				</div>
			)}
		</section>
	);
}
