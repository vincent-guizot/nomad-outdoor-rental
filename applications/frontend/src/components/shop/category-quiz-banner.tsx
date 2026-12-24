"use client";

import Image from "next/image";
import { GearQuiz } from "@/components/shared/gear-quiz";
import { Button } from "@/components/ui/button";

export function CategoryQuizBanner() {
  return (
    <div className="relative isolate mt-6 overflow-hidden rounded-xl bg-surface">
      <div className="absolute inset-y-0 right-0 -z-10 w-1/2">
        <Image
          src="/images/hero/quiz-hiker.jpg"
          alt=""
          fill
          sizes="40vw"
          className="object-cover"
        />
      </div>
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-surface from-45% to-transparent" />
      <div className="flex flex-wrap items-center gap-6 p-6">
        <div className="max-w-sm">
          <p className="font-heading text-xl font-semibold">
            Not sure what you need?
          </p>
          <p className="mt-1 text-sm text-muted">
            Take our adventure quiz and get personalized gear recommendations.
          </p>
        </div>
        <GearQuiz
          trigger={(open) => <Button onClick={open}>Take the Quiz</Button>}
        />
      </div>
    </div>
  );
}
