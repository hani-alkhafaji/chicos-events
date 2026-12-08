/**
 * Same display-date logic as Go4Events src/pages/eventDetalis/[id].js
 * (getDisplayDate / getDisplayCloseDate / getNextOccurrenceForDisplay)
 */

export type RepetitionInfo = {
  frequency: string;
  endDate: Date;
};

function runInViennaTz<T>(fn: () => T): T {
  const prev = process.env.TZ;
  process.env.TZ = "Europe/Vienna";
  try {
    return fn();
  } finally {
    if (prev === undefined) delete process.env.TZ;
    else process.env.TZ = prev;
  }
}

function getNextOccurrenceForDisplay(
  startDate: Date,
  closeDate: Date | null,
  repetition: RepetitionInfo | null,
  now: Date
): { date: Date; endDate: Date } | null {
  if (!repetition?.frequency || repetition.frequency === "none") {
    return null;
  }

  const endDate = repetition.endDate;
  if (!endDate) return null;

  const frequency = repetition.frequency;
  let currentDate = new Date(startDate);

  let eventEndTime: Date;
  if (closeDate) {
    eventEndTime = new Date(closeDate);
  } else {
    eventEndTime = new Date(startDate.getTime() + 60 * 60 * 1000);
  }

  const eventDuration = eventEndTime.getTime() - startDate.getTime();
  const lastOccurrenceEndTime = new Date(endDate.getTime() + eventDuration);

  if (now >= lastOccurrenceEndTime) {
    return null;
  }

  let iterationCount = 0;
  while (currentDate <= endDate) {
    iterationCount++;
    if (iterationCount > 1000) break;

    const occurrenceEndTime = new Date(currentDate.getTime() + eventDuration);

    if (currentDate > now) {
      if (occurrenceEndTime > lastOccurrenceEndTime) return null;
      return { date: currentDate, endDate: occurrenceEndTime };
    }

    if (currentDate <= now && now < occurrenceEndTime) {
      return { date: currentDate, endDate: occurrenceEndTime };
    }

    const nextDate = new Date(currentDate);
    switch (frequency) {
      case "daily":
        nextDate.setDate(nextDate.getDate() + 1);
        break;
      case "weekly":
        nextDate.setDate(nextDate.getDate() + 7);
        break;
      case "monthly":
        nextDate.setMonth(nextDate.getMonth() + 1);
        break;
      case "yearly":
        nextDate.setFullYear(nextDate.getFullYear() + 1);
        break;
      default:
        return null;
    }

    if (nextDate > endDate) return null;

    const nextOccurrenceEndTime = new Date(nextDate.getTime() + eventDuration);
    if (nextOccurrenceEndTime > lastOccurrenceEndTime) return null;

    currentDate = nextDate;
  }

  return null;
}

export function resolveDisplayStartEnd(
  startDate: Date,
  closeDate: Date | null,
  repetition: RepetitionInfo | null,
  now: Date = new Date()
): { start: Date; end: Date | null } {
  return runInViennaTz(() => {
    let eventEndTime: Date | null = closeDate ? new Date(closeDate) : null;
    if (!eventEndTime) {
      eventEndTime = new Date(startDate.getTime() + 60 * 60 * 1000);
    }

    if (startDate > now || (startDate <= now && now < eventEndTime)) {
      return { start: startDate, end: closeDate };
    }

    if (repetition?.frequency && repetition.frequency !== "none") {
      const nextOcc = getNextOccurrenceForDisplay(
        startDate,
        closeDate,
        repetition,
        now
      );
      if (nextOcc) {
        return { start: nextOcc.date, end: nextOcc.endDate };
      }
    }

    return { start: startDate, end: closeDate };
  });
}

/** Matches Go4Events formatDateOnly / formatTimeOnly (en-GB, Vienna local) */
export function formatDateOnly(date: Date): string {
  return runInViennaTz(() =>
    date.toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "2-digit",
      year: "numeric",
    })
  );
}

export function formatTimeOnly(date: Date): string {
  return runInViennaTz(() =>
    date.toLocaleTimeString("en-GB", {
      hour: "2-digit",
      minute: "2-digit",
    })
  );
}

export function sortDateFromDisplayStart(start: Date): string {
  return runInViennaTz(() => {
    const y = start.getFullYear();
    const m = String(start.getMonth() + 1).padStart(2, "0");
    const d = String(start.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  });
}