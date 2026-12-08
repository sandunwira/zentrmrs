import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { LibraryProvider } from './context/LibraryContext';
import AppLayout from './components/AppLayout';
import LibraryPage from './pages/LibraryPage';
import DiscoverPage from './pages/DiscoverPage';

export default function App() {
	return (
		<LibraryProvider>
			<BrowserRouter>
				<Routes>
					<Route element={<AppLayout />}>
						<Route index element={<LibraryPage />} />
						<Route path="discover" element={<DiscoverPage />} />
					</Route>
				</Routes>
			</BrowserRouter>
		</LibraryProvider>
	);
}
