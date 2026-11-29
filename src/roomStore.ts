// Size accounting for room metadata. Owlbear limits room metadata to 16 kB in total
// (shared by every extension in the room), so each write is checked before it is sent.
import type { RoomState } from "./state.ts";

export const ROOM_METADATA_LIMIT = 16 * 1024;

export function metadataBytes(metadata: Record<string, unknown>): number {
  return new TextEncoder().encode(JSON.stringify(metadata)).byteLength;
}

export type FitResult = {
  state: RoomState;
  bytes: number;
  /** Number of automatic log entries removed to make room. */
  trimmed: number;
};

/**
 * Returns the state to write, trimmed if needed, or null when it cannot fit.
 * Only automatically growing logs are trimmed (oldest timeline events, then oldest
 * revealed draws, then statuses of players who are not in the room). Narrator-authored
 * content such as codex entries and NPCs is never removed automatically.
 */
export function fitRoomState(
  state: RoomState,
  metadata: Record<string, unknown>,
  key: string,
  presentPlayerIds: ReadonlySet<string>,
  limit = ROOM_METADATA_LIMIT,
): FitResult | null {
  const next: RoomState = { ...state, timeline: [...state.timeline], history: [...state.history] };
  const size = () => metadataBytes({ ...metadata, [key]: next });
  let bytes = size();
  let trimmed = 0;
  while (bytes > limit && next.timeline.length > 0) {
    next.timeline.shift();
    trimmed++;
    bytes = size();
  }
  while (bytes > limit && next.history.length > 0) {
    next.history.shift();
    trimmed++;
    bytes = size();
  }
  if (bytes > limit && presentPlayerIds.size > 0) {
    next.heroStatuses = Object.fromEntries(Object.entries(next.heroStatuses).filter(([id]) => presentPlayerIds.has(id)));
    next.misfortuneTokens = Object.fromEntries(Object.entries(next.misfortuneTokens).filter(([id]) => presentPlayerIds.has(id)));
    bytes = size();
  }
  return bytes > limit ? null : { state: next, bytes, trimmed };
}
