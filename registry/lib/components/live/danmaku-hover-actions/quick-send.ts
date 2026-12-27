interface Player {
  sendDanmaku(data: { msg: string }): Promise<{
    response: { code: number; message?: string; msg?: string }
  }>
}

export const isPlayerFullscreen = () =>
  document.fullscreenElement
    ? Boolean(document.fullscreenElement.querySelector('.web-player-danmaku, .live-web-player'))
    : document.body.matches('.player-full-win, .player-fullscreen-fix, .fullscreen-fix')

export const mountQuickSend = (loggedIn: () => boolean, enabled: () => boolean) => {
  const panel = document.createElement('div')
  panel.className = 'be-live-quick-send'
  const input = document.createElement('input')
  input.type = 'text'
  input.placeholder = '说点什么吧'
  input.setAttribute('aria-label', '发送直播弹幕')
  input.autocomplete = 'off'
  const hint = document.createElement('span')
  hint.textContent = '回车发送 · Esc 收起'
  panel.append(input, hint)
  const notice = document.createElement('div')
  notice.className = 'be-live-send-notice'
  notice.setAttribute('role', 'status')
  let timer = 0
  let pending = false
  let disposed = false
  let room = location.pathname
  const host = () => document.fullscreenElement || document.body
  const show = (text: string) => {
    notice.textContent = text
    host().appendChild(notice)
    window.clearTimeout(timer)
    timer = window.setTimeout(() => notice.remove(), 3000)
  }
  const close = () => {
    // Removing a focused input synchronously fires blur in Chromium.
    input.removeEventListener('blur', close)
    panel.remove()
    notice.remove()
  }
  const open = (reply?: string) => {
    if (room !== location.pathname) {
      input.value = ''
      room = location.pathname
    }
    if (reply !== undefined) {
      input.value = reply
    }
    host().appendChild(panel)
    input.addEventListener('blur', close)
    input.focus({ preventScroll: true })
    if (reply !== undefined) {
      input.setSelectionRange(0, 0)
      input.scrollLeft = 0
    }
  }
  const send = async (value: string, fromInput = false) => {
    const msg = value.trim()
    if (pending) {
      show('上一条弹幕还在发送，请稍候')
      return
    }
    if (!msg) {
      return
    }
    if (!loggedIn()) {
      show('请先登录 B 站再发弹幕')
      return
    }
    const player = (unsafeWindow as Window & { EmbedPlayer?: { instance?: Player } }).EmbedPlayer
      ?.instance
    if (typeof player?.sendDanmaku !== 'function') {
      show('播放器暂时无法发送弹幕，请稍后再试')
      return
    }
    const path = location.pathname
    pending = true
    input.readOnly = fromInput
    let timeout = 0
    notice.remove()
    try {
      // The room player supplies roomid, rnd, defaults and request signing for /msg/send.
      const request = player.sendDanmaku({ msg })
      document.dispatchEvent(new CustomEvent('be-live-danmaku-send', { detail: msg }))
      const { response } = await Promise.race([
        request,
        new Promise<never>((_, reject) => {
          timeout = window.setTimeout(reject, 12000)
        }),
      ])
      if (disposed || path !== location.pathname) {
        return
      }
      if (response.code !== 0 || response.message === 'f' || response.msg === 'f') {
        show(
          response.message === 'f' || response.msg === 'f'
            ? '弹幕未通过审核'
            : response.message || response.msg || '发送失败',
        )
        return
      }
      if (fromInput && input.value === value) {
        input.value = ''
        close()
      }
    } catch {
      if (!disposed && path === location.pathname) {
        show('未能确认发送结果，请先查看弹幕列表')
      }
    } finally {
      window.clearTimeout(timeout)
      pending = false
      input.readOnly = false
    }
  }
  const onKey = (event: KeyboardEvent) => {
    const { key, target } = event
    if (target === input && (event.isComposing || event.keyCode === 229)) {
      event.stopImmediatePropagation()
      return
    }
    if (event.isComposing || event.keyCode === 229 || event.defaultPrevented) {
      return
    }
    if (target === input && key === 'Escape') {
      event.preventDefault()
      event.stopImmediatePropagation()
      close()
      return
    }
    if (key !== 'Enter' || event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) {
      return
    }
    if (
      target !== input &&
      (!isPlayerFullscreen() ||
        !enabled() ||
        event
          .composedPath()
          .some(
            node =>
              node instanceof HTMLElement &&
              (node.isContentEditable ||
                node.matches(
                  'input, textarea, select, button, a[href], [role="textbox"], [role="button"], [role="dialog"]',
                )),
          ))
    ) {
      return
    }
    event.preventDefault()
    event.stopImmediatePropagation()
    if (event.repeat) {
      return
    }
    if (target !== input) {
      open()
    } else if (room !== location.pathname || !input.value.trim()) {
      close()
    } else {
      send(input.value, true)
    }
  }
  const observer = new MutationObserver(() => {
    if (!isPlayerFullscreen()) {
      close()
    }
  })
  observer.observe(document.body, { attributes: true, attributeFilter: ['class'] })
  window.addEventListener('keydown', onKey, true)
  document.addEventListener('fullscreenchange', close)
  window.addEventListener('pagehide', close)
  return {
    open,
    send,
    dispose() {
      disposed = true
      observer.disconnect()
      window.removeEventListener('keydown', onKey, true)
      document.removeEventListener('fullscreenchange', close)
      window.removeEventListener('pagehide', close)
      window.clearTimeout(timer)
      close()
    },
  }
}
