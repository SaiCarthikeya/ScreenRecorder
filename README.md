# Next.js Screen Recorder MVP

A complete full-stack MV slice for in-browser screen recording, trimming, and sharing using Next.js, Prisma, SQLite, and server-side FFmpeg.

## Features

1.  **Screen Recording**: Capture video and audio (system + mic) using the browser's `MediaRecorder` API.
2.  **Server-side Trimming**: Trim recorded videos with frame-accurate precision using FFmpeg on the server.
3.  **Analytics**: Track view counts and average completion rates (persisted in SQLite).
4.  **Sharing**: specific public pages for each recorded video.
5.  **Local storage**: Videos are stored locally in `public/uploads` for simplicity, but designed to swap easily with S3.

## Tech Stack

-   **Frontend**: Next.js 14 (App Router), React, Tailwind CSS
-   **Backend**: Next.js API Routes
-   **Database**: SQLite + Prisma
-   **Video Processing**: `fluent-ffmpeg` (requires system `ffmpeg`)

## Setup Instructions

### Prerequisites
-   Node.js 18+
-   **FFmpeg**: Must be installed and in your system PATH.
    -   **Windows**: `winget install Gyan.FFmpeg` (Run as Admin)

### Installation

1.  Clone the repository:
    ```bash
    git clone https://github.com/SaiCarthikeya/ScreenRecorder.git
    cd media
    ```

2.  Install dependencies:
    ```bash
    npm install
    ```

3.  Initialize the database:
    ```bash
    npx prisma migrate dev --name init
    ```

4.  Start the development server:
    ```bash
    npm run dev
    ```

5.  Open [http://localhost:3000](http://localhost:3000) to start recording.

## Architecture Decisions

-   **Server-Side Processing**: FFmpeg is run on the server to ensure reliable, high-quality trimming without burdening the client browser or relying on heavy WASM binaries (though WASM is a valid alternative, server-side is more stable for an MVP on a standard environment).
-   **SQLite**: Chosen for zero-setup persistence. It's file-based and fast for this scale.
-   **Next.js App Router**: Provides a modern, unified framework for both the React frontend and the API endpoints.

## Future Improvements for Production

-   **Storage**: Replace local file storage with S3/R2 presigned URLs for reliability and scalability.
-   **Authentication**: Add user accounts (NextAuth.js) so users can manage their own library.
-   **Processing Queue**: Use a job queue (BullMQ/Redis) for video processing to avoid timeout issues on long videos.
-   **Transcoding**: Convert uploads to HLS for adaptive streaming instead of raw WebM.
