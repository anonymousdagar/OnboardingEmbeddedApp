"use client";

import { useState } from "react";
import { Check, CirclePause, Info, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";

export function ApprovalPanel() {
  const [message, setMessage] = useState<string | null>(null);

  function act(action: string) {
    setMessage(`${action} captured in mock mode. Server mutation and audit persistence arrive with the SharePoint integration phase.`);
  }

  return (
    <section className="rounded-lg border bg-white p-4 shadow-sm">
      <h2 className="font-semibold">Approval actions</h2>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        <Button type="button" onClick={() => act("Approve")}>
          <Check className="h-4 w-4" /> Approve
        </Button>
        <Button type="button" variant="destructive" onClick={() => act("Reject")}>
          <X className="h-4 w-4" /> Reject
        </Button>
        <Button type="button" variant="outline" onClick={() => act("Put on hold")}>
          <CirclePause className="h-4 w-4" /> Put On Hold
        </Button>
        <Button type="button" variant="outline" onClick={() => act("Request information")}>
          <Info className="h-4 w-4" /> Request Info
        </Button>
      </div>
      <Textarea className="mt-4" placeholder="Reason or message. Required for rejection in the API layer." />
      {message ? <p className="mt-3 rounded-md border bg-muted p-3 text-sm text-muted-foreground">{message}</p> : null}
    </section>
  );
}

