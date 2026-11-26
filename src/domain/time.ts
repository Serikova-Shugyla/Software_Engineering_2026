export function minutesToLabel(min: number): string {
  if (!Number.isInteger(min) || min < 0 || min > 1440) return "—";
  const h = Math.floor(min / 60) % 24;
  const m = min % 60;
  const period = h < 12 ? "AM" : "PM";
  const displayH = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${displayH}:${m.toString().padStart(2, "0")} ${period}`;
}

export function timeInputValue(min: number): string {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}`;
}

export function timeInputToMinutes(val: string): number {
  if (val === "24:00") return 1440;
  if (!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(val)) return NaN;
  const [h, m] = val.split(":").map(Number);
  return h * 60 + m;
}
