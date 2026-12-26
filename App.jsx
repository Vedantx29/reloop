import { useCallback, useEffect, useState } from 'react'
import { CHECKLIST, FAULTS, LISTINGS, REGISTRY } from './data.js'
import { checkListing, suggest } from './rules.js'
import { createRequest, isShared, listRequests, resetLocal, setStatus } from './store.js'
import { downloadReceipt } from './receipt.js'

const STATUS = {
  requested: 'Waiting for partner',
  accepted: 'Accepted',
  declined: 'Declined',
  handed_over: 'Handed over (mock)',
}
const BLANK = { device_type: 'Phone', age: 2, condition: 'partly', faults: [] }
const newId = () => 'RL-' + crypto.randomUUID().slice(0, 6).toUpperCase()

export default function App() {
  const [role, setRole] = useState('user')
  const [requests, setRequests] = useState([])
  const [error, setError] = useState('')

  const refresh = useCallback(async () => {
    try { setRequests(await listRequests()); setError('') }
    catch (e) { setError(e.message) }
  }, [])

  // Check for changes every 3 seconds, so a second phone sees updates.
  useEffect(() => {
    refresh()
    const timer = setInterval(refresh, 3000)
    return () => clearInterval(timer)
  }, [refresh])

  async function change(id, status) {
    try { await setStatus(id, status); await refresh() }
    catch (e) { setError(e.message) }
  }

  return (
    <main className="mx-auto max-w-xl space-y-4 p-4">
      <header>
        <h1 className="text-3xl font-bold">ReLoop</h1>
        <p>Repair, reuse or recycle your old device, with a record.</p>
        <p className="mt-1 text-sm text-amber-800">
          Prototype with sample businesses. {isShared ? 'Shared database: do not enter personal details.' : 'Saved in this browser only.'}
        </p>
      </header>

      <nav className="flex gap-2">
        {['user', 'partner'].map((r) => (
          <button key={r} className={role === r ? 'btn' : 'btn-light'} onClick={() => setRole(r)}>
            {r === 'user' ? 'I have a device' : 'Partner view'}
          </button>
        ))}
      </nav>

      {error && <p role="alert" className="card text-red-700">Could not reach the database: {error}</p>}
      {role === 'user' && <NewRequest onSent={refresh} />}

      <section className="space-y-3">
        <h2 className="text-xl font-bold">{role === 'user' ? 'Requests' : 'Incoming requests'}</h2>
        {requests.length === 0 && <p>No requests yet.</p>}
        {requests.map((r) => (
          <div key={r.id} className="card space-y-2">
            <p className="font-semibold">{r.id} · {r.device_type} · {r.choice}</p>
            <p>{LISTINGS.find((l) => l.id === r.listing_id)?.name}</p>
            <p>Status: <b>{STATUS[r.status]}</b></p>
            {role === 'partner' && r.status === 'requested' && (
              <div className="flex gap-2">
                <button className="btn" onClick={() => change(r.id, 'accepted')}>Accept</button>
                <button className="btn-light" onClick={() => change(r.id, 'declined')}>Decline</button>
              </div>
            )}
            {role === 'partner' && r.status === 'accepted' && (
              <button className="btn" onClick={() => change(r.id, 'handed_over')}>Mark picked up (mock)</button>
            )}
            {r.status === 'handed_over' && (
              <button className="btn-light" onClick={() => downloadReceipt(r)}>Download receipt</button>
            )}
          </div>
        ))}
        {!isShared && requests.length > 0 && (
          <button className="text-sm underline" onClick={() => { resetLocal(); refresh() }}>Reset demo</button>
        )}
      </section>
    </main>
  )
}

function NewRequest({ onSent }) {
  const [device, setDevice] = useState(BLANK)
  const [choice, setChoice] = useState('')
  const [listingId, setListingId] = useState('')
  const [ticks, setTicks] = useState([])
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)

  const advice = suggest(device)
  const selected = choice || advice.choice
  const ready = listingId && ticks.length === CHECKLIST.length

  // Changing the device or service clears the chosen partner.
  function edit(patch) { setDevice({ ...device, ...patch }); setChoice(''); setListingId(''); setMessage('') }
  const toggle = (list, v) => (list.includes(v) ? list.filter((x) => x !== v) : [...list, v])

  async function send() {
    setBusy(true)
    const id = newId()
    try {
      await createRequest({
        id, device_type: device.device_type, age_years: device.age, condition: device.condition,
        faults: device.faults, choice: selected, listing_id: listingId, checklist_done: true, status: 'requested',
      })
      setDevice(BLANK); setChoice(''); setListingId(''); setTicks([])
      setMessage(`Request ${id} sent.`)
      await onSent()
    } catch (e) { setMessage(`Not sent: ${e.message}`) }
    setBusy(false)
  }

  return (
    <section className="space-y-3">
      <div className="card space-y-2">
        <h2 className="text-xl font-bold">1. Your device</h2>
        <label className="block">Type
          <select className="field" value={device.device_type} onChange={(e) => edit({ device_type: e.target.value })}>
            <option>Phone</option><option>Laptop</option>
          </select>
        </label>
        <label className="block">Age in years
          <input className="field" type="number" min="0" max="30" value={device.age}
            onChange={(e) => edit({ age: Math.min(30, Math.max(0, Math.round(Number(e.target.value)))) })} />
        </label>
        <label className="block">Condition
          <select className="field" value={device.condition} onChange={(e) => edit({ condition: e.target.value })}>
            <option value="working">Working</option>
            <option value="partly">Partly working</option>
            <option value="dead">Not working</option>
          </select>
        </label>
        {FAULTS.map(([v, label]) => (
          <label key={v} className="flex gap-2">
            <input type="checkbox" checked={device.faults.includes(v)} onChange={() => edit({ faults: toggle(device.faults, v) })} />
            {label}
          </label>
        ))}
      </div>

      <div className="card space-y-2">
        <h2 className="text-xl font-bold">2. Choose a path</h2>
        <p>Suggested: <b>{advice.choice}</b>. {advice.reason}</p>
        <div className="flex gap-2">
          {['repair', 'reuse', 'recycle'].map((c) => (
            <button key={c} className={selected === c ? 'btn' : 'btn-light'} onClick={() => { setChoice(c); setListingId('') }}>{c}</button>
          ))}
        </div>
        {LISTINGS.filter((l) => l.service === selected).map((l) => {
          const check = checkListing(l, REGISTRY)
          return (
            <label key={l.id} className={`flex gap-2 rounded-md border p-2 ${check.ok ? '' : 'border-red-300 bg-red-50'}`}>
              <input type="radio" name="listing" disabled={!check.ok} checked={listingId === l.id} onChange={() => setListingId(l.id)} />
              <span><b>{l.name}</b><br />{l.regNo || 'No number'}<br />{check.ok ? 'Accepted: ' : 'Rejected: '}{check.reason}</span>
            </label>
          )
        })}
      </div>

      <div className="card space-y-2">
        <h2 className="text-xl font-bold">3. Protect your data</h2>
        {CHECKLIST.map((item) => (
          <label key={item} className="flex gap-2">
            <input type="checkbox" checked={ticks.includes(item)} onChange={() => setTicks(toggle(ticks, item))} />
            {item}
          </label>
        ))}
        <button className="btn" disabled={!ready || busy} onClick={send}>{busy ? 'Sending…' : 'Request pickup'}</button>
        {message && <p role="status">{message}</p>}
      </div>
    </section>
  )
}
