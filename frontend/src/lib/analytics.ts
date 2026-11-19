const ANALYTICS_ENDPOINT = '/api/v1/analytics/track'

export function trackEvent(eventName: string, properties?: Record<string, any>): void {
  try {
    const payload = {
      event: eventName,
      properties: properties ?? {},
      timestamp: new Date().toISOString(),
      url: window.location.href,
      userAgent: navigator.userAgent,
    }

    fetch(ANALYTICS_ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
      keepalive: true,
    })
  } catch {
    // silent failure
  }
}
