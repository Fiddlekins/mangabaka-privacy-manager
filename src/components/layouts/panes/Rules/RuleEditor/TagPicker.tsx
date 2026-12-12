import {Button} from "@/components/ui/button.tsx";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger
} from "@/components/ui/dialog.tsx";
import {
  Popover,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger
} from "@/components/ui/popover.tsx";
import {mbData$} from "@/state/mbData.ts";
import type {Observable} from "@legendapp/state";
import {useValue} from "@legendapp/state/react";

export function TagPicker(
  {
    tagId$
  }: {
    tagId$: Observable<number>,
  }
) {
  const tagId = useValue(tagId$);
  const tag = mbData$.tags.peek()[tagId];

  return (
    <Dialog>
      <DialogTrigger>
        <Button size="sm" variant="outline">
          {tag?.name || 'Select tag'}

        </Button>
      </DialogTrigger>
      <DialogContent size="lg">
        <DialogHeader>
          <DialogTitle>Tags</DialogTitle>
          <DialogDescription>
            This action cannot be undone. This will permanently delete your account
            and remove your data from our servers.
          </DialogDescription>
        </DialogHeader>
        <div>

        </div>
      </DialogContent>
    </Dialog>
  );

  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button size="sm" variant="outline">
          {tag?.name || 'Select tag'}

        </Button>
      </PopoverTrigger>
      <PopoverContent>
        <PopoverHeader>
          <PopoverTitle>Title</PopoverTitle>
          <PopoverDescription>Description text here.</PopoverDescription>
        </PopoverHeader>
      </PopoverContent>
    </Popover>
  );
}