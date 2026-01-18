import { NextRequest, NextResponse } from "next/server";
import { PrismaClient } from "@prisma/client";
import ffmpeg from "fluent-ffmpeg";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";

// Fix for Windows FFmpeg path if not in system PATH
if (process.platform === "win32" && process.env.LOCALAPPDATA) {
    const ffmpegPath = join(process.env.LOCALAPPDATA, "Microsoft", "WinGet", "Links", "ffmpeg.exe");
    ffmpeg.setFfmpegPath(ffmpegPath);
}

const prisma = new PrismaClient();

export async function POST(req: NextRequest) {
    try {
        const { videoId, start, end } = await req.json();

        if (!videoId || start === undefined || end === undefined) {
            return NextResponse.json({ error: "Missing parameters" }, { status: 400 });
        }

        const video = await prisma.video.findUnique({
            where: { id: videoId },
        });

        if (!video) {
            return NextResponse.json({ error: "Video not found" }, { status: 404 });
        }

        const inputPath = join(process.cwd(), "public", video.path);
        const newFileName = `${uuidv4()}.webm`;
        const outputPath = join(process.cwd(), "public", "uploads", newFileName);
        const duration = end - start;

        await new Promise<void>((resolve, reject) => {
            ffmpeg(inputPath)
                .setStartTime(start)
                .setDuration(duration)
                .output(outputPath)
                .on("end", () => resolve())
                .on("error", (err) => reject(err))
                .run();
        });

        // Save new video record
        const trimmedVideo = await prisma.video.create({
            data: {
                path: `/uploads/${newFileName}`,
                title: "Trimmed Video",
                duration: duration,
            },
        });

        // Initialize analytics for new video
        await prisma.analytics.create({
            data: {
                videoId: trimmedVideo.id,
            },
        });

        return NextResponse.json({ success: true, video: trimmedVideo });
    } catch (error: any) {
        console.error("Trim error:", error);
        return NextResponse.json({ error: error.message }, { status: 500 });
    }
}
