import { useEffect, useRef } from "react";
import { calendarApi, tripsApi, todosApi } from "@/lib/data";
import { toast } from "@/hooks/use-toast";

function requestBrowserPermission() {
  if (typeof window === "undefined") return;
  if (!("Notification" in window)) return;
  if (Notification.permission === "default") {
    Notification.requestPermission().catch(() => {});
  }
}

function showBrowserNotification(title: string, body?: string) {
  if (typeof window === "undefined") return;
  if (!("Notification" in window)) return;
  if (Notification.permission === "granted") {
    try {
      new Notification(title, { body });
    } catch {}
  }
}

function minutesUntil(dateStr: string, timeStr: string | null) {
  try {
    const [y, m, d] = dateStr.split("-").map(Number);
    const now = new Date();
    const target = new Date(y, (m || 1) - 1, d || 1);
    if (timeStr) {
      const [hh, mm] = timeStr.split(":" ).map(Number);
      target.setHours(hh || 0, mm || 0, 0, 0);
    }
    return Math.round((target.getTime() - now.getTime()) / (1000 * 60));
  } catch {
    return Number.POSITIVE_INFINITY;
  }
}

export function useNotifications() {
  const hasRunRef = useRef(false);

  useEffect(() => {
    if (hasRunRef.current) return;
    hasRunRef.current = true;

    requestBrowserPermission();

    const runChecks = async () => {
      try {
        // Calendar: notify events today and next hour if reminder is true
        const events = await calendarApi.getUpcoming(1);
        events.forEach((e) => {
          const mins = minutesUntil(e.date, e.time);
          if (e.reminder && mins <= 60 && mins >= -5) {
            const desc = `${e.title} ${e.time ? `at ${e.time}` : "today"}`;
            toast({ title: "Upcoming event", description: desc });
            showBrowserNotification("Upcoming event", desc);
          }
        });

        // Trips: notify trips starting within 7 days (once per load)
        const trips = await tripsApi.getUpcoming();
        trips.forEach((t) => {
          const mins = minutesUntil(t.start_date, null);
          if (mins <= 7 * 24 * 60 && mins > 0) {
            const desc = `${t.destination} starts on ${new Date(t.start_date).toLocaleDateString()}`;
            toast({ title: "Upcoming trip", description: desc });
            showBrowserNotification("Upcoming trip", desc);
          }
        });

        // Todos: if due_date exists and is today or overdue and status not completed
        const pending = await todosApi.getByStatus("pending");
        pending.forEach((td: any) => {
          if (!td.due_date) return;
          const mins = minutesUntil(td.due_date, null);
          if (mins <= 0 && mins >= -24 * 60) {
            const desc = `${td.title} is due`;
            toast({ title: "Todo due", description: desc });
            showBrowserNotification("Todo due", desc);
          }
        });
      } catch (err) {
        // Fail silently to avoid interrupting UX
        console.error("Notification checks failed", err);
      }
    };

    runChecks();
    const id = setInterval(runChecks, 60 * 1000); // check every minute
    return () => clearInterval(id);
  }, []);

  // Return helpers for direct triggers after actions
  const notify = {
    event: (title: string, when?: string) => {
      const desc = when ? `${title} ${when}` : title;
      toast({ title: "Event", description: desc });
      showBrowserNotification("Event", desc);
    },
    todo: (title: string) => {
      toast({ title: "Task", description: title });
      showBrowserNotification("Task", title);
    },
    trip: (destination: string, date?: string) => {
      const desc = date ? `${destination} on ${new Date(date).toLocaleDateString()}` : destination;
      toast({ title: "Trip", description: desc });
      showBrowserNotification("Trip", desc);
    },
    expense: (amountLabel: string) => {
      toast({ title: "Expense added", description: amountLabel });
      showBrowserNotification("Expense added", amountLabel);
    },
  } as const;

  return { notify };
}


