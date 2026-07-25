"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  MoreHorizontal,
  Pause,
  Pencil,
  Play,
  RotateCcw,
  Trash2,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { useApp } from "@/components/providers/app-provider";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import type { Subscription } from "@/lib/types";

interface SubscriptionActionsProps {
  subscription: Subscription;
  afterDelete?: string;
}

export function SubscriptionActions({
  subscription,
  afterDelete,
}: SubscriptionActionsProps) {
  const { setSubscriptionStatus, deleteSubscription } = useApp();
  const router = useRouter();
  const [confirmDelete, setConfirmDelete] = useState(false);

  const changeStatus = async (
    status: Subscription["status"],
    message: string,
  ) => {
    try {
      await setSubscriptionStatus(subscription.id, status);
      toast.success(message);
    } catch (error) {
      toast.error("Could not update subscription", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    }
  };

  const remove = async () => {
    try {
      await deleteSubscription(subscription.id);
      toast.success(`${subscription.name} deleted`);
      if (afterDelete) router.push(afterDelete);
    } catch (error) {
      toast.error("Could not delete subscription", {
        description: error instanceof Error ? error.message : "Please try again.",
      });
    }
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon" aria-label={`Actions for ${subscription.name}`}>
            <MoreHorizontal />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem
            onSelect={() => router.push(`/subscriptions/${subscription.id}/edit`)}
          >
            <Pencil />
            Edit
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {(subscription.status === "active" || subscription.status === "trial") && (
            <>
              <DropdownMenuItem
                onSelect={() =>
                  void changeStatus("paused", `${subscription.name} paused`)
                }
              >
                <Pause />
                Pause
              </DropdownMenuItem>
              <DropdownMenuItem
                onSelect={() =>
                  void changeStatus("canceled", `${subscription.name} canceled`)
                }
              >
                <XCircle />
                Cancel
              </DropdownMenuItem>
            </>
          )}
          {subscription.status === "paused" && (
            <DropdownMenuItem
              onSelect={() =>
                void changeStatus("active", `${subscription.name} reactivated`)
              }
            >
              <Play />
              Reactivate
            </DropdownMenuItem>
          )}
          {subscription.status === "canceled" && (
            <DropdownMenuItem
              onSelect={() =>
                void changeStatus("active", `${subscription.name} reactivated`)
              }
            >
              <RotateCcw />
              Reactivate
            </DropdownMenuItem>
          )}
          <DropdownMenuSeparator />
          <DropdownMenuItem
            variant="destructive"
            onSelect={() => setConfirmDelete(true)}
          >
            <Trash2 />
            Delete
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AlertDialog open={confirmDelete} onOpenChange={setConfirmDelete}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete {subscription.name}?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the subscription and its reminder data. This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Keep subscription</AlertDialogCancel>
            <AlertDialogAction variant="destructive" onClick={() => void remove()}>
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}
