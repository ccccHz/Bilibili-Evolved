export interface Bounds {
  left: number
  top: number
  right: number
  bottom: number
}

export const clipFrozenDanmaku = (item: Bounds, player: Bounds) =>
  `inset(${Math.max(0, player.top - item.top)}px ${Math.max(
    0,
    item.right - player.right,
  )}px ${Math.max(0, item.bottom - player.bottom)}px ${Math.max(0, player.left - item.left)}px)`

export const placeToolbar = (item: Bounds, player: Bounds, width: number, height: number) => {
  const center = (Math.max(item.left, player.left) + Math.min(item.right, player.right)) / 2
  return {
    left: Math.max(player.left, Math.min(center - width / 2, player.right - width)),
    top:
      item.bottom + height <= player.bottom ? item.bottom : Math.max(player.top, item.top - height),
  }
}
