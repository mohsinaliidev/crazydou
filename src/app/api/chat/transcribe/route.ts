import { NextResponse } from "next/server";
import { requireUserId } from "@/lib/auth/session";
import { handleRouteError } from "@/lib/api/errors";
import { getAISpeechToTextProvider } from "@/lib/ai";

const MAX_AUDIO_BYTES = 15 * 1024 * 1024; // a few minutes of compressed voice, generous for a chat message

export async function POST(request: Request) {
  try {
    await requireUserId();

    const form = await request.formData();
    const audio = form.get("audio");
    if (!(audio instanceof Blob) || audio.size === 0) {
      return NextResponse.json({ error: "audio file is required" }, { status: 422 });
    }
    if (audio.size > MAX_AUDIO_BYTES) {
      return NextResponse.json({ error: "Recording is too long" }, { status: 413 });
    }

    const fileName = audio instanceof File ? audio.name : "recording.webm";
    const text = await getAISpeechToTextProvider().transcribe(audio, fileName);

    return NextResponse.json({ text });
  } catch (error) {
    return handleRouteError(error);
  }
}
