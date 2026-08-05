"use client";

import { KeyRoundIcon } from "lucide-react";

import { Button } from "@/components/ui/button";

type PasskeyButtonProps = {
  label: string;
  onSelect?: () => void;
};

export function PasskeyButton({ label, onSelect }: PasskeyButtonProps) {
  return (
    <Button
      type="button"
      variant="outline"
      size="lg"
      className="w-full"
      onClick={onSelect}
    >
      <KeyRoundIcon />
      {label}
    </Button>
  );
}
