"use client";

import { RefreshCw, ServerCrash } from "lucide-react";
import { Button } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/misc";

export default function StoreError({ error, reset }: { error: Error; reset: () => void }) {
  return (
    <EmptyState
      className="mt-4"
      icon={<ServerCrash size={26} />}
      title="We couldn't load this page"
      description={
        error.message.includes("backend") || error.message.includes("terhubung")
          ? "The Nomad API isn't reachable. Start it with `npm run dev` inside applications/backend, then try again."
          : "Something went wrong while loading. Please try again."
      }
      action={
        <Button onClick={reset} variant="dark">
          <RefreshCw size={16} /> Try again
        </Button>
      }
    />
  );
}
