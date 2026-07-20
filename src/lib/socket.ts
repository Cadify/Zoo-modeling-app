import { promiseFactory } from '@src/lib/utils'
import { withAPIBaseURL } from '@src/lib/withBaseURL'

export function Socket<T extends WebSocket>(
  WsClass: new (url: string) => T,
  urlOrPath: string,
  token: string
): Promise<T> {
  const { promise, resolve, reject } = promiseFactory<T>()

  const connectionTarget =
    urlOrPath.includes('ws:') || urlOrPath.includes('wss:')
      ? urlOrPath
      : withAPIBaseURL(urlOrPath)

  const ws = new WsClass(connectionTarget)
  let settled = false

  const settleResolve = (socket: T) => {
    if (settled) return
    settled = true
    clearTimeout(connectionTimeout)
    resolve(socket)
  }

  const settleReject = (error: Error) => {
    if (settled) return
    settled = true
    clearTimeout(connectionTimeout)
    reject(error)
  }

  const connectionTimeout = setTimeout(() => {
    settleReject(
      new Error(`WebSocket connection timeout for ${connectionTarget}`)
    )
    try {
      ws.close()
    } catch {
      // No-op: best-effort cleanup.
    }
  }, 15_000)

  ws.addEventListener('open', () => {
    ws.send(
      JSON.stringify({
        type: 'headers',
        headers: {
          Authorization: 'Bearer ' + token,
        },
      })
    )
    settleResolve(ws)
  })

  ws.addEventListener('error', () => {
    settleReject(
      new Error(`WebSocket failed to connect to ${connectionTarget}`)
    )
  })

  ws.addEventListener('close', (event) => {
    console.log(urlOrPath, 'closed')
    if (!settled) {
      settleReject(
        new Error(
          `WebSocket closed before opening (code=${event.code}, reason=${event.reason || 'none'})`
        )
      )
    }
  })

  return promise
}

export function ZooSocket(path: string, token: string): Promise<WebSocket> {
  return Socket(WebSocket, path, token)
}
