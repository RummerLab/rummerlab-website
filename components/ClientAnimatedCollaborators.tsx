"use client";

import React from "react";
import { AnimatedTooltip } from "./ui/animated-tooltip";

interface Person {
  id: number;
  name: string;
  designation: string;
  image: string;
}

interface Props {
  people: Person[];
}

export function ClientAnimatedCollaborators({ people }: Props) {
  return (
    <div className="w-full">
      <AnimatedTooltip items={people} />
    </div>
  );
} 