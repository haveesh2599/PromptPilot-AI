import React, { useState } from 'react'
import { createRoot } from 'react-dom/client'
import { motion } from 'framer-motion'
import { Navigation, History, Star, Sparkles, Copy, X, ArrowUpRight, Check, SlidersHorizontal, Trash2, AlignLeft, WandSparkles, CircleDashed, Cpu } from 'lucide-react'
import { options, defaults, score, template } from './core.js'
import './style.css'

const examples = [
  ['Portfolio', 'Build me a portfolio website', 'Coding'],
  ['Study plan', 'Teach me Python for my lab exam', 'Learning'],
  ['ಕನ್ನಡ', 'ನನಗೆ ಕ್ರಿಕೆಟ್ ಬಗ್ಗೆ ಒಂದು ಭಾಷಣ ಬರೆದುಕೊಡಿ', 'Writing'],
  ['हिन्दी', 'मुझे मशीन लर्निंग आसान भाषा में समझाओ', 'Learning']
]
const storage = 'promptpilot.history.v1'
function read() {
  try { const a = JSON.parse(localStorage.getItem(storage)); return Array.isArray(a) ? a.filter(x => x?.id && typeof x.prompt === 'string' && typeof x.result === 'string') : [] } catch { return [] }
}
function App() {
  const [form, set] = useState({ ...defaults, prompt: '' })
  const [active, show] = useState(null)
  const [busy, wait] = useState(false)
  const [error, warn] = useState('')
  const [past, save] = useState(read)
  const [panel, open] = useState('')
  const [notice, tell] = useState('')
  const [remember, rememberSet] = useState(true)
  const change = patch => { set({ ...form, ...patch }); show(null); warn(''); tell('') }
  function persist(list) {
    save(list)
    try { localStorage.setItem(storage, JSON.stringify(list)) } catch { tell('Browser storage unavailable. Changes last this session.') }
  }
  function toggle(id) { persist(past.map(x => x.id === id ? { ...x, star: !x.star } : x)) }
  async function run(local = false) {
    if (busy || !form.prompt.trim()) return
    wait(true); warn(''); tell(''); show(null)
    try {
      let result
      if (local) result = template(form)
      else {
        const r = await fetch('/api/optimize', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form), signal: AbortSignal.timeout(42000) })
        let data
        try { data = await r.json() } catch { throw Error('The API returned an invalid response. Try again.') }
        if (!r.ok || typeof data?.result !== 'string' || !data.result.trim()) throw Error(typeof data?.error === 'string' ? data.error : 'The API returned an invalid response. Try again.')
        result = data.result.trim()
      }
      const row = { ...form, result, local, id: Date.now(), star: false }
      show(row)
      if (remember) persist([row, ...past].slice(0, 40))
    } catch (e) { warn((e.name === 'SyntaxError' ? 'API unavailable. Run npm run dev or deploy on Vercel.' : e.message) + ' You can use a local template below.') }
    finally { wait(false) }
  }
  async function copy() {
    try { await navigator.clipboard.writeText(active.result); tell('Copied to clipboard') }
    catch { tell('Select the output text to copy manually.') }
  }
  const before = score(form.prompt), after = active && score(active.result)
  const selected = past.find(x => x.id === active?.id)
  const rows = past.filter(x => panel === 'History' || x.star)
  return <>
    <header><div className="wrap flex items-center justify-between">
      <div className="brand"><span className="logo"><Navigation size={20} fill="currentColor" /></span>PromptPilot <small>AI</small></div>
      <nav>{['History', 'Favourites'].map((p, i) => <button key={p} disabled={busy} aria-label={p} onClick={() => open(p)}>{i ? <Star /> : <History />}<span>{p}</span></button>)}</nav>
    </div></header>
    <main className="wrap">
      <section className="hero">
        <div className="eyebrow"><span /> PROMPT STUDIO</div>
        <h1>Think simple. <em>Prompt smarter.</em></h1>
        <p>Turn a rough idea into a clear prompt for your favourite AI.</p>
      </section>
      <div className="controls">{Object.entries(options).map(([k, values], i) => <label key={k}>{['Target model', 'Category', 'Output language', 'Variation'][i]}
        <select disabled={busy} value={form[k]} onChange={e => change({ [k]: e.target.value })}>{values.map(v => <option key={v}>{v}</option>)}</select></label>)}</div>
      <section className="editors">
        <article>
          <div className="bar"><h2><AlignLeft />Your prompt</h2><button disabled={busy} onClick={() => change({ prompt: '' })}>Clear</button></div>
          <textarea aria-label="Your prompt" placeholder="What do you want AI to do? Try writing in English, Kannada or Hindi…" disabled={busy} maxLength={3000} value={form.prompt} onChange={e => change({ prompt: e.target.value })} onKeyDown={e => { if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') run() }} />
          <div className="examples">{examples.map(([label, prompt, category]) => <button key={label} disabled={busy} onClick={() => change({ prompt, category })}>{label}<ArrowUpRight size={12} /></button>)}</div>
          <div className="bar bottom"><small>{form.prompt.length} / 3000</small><button className="primary" disabled={busy || !form.prompt.trim()} onClick={() => run()}><WandSparkles />{busy ? 'Optimising…' : 'Optimise prompt'}</button></div>
        </article>
        <article className="output">
          <div className="bar"><h2><Sparkles />Optimised prompt</h2><small>{active?.local ? 'Local template' : 'Sarvam AI'}</small></div>
          <div className="result" aria-live="polite">{active ? <motion.div initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }}>{active.result}</motion.div> :
            <div className="empty"><div className={busy ? 'orb spin' : 'orb'}><Sparkles size={29} /></div>
              <strong>{busy ? 'Rewriting with Sarvam…' : error ? 'Couldn’t optimise' : 'Your new prompt will appear here'}</strong>
              <p className={error ? 'error' : ''}>{error || (busy ? 'Keep this tab open.' : 'Enter an idea or choose an example to get started.')}</p></div>}</div>
          <div className="bar bottom"><button title="Uses rules only, without translation" disabled={busy || !form.prompt.trim()} onClick={() => run(true)}><Cpu />Local template</button>
            <div className="flex gap-2">{selected && <button aria-label="Toggle favourite" aria-pressed={selected.star} onClick={() => toggle(selected.id)}><Star fill={selected.star ? 'currentColor' : 'none'} /></button>}
              <button className="outline" disabled={!active} onClick={copy}><Copy /> Copy</button></div></div>
        </article></section>
      <div className="meta"><label><input type="checkbox" checked={remember} disabled={busy} onChange={e => rememberSet(e.target.checked)} /> Save last 40 prompts on this device</label>
        <span role="status">{notice || (active?.local ? 'Local templates use English guidance and skip translation.' : 'Optimise sends your prompt to Sarvam. Omit private data.')}</span></div>
      <article className="quality"><div className="bar"><h2><SlidersHorizontal />Prompt check</h2><b>{before.value}/100 {after && ' → ' + after.value + '/100'}</b></div>
        <div className="checks">{before.items.map(({ label, hint, ok }, i) => {
          const found = after ? after.items[i].ok : ok
          return <div key={label}><strong className={found ? 'positive' : ''}>{found ? <Check /> : <CircleDashed />}{label}</strong>
            <p>{found ? (after && !ok ? 'Added in rewrite' : 'Cue detected') : hint}</p></div>
        })}</div>
        <p>Keyword estimate · 25 points per cue. Language coverage varies. Scores do not measure answer quality.</p></article>
    </main>
    {panel && <div className="shade" onClick={() => open('')} onKeyDown={e => e.key === 'Escape' && open('')}><aside role="dialog" aria-label={panel} onClick={e => e.stopPropagation()}>
      <div className="bar"><h2>{panel}</h2><button autoFocus aria-label="Close" onClick={() => open('')}><X /></button></div>
      {!rows.length && <p>No prompts saved here yet.</p>}
      {rows.map(x => <div className="entry" key={x.id}><button onClick={() => { set(Object.fromEntries([...Object.keys(defaults), 'prompt'].map(k => [k, x[k]]))); show(x); open(''); tell(''); warn('') }}><small>{x.local ? 'Template' : x.target} · {x.style}</small>{x.prompt}</button>
        <button aria-label="Favourite" onClick={() => toggle(x.id)}><Star fill={x.star ? 'currentColor' : 'none'} /></button>
        <button aria-label="Delete" onClick={() => persist(past.filter(y => y.id !== x.id))}><Trash2 /></button></div>)}
    </aside></div>}
  </>
}
createRoot(document.getElementById('root')).render(<App />)
