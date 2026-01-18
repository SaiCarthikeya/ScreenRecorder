import { PrismaClient } from "@prisma/client";
import VideoPlayer from "@/components/VideoPlayer";
import Link from "next/link";

const prisma = new PrismaClient();

export default async function SharePage({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;
    const video = await prisma.video.findUnique({
        where: { id },
        include: { analytics: true },
    });

    if (!video) {
        return (
            <div className="flex min-h-screen items-center justify-center">
                <h1 className="text-2xl font-bold text-red-600">Video not found</h1>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 flex flex-col items-center py-20 px-4">
            <div className="max-w-4xl w-full space-y-8">
                <div className="flex justify-between items-center">
                    <Link href="/" className="text-indigo-600 hover:text-indigo-500 font-semibold">
                        &larr; Create New
                    </Link>
                    <h1 className="text-3xl font-bold text-zinc-900 dark:text-zinc-100">{video.title}</h1>
                </div>

                <VideoPlayer videoId={video.id} src={video.path} />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl shadow-md border border-zinc-200 dark:border-zinc-800">
                        <h3 className="text-sm font-medium text-zinc-500 uppercase">Views</h3>
                        <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mt-2">
                            {video.analytics?.views || 0}
                        </p>
                    </div>

                    <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl shadow-md border border-zinc-200 dark:border-zinc-800">
                        <h3 className="text-sm font-medium text-zinc-500 uppercase">Avg. Completion</h3>
                        <p className="text-3xl font-bold text-zinc-900 dark:text-zinc-100 mt-2">
                            {((video.analytics?.completionRate || 0) * 100).toFixed(0)}%
                        </p>
                    </div>

                    <div className="bg-white dark:bg-zinc-900 p-6 rounded-xl shadow-md border border-zinc-200 dark:border-zinc-800">
                        <h3 className="text-sm font-medium text-zinc-500 uppercase">Created</h3>
                        <p className="text-lg font-medium text-zinc-900 dark:text-zinc-100 mt-2">
                            {new Date(video.createdAt).toLocaleDateString()}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}
