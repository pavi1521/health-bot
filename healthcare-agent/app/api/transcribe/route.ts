
import { NextResponse } from 'next/server';
import OpenAI from 'openai';
import fs from 'fs';
import path from 'path';
import { writeFile } from 'fs/promises';

// Initialize OpenAI Client
// In a real app, use: process.env.OPENAI_API_KEY
// The user will need to set this environment variable for this to work.
const openai = new OpenAI({
    apiKey: process.env.GROQ_API_KEY || "dummy-key-for-build",
    baseURL: "https://api.groq.com/openai/v1"
});

export async function POST(req: Request) {
    try {
        const formData = await req.formData();
        const file = formData.get('file') as Blob;

        if (!file) {
            return NextResponse.json({ error: "No file uploaded" }, { status: 400 });
        }

        if (!process.env.GROQ_API_KEY) {
            return NextResponse.json({
                text: "Error: OPENAI_API_KEY not found. Please add your API key to .env.local file.",
                isError: true
            });
        }

        // Convert Blob to Buffer
        const buffer = Buffer.from(await file.arrayBuffer());

        // Save to temp file because OpenAI SDK expects a file path or ReadStream usually, 
        // although generic fetch can handle blobs, the node SDK likes files.
        // Actually, we can pass a 'File' object constructed from the buffer to the SDK
        // but in Node environment 'File' isn't always fully available or compatible.
        // Safest bet: Write to /tmp/

        const tempFilePath = path.join('/tmp', `audio-${Date.now()}.webm`);
        await writeFile(tempFilePath, buffer);

        try {
            const transcription = await openai.audio.transcriptions.create({
                file: fs.createReadStream(tempFilePath),
                model: "whisper-large-v3-turbo",
            });

            // Clean up
            fs.unlinkSync(tempFilePath);

            return NextResponse.json({ text: transcription.text });

        } catch (openaiError: any) {
            // Clean up in case of error
            if (fs.existsSync(tempFilePath)) fs.unlinkSync(tempFilePath);
            console.error("OpenAI Whisper Error:", openaiError);
            return NextResponse.json({ error: openaiError.message }, { status: 500 });
        }

    } catch (error) {
        console.error("General Error:", error);
        return NextResponse.json({ error: "Server processing error" }, { status: 500 });
    }
}
