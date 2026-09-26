import { Database, Gauge, Cpu } from "lucide-react";

const POINTS = [
  {
    icon: Cpu,
    title: "Your models",
    body: "Language, vision, speech-to-text and text-to-speech all run on open-source models (Ollama, Whisper, Piper) inside your own containers.",
  },
  {
    icon: Database,
    title: "Your data",
    body: "Conversations, crawls and uploads live in your Postgres and private object storage. Uploaded files are only ever served back to their owner.",
  },
  {
    icon: Gauge,
    title: "Your limits",
    body: "No API keys, token quotas or per-seat pricing. Every service is memory- and CPU-capped so one heavy job can't take the server down.",
  },
];

export function SelfHostedSection() {
  return (
    <section className="border-t border-border bg-surface py-16 sm:py-24">
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <h2 className="max-w-xl text-2xl font-semibold tracking-tight sm:text-3xl">Runs on a server you control.</h2>
        <div className="mt-10 grid gap-8 sm:grid-cols-3">
          {POINTS.map((point) => (
            <div key={point.title}>
              <span className="flex size-10 items-center justify-center rounded-lg bg-accent-purple/15 text-accent-purple">
                <point.icon className="size-5" aria-hidden="true" />
              </span>
              <h3 className="mt-4 text-base font-medium">{point.title}</h3>
              <p className="mt-1.5 text-sm text-muted-foreground">{point.body}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
