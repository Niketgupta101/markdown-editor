const UNITS = [
  { unit: "year", seconds: 31_536_000 },
  { unit: "month", seconds: 2_592_000 },
  { unit: "week", seconds: 604_800 },
  { unit: "day", seconds: 86_400 },
  { unit: "hour", seconds: 3600 },
  { unit: "minute", seconds: 60 },
] as const;

const formatter = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

export const formatTimeAgo = (dateTime: string) => {
  const secondsAgo = (Date.now() - new Date(dateTime).getTime()) / 1000;
  const match = UNITS.find((it) => secondsAgo >= it.seconds);

  return match ? formatter.format(-Math.floor(secondsAgo / match.seconds), match.unit) : "just now";
};
