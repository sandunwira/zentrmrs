export function BrandMark({ className = 'w-7 h-7' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 48 48" fill="none" className={className} aria-hidden="true">
			<rect width="45" height="45" x="1.5" y="1.5" fill="#111113" stroke="rgba(255,255,255,0.18)" strokeWidth="1.5" />
			<path
				fill="url(#brand-mono-z)"
				d="M25.63 40.95c-.465.592-1.415.263-1.415-.488v-7.213a1.584 1.584 0 0 0-1.584-1.583h-7.963c-.644 0-1.019-.728-.644-1.252l5.236-7.33c.749-1.048 0-2.504-1.29-2.504H8.334c-.644 0-1.019-.728-.644-1.252L14.477 9.83a.792.792 0 0 1 .644-.332h20.226c.644 0 1.02.728.644 1.252l-5.236 7.33c-.749 1.048 0 2.504 1.29 2.504h7.964c.66 0 1.03.762.623 1.281l-15.002 19.085Z"
			/>
			<defs>
				<linearGradient id="brand-mono-z" x1="10" x2="38" y1="9" y2="41" gradientUnits="userSpaceOnUse">
					<stop stopColor="#FFFFFF" />
					<stop offset="0.55" stopColor="#D4D4D8" />
					<stop offset="1" stopColor="#71717A" />
				</linearGradient>
			</defs>
		</svg>
	);
}

export function IconPlay({ className = 'w-5 h-5' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M6 4v16a1 1 0 0 0 1.524 .852l13 -8a1 1 0 0 0 0 -1.704l-13 -8a1 1 0 0 0 -1.524 .852z" />
		</svg>
	);
}

export function IconPause({ className = 'w-5 h-5' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M9 4h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h2a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2z" />
			<path d="M17 4h-2a2 2 0 0 0 -2 2v12a2 2 0 0 0 2 2h2a2 2 0 0 0 2 -2v-12a2 2 0 0 0 -2 -2z" />
		</svg>
	);
}

export function IconStop({ className = 'w-4 h-4' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" className={className} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M17 4h-10a3 3 0 0 0 -3 3v10a3 3 0 0 0 3 3h10a3 3 0 0 0 3 -3v-10a3 3 0 0 0 -3 -3z" />
		</svg>
	);
}

export function IconDownload({ className = 'w-4 h-4' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2 -2v-2" />
			<path d="M7 11l5 5l5 -5" />
			<path d="M12 4l0 12" />
		</svg>
	);
}

export function IconLibrary({ className = 'w-4 h-4' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M4 4m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" />
			<path d="M14 4m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" />
			<path d="M4 14m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" />
			<path d="M14 14m0 1a1 1 0 0 1 1 -1h4a1 1 0 0 1 1 1v4a1 1 0 0 1 -1 1h-4a1 1 0 0 1 -1 -1z" />
		</svg>
	);
}

export function IconDiscover({ className = 'w-4 h-4' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M8 16l2 -6l6 -2l-2 6l-6 2" />
			<path d="M12 12m-9 0a9 9 0 1 0 18 0a9 9 0 1 0 -18 0" />
		</svg>
	);
}

export function IconSearch({ className = 'w-4 h-4' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M10 10m-7 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0" />
			<path d="M21 21l-6 -6" />
		</svg>
	);
}

export function IconGrid({ className = 'w-4 h-4' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M4 4h6v6h-6z" />
			<path d="M14 4h6v6h-6z" />
			<path d="M4 14h6v6h-6z" />
			<path d="M14 14h6v6h-6z" />
		</svg>
	);
}

export function IconList({ className = 'w-4 h-4' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M9 6l11 0" />
			<path d="M9 12l11 0" />
			<path d="M9 18l11 0" />
			<path d="M5 6l0 .01" />
			<path d="M5 12l0 .01" />
			<path d="M5 18l0 .01" />
		</svg>
	);
}

export function IconMusic({ className = 'w-4 h-4' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M3 17a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" />
			<path d="M13 17a3 3 0 1 0 6 0a3 3 0 0 0 -6 0" />
			<path d="M9 17v-13h10v13" />
			<path d="M9 8h10" />
		</svg>
	);
}

export function IconSparkles({ className = 'w-4 h-4' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M16 18a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm0 -12a2 2 0 0 1 2 2a2 2 0 0 1 2 -2a2 2 0 0 1 -2 -2a2 2 0 0 1 -2 2zm-7 12a6 6 0 0 1 6 -6a6 6 0 0 1 -6 -6a6 6 0 0 1 -6 6a6 6 0 0 1 6 6z" />
		</svg>
	);
}

export function IconAlert({ className = 'w-4 h-4' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M12 9v4" />
			<path d="M10.363 3.591l-8.106 13.534a1.914 1.914 0 0 0 1.636 2.871h16.214a1.914 1.914 0 0 0 1.636 -2.87l-8.106 -13.536a1.914 1.914 0 0 0 -3.274 0z" />
			<path d="M12 16h.01" />
		</svg>
	);
}

export function IconChevronDown({ className = 'w-4 h-4' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M6 9l6 6l6 -6" />
		</svg>
	);
}

export function IconChevronLeft({ className = 'w-4 h-4' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M15 6l-6 6l6 6" />
		</svg>
	);
}

export function IconChevronRight({ className = 'w-4 h-4' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M9 6l6 6l-6 6" />
		</svg>
	);
}

export function IconRefresh({ className = 'w-4 h-4' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M20 11a8.1 8.1 0 0 0 -15.5 -2m-.5 -4v4h4" />
			<path d="M4 13a8.1 8.1 0 0 0 15.5 2m.5 4v-4h-4" />
		</svg>
	);
}

export function IconClose({ className = 'w-4 h-4' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M18 6l-12 12" />
			<path d="M6 6l12 12" />
		</svg>
	);
}

export function IconLoading({ className = 'w-4 h-4' }) {
	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" className={`${className} animate-spin`} aria-hidden="true">
			<path stroke="none" d="M0 0h24v24H0z" fill="none" />
			<path d="M12 3a9 9 0 1 0 9 9" />
		</svg>
	);
}

export function EqualizerBars({ className = 'h-3.5' }) {
	return (
		<span className={`inline-flex items-end gap-0.5 ${className}`} aria-hidden="true">
			<span className="eq-bar w-0.5 h-full bg-white" />
			<span className="eq-bar eq-bar-2 w-0.5 h-full bg-neutral-300" />
			<span className="eq-bar eq-bar-3 w-0.5 h-full bg-white" />
		</span>
	);
}
