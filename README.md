# ZentrMRS

ZentrMRS is a local music discovery app built around your Jellyfin library. It combines Jellyfin for library access, Last.fm for similar-track discovery, YouTube previews, and yt-dlp for downloads.

## What it does

- Browse music libraries from [Jellyfin](https://jellyfin.org)
- List tracks in a selected library
- Generate recommendations from [Last.fm](https://www.last.fm) based on library tracks
- Preview recommended songs from [YouTube](https://youtube.com)
- Download previewed tracks as MP3 files with [yt-dlp](https://github.com/yt-dlp/yt-dlp)

## Project Structure

- `backend/` [Express](https://expressjs.com) API that talks to Jellyfin, Last.fm, and yt-dlp
- `frontend/` [React](https://react.dev) + [Vite](https://vite.dev) + [Tailwind CSS](https://tailwindcss.com) UI for browsing and discovery

## Requirements

- [Node.js](https://nodejs.org/en) 18 or newer
- [Python 3](https://www.python.org) available on your `PATH`
- `yt-dlp` installed and available on your `PATH`
- `ffmpeg` installed and available on your `PATH` (used to crop downloaded cover art to a square)
- A Jellyfin server, user ID, and API token
- A Last.fm API key for recommendations

## Configuration

Create `backend/.env` from `backend/env.example` and fill in the values:

```bash
JELLY_URL=http://localhost:8096
JELLY_TOKEN=your_jellyfin_token
JELLY_USER_ID=your_jellyfin_user_id
LASTFM_KEY=your_lastfm_api_key
PORT=4000
```

- `JELLY_URL` is the base URL of your Jellyfin server. The default is `http://localhost:8096` for a local server.
- `JELLY_TOKEN` is your Jellyfin API token. You can generate one in the Jellyfin web interface under **Dashboard > API Keys**.
- `JELLY_USER_ID` is required for all Jellyfin requests. You can find your user ID in the Jellyfin web interface under **Dashboard > Users** as a long alphanumeric string when you click on your user.
- `LASTFM_KEY` is required for recommendations; without it, discovery will return no similar tracks. You can get a Last.fm API key by creating an account and registering an application at [Last.fm API](https://www.last.fm/api).

## Install

Backend dependencies:

```bash
cd backend
npm install
pip install -r requirements.txt
```

Frontend dependencies:

```bash
cd frontend
npm install
```

## Run

Start the backend:

```bash
cd backend
npm start
```

Start the frontend in a separate terminal:

```bash
cd frontend
npm run dev
```

The frontend uses the backend API on the same origin during development.

## API

- `GET /api/health` - health check
- `GET /api/views` - list Jellyfin music libraries
- `GET /api/library/:viewId/items` - list items in a library
- `GET /api/item/:id` - fetch a Jellyfin item
- `GET /api/discover?library=<name>` - generate recommendations
- `GET /api/download?url=<youtube-url>` - download a preview as MP3

## Notes

- The backend creates and cleans up a temporary download directory automatically.
- Discover mode searches YouTube for previews using the recommended artist and track.

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.
