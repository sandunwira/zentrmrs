import { useEffect, useMemo, useRef, useState } from 'react';
import { useLibrary } from '../context/useLibrary';
import {
	fetchDiscoverRecommendations,
	readAllDiscoverCache,
	writeDiscoverCache,
} from '../utils/discoverCache';
import LibraryCarousel from '../components/LibraryCarousel';
import {
	EqualizerBars,
	IconAlert,
	IconClose,
	IconDownload,
	IconLoading,
	IconRefresh,
	IconSearch,
	IconStop,
} from '../components/Icons';

const PREVIEW_DURATION_SEC = 30;
const autoAttemptedViews = new Set();
let youtubeIframeApiPromise;

function loadYouTubeIframeApi() {
	if (window.YT?.Player) return Promise.resolve(window.YT);
	if (youtubeIframeApiPromise) return youtubeIframeApiPromise;

	youtubeIframeApiPromise = new Promise((resolve, reject) => {
		const previousCallback = window.onYouTubeIframeAPIReady;
		window.onYouTubeIframeAPIReady = () => {
			try {
				previousCallback?.();
			} catch (error) {
				console.error('Existing YouTube API callback failed:', error);
			}

			if (window.YT?.Player) {
				resolve(window.YT);
			} else {
				reject(new Error('YouTube player API did not initialize.'));
			}
		};

		let script = document.querySelector('script[src="https://www.youtube.com/iframe_api"]');
		if (!script) {
			script = document.createElement('script');
			script.src = 'https://www.youtube.com/iframe_api';
			script.async = true;
			document.head.appendChild(script);
		}

		script.addEventListener(
			'error',
			() => reject(new Error('Failed to load the YouTube player API.')),
			{ once: true }
		);
	});

	return youtubeIframeApiPromise;
}

function getYouTubePreviewError(code) {
	switch (code) {
		case 2:
			return 'YouTube rejected this video ID (error 2).';
		case 5:
			return 'YouTube could not play this video in its HTML5 player (error 5).';
		case 100:
			return 'This YouTube video is unavailable, private, or deleted (error 100).';
		case 101:
		case 150:
			return `The video owner does not allow embedded playback (error ${code}).`;
		case 153:
			return 'YouTube could not verify this player because its request is missing a referrer (error 153).';
		default:
			return `YouTube could not play this preview (error ${code}).`;
	}
}

