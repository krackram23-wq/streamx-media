import { useRef, useEffect, useState, useCallback } from 'react';
import Hls from 'hls.js';
import shaka from 'shaka-player';
import {
  Play, Pause, Volume2, VolumeX, Maximize, Minimize, PictureInPicture2,
  Settings, SkipBack, SkipForward, RotateCw, Loader2, AlertTriangle,
  Subtitles, AudioLines, Gauge,
} from 'lucide-react';
import { useAppStore } from '../store/useAppStore';
import { useNowNext } from '../features/epg/hooks/useNowNext';

type Aspect = 'auto' | '16:9' | '4:3' | 'fit' | 'fill';
type Quality = 'auto' | number;

const SPEEDS = [0.25, 0.5, 0.75, 1, 1.25, 1.5, 1.75, 2];

function fmt(t: number) {
  if (!isFinite(t)) return '0:00';
  const h = Math.floor(t / 3600);
  const m = Math.floor((t % 3600) / 60);
  const s = Math.floor(t % 60);
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default function VideoPlayer({ src }: { src?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const hlsRef = useRef<Hls | null>(null);
  const shakaRef = useRef<shaka.Player | null>(null);
  const hideTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const [playing, setPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [showControls, setShowControls] = useState(true);
  const [buffering, setBuffering] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [retryCount, setRetryCount] = useState(0);
  const [levels, setLevels] = useState<Hls['levels']>([]);
  const [currentLevel, setCurrentLevel] = useState<Quality>('auto');
  const [audioTracks, setAudioTracks] = useState<Hls['audioTracks']>([]);
  const [audioTrack, setAudioTrack] = useState<number>(-1);
  const [subtitleTracks, setSubtitleTracks] = useState<Hls['subtitleTracks']>([]);
  const [subtitleTrack, setSubtitleTrack] = useState<number>(-1);
  const [speedOpen, setSpeedOpen] = useState(false);
  const [qualityOpen, setQualityOpen] = useState(false);
  const [aspect, setAspect] = useState<Aspect>('auto');
  const [aspectOpen, setAspectOpen] = useState(false);
  const [audioOpen, setAudioOpen] = useState(false);
  const [subOpen, setSubOpen] = useState(false);
  const [bitrate, setBitrate] = useState(0);
  const [connStatus, setConnStatus] = useState<'idle' | 'connecting' | 'live' | 'error'>('idle');

  const { volume, setVolume, muted, setMuted, settings, setSettings } = useAppStore();
  const currentChannel = useAppStore((s: any) => s.currentChannel);
  const { current: epgCurrent, next: epgNext, progress: epgProgress } = useNowNext(currentChannel?.id);
  const speed = settings.playbackSpeed;
  const setSpeed = (v: number) => setSettings({ ...settings, playbackSpeed: v });

  // Volume persistence already in store
  const resetHide = useCallback(() => {
    setShowControls(true);
    if (hideTimer.current) clearTimeout(hideTimer.current);
    hideTimer.current = setTimeout(() => setShowControls(false), 3000);
  }, []);

  const destroyEngines = useCallback(() => {
    if (hlsRef.current) { hlsRef.current.destroy(); hlsRef.current = null; }
    if (shakaRef.current) { shakaRef.current.destroy(); shakaRef.current = null; }
  }, []);

  const setupMedia = useCallback((url: string) => {
    const v = videoRef.current;
    if (!v) return;
    destroyEngines();
    setError(null);
    setConnStatus('connecting');
    setBuffering(true);

    const isDash = url.toLowerCase().split('?')[0].endsWith('.mpd');
    const isHls = url.includes('.m3u8');
    if (isDash) {
      const player = new shaka.Player(v);
      shakaRef.current = player;
      player.addEventListener('error', (e: unknown) => {
        const err = e as { detail?: { message?: string } };
        setError(err?.detail?.message || 'DASH playback error');
        setConnStatus('error');
        setBuffering(false);
      });
      player.load(url).then(() => {
        setConnStatus('live');
        setBuffering(false);
        v.play().catch(() => {});
      }).catch((e: unknown) => {
        const err = e as { message?: string };
        setError(err?.message || 'Failed to load DASH stream');
        setConnStatus('error');
        setBuffering(false);
      });
    } else if (isHls && Hls.isSupported()) {
      const hls = new Hls({ enableWorker: true, lowLatencyMode: true });
      hlsRef.current = hls;
      hls.loadSource(url);
      hls.attachMedia(v);
      hls.on(Hls.Events.MANIFEST_PARSED, () => {
        setLevels(hls.levels);
        setAudioTracks(hls.audioTracks);
        setSubtitleTracks(hls.subtitleTracks);
        setConnStatus('live');
        setBuffering(false);
        if (currentLevel !== 'auto') {
          const idx = levels.findIndex((l) => l.height === currentLevel);
          if (idx >= 0) hls.currentLevel = idx;
        }
        v.playbackRate = speed;
        v.play().catch(() => {});
      });
      hls.on(Hls.Events.LEVEL_SWITCHED, (_e, data) => {
        const lvl = hls.levels[data.level];
        if (lvl) setBitrate(lvl.bitrate || 0);
      });
      hls.on(Hls.Events.ERROR, (_e, data) => {
        if (data.fatal) {
          setConnStatus('error');
          if (data.type === Hls.ErrorTypes.NETWORK_ERROR) {
            if (retryCount < 5) {
              const delay = Math.min(1000 * Math.pow(2, retryCount), 16000);
              setTimeout(() => {
                setRetryCount((r) => r + 1);
                hls.startLoad();
              }, delay);
            } else {
              setError('Network error. Max retries reached.');
              setBuffering(false);
            }
          } else if (data.type === Hls.ErrorTypes.MEDIA_ERROR) {
            hls.recoverMediaError();
          } else {
            setError('Fatal playback error.');
            setBuffering(false);
            destroyEngines();
          }
        }
      });
    } else if (v.canPlayType('application/vnd.apple.mpegurl') && isHls) {
      v.src = url;
      v.addEventListener('loadedmetadata', () => { setConnStatus('live'); setBuffering(false); v.play().catch(() => {}); }, { once: true });
    } else {
      v.src = url;
      v.addEventListener('loadedmetadata', () => { setConnStatus('live'); setBuffering(false); }, { once: true });
      v.addEventListener('error', () => { setConnStatus('error'); setError('Unsupported or broken stream.'); setBuffering(false); }, { once: true });
    }
  }, [destroyEngines, currentLevel, levels, retryCount, speed]);

  useEffect(() => {
    if (src) setupMedia(src);
    return () => destroyEngines();
  }, [src, setupMedia, destroyEngines]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    const onPlay = () => setPlaying(true);
    const onPause = () => setPlaying(false);
    const onWaiting = () => setBuffering(true);
    const onCanPlay = () => setBuffering(false);
    const onTime = () => { setCurrentTime(v.currentTime); setDuration(v.duration || 0); };
    v.addEventListener('play', onPlay);
    v.addEventListener('pause', onPause);
    v.addEventListener('waiting', onWaiting);
    v.addEventListener('canplay', onCanPlay);
    v.addEventListener('timeupdate', onTime);
    v.playbackRate = speed;
    return () => {
      v.removeEventListener('play', onPlay);
      v.removeEventListener('pause', onPause);
      v.removeEventListener('waiting', onWaiting);
      v.removeEventListener('canplay', onCanPlay);
      v.removeEventListener('timeupdate', onTime);
    };
  }, [speed]);

  useEffect(() => {
    const v = videoRef.current;
    if (v) v.playbackRate = speed;
  }, [speed]);

  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.volume = volume;
    v.muted = muted;
  }, [volume, muted]);

  const togglePlay = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.paused) v.play(); else v.pause();
  };

  const seekBy = (delta: number) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Math.max(0, Math.min(v.duration || 0, v.currentTime + delta));
  };

  const toggleFullscreen = () => {
    const c = containerRef.current;
    if (!c) return;
    if (document.fullscreenElement) document.exitFullscreen();
    else c.requestFullscreen();
  };

  const togglePiP = async () => {
    const v = videoRef.current as HTMLVideoElement & { requestPictureInPicture?: () => Promise<unknown> };
    if (!v || !v.requestPictureInPicture) return;
    try {
      if (document.pictureInPictureElement) await document.exitPictureInPicture();
      else await v.requestPictureInPicture();
    } catch { /* ignore */ }
  };

  const retry = () => {
    setRetryCount(0);
    if (src) setupMedia(src);
  };

  const handleKey = useCallback((e: KeyboardEvent) => {
    const t = e.target as HTMLElement;
    if (t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.isContentEditable)) return;
    const v = videoRef.current;
    if (!v) return;
    switch (e.key) {
      case ' ':
        e.preventDefault();
        togglePlay();
        break;
      case 'm':
      case 'M':
        setMuted(!muted);
        break;
      case 'f':
      case 'F':
        toggleFullscreen();
        break;
      case 'p':
      case 'P':
        togglePiP();
        break;
      case 'ArrowUp':
        e.preventDefault();
        setVolume(Math.min(1, volume + 0.05));
        break;
      case 'ArrowDown':
        e.preventDefault();
        setVolume(Math.max(0, volume - 0.05));
        break;
      case 'ArrowLeft':
        e.preventDefault();
        seekBy(-10);
        break;
      case 'ArrowRight':
        e.preventDefault();
        seekBy(10);
        break;
      case '0':
        if (v) v.currentTime = 0;
        break;
      case 'Escape':
        if (document.fullscreenElement) document.exitFullscreen();
        break;
    }
  }, [muted, volume, setMuted, setVolume]);

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [handleKey]);

  const onSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const v = videoRef.current;
    if (!v) return;
    v.currentTime = Number(e.target.value);
  };

  const uploadSubtitle = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    const track = document.createElement('track');
    track.kind = 'subtitles';
    track.label = file.name;
    track.srclang = 'en';
    track.src = url;
    track.default = true;
    videoRef.current?.appendChild(track);
    if (videoRef.current) videoRef.current.textTracks[videoRef.current.textTracks.length - 1].mode = 'showing';
  };

  const objectFitClass =
    aspect === 'fill' ? 'object-cover' :
    aspect === 'fit' ? 'object-contain' :
    aspect === '16:9' ? 'object-contain' :
    aspect === '4:3' ? 'object-contain' : 'object-contain';

  const aspectStyle: React.CSSProperties =
    aspect === '16:9' ? { aspectRatio: '16/9' } :
    aspect === '4:3' ? { aspectRatio: '4/3' } : {};

  return (
    <div ref={containerRef} onMouseMove={resetHide} onTouchStart={resetHide} onDoubleClick={toggleFullscreen}
      className="relative w-full bg-black rounded-lg overflow-hidden group" style={aspectStyle}>
      <video ref={videoRef} onClick={togglePlay} className={'w-full h-full ' + objectFitClass} />

      {epgCurrent && (
        <div className="absolute bottom-16 left-3 right-3 bg-black/60 rounded p-2 text-xs pointer-events-none">
          <div className="font-medium">{epgCurrent.title}</div>
          <div className="text-[#8a8a96]">{new Date(epgCurrent.start).toLocaleTimeString()} - {new Date(epgCurrent.end).toLocaleTimeString()}</div>
          <div className="h-1 bg-[#27272e] mt-1 rounded"><div className="h-1 bg-[#e50914] rounded" style={{ width: epgProgress + '%' }}/></div>
          {epgNext && <div className="text-[#8a8a96] mt-1">Next: {epgNext.title}</div>}
        </div>
      )}

      {buffering && (
        <div className="absolute inset-0 flex items-center justify-center bg-black/30 pointer-events-none">
          <Loader2 className="animate-spin text-white" size={48} />
        </div>
      )}

      {error && (
        <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/70 gap-3">
          <AlertTriangle className="text-[#e50914]" size={40} />
          <p className="text-sm text-white max-w-md text-center">{error}</p>
          <button onClick={retry} className="px-4 py-2 bg-[#e50914] rounded text-sm flex items-center gap-2">
            <RotateCw size={14}/> Retry
          </button>
        </div>
      )}

      {!src && !error && (
        <div className="absolute inset-0 flex items-center justify-center text-[#8a8a96]">No stream selected</div>
      )}

      <div className={'absolute top-3 right-3 text-xs text-[#8a8a96] transition-opacity ' + (showControls ? 'opacity-100' : 'opacity-0')}>
        {connStatus === 'live' && <span className="px-2 py-1 bg-green-900/60 rounded">LIVE</span>}
        {connStatus === 'connecting' && <span className="px-2 py-1 bg-yellow-900/60 rounded">CONNECTING</span>}
        {connStatus === 'error' && <span className="px-2 py-1 bg-red-900/60 rounded">ERROR</span>}
        {bitrate > 0 && <span className="ml-2">{Math.round(bitrate / 1000)} kbps</span>}
      </div>

      <div className={'absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-black/90 to-transparent transition-opacity ' + (showControls ? 'opacity-100' : 'opacity-0')}>
        <input type="range" min={0} max={duration || 0} step={0.1} value={currentTime} onChange={onSeek}
          className="w-full accent-[#e50914]" />
        <div className="flex items-center justify-between mt-2 flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <button onClick={togglePlay} className="text-white hover:text-[#e50914]">
              {playing ? <Pause size={22}/> : <Play size={22}/>}
            </button>
            <button onClick={() => seekBy(-10)} className="text-white hover:text-[#e50914]" title="Back 10s"><SkipBack size={18}/></button>
            <button onClick={() => seekBy(10)} className="text-white hover:text-[#e50914]" title="Forward 10s"><SkipForward size={18}/></button>
            <button onClick={() => setMuted(!muted)} className="text-white hover:text-[#e50914]">
              {muted || volume === 0 ? <VolumeX size={20}/> : <Volume2 size={20}/>}
            </button>
            <input type="range" min={0} max={1} step={0.01} value={muted ? 0 : volume}
              onChange={(e) => setVolume(Number(e.target.value))} className="w-24 accent-[#e50914]" />
            <span className="text-xs text-[#8a8a96] w-10">{Math.round((muted ? 0 : volume) * 100)}%</span>
            <span className="text-xs text-[#8a8a96]">{fmt(currentTime)} / {fmt(duration)}</span>
          </div>
          <div className="flex items-center gap-2">
            {/* Speed */}
            <div className="relative">
              <button onClick={() => { setSpeedOpen(!speedOpen); setQualityOpen(false); setAspectOpen(false); setAudioOpen(false); setSubOpen(false); }}
                className="text-white hover:text-[#e50914] text-xs px-2 py-1 border border-[#27272e] rounded flex items-center gap-1">
                <Gauge size={14}/> {speed}x
              </button>
              {speedOpen && (
                <div className="absolute bottom-8 right-0 bg-[#16161a] border border-[#27272e] rounded p-1 min-w-[80px] z-10">
                  {SPEEDS.map((s) => (
                    <button key={s} onClick={() => { setSpeed(s); setSpeedOpen(false); }}
                      className={'block w-full text-left px-2 py-1 text-xs rounded ' + (speed === s ? 'bg-[#e50914]' : 'hover:bg-[#1c1c22]')}>
                      {s}x
                    </button>
                  ))}
                </div>
              )}
            </div>
            {/* Quality */}
            <div className="relative">
              <button onClick={() => { setQualityOpen(!qualityOpen); setSpeedOpen(false); setAspectOpen(false); setAudioOpen(false); setSubOpen(false); }}
                className="text-white hover:text-[#e50914] text-xs px-2 py-1 border border-[#27272e] rounded flex items-center gap-1">
                <Settings size={14}/> {currentLevel === 'auto' ? 'Auto' : currentLevel + 'p'}
              </button>
              {qualityOpen && (
                <div className="absolute bottom-8 right-0 bg-[#16161a] border border-[#27272e] rounded p-1 min-w-[100px] z-10">
                  <button onClick={() => { setCurrentLevel('auto'); if (hlsRef.current) hlsRef.current.currentLevel = -1; setQualityOpen(false); }}
                    className={'block w-full text-left px-2 py-1 text-xs rounded ' + (currentLevel === 'auto' ? 'bg-[#e50914]' : 'hover:bg-[#1c1c22]')}>Auto</button>
                  {levels.map((l, i) => (
                    <button key={i} onClick={() => { setCurrentLevel(l.height); if (hlsRef.current) hlsRef.current.currentLevel = i; setQualityOpen(false); }}
                      className={'block w-full text-left px-2 py-1 text-xs rounded ' + (currentLevel === l.height ? 'bg-[#e50914]' : 'hover:bg-[#1c1c22]')}>
                      {l.height}p
                    </button>
                  ))}
                </div>
              )}
            </div>
            {/* Aspect */}
            <div className="relative">
              <button onClick={() => { setAspectOpen(!aspectOpen); setSpeedOpen(false); setQualityOpen(false); setAudioOpen(false); setSubOpen(false); }}
                className="text-white hover:text-[#e50914] text-xs px-2 py-1 border border-[#27272e] rounded">Aspect</button>
              {aspectOpen && (
                <div className="absolute bottom-8 right-0 bg-[#16161a] border border-[#27272e] rounded p-1 min-w-[90px] z-10">
                  {(['auto','16:9','4:3','fit','fill'] as Aspect[]).map((a) => (
                    <button key={a} onClick={() => { setAspect(a); setAspectOpen(false); }}
                      className={'block w-full text-left px-2 py-1 text-xs rounded ' + (aspect === a ? 'bg-[#e50914]' : 'hover:bg-[#1c1c22]')}>{a}</button>
                  ))}
                </div>
              )}
            </div>
            {/* Audio tracks */}
            {audioTracks.length > 0 && (
              <div className="relative">
                <button onClick={() => { setAudioOpen(!audioOpen); setSpeedOpen(false); setQualityOpen(false); setAspectOpen(false); setSubOpen(false); }}
                  className="text-white hover:text-[#e50914]"><AudioLines size={18}/></button>
                {audioOpen && (
                  <div className="absolute bottom-8 right-0 bg-[#16161a] border border-[#27272e] rounded p-1 min-w-[120px] z-10">
                    {audioTracks.map((t, i) => (
                      <button key={i} onClick={() => { setAudioTrack(i); if (hlsRef.current) hlsRef.current.audioTrack = i; setAudioOpen(false); }}
                        className={'block w-full text-left px-2 py-1 text-xs rounded ' + (audioTrack === i ? 'bg-[#e50914]' : 'hover:bg-[#1c1c22]')}>
                        {t.name || `Track ${i + 1}`}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}
            {/* Subtitles */}
            <div className="relative">
              <button onClick={() => { setSubOpen(!subOpen); setSpeedOpen(false); setQualityOpen(false); setAspectOpen(false); setAudioOpen(false); }}
                className="text-white hover:text-[#e50914]"><Subtitles size={18}/></button>
              {subOpen && (
                <div className="absolute bottom-8 right-0 bg-[#16161a] border border-[#27272e] rounded p-1 min-w-[140px] z-10">
                  <button onClick={() => { setSubtitleTrack(-1); if (hlsRef.current) hlsRef.current.subtitleTrack = -1; setSubOpen(false); }}
                    className={'block w-full text-left px-2 py-1 text-xs rounded ' + (subtitleTrack === -1 ? 'bg-[#e50914]' : 'hover:bg-[#1c1c22]')}>Off</button>
                  {subtitleTracks.map((t, i) => (
                    <button key={i} onClick={() => { setSubtitleTrack(i); if (hlsRef.current) hlsRef.current.subtitleTrack = i; setSubOpen(false); }}
                      className={'block w-full text-left px-2 py-1 text-xs rounded ' + (subtitleTrack === i ? 'bg-[#e50914]' : 'hover:bg-[#1c1c22]')}>
                      {t.name || `Sub ${i + 1}`}
                    </button>
                  ))}
                  <label className="block w-full text-left px-2 py-1 text-xs rounded hover:bg-[#1c1c22] cursor-pointer">
                    Upload SRT/VTT
                    <input type="file" accept=".srt,.vtt" className="hidden" onChange={uploadSubtitle} />
                  </label>
                </div>
              )}
            </div>
            <button onClick={togglePiP} className="text-white hover:text-[#e50914]"><PictureInPicture2 size={18}/></button>
            <button onClick={toggleFullscreen} className="text-white hover:text-[#e50914]">
              {document.fullscreenElement ? <Minimize size={18}/> : <Maximize size={18}/>}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
