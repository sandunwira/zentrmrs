import { NavLink, Outlet } from 'react-router-dom';
import { BrandMark, IconDiscover, IconLibrary } from './Icons';

export default function AppLayout() {
	const navLinkClass = ({ isActive }) =>
		[
			'inline-flex items-center justify-center gap-2 rounded-none px-4 py-2 text-xs sm:text-sm font-medium tracking-tight transition-colors duration-150',
			isActive
				? 'bg-neutral-100 text-neutral-950'
				: 'text-neutral-400 hover:text-white hover:bg-white/[0.06]',
		].join(' ');

	return (
		<div className="min-h-screen flex flex-col text-neutral-100">
			<header className="sticky top-0 z-30 border-b border-white/[0.09] bg-[#080809]/90 backdrop-blur-xl">
				<div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
					<div className="flex items-center gap-3">
						<BrandMark className="w-8 h-8 shrink-0" />
						<div>
							<h1 className="text-lg sm:text-xl font-bold tracking-tight text-white">
								ZentrMRS
							</h1>
							<p className="text-xs text-neutral-500">
								Discover music from your Jellyfin library
							</p>
						</div>
					</div>

					<nav
						aria-label="Primary navigation"
						className="grid w-full grid-cols-2 sm:inline-flex sm:w-auto items-center gap-1 rounded-none border border-white/[0.1] bg-[#111114] p-1"
					>
						<NavLink to="/" end className={navLinkClass}>
							<IconLibrary className="w-4 h-4" />
							<span>In Library</span>
						</NavLink>
						<NavLink to="/discover" className={navLinkClass}>
							<IconDiscover className="w-4 h-4" />
							<span>Discover</span>
						</NavLink>
					</nav>
				</div>
			</header>

			<main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
				<Outlet />
			</main>
		</div>
	);
}
