
export const formatIST = (date: string | Date | null) => {
  if (!date) return "-";
  return new Intl.DateTimeFormat("en-IN", {
    timeZone: "Asia/Kolkata",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(date));
};

export const formatTimeWorkedBasedOnStartEnd = (startTime: string | null, endTime: string | null) => {
  const start = startTime ? new Date(startTime) : new Date();
  const end = endTime ? new Date(endTime) : new Date();

  const sprintDuration = end.getTime() - start.getTime();
  const hours = Math.floor(sprintDuration / (1000 * 60 * 60)) % 24
  const minutes = Math.floor(sprintDuration / (1000 * 60)) % 60;

  let result = [];
  if (hours > 0) result.push(`${hours} hr${hours > 1 ? 's' : ''}`);
  if (minutes > 0 || hours === 0) result.push(`${minutes} min${minutes > 1 ? 's' : ''}`);
  return result.join(' ');

}
