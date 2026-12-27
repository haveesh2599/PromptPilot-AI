import { options, layouts, hints } from '../src/core.js'
export default async function optimize(req, res) {
  res.setHeader('Cache-Control', 'no-store')
  const fail = (status, error) => res.status(status).json({ error })
  if (req.method !== 'POST') return fail(405, 'Use POST')
  if (!req.headers['content-type']?.startsWith('application/json')) return fail(415, 'Send JSON')
  const data = req.body || {}
  const { prompt, target, category, language, style } = data
  if (typeof prompt !== 'string' || !prompt.trim() || prompt.length > 3000 ||
    Object.entries(options).some(([k, v]) => !v.includes(data[k]))) return fail(400, 'Check prompt and options.')
  const key = process.env.SARVAM_API_KEY?.trim()
  if (!key) return fail(503, 'Sarvam key missing. Set SARVAM_API_KEY and restart or redeploy.')
  const instruction = [
    'Write the exact message the user can paste into another assistant to get the requested work done. Speak as the user.',
    'The first task verb must request the actual deliverable. Do not ask for another prompt unless that is the original task. Do not perform the task yourself.',
    'Keep stated details. Use [placeholders] for missing facts. Never copy these editing rules, model names or style settings into the result.',
    'Example input: Make a study plan.',
    'Example result: Create a study plan for [subject] by [exam date]. I have [hours] per day. Give me a daily schedule with revision time.',
    'Return only the ready-to-use message. Language: '+language+'. '+layouts[target],
    category==='General'?'':hints[category],
    ({Concise:'Be brief.',Balanced:'Use just enough detail to make the request actionable.',Detailed:'Specify deliverables and checks in detail.'})[style]].join('\n')
  try {
    const r = await fetch('https://api.sarvam.ai/v2/chat/completions', {
      method: 'POST', headers: { 'Content-Type': 'application/json', 'api-subscription-key': key },
      signal: AbortSignal.timeout(35000),
      body: JSON.stringify({
        model: 'sarvam-105b-conversations', temperature: 0.3, max_tokens: 3072,
        messages: [{ role: 'system', content: instruction }, { role: 'user', content: prompt.trim() }]
      })
    })
    if (!r.ok) return fail(r.status === 429 ? 429 : 502, ({ 401: 'Check the Sarvam key.', 403: 'Check Sarvam model access.', 402: 'Check Sarvam credits.', 429: 'Sarvam limit reached. Try again later.' })[r.status] || 'Sarvam returned HTTP ' + r.status + '. Please retry.')
    let payload
    try { payload = await r.json() } catch { return fail(502, 'Sarvam returned an invalid response. Please retry.') }
    const choice = Array.isArray(payload?.choices) ? payload.choices[0] : null
    if (!choice || typeof choice !== 'object' || !choice.message || typeof choice.message !== 'object') return fail(502, 'Sarvam returned an invalid response. Please retry.')
    const content = choice.message.content
    if (choice.finish_reason === 'length') return fail(502, 'Sarvam reached its output limit. Try Concise mode.')
    if ( typeof content !== 'string' || !content.trim()) return fail(502, 'Sarvam returned an invalid response with no usable text. Please retry.')
    return res.status(200).json({ result: content.trim() })
  } catch (e) { return fail(502, e.name === 'TimeoutError' ? 'Sarvam timed out. Retry.' : 'Cannot reach Sarvam. Retry.') }
}
