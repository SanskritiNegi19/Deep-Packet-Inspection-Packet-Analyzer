import { useState } from "react";
import { sampleCapture } from "./sample.js";

const GROUPS = {
  "Social and chat": ["Facebook", "Instagram", "WhatsApp", "Twitter/X", "Telegram", "TikTok", "Discord"],
  Streaming: ["YouTube", "Netflix", "Spotify"],
  "Work and tech": ["Google", "Microsoft", "Apple", "Amazon", "GitHub", "Zoom"],
};
const card = "rounded-xl border border-slate-200 bg-white";
const field = "mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 font-mono text-sm font-normal placeholder:text-slate-400 focus:border-blue-600 focus:outline-2 focus:outline-blue-600/30";
const num = (n) => n.toLocaleString();
const size = (b) => (b < 1024 ? `${b} B` : b < 1048576 ? `${(b / 1024).toFixed(1)} KB` : `${(b / 1048576).toFixed(1)} MB`);

export default function App() {
  const [file, setFile] = useState(null);
  const [apps, setApps] = useState([]);
  const [ips, setIps] = useState("");
  const [domains, setDomains] = useState("");
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);

  const toggle = (a) => setApps((c) => (c.includes(a) ? c.filter((x) => x !== a) : [...c, a]));
  const pick = (f) => {
    if (!f) return;
    setResult(null);
    const ok = f.name.toLowerCase().endsWith(".pcap");
    setFile(ok ? f : null);
    setError(ok ? "" : "Choose a .pcap file. In Wireshark, save as pcap rather than pcapng.");
  };

  async function run() {
    setBusy(true); setError(""); setResult(null);
    const body = new FormData();
    body.append("file", file);
    body.append("block_apps", apps.join(","));
    body.append("block_ips", ips);
    body.append("block_domains", domains);
    try {
      const res = await fetch("/api/analyze", { method: "POST", body });
      const data = await res.json();
      if (!res.ok) throw new Error(typeof data.detail === "string" ? data.detail : "Check the inputs and try again.");
      setResult({ ...data, blockedApps: apps, fileName: file.name });
    } catch (e) {
      setError(e instanceof SyntaxError || e instanceof TypeError ? "Cannot reach the backend. Check that it is running on port 8000." : e.message);
    } finally { setBusy(false); }
  }

  const rules = apps.length + [ips, domains].join(",").split(",").filter((x) => x.trim()).length;

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-900 antialiased lg:grid lg:grid-cols-[340px_1fr]">
      <aside className="flex flex-col border-b border-slate-200 bg-white lg:sticky lg:top-0 lg:h-screen lg:border-r lg:border-b-0">
        <div className="flex items-center gap-3 border-b border-slate-200 px-5 py-4">
          <svg viewBox="0 0 32 32" className="size-9" aria-hidden="true">
            <rect width="32" height="32" rx="8" className="fill-blue-700" />
            <path d="M6 10h20M9 16h14M13 22h6" stroke="white" strokeWidth="2.5" strokeLinecap="round" />
          </svg>
          <div>
            <h1 className="font-semibold leading-tight">Deep Packet Inspection</h1>
            <p className="text-xs text-slate-500">Packet Analyzer</p>
          </div>
        </div>

        <div className="flex-1 space-y-6 overflow-y-auto p-5">
          <div>
            <h2 className="mb-2 text-sm font-semibold">Capture</h2>
            <label
              onDragOver={(e) => { e.preventDefault(); setDrag(true); }}
              onDragLeave={() => setDrag(false)}
              onDrop={(e) => { e.preventDefault(); setDrag(false); if (!busy) pick(e.dataTransfer.files[0]); }}
              className={`block cursor-pointer rounded-lg border border-dashed p-4 text-center focus-within:outline-2 focus-within:outline-blue-600 ${drag ? "border-blue-600 bg-blue-50" : "border-slate-300 bg-slate-50 hover:border-blue-500"}`}>
              <span className="block break-all text-sm font-medium">{file ? file.name : "Drop a .pcap file or browse"}</span>
              <span className="text-xs text-slate-500">{file ? `${size(file.size)}, click to replace` : "Up to 50 MB"}</span>
              <input type="file" accept=".pcap" className="sr-only" disabled={busy} onChange={(e) => pick(e.target.files[0])} />
            </label>
            <button type="button" disabled={busy} onClick={() => pick(sampleCapture())} className="mt-2 text-sm font-medium text-blue-700 hover:underline">Use sample capture</button>
          </div>

          <fieldset>
            <legend className="mb-2 text-sm font-semibold">Block applications</legend>
            {Object.entries(GROUPS).map(([group, list]) => (
              <div key={group} className="mb-3">
                <p className="mb-1.5 text-xs text-slate-500">{group}</p>
                <div className="grid grid-cols-2 gap-1.5">
                  {list.map((a) => (
                    <button type="button" key={a} onClick={() => toggle(a)} aria-pressed={apps.includes(a)}
                      className={`flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-sm ${apps.includes(a) ? "border-red-300 bg-red-50 font-medium text-red-800" : "border-slate-200 hover:border-slate-400"}`}>
                      {a}<span className={`size-2 rounded-full ${apps.includes(a) ? "bg-red-600" : "bg-slate-200"}`} />
                    </button>
                  ))}
                </div>
              </div>
            ))}
          </fieldset>

          <label className="block text-sm font-semibold">Block source IPs
            <input className={field} value={ips} onChange={(e) => setIps(e.target.value)} placeholder="192.168.1.50, 10.0.0.2" />
          </label>
          <label className="block text-sm font-semibold">Block domains
            <input className={field} value={domains} onChange={(e) => setDomains(e.target.value)} placeholder="tiktok.com, facebook" />
          </label>
        </div>

        <div className="border-t border-slate-200 p-5">
          <div className="mb-2 flex justify-between text-sm text-slate-600">
            <span>{rules} {rules === 1 ? "rule" : "rules"} selected</span>
            {rules > 0 && <button onClick={() => { setApps([]); setIps(""); setDomains(""); }} className="text-blue-700 hover:underline">Clear</button>}
          </div>
          <button onClick={run} disabled={!file || busy} className="w-full rounded-lg bg-blue-700 py-2.5 font-semibold text-white hover:bg-blue-800 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500">
            {busy ? "Analyzing…" : "Analyze capture"}
          </button>
        </div>
      </aside>

      <main className="flex min-w-0 flex-col p-5 lg:p-8">
        <div className="mx-auto w-full max-w-5xl flex-1" aria-live="polite" aria-busy={busy}>
          {error && <p role="alert" className="mb-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">{error}</p>}
          {result ? <Report key={result.id} r={result} /> : <Empty busy={busy} />}
        </div>
        <footer className="mt-10 text-center text-sm text-slate-500">Built by Sanskriti Negi, B.Tech CSE</footer>
      </main>
    </div>
  );
}