export default function DiscoverPage() {
	const { views, loadingViews, viewsError } = useLibrary();
	const [cacheByView, setCacheByView] = useState(() => readAllDiscoverCache());
	const [loadingViewIds, setLoadingViewIds] = useState({});
	const [errorByView, setErrorByView] = useState({});
	const [refreshingAll, setRefreshingAll] = useState(false);
	const [playingId, setPlayingId] = useState(null);
	const [loadingPreviewId, setLoadingPreviewId] = useState(null);
	const [remainingSec, setRemainingSec] = useState(PREVIEW_DURATION_SEC);
	const [playerReady, setPlayerReady] = useState(false);
	const [previewError, setPreviewError] = useState('');
	const [downloadingId, setDownloadingId] = useState(null);
	const [searchQuery, setSearchQuery] = useState('');
	const [downloadError, setDownloadError] = useState('');
	const playerContainerRef = useRef(null);
	const playerRef = useRef(null);
	const activePreviewId = useRef(null);

	// Auto-load any uncached libraries sequentially on open to save bandwidth
	useEffect(() => {
		if (loadingViews || views.length === 0) return;
		let cancelled = false;

		async function populateMissingCaches() {
			const currentCache = readAllDiscoverCache();

			for (const view of views) {
				if (cancelled) return;
				if (Array.isArray(currentCache[view.Id]?.items)) continue;
				if (autoAttemptedViews.has(view.Id)) continue;

				await Promise.resolve();
				if (cancelled) return;

				setLoadingViewIds((prev) => ({ ...prev, [view.Id]: true }));
				try {
					const items = await fetchDiscoverRecommendations(view.Id, view.Name, { force: false });
					autoAttemptedViews.add(view.Id);
					const updated = writeDiscoverCache(view.Id, items);
					if (!cancelled) {
						setCacheByView(updated);
						setErrorByView((prev) => {
							if (!prev[view.Id]) return prev;
							const copy = { ...prev };
							delete copy[view.Id];
							return copy;
						});
					}
				} catch (err) {
					autoAttemptedViews.add(view.Id);
					if (!cancelled) {
						setErrorByView((prev) => ({
							...prev,
							[view.Id]: err.message || 'Failed to fetch recommendations.',
						}));
					}
				} finally {
					if (!cancelled) {
						setLoadingViewIds((prev) => {
							if (!prev[view.Id]) return prev;
							const copy = { ...prev };
							delete copy[view.Id];
							return copy;
						});
					}
				}
			}
		}

		populateMissingCaches();

		return () => {
			cancelled = true;
		};
	}, [views, loadingViews]);

	useEffect(() => {
		if (!playingId) return;

		const endAt = Date.now() + PREVIEW_DURATION_SEC * 1000;
		const interval = setInterval(() => {
			const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
			setRemainingSec(left);
			if (left <= 0) {
				activePreviewId.current = null;
				playerRef.current?.stopVideo();
				setPlayingId(null);
				setLoadingPreviewId(null);
				setRemainingSec(PREVIEW_DURATION_SEC);
			}
		}, 250);

		return () => clearInterval(interval);
	}, [playingId]);

	const stopPreview = () => {
		activePreviewId.current = null;
		playerRef.current?.stopVideo();
		setPlayingId(null);
		setLoadingPreviewId(null);
		setRemainingSec(PREVIEW_DURATION_SEC);
	};

	const togglePlay = (videoId) => {
		if (!videoId) return;
		if (activePreviewId.current === videoId) {
			stopPreview();
			return;
		}

		if (!playerReady || !playerRef.current) {
			setPreviewError('Audio player is still loading. Please try again shortly.');
			return;
		}

		activePreviewId.current = videoId;
		setRemainingSec(PREVIEW_DURATION_SEC);
		setPlayingId(null);
		setLoadingPreviewId(videoId);
		setPreviewError('');
		playerRef.current.setVolume(100);
		playerRef.current.unMute();
		playerRef.current.loadVideoById({
			videoId,
			startSeconds: 30,
			endSeconds: 60,
		});
	};

	const refreshLibrary = async (view) => {
		if (!view?.Id || !view?.Name || loadingViewIds[view.Id]) return;

		const previousItems = cacheByView[view.Id]?.items || [];
		if (
			activePreviewId.current &&
			previousItems.some((item) => item.youtubeVideoId === activePreviewId.current)
		) {
			stopPreview();
		}

		setLoadingViewIds((prev) => ({ ...prev, [view.Id]: true }));
		setErrorByView((prev) => {
			if (!prev[view.Id]) return prev;
			const copy = { ...prev };
			delete copy[view.Id];
			return copy;
		});

		try {
			const items = await fetchDiscoverRecommendations(view.Id, view.Name, { force: true });
			autoAttemptedViews.add(view.Id);
			const updated = writeDiscoverCache(view.Id, items);
			setCacheByView(updated);
		} catch (err) {
			setErrorByView((prev) => ({
				...prev,
				[view.Id]: err.message || 'Failed to fetch recommendations.',
			}));
		} finally {
			setLoadingViewIds((prev) => {
				if (!prev[view.Id]) return prev;
				const copy = { ...prev };
				delete copy[view.Id];
				return copy;
			});
		}
	};

	const refreshAllLibraries = async () => {
		if (refreshingAll || views.length === 0) return;
		setRefreshingAll(true);
		stopPreview();
		try {
			for (const view of views) {
				await refreshLibrary(view);
			}
		} finally {
			setRefreshingAll(false);
		}
	};

	const download = async (ytId, fallbackName) => {
		if (!ytId || downloadingId) return;

		setDownloadingId(ytId);
		setDownloadError('');
		try {
			const url = `/api/download?url=${encodeURIComponent(`https://www.youtube.com/watch?v=${ytId}`)}`;
			const response = await fetch(url);

			if (!response.ok) {
				throw new Error(`Download failed with status ${response.status}`);
			}

			const contentDisposition = response.headers.get('content-disposition');
			let filename = `${fallbackName || ytId}.mp3`;
			if (contentDisposition) {
				const match = contentDisposition.match(/filename="(.+)"/);
				if (match) filename = match[1];
			}

			const blob = await response.blob();
			const blobUrl = window.URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = blobUrl;
			a.download = filename;
			document.body.appendChild(a);
			a.click();
			a.remove();
			window.URL.revokeObjectURL(blobUrl);
		} catch (err) {
			console.error('Download error:', err);
			setDownloadError(err.message || 'Failed to download MP3.');
		} finally {
			setDownloadingId(null);
		}
	};

	const normalizedQuery = searchQuery.trim().toLowerCase();

	const librarySections = useMemo(() => {
		return views
			.map((view) => {
				const rawItems = cacheByView[view.Id]?.items || [];
				const filtered = normalizedQuery
					? rawItems.filter(
							(item) =>
								String(item.name || '').toLowerCase().includes(normalizedQuery) ||
								String(item.artist || '').toLowerCase().includes(normalizedQuery) ||
								String(view.Name || '').toLowerCase().includes(normalizedQuery)
						)
					: rawItems;

				return {
					view,
					items: filtered,
					isLoading: Boolean(loadingViewIds[view.Id]),
					error: errorByView[view.Id] || '',
				};
			})
			.filter((section) => !normalizedQuery || section.items.length > 0 || section.isLoading);
	}, [views, cacheByView, normalizedQuery, loadingViewIds, errorByView]);

	const firstVideoId = useMemo(
		() => librarySections.flatMap((section) => section.items).find((item) => item.youtubeVideoId)?.youtubeVideoId,
		[librarySections]
	);

	useEffect(() => {
		if (!firstVideoId || playerRef.current) return undefined;
		let cancelled = false;

		loadYouTubeIframeApi()
			.then((YT) => {
				if (cancelled || playerRef.current) return;

				const playerContainer = document.createElement('div');
				Object.assign(playerContainer.style, {
					position: 'fixed',
					left: '-10000px',
					top: '0',
					width: '200px',
					height: '200px',
					overflow: 'hidden',
					pointerEvents: 'none',
				});
				playerContainer.setAttribute('aria-hidden', 'true');
				const playerIframe = document.createElement('iframe');
				const playerUrl = new URL(`https://www.youtube.com/embed/${firstVideoId}`);
				playerUrl.search = new URLSearchParams({
					autoplay: '0',
					controls: '0',
					disablekb: '1',
					enablejsapi: '1',
					origin: window.location.origin,
					playsinline: '1',
				}).toString();
				playerIframe.src = playerUrl.toString();
				playerIframe.width = '200';
				playerIframe.height = '200';
				playerIframe.title = 'audio preview';
				playerIframe.referrerPolicy = 'strict-origin-when-cross-origin';
				playerIframe.allow = 'autoplay; encrypted-media; picture-in-picture';
				playerContainer.appendChild(playerIframe);
				document.body.appendChild(playerContainer);
				playerContainerRef.current = playerContainer;

				try {
					playerRef.current = new YT.Player(playerIframe, {
						events: {
							onReady: (event) => {
								event.target.getIframe().tabIndex = -1;
								if (playerRef.current === event.target) setPlayerReady(true);
							},
							onStateChange: (event) => {
								if (event.data === YT.PlayerState.PLAYING && activePreviewId.current) {
									setPlayingId(activePreviewId.current);
									setLoadingPreviewId(null);
									setPreviewError('');
								} else if (event.data === YT.PlayerState.ENDED) {
									activePreviewId.current = null;
									setPlayingId(null);
									setLoadingPreviewId(null);
									setRemainingSec(PREVIEW_DURATION_SEC);
								}
							},
							onAutoplayBlocked: () => {
								activePreviewId.current = null;
								setPlayingId(null);
								setLoadingPreviewId(null);
								setRemainingSec(PREVIEW_DURATION_SEC);
								setPreviewError('Your browser blocked audio playback. Tap the track again to retry.');
							},
							onError: (event) => {
								console.error('YouTube preview error:', event.data);
								if (!activePreviewId.current) return;
								activePreviewId.current = null;
								setPlayingId(null);
								setLoadingPreviewId(null);
								setRemainingSec(PREVIEW_DURATION_SEC);
								setPreviewError(getYouTubePreviewError(event.data));
							},
						},
					});
				} catch (error) {
					playerContainer.remove();
					playerContainerRef.current = null;
					throw error;
				}
			})
			.catch((error) => {
				if (cancelled) return;
				console.error('YouTube player initialization failed:', error);
				setPreviewError('Unable to initialize audio playback.');
			});

		return () => {
			cancelled = true;
		};
	}, [firstVideoId]);

	useEffect(() => () => {
		playerRef.current?.destroy();
		playerRef.current = null;
		playerContainerRef.current?.remove();
		playerContainerRef.current = null;
	}, []);

	const totalTrackCount = useMemo(
		() => librarySections.reduce((sum, s) => sum + s.items.length, 0),
		[librarySections]
	);

	const playingItem = useMemo(() => {
		if (!playingId) return null;
		for (const view of views) {
			const list = cacheByView[view.Id]?.items || [];
			const found = list.find((item) => item.youtubeVideoId === playingId);
			if (found) return found;
		}
		return null;
	}, [views, cacheByView, playingId]);

	const progressPct = Math.min(
		100,
		Math.max(0, ((PREVIEW_DURATION_SEC - remainingSec) / PREVIEW_DURATION_SEC) * 100)
	);

	const isAnyLoading = Object.keys(loadingViewIds).length > 0 || refreshingAll;

	return (
		<section className={`space-y-5 ${playingItem ? 'pb-24' : ''}`}>
			{/* Top Filter & Refresh Bar */}
			<div className="flex flex-col gap-3 border border-white/10 bg-[#101013] p-3.5 sm:flex-row sm:items-center">
				<div className="relative flex-1">
					<IconSearch className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-neutral-500" />
					<input
						type="text"
						value={searchQuery}
						onChange={(e) => setSearchQuery(e.target.value)}
						placeholder="Filter suggestions by track, artist, or library..."
						aria-label="Filter suggested tracks"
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

				<div className="flex items-center justify-between gap-3 sm:justify-end">
					{!loadingViews && (
						<span className="font-mono text-xs tabular-nums text-neutral-400">
							{totalTrackCount} tracks · {librarySections.length} libraries
						</span>
					)}

					<button
						type="button"
						onClick={refreshAllLibraries}
						disabled={loadingViews || views.length === 0 || isAnyLoading}
						className="inline-flex items-center justify-center gap-2 bg-neutral-100 px-4 py-2 text-xs sm:text-sm font-semibold text-neutral-950 transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
					>
						{refreshingAll ? (
							<>
								<IconLoading className="w-4 h-4" />
								<span>Refreshing All</span>
							</>
						) : (
							<>
								<IconRefresh className="w-4 h-4" />
								<span>Refresh All</span>
							</>
						)}
					</button>
				</div>
			</div>

			{/* Global Errors */}
			{(viewsError || downloadError || previewError) && (
				<div
					role="alert"
					className="flex items-start justify-between gap-3 border border-white/25 bg-neutral-900 px-4 py-3 text-sm text-neutral-200"
				>
					<div className="flex items-start gap-3">
						<IconAlert className="w-4 h-4 mt-0.5 shrink-0 text-white" />
						<p className="text-xs text-neutral-300">{viewsError || downloadError || previewError}</p>
					</div>
					{(downloadError || previewError) && (
						<button
							type="button"
							onClick={() => {
								setDownloadError('');
								setPreviewError('');
							}}
							aria-label="Dismiss error"
							className="p-1 text-neutral-500 hover:bg-white/10 hover:text-white transition-colors"
						>
							<IconClose className="w-3.5 h-3.5" />
						</button>
					)}
				</div>
			)}

			{/* Loading Views */}
			{loadingViews && (
				<div className="border border-white/10 bg-[#101013] px-6 py-10 text-center text-xs font-mono text-neutral-400">
					Loading music libraries...
				</div>
			)}

			{/* Grouped Library Carousels */}
			{!loadingViews && librarySections.length > 0 && (
				<div className="space-y-6">
					{librarySections.map((section) => (
						<LibraryCarousel
							key={section.view.Id}
							view={section.view}
							items={section.items}
							loading={section.isLoading}
							error={section.error}
							playingId={playingId}
							loadingPreviewId={loadingPreviewId}
							playbackReady={playerReady}
							remainingSec={remainingSec}
							progressPct={progressPct}
							downloadingId={downloadingId}
							onTogglePlay={togglePlay}
							onDownload={download}
							onRefresh={refreshLibrary}
						/>
					))}
				</div>
			)}

			{/* Empty State */}
			{!loadingViews && librarySections.length === 0 && !viewsError && (
				<div className="border border-white/10 bg-[#0e0e11] px-6 py-12 text-center">
					<p className="text-sm text-neutral-400">
						{normalizedQuery
							? `No tracks matched "${searchQuery}".`
							: 'No music libraries available.'}
					</p>
					{normalizedQuery && (
						<button
							type="button"
							onClick={() => setSearchQuery('')}
							className="mt-3 border border-white/20 bg-white/6 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-white hover:text-black transition-colors"
						>
							Clear filter
						</button>
					)}
				</div>
			)}

			{/* Sticky Bottom Preview Bar */}
			{playingItem && (
				<div className="fixed inset-x-0 bottom-4 z-40 mx-auto max-w-3xl px-4">
					<div className="relative border border-white/25 bg-[#0d0d10]/95 p-3 backdrop-blur-xl">
						<div className="absolute inset-x-0 top-0 h-0.5 bg-white/10">
							<div
								className="h-full bg-white transition-all duration-300"
								style={{ width: `${progressPct}%` }}
							/>
						</div>

						<div className="flex items-center justify-between gap-3 pt-0.5">
							<div className="flex min-w-0 items-center gap-3">
								<img
									src={`https://img.youtube.com/vi/${playingItem.youtubeVideoId}/mqdefault.jpg`}
									alt={`${playingItem.name} artwork`}
									className="h-10 w-10 shrink-0 border border-white/15 object-cover"
								/>
								<div className="min-w-0">
									<div className="flex items-center gap-2">
										<EqualizerBars className="h-3" />
										<p className="truncate text-sm font-semibold text-white">
											{playingItem.name}
										</p>
									</div>
									<p className="truncate text-xs text-neutral-400">
										{playingItem.artist}
									</p>
								</div>
							</div>

							<div className="flex shrink-0 items-center gap-2">
								<span className="hidden sm:inline-block font-mono text-xs tabular-nums text-neutral-300 px-2">
									0:{String(remainingSec).padStart(2, '0')} / 0:30
								</span>
								<button
									type="button"
									onClick={() =>
										download(
											playingItem.youtubeVideoId,
											`${playingItem.artist} - ${playingItem.name}`
										)
									}
									disabled={downloadingId === playingItem.youtubeVideoId}
									aria-label="Download playing track"
									className="inline-flex items-center gap-1.5 border border-white/15 bg-white/6 px-3 py-1.5 text-xs font-medium text-neutral-100 hover:border-white hover:bg-white hover:text-black transition-colors disabled:opacity-40"
								>
									{downloadingId === playingItem.youtubeVideoId ? (
										<IconLoading className="w-3.5 h-3.5" />
									) : (
										<IconDownload className="w-3.5 h-3.5" />
									)}
									<span className="hidden sm:inline">Download</span>
								</button>
								<button
									type="button"
									onClick={stopPreview}
									aria-label="Stop preview"
									className="inline-flex items-center gap-1.5 bg-neutral-100 px-3 py-1.5 text-xs font-semibold text-neutral-950 hover:bg-white transition-colors"
								>
									<IconStop className="w-3 h-3" />
									<span>Stop</span>
								</button>
							</div>
						</div>
					</div>
				</div>
			)}
		</section>
	);
}
