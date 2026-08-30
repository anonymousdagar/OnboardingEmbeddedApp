import { Bell } from "lucide-react";
import type { ApplicantNotification } from "@/types/onboarding";

export function NotificationCenter({ notifications }: { notifications: ApplicantNotification[] }) {
  return (
    <section className="rounded-lg border bg-white p-4 shadow-sm">
      <h2 className="font-semibold">Notifications</h2>
      <div className="mt-4 space-y-3">
        {notifications.length === 0 ? (
          <p className="text-sm text-muted-foreground">No notifications yet.</p>
        ) : (
          notifications.map((notification) => (
            <article key={notification.notificationId} className="flex gap-3 rounded-md border p-3">
              <Bell className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
              <div>
                <p className="text-sm font-semibold">{notification.title}</p>
                <p className="mt-1 text-sm text-muted-foreground">{notification.message}</p>
              </div>
            </article>
          ))
        )}
      </div>
    </section>
  );
}

