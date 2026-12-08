import json
import sys
from ytmusicapi import YTMusic

if hasattr(sys.stdin, "reconfigure"):
    sys.stdin.reconfigure(encoding="utf-8")
if hasattr(sys.stdout, "reconfigure"):
    sys.stdout.reconfigure(encoding="utf-8")


def search_video_id(yt, query):
    results = yt.search(query, filter='songs', limit=1)
    if results:
        return results[0].get('videoId') or ''
    return ''


def recommend_from_seeds(yt, seeds, limit=20):
    if not seeds:
        return []

    target_pool = max(limit * 2, 30)
    per_seed_cap = max(4, (target_pool // max(1, len(seeds))) + 2)
    recommendations = []
    seen_ids = set()

    for seed in seeds:
        if len(recommendations) >= target_pool:
            break

        artist = (seed.get('artist') or '').strip()
        track = (seed.get('track') or '').strip()
        query = f"{artist} {track}".strip()
        if not query:
            continue

        try:
            seed_vid = search_video_id(yt, query)
            if not seed_vid:
                continue

            seen_ids.add(seed_vid)
            watch = yt.get_watch_playlist(videoId=seed_vid, limit=15)
            added_for_seed = 0
            for item in watch.get('tracks', []):
                if added_for_seed >= per_seed_cap:
                    break

                vid = item.get('videoId')
                title = (item.get('title') or '').strip()
                artists = [a.get('name', '').strip() for a in (item.get('artists') or []) if a.get('name')]
                rec_artist = artists[0] if artists else ''

                if not vid or not title or not rec_artist or vid in seen_ids:
                    continue

                seen_ids.add(vid)
                added_for_seed += 1
                recommendations.append({
                    'name': title,
                    'artist': rec_artist,
                    'match': 0,
                    'seedTrack': track,
                    'seedArtist': artist,
                    'youtubeVideoId': vid,
                })
        except Exception as exc:
            print(f"Seed lookup failed for {query}: {exc}", file=sys.stderr)
            continue

    return recommendations


def main():
    if len(sys.argv) < 2:
        return

    yt = YTMusic()

    if sys.argv[1] == '--recommend':
        limit = int(sys.argv[2]) if len(sys.argv) > 2 else 20
        raw = sys.stdin.read().strip()
        seeds = json.loads(raw) if raw else []
        recs = recommend_from_seeds(yt, seeds, limit=limit)
        print(json.dumps(recs, ensure_ascii=False))
        return

    query = sys.argv[1]
    vid = search_video_id(yt, query)
    if vid:
        print(vid)


if __name__ == '__main__':
    main()
