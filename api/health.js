/**
 * GET /api/health
 *
 * Vercel serverless function -- API availability check.
 * Returns a simple JSON payload so automated monitors and deployment
 * pipelines can verify the function runtime is reachable.
 *
 * This endpoint confirms only that the serverless runtime responded.
 * It does not verify frontend asset delivery, CDN availability, or
 * any third-party service (Unsplash, Google Fonts, etc.).
 */
export default function handler(req, res) {
  // Only allow GET requests.
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    res.setHeader('Content-Type', 'application/json')
    res.setHeader('Cache-Control', 'no-store')
    res.status(405).json({ error: 'Method not allowed' })
    return
  }

  res.setHeader('Content-Type', 'application/json')
  res.setHeader('Cache-Control', 'no-store')

  res.status(200).json({
    status: 'ok',
    service: 'webstudio-api',
    timestamp: new Date().toISOString(),
  })
}
