"use client";

import { useParams } from "next/navigation";
import { useApp } from "@/components/providers/app-provider";
import { SubscriptionForm } from "@/components/subscriptions/subscription-form";
import { Card, CardContent } from "@/components/ui/card";

export default function Page() {
  const params = useParams<{ id: string }>();
  const { subscriptions } = useApp();
  const subscription = subscriptions.find((item) => item.id === params.id);

  if (!subscription) {
    return (
      <Card>
        <CardContent className="py-16 text-center text-sm text-muted-foreground">
          Subscription not found.
        </CardContent>
      </Card>
    );
  }

  return <SubscriptionForm subscription={subscription} />;
}
