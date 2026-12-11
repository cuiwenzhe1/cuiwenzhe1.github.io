(() => {
  'use strict'

  const thread = document.querySelector('.guestbook-thread')
  if (!thread || thread.dataset.mounted) return
  thread.dataset.mounted = 'true'
  const status = thread.querySelector('.guestbook-status')
  const mount = thread.querySelector('#guestbook-twikoo')
  const endpoint = new URL(thread.dataset.endpoint)
  const local = ['localhost', '127.0.0.1', '[::1]']
  if (local.includes(endpoint.hostname) && !local.includes(location.hostname)) {
    status.textContent = '留言板暂未开放。'
    return
  }

  async function openGuestbook() {
    // 先确认服务可达，避免网络中断时访客填好留言才发现无法发送。
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ event: 'GET_FUNC_VERSION' }),
      signal: AbortSignal.timeout(12000)
    })
    if (!response.ok || (await response.json()).code !== 0) throw new Error('Twikoo unavailable')
    if (!thread.isConnected) return
    if (!window.twikoo) {
      await new Promise((resolve, reject) => {
        const script = document.createElement('script')
        script.src = thread.dataset.sdk
        script.onload = resolve
        script.onerror = reject
        document.head.appendChild(script)
      })
    }
    if (!thread.isConnected) return
    await window.twikoo.init({
      el: mount, envId: endpoint.href, path: '/comments/', lang: 'zh-CN'
    })
    status.hidden = true
  }

  openGuestbook().catch(() => {
    mount.hidden = true
    status.textContent = '暂时连不上留言服务，请稍后刷新页面。'
  })
})()
