import { useEffect, useRef, useState } from "react"
import { FiCalendar, FiCornerUpRight, FiPhone, FiPhoneIncoming, FiThumbsDown, FiThumbsUp } from "react-icons/fi"
import api from "../../../api/api"

const endpoint = "/reports/tally-customers/call-summary"

const metrics = [
  { label: "Total calls", icon: FiPhone, tone: "bg-indigo-100 text-indigo-800" },
  { label: "Interested", outcome: "Interested", icon: FiThumbsUp, tone: "bg-emerald-100 text-emerald-800" },
  { label: "Callback Requested", outcome: "Callback Requested", icon: FiPhoneIncoming, tone: "bg-violet-100 text-violet-800" },
  { label: "Follow-up Needed", outcome: "Follow-up Needed", icon: FiCalendar, tone: "bg-amber-100 text-amber-900" },
  { label: "Not Interested", outcome: "Not Interested", icon: FiThumbsDown, tone: "bg-rose-100 text-rose-800" },
  { label: "Convert to Lead", outcome: "Convert to Lead", icon: FiCornerUpRight, tone: "bg-sky-100 text-sky-800" },
]

function countFor(row, outcome) {
  if (!row) return "—"
  return (outcome ? row.outcomes[outcome] ?? 0 : row.total).toLocaleString()
}

const dateFilters = [
  ["today", "Today"],
  ["yesterday", "Yesterday"],
  ["this-week", "This week"],
  ["this-month", "This month"],
  ["month", "Choose a month"],
  ["date", "Choose a date"],
  ["all", "All time"],
]