function Empty({ busy }) {
  const steps = [
    ["Read", "Parse Ethernet, IPv4, TCP and UDP headers from each packet."],
    ["Identify", "Match the TLS server name or HTTP Host header to an application."],
    ["Filter", "Apply your rules and write the allowed packets to a new capture."],
  ];
  return (
    <div className="pt-6 lg:pt-16">
      <h2 className="text-3xl font-semibold tracking-tight">{busy ? "Inspecting packets…" : "Inspect a network capture"}</h2>
      <p className="mt-2 max-w-xl text-slate-600">Add a .pcap file or use the sample, choose what to block, then select Analyze capture.</p>
      <ol className={`${card} mt-8 grid divide-y divide-slate-200 md:grid-cols-3 md:divide-x md:divide-y-0`}>
        {steps.map(([title, text], i) => (
          <li key={title} className="p-5">
            <p className="font-semibold"><span className="mr-2 text-blue-700">{i + 1}</span>{title}</p>
            <p className="mt-1 text-sm text-slate-600">{text}</p>
          </li>
        ))}
      </ol>
    </div>
  );
}

function Report({ r }) {
  const [query, setQuery] = useState("");
  const pct = (n) => (r.total ? (100 * n) / r.total : 0);
  const rows = r.domains.filter((d) => `${d.name} ${d.app}`.toLowerCase().includes(query.toLowerCase()));
  const stats = [
    ["Packets inspected", num(r.total), `${size(r.bytes)} of traffic`, "text-slate-900"],
    ["Forwarded", num(r.forwarded), `${pct(r.forwarded).toFixed(1)}% of packets`, "text-emerald-700"],
    ["Dropped", num(r.dropped), `${pct(r.dropped).toFixed(1)}% of packets`, "text-red-700"],
    ["Domains found", num(r.domains.length), `${num(r.tcp)} TCP, ${num(r.udp)} UDP packets`, "text-slate-900"],
  ];
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="break-all text-2xl font-semibold tracking-tight">{r.fileName}</h2>
          <p className="text-sm text-slate-500">Analysis complete</p>
        </div>
        <a href={`/api/download/${r.id}`} className="rounded-lg bg-slate-900 px-4 py-2 text-sm font-medium text-white hover:bg-slate-700">Download filtered .pcap</a>
      </div>

      <dl className={`${card} grid grid-cols-2 gap-px overflow-hidden bg-slate-200 xl:grid-cols-4`}>
        {stats.map(([label, value, note, color]) => (
          <div key={label} className="bg-white p-5">
            <dt className="text-sm text-slate-600">{label}</dt>
            <dd className={`my-1 text-3xl font-semibold tabular-nums ${color}`}>{value}</dd>
            <dd className="text-xs text-slate-500">{note}</dd>
          </div>
        ))}
      </dl>

      <section className={`${card} p-5`}>
        <h3 className="mb-4 font-semibold">Traffic by application</h3>
        {[...r.apps].sort((a, b) => b.packets - a.packets).map((a) => {
          const blocked = r.blockedApps.includes(a.name);
          return (
            <div key={a.name} className="grid grid-cols-[100px_1fr_50px] items-center gap-3 py-1.5 text-sm sm:grid-cols-[140px_1fr_70px_80px]">
              <span className="font-medium">{a.name}</span>
              <div className="h-2 rounded-full bg-slate-100"><div className={`h-2 rounded-full ${blocked ? "bg-red-600" : "bg-blue-600"}`} style={{ width: `${pct(a.packets)}%` }} /></div>
              <span className="text-right tabular-nums">{num(a.packets)}</span>
              <span className={`hidden text-right text-xs sm:block ${blocked ? "font-medium text-red-700" : "text-slate-400"}`}>{blocked ? "App rule" : `${pct(a.packets).toFixed(1)}%`}</span>
            </div>
          );
        })}
      </section>

      <section className={`${card} overflow-hidden`}>
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <h3 className="font-semibold">Detected domains</h3>
          <input aria-label="Search domains" className={`${field} !mt-0 max-w-64`} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search domains" />
        </div>
        {rows.length === 0 ? <p className="px-5 pb-5 text-sm text-slate-600">{query ? "No domains match your search." : "No domain names found in this capture."}</p> : (
          <div className="max-h-96 overflow-auto">
            <table className="w-full text-left text-sm">
              <thead className="sticky top-0 bg-slate-100 text-slate-600"><tr><th className="px-5 py-2 font-medium">Domain</th><th className="px-5 py-2 font-medium">Application</th></tr></thead>
              <tbody>{rows.map((d) => <tr key={d.name} className="border-t border-slate-100 hover:bg-slate-50"><td className="break-all px-5 py-2.5 font-mono">{d.name}</td><td className="px-5 py-2.5">{d.app}</td></tr>)}</tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
