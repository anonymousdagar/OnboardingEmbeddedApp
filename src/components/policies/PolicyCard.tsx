"use client";

import { useState } from "react";
import { FileCheck2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import type { Policy } from "@/types/policies";

export function PolicyCard({ policy, accepted }: { policy: Policy; accepted?: boolean }) {
  const [confirmed, setConfirmed] = useState(accepted ?? false);
  const [fullName, setFullName] = useState("");

  return (
    <article className="rounded-lg border bg-white p-4 shadow-sm">
      <div className="flex items-start gap-3">
        <FileCheck2 className="mt-1 h-6 w-6 shrink-0 text-primary" />
        <div>
          <h3 className="font-semibold">{policy.policyName}</h3>
          <p className="mt-1 text-sm text-muted-foreground">Version {policy.version}</p>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">{policy.description}</p>
        </div>
      </div>
      <label className="mt-4 flex items-start gap-3 text-sm">
        <input type="checkbox" className="mt-1 h-4 w-4" checked={confirmed} onChange={(event) => setConfirmed(event.target.checked)} />
        <span>I confirm that I have read and understood this policy.</span>
      </label>
      <Input className="mt-3" placeholder="Enter full name" value={fullName} onChange={(event) => setFullName(event.target.value)} />
      <Button className="mt-4 w-full" type="button" disabled={!confirmed || fullName.trim().length < 2}>
        {accepted ? "Accepted" : "Accept Policy"}
      </Button>
    </article>
  );
}

