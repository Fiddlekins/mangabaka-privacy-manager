import {Button} from "@/components/ui/button.tsx";
import {LanguagesIcon} from "lucide-react";
import * as React from "react";

export function Language() {
  return (
    <Button size="icon" variant="outline">
      <LanguagesIcon/>
    </Button>
  );
}
