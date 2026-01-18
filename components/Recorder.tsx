"use client";

import React, { useState, useRef, useEffect } from "react";
import { FaRecordVinyl, FaStop, FaPlay, FaPause, FaDownload, FaCut, FaSpinner } from "react-icons/fa";

interface RecorderProps {
    onUploadComplete?: (video: any) => void;
}

export default function Recorder({ onUploadComplete }: RecorderProps) {
    const [isRecording, setIsRecording] = useState(false);
    const [recordedChunks, setRecordedChunks] = useState<Blob[]>([]);
    const [mediaBlobUrl, setMediaBlobUrl] = useState<string | null>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isUploading, setIsUploading] = useState(false);

    const mediaRecorderRef = useRef<MediaRecorder | null>(null);
    const videoRef = useRef<HTMLVideoElement>(null);

    const startRecording = async () => {
        setError(null);
        setRecordedChunks([]);
        setMediaBlobUrl(null);

        try {
            const displayStream = await navigator.mediaDevices.getDisplayMedia({
                video: true,
                audio: true,
            });

            const audioStream = await navigator.mediaDevices.getUserMedia({
                audio: true,
            });

            const tracks = [
                ...displayStream.getVideoTracks(),
                ...displayStream.getAudioTracks(),
                ...audioStream.getAudioTracks(),
            ];

            const combinedStream = new MediaStream(tracks);
            setStream(combinedStream);

            const mediaRecorder = new MediaRecorder(combinedStream, {
                mimeType: "video/webm; codecs=vp9",
            });

            mediaRecorder.ondataavailable = (event) => {
                if (event.data.size > 0) {
                    setRecordedChunks((prev) => [...prev, event.data]);
                }
            };

            mediaRecorder.onstop = () => {
                const tracks = combinedStream.getTracks();
                tracks.forEach((track) => track.stop());
                setStream(null);
            };

            mediaRecorderRef.current = mediaRecorder;
            mediaRecorder.start();
            setIsRecording(true);

            displayStream.getVideoTracks()[0].onended = () => {
                stopRecording();
            };
        } catch (err: any) {
            console.error("Error starting recording:", err);
            setError(err.message || "Failed to start recording");
        }
    };

    const stopRecording = () => {
        if (mediaRecorderRef.current && isRecording) {
            mediaRecorderRef.current.stop();
            setIsRecording(false);
        }
    };

    const handleUpload = async () => {
        if (recordedChunks.length === 0) return;

        setIsUploading(true);
        setError(null);

        const blob = new Blob(recordedChunks, { type: "video/webm" });
        const formData = new FormData();
        formData.append("file", blob, "recording.webm");

        try {
            const res = await fetch("/api/upload", {
                method: "POST",
                body: formData,
            });

            if (!res.ok) {
                throw new Error(await res.text());
            }

            const data = await res.json();
            if (data.video && onUploadComplete) {
                onUploadComplete(data.video);
            }
        } catch (err: any) {
            console.error("Upload failed", err);
            setError("Upload failed: " + err.message);
        } finally {
            setIsUploading(false);
        }
    };

    useEffect(() => {
        if (recordedChunks.length > 0 && !isRecording) {
            const blob = new Blob(recordedChunks, { type: "video/webm" });
            const url = URL.createObjectURL(blob);
            setMediaBlobUrl(url);
        }
    }, [recordedChunks, isRecording]);

    return (
        <div className="flex flex-col items-center justify-center p-6 space-y-6 bg-slate-50 rounded-xl shadow-lg w-full max-w-4xl mx-auto border border-slate-200">
            <h2 className="text-2xl font-bold text-slate-800">Screen Recorder</h2>

            {error && (
                <div className="p-4 bg-red-100 text-red-700 rounded-md w-full text-center border border-red-200">
                    {error}
                </div>
            )}

            <div className="relative w-full aspect-video bg-black rounded-lg overflow-hidden shadow-inner flex items-center justify-center group">
                {!isRecording && !mediaBlobUrl && (
                    <div className="flex flex-col items-center text-slate-400 group-hover:text-slate-300 transition-colors">
                        <FaRecordVinyl className="w-16 h-16 mb-2 opacity-50" />
                        <p>Ready to Record</p>
                    </div>
                )}

                {isRecording && (
                    <div className="absolute top-4 right-4 flex items-center space-x-2 bg-red-600 text-white px-3 py-1 rounded-full text-xs font-bold animate-pulse z-10">
                        <div className="w-2 h-2 bg-white rounded-full"></div>
                        <span>RECORDING</span>
                    </div>
                )}

                {mediaBlobUrl ? (
                    <video
                        src={mediaBlobUrl}
                        controls
                        className="w-full h-full object-contain"
                    />
                ) : stream ? (
                    <div className="text-white animate-pulse">Recording that screen...</div>
                ) : null}
            </div>

            <div className="flex space-x-4">
                {!isRecording ? (
                    !mediaBlobUrl ? (
                        <button
                            onClick={startRecording}
                            className="flex items-center space-x-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition shadow-md hover:shadow-lg active:scale-95"
                        >
                            <FaRecordVinyl />
                            <span>Start Recording</span>
                        </button>
                    ) : (
                        <>
                            <button
                                onClick={() => { setMediaBlobUrl(null); setRecordedChunks([]); }}
                                className="flex items-center space-x-2 px-6 py-3 bg-gray-500 hover:bg-gray-600 text-white rounded-lg font-semibold transition shadow-md hover:shadow-lg active:scale-95"
                            >
                                <span>Discard</span>
                            </button>
                            <button
                                onClick={handleUpload}
                                disabled={isUploading}
                                className="flex items-center space-x-2 px-6 py-3 bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold transition shadow-md hover:shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                            >
                                {isUploading ? <FaSpinner className="animate-spin" /> : <FaCut />}
                                <span>Proceed to Edit</span>
                            </button>
                        </>
                    )
                ) : (
                    <button
                        onClick={stopRecording}
                        className="flex items-center space-x-2 px-6 py-3 bg-slate-800 hover:bg-slate-900 text-white rounded-lg font-semibold transition shadow-md hover:shadow-lg active:scale-95"
                    >
                        <FaStop />
                        <span>Stop Recording</span>
                    </button>
                )}
            </div>
        </div>
    );
}
