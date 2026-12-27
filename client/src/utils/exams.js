export const BATCHES = ["Batch 2023", "Batch 2024", "Batch 2025", "Batch 2026"];

export const toDateInputValue = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, "0");
  const day = String(date.getUTCDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const formatExamDate = (value) => {
  if (!value) {
    return "";
  }

  const date = new Date(value);
  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
};

export const formatStartTime = (time) => {
  if (!time) {
    return "";
  }

  const [hoursRaw, minutes] = time.split(":");
  const hours = Number(hoursRaw);

  if (Number.isNaN(hours)) {
    return time;
  }

  const suffix = hours >= 12 ? "PM" : "AM";
  const hour12 = hours % 12 === 0 ? 12 : hours % 12;
  return `${hour12}:${minutes} ${suffix}`;
};
