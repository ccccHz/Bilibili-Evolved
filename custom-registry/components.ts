export interface PublishedComponent {
  id: string
  displayName: string
  description: string
  sourceRevision?: string
}

export const publishedComponents: PublishedComponent[] = [
  {
    id: 'live/danmaku-hover-actions',
    sourceRevision: '31780b9e7d1ece625d81e739760ec81e1a788e24',
    displayName: '直播弹幕悬停操作',
    description: '操作栏紧贴飘屏弹幕，提供 +1、@回复和复制。开启直播间礼物面板精简时同时隐藏灯牌和任务推广卡。',
  },
  {
    id: 'live/auto-light-medal',
    displayName: '当前房间自动点亮粉丝牌',
    description: '进入直播间后，通过免费点赞任务恢复熄灭的粉丝牌；不会赠礼或发送弹幕。默认关闭。',
  },
  {
    id: 'live/danmaku-visibility-check',
    displayName: '直播弹幕公开可见性检测',
    description: '通过独立弹幕流检查本地发送的弹幕是否可能被屏蔽.',
  },
  {
    id: 'live/player-position',
    displayName: '直播播放器定位与网页全屏记忆',
    description: '记住网页全屏状态，刷新后恢复；播放器不可充分见时有界定位，手动滚动后停止.',
  },
  {
    id: 'live/danmaku-send-history',
    displayName: '直播弹幕发送历史',
    description: '使用上下方向键切换当前直播间发送过的弹幕.',
  },
  {
    id: 'live/autoResolution',
    displayName: '直播自动高分辨率',
    description: '进入直播间后自动切换到可用的最高分辨率.',
  },
  {
    id: 'live/liveData-reAdd',
    displayName: '当前观众数和舰长数显示',
    description: '在直播控制栏恢复当前观众数和舰长数显示.',
  },
]
