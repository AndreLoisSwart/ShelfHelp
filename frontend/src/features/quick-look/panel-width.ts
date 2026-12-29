export const MIN_PANEL_WIDTH = 340
export const MAX_PANEL_WIDTH = 720
/** What the list beside it always keeps. */
export const MIN_LIST_WIDTH = 460

/** The nearest width that leaves both the panel and the list usable in a frame this wide. */
export function clampPanelWidth(width: number, frame: number): number {
  const most = Math.max(MIN_PANEL_WIDTH, Math.min(MAX_PANEL_WIDTH, frame - MIN_LIST_WIDTH))
  return Math.round(Math.min(most, Math.max(MIN_PANEL_WIDTH, width)))
}
