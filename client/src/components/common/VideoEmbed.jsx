import React, { useState } from 'react';
import { Play, ExternalLink } from 'lucide-react';

/**
 * Embedded YouTube player for a video stored in MongoDB.
 * `video` = { videoId, title, channel, duration, url, embedUrl, thumbnail }
 *
 * eager=true  → renders the <iframe> immediately (lazy-loaded by the browser)
 * eager=false → shows the thumbnail first and swaps in the <iframe> on click,
 *               which keeps pages with many videos fast.
 */
export const VideoEmbed = ({ video, eager = true, onPlay, className = '' }) => {
  const [playing, setPlaying] = useState(eager);
  if (!video?.videoId) return null;
  const src = `${video.embedUrl || `https://www.youtube-nocookie.com/embed/${video.videoId}`}?rel=0&modestbranding=1${eager ? '' : '&autoplay=1'}`;

  const start = () => {
    setPlaying(true);
    onPlay?.(video);
  };

  return (
    <div className={`rounded-lg border border-neutral-200 bg-white overflow-hidden flex flex-col ${className}`}>
      <div className="relative w-full aspect-video bg-neutral-900">
        {playing ? (
          <iframe
            className="absolute inset-0 w-full h-full"
            src={src}
            title={video.title}
            loading="lazy"
            frameBorder="0"
            allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            onLoad={() => eager && onPlay?.(video)}
          />
        ) : (
          <button type="button" onClick={start} className="absolute inset-0 w-full h-full group" aria-label={`Play ${video.title}`}>
            <img
              src={video.thumbnail || `https://i.ytimg.com/vi/${video.videoId}/hqdefault.jpg`}
              alt=""
              className="w-full h-full object-cover opacity-90 group-hover:opacity-100 transition-opacity"
              loading="lazy"
            />
            <span className="absolute inset-0 flex items-center justify-center">
              <span className="w-12 h-12 rounded-full bg-red-600 text-white flex items-center justify-center shadow-lg group-hover:scale-105 transition-transform">
                <Play className="w-5 h-5 ml-0.5" fill="currentColor" />
              </span>
            </span>
            {video.duration && (
              <span className="absolute bottom-2 right-2 text-[10px] font-medium px-1.5 py-0.5 rounded bg-black/80 text-white">{video.duration}</span>
            )}
          </button>
        )}
      </div>
      <div className="p-2.5 flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-neutral-900 line-clamp-2" title={video.title}>{video.title}</p>
          <p className="text-[11px] text-neutral-500 mt-0.5 truncate">
            {video.channel}
            {video.views ? ` • ${video.views}` : ''}
          </p>
        </div>
        <a href={video.url} target="_blank" rel="noreferrer" className="text-neutral-400 hover:text-neutral-800 flex-shrink-0" title="Open on YouTube">
          <ExternalLink className="w-3.5 h-3.5" />
        </a>
      </div>
    </div>
  );
};
