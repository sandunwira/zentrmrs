import { useCallback, useEffect, useRef, useState } from 'react';
import {
	EqualizerBars,
	IconAlert,
	IconChevronLeft,
	IconChevronRight,
	IconDownload,
	IconLoading,
	IconPause,
	IconPlay,
	IconRefresh,
} from './Icons';

export default function LibraryCarousel({
	view,
	items,
	loading,
	error,
	playingId,
	loadingPreviewId,
	playbackReady,
	remainingSec,
	progressPct,
	downloadingId,
	onTogglePlay,
	onDownload,
	onRefresh,
}) {
	const trackRef = useRef(null);
	const [canScrollLeft, setCanScrollLeft] = useState(false);
	const [canScrollRight, setCanScrollRight] = useState(false);

	const updateScrollBounds = useCallback(() => {
		const el = trackRef.current;
		if (!el) return;
		const maxScroll = el.scrollWidth - el.clientWidth;
		setCanScrollLeft(el.scrollLeft > 4);
		setCanScrollRight(maxScroll - el.scrollLeft > 4);
	}, []);

	useEffect(() => {
		const frame = window.requestAnimationFrame(updateScrollBounds);
		const el = trackRef.current;
		let observer = null;

		if (el && typeof ResizeObserver !== 'undefined') {
			observer = new ResizeObserver(updateScrollBounds);
			observer.observe(el);
		}

		return () => {
			window.cancelAnimationFrame(frame);
			if (observer) observer.disconnect();
		};
	}, [items.length, loading, updateScrollBounds]);

	const scrollCarousel = (direction) => {
		const el = trackRef.current;
		if (!el) return;
		const step = Math.max(300, Math.floor(el.clientWidth * 0.8));
		el.scrollBy({ left: direction * step, behavior: 'smooth' });
	};

	return (
		<section aria-label={`${view.Name} recommendations`} className="space-y-3 border border-white/9 bg-[#0c0c0f] p-4">
			{/* Library Group Header */}
			<div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.07] pb-3">
				<div className="flex items-baseline gap-3">
					<h2 className="text-base sm:text-lg font-semibold tracking-tight text-white">
						{view.Name}
					</h2>
					{!loading && (
						<span className="font-mono text-xs tabular-nums text-neutral-500">
							{items.length} tracks
						</span>
					)}
				</div>

				<div className="flex items-center gap-2">
					<div className="inline-flex items-center border border-white/10 bg-[#141418]">
						<button
							type="button"
							onClick={() => scrollCarousel(-1)}
							disabled={!canScrollLeft || loading || items.length === 0}
							aria-label={`Scroll ${view.Name} left`}
							className="p-2 text-neutral-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
						>
							<IconChevronLeft className="w-4 h-4" />
						</button>
						<span className="h-5 w-px bg-white/10" aria-hidden="true" />
						<button
							type="button"
							onClick={() => scrollCarousel(1)}
							disabled={!canScrollRight || loading || items.length === 0}
							aria-label={`Scroll ${view.Name} right`}
							className="p-2 text-neutral-300 transition-colors hover:bg-white/10 hover:text-white disabled:cursor-not-allowed disabled:opacity-30"
						>
							<IconChevronRight className="w-4 h-4" />
						</button>
					</div>

					<button
						type="button"
						onClick={() => onRefresh(view)}
						disabled={loading}
						aria-label={`Fetch new tracks for ${view.Name}`}
						className="inline-flex items-center gap-1.5 border border-white/15 bg-white/6 px-3 py-2 text-xs font-medium text-neutral-100 transition-colors hover:border-white hover:bg-white hover:text-black disabled:cursor-not-allowed disabled:opacity-40"
					>
						{loading ? (
							<>
								<IconLoading className="w-3.5 h-3.5" />
								<span>Fetching</span>
							</>
						) : (
							<>
								<IconRefresh className="w-3.5 h-3.5" />
								<span>Discover New</span>
							</>
						)}
					</button>
				</div>
			</div>

			{/* Library Error */}
			{error && (
				<div
					role="alert"
					className="flex items-center justify-between gap-3 border border-white/20 bg-neutral-900 px-3.5 py-2.5 text-xs text-neutral-300"
				>
					<div className="flex items-center gap-2.5">
						<IconAlert className="w-4 h-4 shrink-0 text-white" />
						<span>{error}</span>
					</div>
					<button
						type="button"
						onClick={() => onRefresh(view)}
						disabled={loading}
						className="shrink-0 border border-white/20 bg-white/6 px-2.5 py-1 text-xs font-medium text-white hover:bg-white hover:text-black transition-colors"
					>
						Retry
					</button>
				</div>
			)}

			{/* Loading Skeleton Row */}
			{loading && (
				<div className="flex gap-4 overflow-x-auto pb-2">
					{Array.from({ length: 4 }).map((_, i) => (
						<div
							key={i}
							className="w-67.5 sm:w-73.75 shrink-0 border border-white/6 bg-[#111114] p-4 animate-pulse space-y-4"
						>
							<div className="flex gap-3.5">
								<div className="h-20 w-20 shrink-0 bg-neutral-800" />
								<div className="flex-1 space-y-2.5 py-1">
									<div className="h-4 w-4/5 bg-neutral-800" />
									<div className="h-3 w-1/2 bg-neutral-800/80" />
								</div>
							</div>
							<div className="h-9 w-full bg-neutral-800/70" />
						</div>
					))}
				</div>
			)}

			{/* Manual Horizontal Carousel */}
			{!loading && items.length > 0 && (
				<div
					ref={trackRef}
					onScroll={updateScrollBounds}
					className="flex gap-4 overflow-x-auto snap-x snap-mandatory pb-2"
				>
					{items.map((r, idx) => {
						const videoId = r.youtubeVideoId;
						const isPlaying = Boolean(videoId && playingId === videoId);
						const isLoadingPreview = Boolean(videoId && loadingPreviewId === videoId);
						const isDownloading = Boolean(videoId && downloadingId === videoId);

						return (
							<article
								key={`${r.artist}-${r.name}-${idx}`}
								className={`group relative flex w-67.5 sm:w-73.75 shrink-0 snap-start flex-col justify-between border p-4 transition-colors duration-150 ${
									isPlaying
										? 'border-white/55 bg-[#18181d]'
										: 'border-white/9 bg-[#111114] hover:border-white/35 hover:bg-[#17171c]'
								}`}
							>
								{/* 30s Preview Progress bar */}
								{isPlaying && (
									<div className="absolute inset-x-0 top-0 h-0.5 bg-white/10">
										<div
											className="h-full bg-white transition-all duration-300"
											style={{ width: `${progressPct}%` }}
										/>
									</div>
								)}

								<div className="flex flex-row gap-3.5">
									{/* Full-color Thumbnail + Play Trigger */}
									<div className="relative h-20 w-20 shrink-0 overflow-hidden border border-white/15 bg-neutral-900">
										{videoId ? (
											<img
												src={`https://img.youtube.com/vi/${videoId}/mqdefault.jpg`}
												alt={`${r.name} album art`}
												className="h-full w-full object-cover"
												onError={(e) => {
													e.currentTarget.style.display = 'none';
												}}
											/>
										) : (
											<div className="flex h-full w-full items-center justify-center text-[11px] font-mono text-neutral-600">
												N/A
											</div>
										)}

										{videoId && (
											<button
												type="button"
												onClick={() => onTogglePlay(videoId)}
												disabled={!playbackReady}
												aria-label={
													isPlaying
														? `Stop preview of ${r.name}`
														: isLoadingPreview
															? `Loading preview of ${r.name}`
															: playbackReady
																? `Play preview of ${r.name}`
																: `Preparing audio player for ${r.name}`
												}
												aria-busy={isLoadingPreview}
												className="absolute inset-0 flex items-center justify-center bg-black/25 transition-colors hover:bg-black/50 focus:outline-none focus-visible:ring-2 focus-visible:ring-white disabled:cursor-not-allowed disabled:opacity-60"
											>
												<span
													className={`flex h-9 w-9 items-center justify-center rounded-full border transition-colors ${
														isPlaying
															? 'border-white bg-white text-black'
															: 'border-white/40 bg-black/70 text-white group-hover:border-white/80 group-hover:bg-black/85'
													}`}
												>
													{isPlaying ? (
														<IconPause className="w-4 h-4" />
													) : isLoadingPreview || !playbackReady ? (
														<IconLoading className="w-4 h-4" />
													) : (
														<IconPlay className="w-4 h-4" />
													)}
												</span>
											</button>
										)}
									</div>

									{/* Track Info */}
									<div className="min-w-0 flex-1">
										<div className="flex items-start justify-between gap-2">
											<h3 className="line-clamp-2 text-sm font-semibold leading-snug text-neutral-100 group-hover:text-white transition-colors">
												{r.name}
											</h3>
											{isPlaying && (
												<span className="shrink-0 inline-flex items-center gap-1 border border-white/30 bg-white/10 px-1.5 py-0.5 font-mono text-[10px] text-white">
													<EqualizerBars className="h-2.5" />
													<span>0:{String(remainingSec).padStart(2, '0')}</span>
												</span>
											)}
										</div>
										<p className="mt-1 truncate text-xs sm:text-sm text-neutral-400 group-hover:text-neutral-300 transition-colors">
											{r.artist}
										</p>
									</div>
								</div>

								{/* Download Action */}
								<button
									type="button"
									className="mt-4 w-full inline-flex items-center justify-center gap-2 border border-white/15 bg-white/6 px-4 py-2 text-xs font-medium text-neutral-100 transition-colors hover:border-white hover:bg-neutral-100 hover:text-neutral-950 disabled:cursor-not-allowed disabled:opacity-35"
									onClick={() => onDownload(videoId, `${r.artist} - ${r.name}`)}
									disabled={!videoId || isDownloading}
								>
									{isDownloading ? (
										<>
											<IconLoading className="w-3.5 h-3.5" />
											<span>Downloading...</span>
										</>
									) : (
										<>
											<IconDownload className="w-3.5 h-3.5" />
											<span>Download</span>
										</>
									)}
								</button>
							</article>
						);
					})}
				</div>
			)}

			{/* Empty Library Recommendations */}
			{!loading && items.length === 0 && !error && (
				<p className="py-4 text-xs text-neutral-500">
					No suggestions found for {view.Name}.
				</p>
			)}
		</section>
	);
}