function CallDetails({ detail, staff, period, date, onClose, onTransferred }) {
  const dialog = useRef(null)
  const [page, setPage] = useState(null)
  const [cursors, setCursors] = useState([null])
  const [destination, setDestination] = useState("")
  const [source, setSource] = useState("")
  const [selected, setSelected] = useState(new Set())
  const [selectAll, setSelectAll] = useState(false)
  const staffNames = new Map(staff.map(member => [member._id, member.name || "Unnamed staff member"]))
  const [saving, setSaving] = useState(false)
  const [loadError, setLoadError] = useState("")
  const [saveError, setSaveError] = useState("")
  const [notice, setNotice] = useState("")
  const [reload, setReload] = useState(0)
  const before = cursors.at(-1)

  useEffect(() => {
    dialog.current.showModal()
  }, [])

  useEffect(() => {
    const controller = new AbortController()
    api.get(`${endpoint}/details`, {
      params: { staffId: source || undefined, outcome: detail.outcome, period, date: date || undefined, before: before || undefined },
      signal: controller.signal,
    }).then(({ data }) => {
      if (controller.signal.aborted) return
      if (!Array.isArray(data?.data)) throw new Error("Invalid call details response.")
      setPage(data)
    }).catch(error => {
      if (!controller.signal.aborted) setLoadError(error.response?.data?.message || "Unable to load call details.")
    })
    return () => controller.abort()
  }, [detail, period, date, before, reload, source])

  async function reassign() {
    setSaving(true)
    setSaveError("")
    setNotice("")
    try {
      const { data } = await api.patch(`${endpoint}/reassign`, {
        fromStaffId: source,
        toStaffId: destination,
        outcome: detail.outcome,
        period,
        date: date || undefined,
        callIds: selectAll ? undefined : [...selected],
      })
      if (!Number.isInteger(data?.reassigned)) throw new Error("Transfer was not confirmed.")
      setNotice(data.reassigned ? `Moved ${data.reassigned} call(s) to ${staffNames.get(destination)}.` : "No matching calls were moved.")
      setSelected(new Set())
      setSelectAll(false)
      changePage([null])
      setReload(value => value + 1)
      onTransferred()
    } catch (error) {
      setSaveError(error.response?.data?.message || "Unable to reassign the calls.")
      onTransferred()
    } finally {
      setSaving(false)
    }
  }

  function changePage(next) {
    setPage(null)
    setLoadError("")
    setSaveError("")
    setCursors(next)
  }

  return (
    <dialog ref={dialog} aria-labelledby="call-details-title"
      onCancel={event => { event.preventDefault(); if (!saving) onClose() }}
      className="m-auto max-h-[85vh] w-[min(96vw,1100px)] max-w-none overflow-auto rounded-xl border border-slate-200 bg-white text-slate-900 shadow-xl backdrop:bg-slate-950/50">
      <header className="flex items-center justify-between gap-4 border-b border-slate-200 px-5 py-4">
        <h2 id="call-details-title" className="font-semibold">{detail.label} · Calls across staff</h2>
        <button type="button" onClick={onClose} disabled={saving} className="rounded-lg border px-3 py-1.5 text-sm disabled:opacity-50">Close</button>
      </header>
      <div className="flex flex-wrap items-end gap-3 border-b border-slate-200 px-5 py-3 text-sm">
        <label className="grid gap-1">Source staff
          <select value={source} disabled={saving} className="rounded-lg border border-slate-300 px-2 py-1.5"
            onChange={event => {
              setSource(event.target.value)
              setDestination("")
              setSelected(new Set())
              setSelectAll(false)
              changePage([null])
            }}>
            <option value="">All staff</option>
            {[...staffNames].map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label className="grid gap-1">Move to
          <select value={destination} disabled={saving || !source} className="rounded-lg border border-slate-300 px-2 py-1.5"
            onChange={event => setDestination(event.target.value)}>
            <option value="">Select staff</option>
            {[...staffNames].filter(([id]) => id !== source).map(([id, name]) => <option key={id} value={id}>{name}</option>)}
          </select>
        </label>
        <label className="flex items-center gap-2 py-2">
          <input type="checkbox" checked={selectAll} disabled={saving || !source}
            onChange={event => { setSelectAll(event.target.checked); setSelected(new Set()) }} />
          Select all matching calls
        </label>
        <button type="button" disabled={saving || !source || !destination || (!selectAll && !selected.size)}
          onClick={reassign} className="rounded-lg bg-indigo-700 px-3 py-2 font-medium text-white disabled:opacity-50">
          {saving ? "Reassigning…" : selectAll ? "Reassign all matches" : `Reassign selected (${selected.size})`}
        </button>
      </div>
      {notice && <p role="status" className="px-5 py-2 text-sm text-emerald-700">{notice}</p>}
      {saveError && <p role="alert" className="px-5 py-2 text-sm text-red-700">{saveError}</p>}
      {loadError ? <p role="alert" className="p-5 text-sm text-red-700">{loadError}</p>
        : !page ? <p role="status" className="p-5 text-sm">Loading call details…</p>
        : !page.data.length ? <p className="p-5 text-sm">No calls match this count.</p>
        : <div className="overflow-x-auto">
          <table className="w-full min-w-[840px] text-left text-sm">
            <thead className="bg-slate-100 text-xs text-slate-700"><tr>
              {["Select", "Customer", "Outcome", "Remarks", "Follow-up (IST)", "Call staff", "Assigned staff"].map(label => (
                <th key={label} scope="col" className="px-4 py-3">{label}</th>
              ))}
            </tr></thead>
            <tbody className="divide-y divide-slate-200">
              {page.data.map(call => (
                <tr key={call._id} className="align-top">
                  <td className="px-4 py-3">
                    <input type="checkbox" aria-label={`Select call for ${call.customerName}`}
                      disabled={saving || selectAll || !source}
                      checked={selectAll || selected.has(call._id)}
                      onChange={event => {
                        const checked = event.target.checked
                        setSelected(current => {
                          const next = new Set(current)
                          if (checked) next.add(call._id)
                          else next.delete(call._id)
                          return next
                        })
                      }} />
                  </td>
                  <td className="px-4 py-3">
                    <div className="font-medium">{call.customerName}</div>
                    <div className="mt-1 text-xs text-slate-700">
                      {call.createdAt ? <>Created <time dateTime={call.createdAt}>{new Date(call.createdAt).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" })}</time> IST</>
                        : "Creation date unavailable"}
                    </div>
                  </td>
                  <td className="px-4 py-3">{call.outcome}</td>
                  <td className="max-w-64 whitespace-pre-wrap break-words px-4 py-3">{call.remarks || "—"}</td>
                  <td className="px-4 py-3">{call.followUpDate ? new Date(call.followUpDate).toLocaleString("en-IN", { timeZone: "Asia/Kolkata" }) : "—"}</td>
                  <td className="px-4 py-3">{staffNames.get(call.staffId) || "Staff unavailable"}</td>
                  <td className="px-4 py-3">{call.assignment ? staffNames.get(call.assignment.staffId) || "Staff unavailable" : "Unassigned"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>}
      {(cursors.length > 1 || page?.nextCursor) && <footer className="flex justify-end gap-4 border-t px-5 py-3 text-sm">
        <button type="button" disabled={saving || cursors.length === 1} onClick={() => changePage(cursors.slice(0, -1))} className="text-indigo-700 disabled:opacity-50">Previous</button>
        <button type="button" disabled={saving || !page?.nextCursor} onClick={() => changePage([...cursors, page.nextCursor])} className="text-indigo-700 disabled:opacity-50">Next</button>
      </footer>}
    </dialog>
  )
}

export default function TallyCallSummary() {
  const [report, setReport] = useState(null)
  const [error, setError] = useState("")
  const [period, setPeriod] = useState("today")
  const [date, setDate] = useState("")
  const [detail, setDetail] = useState(null)
  const [summaryRefresh, setSummaryRefresh] = useState(0)
  const needsDate = period === "month" || period === "date"
  const ready = !needsDate || Boolean(date)

  function updateFilter(nextPeriod, nextDate) {
    setReport(null)
    setError("")
    setPeriod(nextPeriod)
    setDate(nextDate)
  }

  useEffect(() => {
    if (!ready) return
    const controller = new AbortController()
    api.get(endpoint, {
      params: { period, date: needsDate ? date : undefined },
      signal: controller.signal,
    })
      .then(({ data }) => {
        if (controller.signal.aborted) return
        if (!Array.isArray(data?.staff) || !data.totals?.outcomes) throw new Error("Invalid call summary response.")
        setReport(data)
      })
      .catch(err => {
        if (!controller.signal.aborted) setError(err.response?.data?.message || "Unable to load the call summary.")
      })
    return () => controller.abort()
  }, [period, date, needsDate, ready, summaryRefresh])

  return (
    <section className="h-full overflow-y-auto bg-slate-50 p-4 text-slate-900 md:p-6">
      <header className="mb-4 flex flex-wrap items-end justify-between gap-3">
        <h1 className="text-xl font-extrabold tracking-tight text-indigo-950">Customer Call Summary</h1>
        <div className="flex flex-wrap gap-3">
          <label className="grid gap-1 text-xs font-semibold text-slate-700">
            Date filter
            <select value={period} onChange={event => updateFilter(event.target.value, "")}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
              {dateFilters.map(([value, label]) => <option key={value} value={value}>{label}</option>)}
            </select>
          </label>
          {needsDate && (
            <label className="grid gap-1 text-xs font-semibold text-slate-700">
              {period === "month" ? "Month" : "Date"}
              <input type={period} value={date} onChange={event => updateFilter(period, event.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm" />
            </label>
          )}
        </div>
      </header>
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {metrics.map(({ label, outcome, icon: Icon, tone }) => (
          <button key={label} type="button" disabled={!report} onClick={() => setDetail({ label, outcome })}
            className="flex min-w-0 items-center gap-2.5 rounded-xl border border-slate-200 bg-white p-3 text-left shadow-sm hover:border-indigo-300 focus-visible:outline-indigo-600 disabled:opacity-60">
            <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-lg ${tone}`}><Icon aria-hidden="true" /></span>
            <div className="min-w-0">
              <div className="text-xs font-semibold text-slate-600">{label}</div>
              <div className="mt-0.5 text-xl font-bold leading-none tabular-nums">{countFor(report?.totals, outcome)}</div>
            </div>
          </button>
        ))}
      </div>
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm" aria-busy={ready && !report && !error}>
        <h2 className="border-b border-slate-200 px-4 py-3 text-sm font-semibold">Calls by staff</h2>
        {error ? <p role="alert" className="px-4 py-6 text-sm text-red-700">{error}</p>
          : !ready ? <p className="px-4 py-6 text-sm text-slate-600">Select a {period} to see call counts.</p>
          : !report ? <p role="status" className="px-4 py-6 text-sm text-slate-600">Loading call summary…</p>
          : !report.staff.length ? <p className="px-4 py-6 text-sm text-slate-600">No staff accounts found.</p>
          : <div className="min-h-0 flex-1 overflow-auto" tabIndex={0} role="region" aria-label="Staff call counts">
            <table className="w-full min-w-[820px] text-sm">
              <caption className="px-4 py-2 text-left text-xs text-slate-600">
                Assigned Calls shows current customer assignments. Total Calls shows submitted calls for the selected dates.
              </caption>
              <thead className="bg-slate-100 text-xs text-slate-700"><tr>
                <th scope="col" className="px-4 py-3 text-left">Staff member</th>
                <th scope="col" className="px-3 py-3 text-right">Assigned Calls</th>
                {metrics.map(({ label }) => <th key={label} scope="col" className="px-3 py-3 text-right">{label}</th>)}
              </tr></thead>
              <tbody className="divide-y divide-slate-100">
                {report.staff.map(member => <tr key={member._id} className="even:bg-slate-50">
                  <th scope="row" className="px-4 py-2.5 text-left font-medium">{member.name || "Unnamed staff member"}</th>
                  <td className="px-3 py-2.5 text-right tabular-nums">{(member.assignedCount ?? 0).toLocaleString()}</td>
                  {metrics.map(({ label, outcome }) => <td key={label} className="px-3 py-2.5 text-right tabular-nums">{countFor(member, outcome)}</td>)}
                </tr>)}
              </tbody>
            </table>
          </div>}
      </section>
      {detail && <CallDetails detail={detail} staff={report.staff} period={period} date={date} onClose={() => setDetail(null)} onTransferred={() => setSummaryRefresh(value => value + 1)} />}
    </section>
  )
}
