import { formatTimeAgo } from "src/utils/time-ago.util";

export type TimeAgoProps = {
  dateTime: string;
};

export default function TimeAgo({ dateTime }: TimeAgoProps) {
  return <time dateTime={dateTime}>{formatTimeAgo(dateTime)}</time>;
}
