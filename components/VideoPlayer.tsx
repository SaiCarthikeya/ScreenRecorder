"use client";

import React, { useRef, useEffect, useState } from "react";

interface VideoPlayerProps {
    videoId: string;
    src: string;
}

export default function VideoPlayer({ videoId, src }: VideoPlayerProps) {
    const videoRef = useRef<HTMLVideoElement>(null);
    const [hasCountedView, setHasCountedView] = useState(false);

    const reportAnalytics = async (eventType: "view" | "progress", data: any = {}) => {
        try {
            await fetch("/api/analytics", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    videoId,
                    eventType,
                    ...data,
                }),
            });
        } catch (err) {
            console.error("Analytics error", err);
        }
    };

    useEffect(() => {
        if (!hasCountedView) {
            reportAnalytics("view");
            setHasCountedView(true);
        }
    }, [videoId]);

    const handleTimeUpdate = () => {
        if (videoRef.current) {
            const duration = videoRef.current.duration;
            const currentTime = videoRef.current.currentTime;
            if (duration > 0) {
                // Report progress every 5 seconds or whenever convenient
                // For MVP, letting backend handle 'accumulation' might be complex.
                // Simplified: Send 'current max percentage' or just raw accumulation?
                // "Completion percentage should update as user watches".
                // Let's send the current percentage. The backend can store the MAX percentage seen for this session or aggregate it.
                // Simplified: Just update the completionRate in DB to be the max(current, existing).
                // Actually, usually completion rate is average across all users.
                // But here we likely want "how much of this video was watched".

                // Let's just send "progress" events every 10% or so.
            }
        }
    };

    const handleEnded = () => {
        reportAnalytics("progress", { completion: 1.0, watchedSeconds: videoRef.current?.duration });
    };

    const handlePause = () => {
        if (videoRef.current) {
            const completion = videoRef.current.currentTime / videoRef.current.duration;
            reportAnalytics("progress", { completion, watchedSeconds: videoRef.current.currentTime });
        }
    };

    return (
        <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden shadow-lg">
            <video
                ref={videoRef}
                src={src}
                controls
                className="w-full h-full object-contain"
                onTimeUpdate={handleTimeUpdate}
                onPause={handlePause}
                onEnded={handleEnded}
            />
        </div>
    );
}
