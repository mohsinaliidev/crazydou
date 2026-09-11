import { CheckCircle2, MessageSquare } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { RunStatus } from "@/components/shared/run-status";

export function CollaborationSection() {
  return (
    <section className="bg-neutral-50 py-16 sm:py-24">
      <div className="mx-auto grid max-w-5xl items-center gap-10 px-4 sm:px-6 lg:grid-cols-2">
        <div>
          <h2 className="text-2xl font-semibold tracking-tight text-neutral-900 sm:text-3xl">
            AI works better when your team stays involved.
          </h2>
          <p className="mt-3 max-w-md text-sm text-neutral-500">
            Every run, agent output, and workflow has an owner. Comment, approve, or reassign —
            without leaving Crazydou.
          </p>
        </div>

        <div className="rounded-2xl border border-neutral-200 bg-white p-5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Avatar size="sm">
                <AvatarFallback>AA</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-sm font-medium text-neutral-800">SEO Content Engine</p>
                <p className="text-xs text-neutral-400">Owned by Abdullah Azam</p>
              </div>
            </div>
            <RunStatus status="success" />
          </div>

          <div className="mt-4 space-y-2.5 border-t border-neutral-100 pt-4">
            <div className="flex items-start gap-2">
              <MessageSquare className="mt-0.5 size-3.5 shrink-0 text-neutral-300" />
              <p className="text-xs text-neutral-500">
                <span className="font-medium text-neutral-700">Sara Malik</span> — &ldquo;Approved
                the brief, ready to draft.&rdquo;
              </p>
            </div>
            <div className="flex items-start gap-2">
              <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-success" />
              <p className="text-xs text-neutral-500">SEO Strategist agent completed the content brief.</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
