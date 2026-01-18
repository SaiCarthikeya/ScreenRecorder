import React, { useState, useRef, useEffect } from "react";
import { FaCut, FaPlay, FaPause, FaSpinner } from "react-icons/fa";

interface VideoTrimmerProps {
    video: {
        id: string;
        path: string;
        duration?: number;
    };
    onTrimComplete: (newVideoId: string) => void;
}

export default function VideoTrimmer({ video, onTrimComplete }: VideoTrimmerProps) {
    const [startTime, setStartTime] = useState(0);
    const [endTime, setEndTime] = useState(10); // Default to 10s or video duration
    const [duration, setDuration] = useState(0);
    const [isPlaying, setIsPlaying] = useState(false);
    const [isTrimming, setIsTrimming] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const videoRef = useRef<HTMLVideoElement>(null);

    const handleLoadedMetadata = () => {
        if (videoRef.current) {
            const vidDuration = videoRef.current.duration;
            setDuration(vidDuration);
            setEndTime(vidDuration);
        }
    };

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            const currentTime = videoRef.current.currentTime;
            if (currentTime > endTime) {
                videoRef.current.pause();
                setIsPlaying(false);
            }
        }
    };

    const togglePlay = () => {
        if (videoRef.current) {
            if (isPlaying) {
                videoRef.current.pause();
            } else {
                videoRef.current.currentTime = startTime;
                videoRef.current.play();
            }
            setIsPlaying(!isPlaying);
        }
    };

    const handleTrim = async () => {
        setIsTrimming(true);
        setError(null);

        try {
            const res = await fetch("/api/trim", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    videoId: video.id,
                    start: startTime,
                    end: endTime,
                }),
            });

            if (!res.ok) throw new Error(await res.text());

            const data = await res.json();
            onTrimComplete(data.video.id);
        } catch (err: any) {
            console.error("Trim failed", err);
            setError("Trim failed: " + err.message);
        } finally {
            setIsTrimming(false);
        }
    };

    return (
        <div className="flex flex-col items-center justify-center p-6 space-y-6 bg-white dark:bg-zinc-900 rounded-xl shadow-lg w-full max-w-4xl mx-auto border border-zinc-200 dark:border-zinc-800">
            <h2 className="text-2xl font-bold text-zinc-900 dark:text-zinc-100">Trim Video</h2>

            {error && (
                <div className="p-4 bg-red-100 text-red-700 rounded-md w-full text-center border border-red-200">
                    {error}
                </div>
            )}

            <div className="w-full aspect-video bg-black rounded-lg overflow-hidden shadow-inner flex items-center justify-center relative">
                <video
                    ref={videoRef}
                    src={video.path}
                    className="w-full h-full object-contain"
                    onLoadedMetadata={handleLoadedMetadata}
                    onTimeUpdate={handleTimeUpdate}
                    onPlay={() => setIsPlaying(true)}
                    onPause={() => setIsPlaying(false)}
                />
                <button
                    onClick={togglePlay}
                    className="absolute bottom-4 left-4 p-3 bg-white/20 hover:bg-white/40 backdrop-blur-sm rounded-full text-white transition-all"
                >
                    {isPlaying ? <FaPause /> : <FaPlay />}
                </button>
            </div>

            <div className="w-full space-y-4">
                <div className="flex justify-between text-sm text-zinc-500">
                    <span>Start: {startTime.toFixed(2)}s</span>
                    <span>End: {endTime.toFixed(2)}s</span>
                    <span>Duration: {(endTime - startTime).toFixed(2)}s</span>
                </div>

                {/* Simple Range Inputs for MVP */}
                <div className="flex flex-col space-y-2">
                    <label className="text-xs uppercase font-bold text-zinc-400">Start Time</label>
                    <input
                        type="range"
                        min={0}
                        max={duration}
                        step={0.1}
                        value={startTime}
                        onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            if (val < endTime) setStartTime(val);
                        }}
                        className="w-full accent-indigo-600 cursor-pointer"
                    />
                </div>

                <div className="flex flex-col space-y-2">
                    <label className="text-xs uppercase font-bold text-zinc-400">End Time</label>
                    <input
                        type="range"
                        min={0}
                        max={duration}
                        step={0.1}
                        value={endTime}
                        onChange={(e) => {
                            const val = parseFloat(e.target.value);
                            if (val > startTime) setEndTime(val);
                        }}
                        className="w-full accent-indigo-600 cursor-pointer"
                    />
                </div>
            </div>

            <button
                onClick={handleTrim}
                disabled={isTrimming}
                className="flex items-center space-x-2 px-8 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition shadow-md hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
            >
                {isTrimming ? <FaSpinner className="animate-spin" /> : <FaCut />}
                <span>Trim & Share</span>
            </button>
        </div>
    );
}
