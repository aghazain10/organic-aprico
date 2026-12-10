const PKT_OFFSET_MS = 5 * 60 * 60 * 1000

/**
 * Start of the current day in Pakistan (UTC+5), returned as a UTC Date for
 * database comparisons. The server itself may run in UTC.
 */
export function startOfPakistanDay(now: Date = new Date()): Date {
  const pkt = new Date(now.getTime() + PKT_OFFSET_MS)
  const startPkt = Date.UTC(pkt.getUTCFullYear(), pkt.getUTCMonth(), pkt.getUTCDate())
  return new Date(startPkt - PKT_OFFSET_MS)
}
