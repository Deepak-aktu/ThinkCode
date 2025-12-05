import { useState, useRef, useEffect, useCallback } from 'react';
import { Play, Pause, Volume2, VolumeX, Maximize, Minimize, Loader, Settings, PictureInPicture } from 'lucide-react';

const Editorial = ({ secureUrl, thumbnailUrl, duration }) => {
  const videoRef = useRef(null);
  const progressBarRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [isHovering, setIsHovering] = useState(false);
  const [volume, setVolume] = useState(1);
  const [isMuted, setIsMuted] = useState(false);
  const [prevVolume, setPrevVolume] = useState(1); 
  const [isFullScreen, setIsFullScreen] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isBuffering, setIsBuffering] = useState(false);
  const [playbackRate, setPlaybackRate] = useState(1); 
  const [showSettings, setShowSettings] = useState(false); 
  const [isInPictureInPicture, setIsInPictureInPicture] = useState(false); 

  // Format seconds to MM:SS
  const formatTime = (seconds) => {
    if (isNaN(seconds) || seconds < 0) return "0:00";
    const mins = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${mins}:${secs < 10 ? '0' : ''}${secs}`;
  };

  const togglePlayPause = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isPlaying) {
      video.pause();
    } else {
      video.play().catch(error => console.error("Error playing video:", error));
    }
    setIsPlaying(!isPlaying);
  }, [isPlaying]);

  const handleVolumeChange = useCallback((e) => {
    const newVolume = Number(e.target.value);
    setVolume(newVolume);
    if (videoRef.current) {
      videoRef.current.volume = newVolume;
      setIsMuted(newVolume === 0);
    }
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;

    if (isMuted) {
      video.volume = prevVolume === 0 ? 1 : prevVolume;
      setVolume(prevVolume === 0 ? 1 : prevVolume);
      setIsMuted(false);
    } else {
      setPrevVolume(volume);
      video.volume = 0;
      setVolume(0);
      setIsMuted(true);
    }
  }, [isMuted, volume, prevVolume]);

  const toggleFullScreen = useCallback(() => {
    const videoContainer = videoRef.current?.parentElement;
    if (!videoContainer) return;

    if (!isFullScreen) {
      if (videoContainer.requestFullscreen) {
        videoContainer.requestFullscreen();
      } else if (videoContainer.mozRequestFullScreen) {
        videoContainer.mozRequestFullScreen();
      } else if (videoContainer.webkitRequestFullscreen) {
        videoContainer.webkitRequestFullscreen();
      } else if (videoContainer.msRequestFullscreen) {
        videoContainer.msRequestFullscreen();
      }
    } else {
      if (document.exitFullscreen) {
        document.exitFullscreen();
      } else if (document.mozCancelFullScreen) {
        document.mozCancelFullScreen();
      } else if (document.webkitExitFullscreen) {
        document.webkitCancelFullScreen(); // Corrected for webkit
      } else if (document.msExitFullscreen) {
        document.msExitFullscreen();
      }
    }
  }, [isFullScreen]);

  // Handle Playback Rate Change
  const handlePlaybackRateChange = useCallback((rate) => {
    if (videoRef.current) {
      videoRef.current.playbackRate = rate;
      setPlaybackRate(rate);
      setShowSettings(false); // Close settings after selection
    }
  }, []);

  // Toggle Picture-in-Picture
  const togglePictureInPicture = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;

    if (document.pictureInPictureElement) {
      await document.exitPictureInPicture();
    } else if (video.requestPictureInPicture) {
      await video.requestPictureInPicture();
    }
  }, []);

  // Effects for video event listeners
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    const handlePlay = () => setIsPlaying(true);
    const handlePause = () => setIsPlaying(false);
    const handleTimeUpdate = () => setCurrentTime(video.currentTime);
    const handleVolumeChangeInternal = () => {
      setVolume(video.volume);
      setIsMuted(video.muted || video.volume === 0);
    };
    const handleLoadedData = () => {
      setIsLoading(false);
      setCurrentTime(video.currentTime);
      setVolume(video.volume);
      setIsMuted(video.muted);
      video.playbackRate = playbackRate; // Initialize playback rate
    };
    const handleWaiting = () => setIsBuffering(true);
    const handlePlaying = () => setIsBuffering(false);
    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      if (video) video.currentTime = 0;
    };
    const handleEnterPiP = () => setIsInPictureInPicture(true);
    const handleLeavePiP = () => setIsInPictureInPicture(false);


    video.addEventListener('play', handlePlay);
    video.addEventListener('pause', handlePause);
    video.addEventListener('timeupdate', handleTimeUpdate);
    video.addEventListener('volumechange', handleVolumeChangeInternal);
    video.addEventListener('loadeddata', handleLoadedData);
    video.addEventListener('waiting', handleWaiting);
    video.addEventListener('playing', handlePlaying);
    video.addEventListener('ended', handleEnded);
    video.addEventListener('enterpictureinpicture', handleEnterPiP);
    video.addEventListener('leavepictureinpicture', handleLeavePiP);


    return () => {
      video.removeEventListener('play', handlePlay);
      video.removeEventListener('pause', handlePause);
      video.removeEventListener('timeupdate', handleTimeUpdate);
      video.removeEventListener('volumechange', handleVolumeChangeInternal);
      video.removeEventListener('loadeddata', handleLoadedData);
      video.removeEventListener('waiting', handleWaiting);
      video.removeEventListener('playing', handlePlaying);
      video.removeEventListener('ended', handleEnded);
      video.removeEventListener('enterpictureinpicture', handleEnterPiP);
      video.removeEventListener('leavepictureinpicture', handleLeavePiP);
    };
  }, [playbackRate]);

  // Effect for fullscreen change listener (document level)
  useEffect(() => {
    const handleFullScreenChange = () => {
      setIsFullScreen(!!document.fullscreenElement || !!document.mozFullScreenElement || !!document.webkitFullscreenElement || !!document.msFullscreenElement);
    };

    document.addEventListener('fullscreenchange', handleFullScreenChange);
    document.addEventListener('mozfullscreenchange', handleFullScreenChange);
    document.addEventListener('webkitfullscreenchange', handleFullScreenChange);
    document.addEventListener('msfullscreenchange', handleFullScreenChange);

    return () => {
      document.removeEventListener('fullscreenchange', handleFullScreenChange);
      document.removeEventListener('mozfullscreenchange', handleFullScreenChange);
      document.removeEventListener('webkitfullscreenchange', handleFullScreenChange);
      document.removeEventListener('msfullscreenchange', handleFullScreenChange);
    };
  }, []);

  // Keyboard controls
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!videoRef.current) return;

      switch (e.key) {
        case ' ': // Spacebar for play/pause
          e.preventDefault();
          togglePlayPause();
          break;
        case 'm': // M for mute/unmute
          toggleMute();
          break;
        case 'f': // F for fullscreen
          toggleFullScreen();
          break;
        case 'ArrowRight': // Seek forward 5 seconds
          videoRef.current.currentTime = Math.min(videoRef.current.duration, videoRef.current.currentTime + 5);
          break;
        case 'ArrowLeft': // Seek backward 5 seconds
          videoRef.current.currentTime = Math.max(0, videoRef.current.currentTime - 5);
          break;
        case '.': // Speed up (example: 1.25x increments)
          if (videoRef.current.playbackRate < 2) {
            handlePlaybackRateChange(Math.min(2, videoRef.current.playbackRate + 0.25));
          }
          break;
        case ',': // Slow down (example: 0.25x decrements)
          if (videoRef.current.playbackRate > 0.25) {
            handlePlaybackRateChange(Math.max(0.25, videoRef.current.playbackRate - 0.25));
          }
          break;
        case 'i': // 'i' for Picture-in-Picture
          if (document.pictureInPictureEnabled) {
              togglePictureInPicture();
          }
          break;
        default:
          break;
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [togglePlayPause, toggleMute, toggleFullScreen, handlePlaybackRateChange, togglePictureInPicture]);

  return (
    <> {/* Use a React Fragment to wrap the video player and tips */}
      <div
        className={`relative w-full max-w-2xl mx-auto rounded-xl overflow-hidden shadow-lg group ${isFullScreen ? 'max-w-full h-screen rounded-none!' : ''}`}
        onMouseEnter={() => setIsHovering(true)}
        onMouseLeave={() => setIsHovering(false)}
        tabIndex="0" // Make div focusable for keyboard events
      >
        {/* Video Element */}
        <video
          ref={videoRef}
          src={secureUrl}
          poster={thumbnailUrl}
          onClick={togglePlayPause}
          className="w-full aspect-video bg-black cursor-pointer object-contain"
          preload="metadata"
        />

        {/* Loading/Buffering Indicator */}
        {(isLoading || isBuffering) && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/50 z-10">
            <Loader className="animate-spin text-white h-10 w-10" />
          </div>
        )}

        {/* Video Controls Overlay */}
        <div
          className={`absolute bottom-0 left-0 right-0 bg-linear-to-t from-black/80 to-transparent p-4 transition-opacity duration-300 ${
            isHovering || !isPlaying || isLoading || isBuffering ? 'opacity-100' : 'opacity-0 delay-1000'
          } flex flex-col space-y-2`}
        >
          {/* Progress Bar */}
          <div className="flex items-center w-full">
            <span className="text-white text-sm min-w-[45px] text-left">
              {formatTime(currentTime)}
            </span>
            <input
              ref={progressBarRef}
              type="range"
              min="0"
              max={duration || 0}
              value={currentTime}
              step="0.1"
              onChange={(e) => {
                if (videoRef.current) {
                  videoRef.current.currentTime = Number(e.target.value);
                  setCurrentTime(Number(e.target.value));
                }
              }}
              className="range range-primary range-xs flex-1 mx-2 cursor-pointer"
            />
            <span className="text-white text-sm min-w-[45px] text-right">
              {formatTime(duration)}
            </span>
          </div>

          {/* Control Buttons */}
          <div className="flex items-center justify-between w-full">
            {/* Left Controls: Play/Pause, Volume */}
            <div className="flex items-center space-x-3">
              <button
                onClick={togglePlayPause}
                className="btn btn-circle btn-sm btn-primary"
                aria-label={isPlaying ? "Pause" : "Play"}
              >
                {isPlaying ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
              </button>

              <div className="flex items-center group/volume">
                <button
                  onClick={toggleMute}
                  className="btn btn-ghost btn-sm btn-circle text-white hover:bg-white/20"
                  aria-label={isMuted ? "Unmute" : "Mute"}
                >
                  {isMuted || volume === 0 ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={isMuted ? 0 : volume}
                  onChange={handleVolumeChange}
                  className="range range-xs range-primary w-20 ml-2 opacity-0 group-hover/volume:opacity-100 transition-opacity duration-200 cursor-pointer"
                  aria-label="Volume"
                />
              </div>
            </div>

            {/* Right Controls: Settings, Picture-in-Picture, Fullscreen */}
            <div className="flex items-center space-x-3">
              {/* Playback Speed Control (Dropdown) */}
              <div className="relative">
                <button
                  onClick={() => setShowSettings(!showSettings)}
                  className="btn btn-ghost btn-sm btn-circle text-white hover:bg-white/20"
                  aria-label="Settings"
                >
                  <Settings className="h-4 w-4" />
                </button>
                {showSettings && (
                  <div className="absolute bottom-full right-0 mb-2 bg-black/70 rounded-md shadow-lg text-white text-sm whitespace-nowrap z-20">
                    <div className="py-1">
                      <div className="px-3 py-1 font-semibold border-b border-white/20">Playback Speed</div>
                      {[0.5, 0.75, 1, 1.25, 1.5, 2].map((rate) => (
                        <button
                          key={rate}
                          onClick={() => handlePlaybackRateChange(rate)}
                          className={`block w-full text-left px-3 py-1 hover:bg-white/30 ${
                            playbackRate === rate ? 'font-bold text-primary' : ''
                          }`}
                        >
                          {rate === 1 ? 'Normal' : `${rate}x`}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Picture-in-Picture Button */}
              {document.pictureInPictureEnabled && ( // Only show if PiP is supported by browser
                <button
                  onClick={togglePictureInPicture}
                  className="btn btn-ghost btn-sm btn-circle text-white hover:bg-white/20"
                  aria-label={isInPictureInPicture ? "Exit Picture-in-Picture" : "Enter Picture-in-Picture"}
                >
                  <PictureInPicture className="h-4 w-4" />
                </button>
              )}

              <button
                onClick={toggleFullScreen}
                className="btn btn-ghost btn-sm btn-circle text-white hover:bg-white/20"
                aria-label={isFullScreen ? "Exit Fullscreen" : "Enter Fullscreen"}
              >
                {isFullScreen ? <Minimize className="h-4 w-4" /> : <Maximize className="h-4 w-4" />}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Video Solution Tips Section */}
      <div className="w-full max-w-2xl mx-auto mt-6 p-4 bg-base-100 rounded-xl shadow-lg border border-base-200">
        <h3 className="text-lg font-semibold mb-3 text-base-content">Video Solution Tips:</h3>
        <ul className="list-disc list-inside space-y-2 text-base-content/80">
          <li>Watch the complete solution before attempting the problem</li>
          <li>Pay attention to the approach and thought process</li>
          <li>Try to implement the solution yourself after watching</li>
          <li>Use keyboard shortcuts: Space (play/pause), F (fullscreen), M (mute), I (Picture-in-Picture), Arrow Left/Right (seek 5s), Comma/Period (change playback speed)</li>
        </ul>
      </div>
    </>
  );
};

export default Editorial;
// 294 work 