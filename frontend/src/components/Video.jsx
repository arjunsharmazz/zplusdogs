// Video helpers: embedded player (YouTube / Vimeo / mp4) and click-to-play card
import { useState } from 'react';
import { ytId, ytThumb } from '../lib/utils';
import { Play } from './Icons';

export function VideoEmbed({ url, autoplay = true }) {
  const id = ytId(url);
  if (id) {
    return <iframe src={`https://www.youtube-nocookie.com/embed/${id}?rel=0&modestbranding=1${autoplay ? '&autoplay=1' : ''}`}
      title="Video" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowFullScreen />;
  }
  const vm = String(url).match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) {
    return <iframe src={`https://player.vimeo.com/video/${vm[1]}${autoplay ? '?autoplay=1' : ''}`} title="Video"
      allow="autoplay; fullscreen; picture-in-picture" allowFullScreen />;
  }
  if (/\.(mp4|webm|m3u8)(\?|$)/i.test(url)) {
    return <video src={url} controls autoPlay={autoplay} controlsList="nodownload" playsInline />;
  }
  return <iframe src={url} title="Video" allowFullScreen />;
}

// Shows a thumbnail with a play button; loads the real player only when clicked
export function VideoCard({ url, poster, className = 'video-card reveal', style }) {
  const [playing, setPlaying] = useState(false);
  const thumb = ytThumb(url) || poster;
  return (
    <div className={className} style={style} onClick={() => setPlaying(true)}>
      {playing ? <VideoEmbed url={url} /> : (
        <>
          {thumb && <img src={thumb} alt="Video thumbnail" loading="lazy" />}
          <div className="play"><span><Play /></span></div>
        </>
      )}
    </div>
  );
}
