import { useState, useRef, useEffect, useCallback } from 'react'
import { X, ExternalLink, Terminal, Cpu, Zap, GitBranch } from 'lucide-react'

const SIDECAR_DEFAULT = 'http://localhost:9081'
const MCP_DEFAULT     = 'http://localhost:8080/mcp'

interface SbInstance { userId: string; port: number; running: boolean }
interface ChatMsg     { role: 'bot' | 'user' | 'sys'; text: string }

type Tab = 'chat' | 'sandbox' | 'ide' | 'mcp' | 'docker' | 'helm'

const IDE_PATHS: Record<string, string> = {
  vscode: '/code-server/', jupyter: '/jupyter/lab',
  rstudio: '/rstudio', cloudbeaver: '/cloudbeaver',
}

function getPort(user: string): number {
  let h = 0
  for (let i = 0; i < user.length; i++) h = ((h << 5) - h) + user.charCodeAt(i)
  return 8080 + (Math.abs(h) % 20)
}

function RobotSVG({ glowing }: { glowing: boolean }) {
  return (
    <svg viewBox="0 0 68 68" width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
      <line x1="34" y1="5" x2="34" y2="12" stroke={glowing ? '#3fb950' : '#58a6ff'} strokeWidth="2"/>
      <circle cx="34" cy="4" r="3" fill="#f78166"/>
      <rect x="16" y="12" width="36" height="26" rx="7" fill="#1f2937" stroke={glowing ? '#3fb950' : '#58a6ff'} strokeWidth="2"/>
      <circle cx="26" cy="25" r="4" fill={glowing ? '#3fb950' : '#58a6ff'}/>
      <circle cx="42" cy="25" r="4" fill={glowing ? '#3fb950' : '#58a6ff'}/>
      <circle cx="27" cy="25" r="1.5" fill="#0d1117"/>
      <circle cx="43" cy="25" r="1.5" fill="#0d1117"/>
      <path d="M24 33 Q34 38 44 33" stroke={glowing ? '#3fb950' : '#58a6ff'} strokeWidth="1.5" fill="none" strokeLinecap="round"/>
      <rect x="18" y="41" width="32" height="20" rx="5" fill="#161b22" stroke={glowing ? '#3fb950' : '#58a6ff'} strokeWidth="1.5"/>
      <rect x="28" y="46" width="12" height="8" rx="3" fill={glowing ? '#3fb95044' : '#58a6ff44'}/>
      <rect x="31" y="49" width="6" height="2" rx="1" fill={glowing ? '#3fb950' : '#58a6ff'}/>
      <path d="M18 46 L10 50 L10 56" stroke={glowing ? '#3fb950' : '#58a6ff'} strokeWidth="2" fill="none" strokeLinecap="round"/>
      <path d="M50 46 L58 50 L58 56" stroke={glowing ? '#3fb950' : '#58a6ff'} strokeWidth="2" fill="none" strokeLinecap="round"/>
      <path d="M26 61 L24 68" stroke={glowing ? '#3fb950' : '#58a6ff'} strokeWidth="2" fill="none" strokeLinecap="round"/>
      <path d="M42 61 L44 68" stroke={glowing ? '#3fb950' : '#58a6ff'} strokeWidth="2" fill="none" strokeLinecap="round"/>
    </svg>
  )
}

export default function FloatingRobot() {
  const [open, setOpen]               = useState(false)
  const [tab, setTab]                 = useState<Tab>('chat')
  const [msgs, setMsgs]               = useState<ChatMsg[]>([])
  const [input, setInput]             = useState('')
  const [sbUser, setSbUser]           = useState('')
  const [sbInstances, setSbInstances] = useState<SbInstance[]>([])
  const [sbOut, setSbOut]             = useState('Noch keine Ausgabe.')
  const [baseUrl, setBaseUrl]         = useState('http://localhost:8080')
  const [sidecarUrl, setSidecarUrl]   = useState(SIDECAR_DEFAULT)
  const [mcpUrl, setMcpUrl]           = useState(MCP_DEFAULT)
  const [ideOut, setIdeOut]           = useState('Controller-Ausgabe…')
  const [mcpOut, setMcpOut]           = useState('MCP-Ausgabe…')
  const [dockerOut, setDockerOut]     = useState('Ausgabe…')
  const [dockerCmd, setDockerCmd]     = useState('')
  const [gitUrl, setGitUrl]           = useState('')
  const [helmUser, setHelmUser]       = useState('')
  const [helmDomain, setHelmDomain]   = useState('')
  const [helmOut, setHelmOut]         = useState('Helm-Ausgabe…')
  const [badge, setBadge]             = useState(true)
  const [ideStatuses, setIdeStatuses] = useState<Record<string, string>>({})
  const chatRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (chatRef.current) chatRef.current.scrollTop = chatRef.current.scrollHeight
  }, [msgs])

  const botMsg = useCallback((text: string) => {
    setMsgs(p => [...p, { role: 'bot', text }])
  }, [])
  const sysMsg = useCallback((text: string) => {
    setMsgs(p => [...p, { role: 'sys', text }])
  }, [])

  const handleOpen = () => {
    setOpen(o => !o)
    setBadge(false)
    if (msgs.length === 0) {
      setMsgs([{ role: 'bot',
        text: 'Hallo! 👋 Ich bin der **Sandbox Robot**.\n\nVerfügbare Befehle:\n• `start sandbox <user>`\n• `vscode` / `jupyter` / `rstudio` / `cloudbeaver`\n• `docker ps` / `docker images`\n• `git clone <url>`\n• `helm deploy <user>`' }])
    }
  }

  const sendMsg = () => {
    const t = input.trim()
    if (!t) return
    setMsgs(p => [...p, { role: 'user', text: t }])
    setInput('')
    processIntent(t)
  }

  const processIntent = (text: string) => {
    const t = text.toLowerCase()
    if (t.includes('start') && t.includes('sandbox')) {
      const m = text.match(/sandbox\s+([a-z0-9_-]+)/i)
      if (m) { addInstance(m[1]); botMsg(`✓ Sandbox **${m[1]}** gestartet.`) }
      else botMsg('Welcher User? z.B. `start sandbox maxmustermann`')
    } else if (t.includes('vscode') || t.includes('vs code')) {
      window.open(baseUrl + IDE_PATHS.vscode, '_blank')
      botMsg('VS Code geöffnet: `' + baseUrl + '/code-server/`')
    } else if (t.includes('jupyter')) {
      window.open(baseUrl + IDE_PATHS.jupyter, '_blank')
      botMsg('JupyterLab geöffnet.')
    } else if (t.includes('rstudio')) {
      window.open(baseUrl + IDE_PATHS.rstudio, '_blank')
      botMsg('RStudio geöffnet.')
    } else if (t.includes('cloudbeaver') || t.includes('dbeaver')) {
      window.open(baseUrl + IDE_PATHS.cloudbeaver, '_blank')
      botMsg('CloudBeaver geöffnet.')
    } else if (t.startsWith('docker ')) {
      runDocker(text)
    } else if (t.includes('git clone')) {
      const url = text.match(/https?:\/\/\S+/)?.[0]
      if (url) { setGitUrl(url); setTab('docker'); runMcpShell(`git clone ${url}`) }
      else botMsg('URL fehlt.')
    } else if (t.includes('helm') || t.includes('deploy')) {
      setTab('helm')
      botMsg('Helm-Tab geöffnet. User eingeben + Deploy klicken.')
    } else if (t.includes('mcp')) {
      setTab('mcp')
      botMsg('MCP-Tab geöffnet.')
    } else if (t.includes('hilfe') || t.includes('help')) {
      botMsg('**Befehle:**\n• `start sandbox <user>`\n• `vscode` / `jupyter` / `rstudio` / `cloudbeaver`\n• `docker ps` / `docker build ...`\n• `git clone <url>`\n• `helm deploy <user>`\n• `mcp`')
    } else {
      botMsg('Unbekannt. Schreib `hilfe` für alle Befehle.')
    }
  }

  // ── SANDBOX ───────────────────────────────────────────────
  const addInstance = (user: string) => {
    const port = getPort(user)
    if (sbInstances.find(i => i.userId === user)) {
      setSbOut(`✓ Läuft bereits: ${user} → Port ${port}`)
      return
    }
    setSbInstances(p => [...p, { userId: user, port, running: true }])
    setSbOut(
      `✓ Sandbox ${user} gestartet!\n` +
      `  Web-UI:       http://localhost:${port}\n` +
      `  VS Code:      http://localhost:${port}/code-server/\n` +
      `  JupyterLab:   http://localhost:${port}/jupyter/lab\n` +
      `  RStudio:      http://localhost:${port}/rstudio\n` +
      `  CloudBeaver:  http://localhost:${port}/cloudbeaver\n` +
      `  MCP:          http://localhost:${port}/mcp`
    )
    setBaseUrl(`http://localhost:${port}`)
    sysMsg(`✓ Sandbox ${user} → :${port}`)
  }

  // ── SIDECAR ───────────────────────────────────────────────
  const sidecarAction = async (action: string) => {
    setIdeOut(`POST ${sidecarUrl}/control  action=${action}…`)
    try {
      const r = await fetch(`${sidecarUrl}/control`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action }),
      })
      const d = await r.json()
      setIdeOut(JSON.stringify(d, null, 2))
      if (d.services) setIdeStatuses(d.services)
    } catch (e: any) {
      setIdeOut(`Sidecar nicht erreichbar: ${e.message}`)
    }
  }

  // ── MCP ───────────────────────────────────────────────────
  const mcpCall = async (tool: string, args: object) => {
    setMcpOut(`Rufe ${tool} auf…\n${JSON.stringify(args, null, 2)}`)
    try {
      const r = await fetch(`${mcpUrl}/call`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tool, arguments: args }),
      })
      const d = await r.json()
      setMcpOut(JSON.stringify(d, null, 2))
      botMsg(`MCP **${tool}**:\n\`${JSON.stringify(d).substring(0, 120)}…\``)
    } catch (e: any) {
      setMcpOut(`MCP nicht erreichbar: ${e.message}`)
    }
  }

  const runMcpShell = async (cmd: string) => {
    setDockerOut(`$ ${cmd}\n`)
    try {
      const r = await fetch(`${mcpUrl}/call`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tool: 'shell_exec', arguments: { command: cmd, session_id: 'robot' } }),
      })
      const d = await r.json()
      setDockerOut(`$ ${cmd}\n${d?.data?.output || JSON.stringify(d)}`)
    } catch {
      setDockerOut(`$ ${cmd}\n(Offline — MCP nicht erreichbar)\nBefehl: ${cmd}`)
    }
  }

  const runDocker = (cmd: string) => { setDockerCmd(cmd); runMcpShell(cmd) }

  const TABS: { id: Tab; icon: React.ReactNode; label: string }[] = [
    { id: 'chat',    icon: <span>💬</span>,         label: 'Chat' },
    { id: 'sandbox', icon: <span>🐳</span>,         label: 'Sandbox' },
    { id: 'ide',     icon: <Cpu size={10}/>,        label: 'IDEs' },
    { id: 'mcp',     icon: <Zap size={10}/>,        label: 'MCP' },
    { id: 'docker',  icon: <Terminal size={10}/>,   label: 'Docker' },
    { id: 'helm',    icon: <GitBranch size={10}/>,  label: 'Helm' },
  ]

  const mono = 'font-mono text-[10px]'
  const termCls = `bg-slate-900 border border-cyber-border rounded p-2 ${mono} text-cyber-green min-h-[60px] max-h-[120px] overflow-y-auto whitespace-pre-wrap leading-relaxed`
  const inputCls = `flex-1 bg-slate-900 border border-cyber-border text-cyber-cyan ${mono} px-2 py-1.5 rounded outline-none focus:border-cyber-cyan/60 transition-colors`
  const btnGhost = 'px-2 py-1 bg-slate-900 border border-cyber-border text-slate-400 hover:text-cyber-cyan hover:border-cyber-cyan/40 rounded text-[9px] font-mono transition-colors cursor-pointer'
  const btnPri   = 'px-2 py-1 bg-blue-700 hover:bg-blue-600 text-white rounded text-[9px] font-mono transition-colors cursor-pointer'
  const btnGreen = 'px-2 py-1 bg-emerald-800 hover:bg-emerald-700 text-white rounded text-[9px] font-mono transition-colors cursor-pointer'
  const lbl      = 'text-[9px] font-bold text-slate-500 tracking-widest uppercase mb-1'

  return (
    <>
      {/* ── PANEL ───────────────────────────────────────── */}
      <div
        className={`fixed bottom-28 right-6 z-[9998] w-[460px] max-h-[calc(100vh-140px)] flex flex-col
          bg-cyber-card border border-cyber-border rounded-2xl shadow-2xl
          transition-all duration-300 origin-bottom-right overflow-hidden
          ${open ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-90 pointer-events-none'}`}
        style={{ boxShadow: open ? '0 0 40px #58a6ff18, 0 24px 60px #0009' : 'none' }}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-4 py-3 border-b border-cyber-border bg-gradient-to-r from-cyber-card to-bg-slate-900/50 shrink-0">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyber-green animate-pulse" style={{ boxShadow: '0 0 6px #3fb950' }}/>
            <span className="text-[11px] font-bold text-cyber-cyan tracking-wider">SANDBOX ROBOT</span>
            <span className="text-[8px] text-slate-600">· Agent Infrastructure</span>
          </div>
          <button onClick={() => setOpen(false)} className="text-slate-500 hover:text-slate-300 transition-colors">
            <X size={14}/>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex gap-px px-2 pt-2 bg-slate-900 border-b border-cyber-border shrink-0 overflow-x-auto">
          {TABS.map(({ id, icon, label }) => (
            <button key={id} onClick={() => setTab(id)}
              className={`flex items-center gap-1 px-2.5 py-1.5 text-[9px] font-bold tracking-wider border-b-2 rounded-t transition-all
                ${tab === id ? 'border-cyber-cyan text-cyber-cyan' : 'border-transparent text-slate-500 hover:text-slate-300'}`}>
              {icon}{label}
            </button>
          ))}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-hidden">

          {/* ── CHAT ─────────────────────────────────── */}
          {tab === 'chat' && (
            <div className="flex flex-col h-full p-3 gap-2">
              <div ref={chatRef} className="flex-1 overflow-y-auto flex flex-col gap-2 pr-1">
                {msgs.map((m, i) => (
                  <div key={i} className={`text-[10px] leading-relaxed px-3 py-2 rounded-xl max-w-[88%] whitespace-pre-wrap
                    ${m.role === 'user' ? 'bg-blue-700 text-white self-end'
                    : m.role === 'sys'  ? 'bg-slate-900 border border-cyber-green/30 text-cyber-green self-center text-center text-[9px] rounded-full px-3'
                    : 'bg-slate-900 border border-cyber-border text-slate-300 self-start'}
                  `}
                    dangerouslySetInnerHTML={{ __html: m.text
                      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
                      .replace(/`([^`]+)`/g, '<code class="bg-black/40 px-1 rounded text-cyber-cyan">$1</code>')
                      .replace(/\n/g, '<br/>')
                    }}
                  />
                ))}
              </div>
              <div className="flex gap-2 shrink-0">
                <textarea value={input} onChange={e => setInput(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMsg() } }}
                  rows={2} placeholder="Nachricht… (Enter senden)"
                  className={`${inputCls} resize-none`}/>
                <button onClick={sendMsg} className={`${btnPri} px-3`}>↑</button>
              </div>
            </div>
          )}

          {/* ── SANDBOX ──────────────────────────────── */}
          {tab === 'sandbox' && (
            <div className="p-3 flex flex-col gap-3 overflow-y-auto h-full">
              <div><div className={lbl}>Neue Sandbox</div>
                <div className="flex gap-2">
                  <input value={sbUser} onChange={e => setSbUser(e.target.value)}
                    placeholder="User-ID  z.B. maxmustermann" className={inputCls}/>
                  <button onClick={() => { if (sbUser) { addInstance(sbUser); sysMsg(`▶ ${sbUser} gestartet`) } }} className={btnGreen}>▶ Start</button>
                  <button onClick={() => { setSbInstances(p => p.filter(i => i.userId !== sbUser)); setSbOut(`Gestoppt: ${sbUser}`) }} className="px-2 py-1 bg-red-900 hover:bg-red-800 text-white rounded text-[9px] font-mono transition-colors cursor-pointer">⏹</button>
                </div>
                <div className="flex gap-2 mt-1 flex-wrap">
                  <button onClick={() => setSbOut(sbInstances.length ? sbInstances.map(i => `${i.userId.padEnd(18)} :${i.port}  running`).join('\n') : 'Keine Instanzen.')} className={btnGhost}>📋 List</button>
                  <button onClick={() => setSbOut('Gestoppte entfernt.')} className={btnGhost}>🧹 Clean</button>
                  <button onClick={() => { setBaseUrl(`http://localhost:${getPort(sbUser)}`); setSbOut(`BaseURL → http://localhost:${getPort(sbUser)}`) }} className={btnGhost}>🔗 Set URL</button>
                </div>
              </div>
              <div><div className={lbl}>Ausgabe</div><div className={termCls}>{sbOut}</div></div>
              <div><div className={lbl}>Laufende Instanzen ({sbInstances.length})</div>
                <div className="flex flex-col gap-1">
                  {sbInstances.length === 0 && <div className="text-[9px] text-slate-600">Keine.</div>}
                  {sbInstances.map(i => (
                    <div key={i.userId} className="flex items-center justify-between bg-slate-900 border border-cyber-border rounded px-2 py-1.5">
                      <div>
                        <span className="font-mono text-[10px] text-cyber-cyan">{i.userId}</span>
                        <span className="ml-2 text-[8px] bg-cyber-card border border-cyber-border px-1.5 rounded text-slate-500">:{i.port}</span>
                      </div>
                      <div className="flex gap-1">
                        <button onClick={() => window.open(`http://localhost:${i.port}`, '_blank')} className={btnGhost}>🔗</button>
                        <button onClick={() => setSbInstances(p => p.filter(x => x.userId !== i.userId))} className="px-1.5 py-0.5 bg-red-900/50 text-red-400 rounded text-[8px] font-mono cursor-pointer">⏹</button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* ── IDE ──────────────────────────────────── */}
          {tab === 'ide' && (
            <div className="p-3 flex flex-col gap-3 overflow-y-auto h-full">
              <div><div className={lbl}>Sandbox Base URL</div>
                <div className="flex gap-2">
                  <input value={baseUrl} onChange={e => setBaseUrl(e.target.value)} className={inputCls}/>
                  <button onClick={() => setIdeOut(`URL: ${baseUrl}`)} className={btnGhost}>💾</button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                {[
                  { id: 'vscode',      icon: '💻', name: 'VS Code',      port: '8080' },
                  { id: 'jupyter',     icon: '📓', name: 'JupyterLab',   port: '8888' },
                  { id: 'rstudio',     icon: '📊', name: 'RStudio',      port: '8787' },
                  { id: 'cloudbeaver', icon: '🗄️', name: 'CloudBeaver',  port: '8978' },
                ].map(({ id, icon, name, port }) => (
                  <div key={id} className="bg-slate-900 border border-cyber-border rounded-lg p-2.5 relative">
                    <div className={`absolute top-2 right-2 w-2 h-2 rounded-full ${ideStatuses[id] === 'running' ? 'bg-cyber-green' : 'bg-slate-600'}`}
                      style={ideStatuses[id] === 'running' ? { boxShadow: '0 0 5px #3fb950' } : {}}/>
                    <div className="text-xl mb-1">{icon}</div>
                    <div className="text-[10px] font-bold text-slate-200">{name}</div>
                    <div className="text-[8px] text-slate-600 font-mono">:{port}</div>
                    <button onClick={() => window.open(baseUrl + IDE_PATHS[id], '_blank')}
                      className={`${btnPri} w-full mt-2`}>
                      🔗 Öffnen <ExternalLink size={8} className="inline ml-1"/>
                    </button>
                  </div>
                ))}
              </div>
              <div><div className={lbl}>Sidecar Controller</div>
                <div className="flex gap-2 mb-2">
                  <input value={sidecarUrl} onChange={e => setSidecarUrl(e.target.value)} className={inputCls}/>
                </div>
                <div className="flex gap-1 flex-wrap">
                  {['start_vscode','start_jupyter','start_rstudio','start_cloudbeaver','restart_all','status'].map(a => (
                    <button key={a} onClick={() => sidecarAction(a)} className={btnGhost}>{a.replace('start_','▶ ').replace('restart_all','🔄 all').replace('status','❓ status')}</button>
                  ))}
                </div>
                <div className={`${termCls} mt-2`}>{ideOut}</div>
              </div>
            </div>
          )}

          {/* ── MCP ──────────────────────────────────── */}
          {tab === 'mcp' && (
            <div className="p-3 flex flex-col gap-3 overflow-y-auto h-full">
              <div><div className={lbl}>MCP Endpoint</div>
                <div className="flex gap-2">
                  <input value={mcpUrl} onChange={e => setMcpUrl(e.target.value)} className={inputCls}/>
                  <button onClick={() => fetch(mcpUrl).then(r => r.json()).then(d => setMcpOut(JSON.stringify(d,null,2))).catch(e => setMcpOut(e.message))} className={btnGhost}>🔍</button>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {[
                  { tool: 'shell_exec',       args: { command: 'ls -la', session_id: 'default' }, label: 'shell_exec' },
                  { tool: 'browser_navigate',  args: { url: 'https://example.com' },               label: 'browser_navigate' },
                  { tool: 'browser_screenshot',args: {},                                            label: 'browser_screenshot' },
                  { tool: 'file_list',         args: { path: '/home/gem/workspace' },               label: 'file_list' },
                  { tool: 'file_read',         args: { path: '/home/gem/workspace/README.md' },     label: 'file_read' },
                  { tool: 'jupyter_execute',   args: { code: 'print("Hello!")' },                  label: 'jupyter_execute' },
                ].map(({ tool, args, label }) => (
                  <button key={tool} onClick={() => mcpCall(tool, args)}
                    className="bg-slate-900 border border-cyber-border hover:border-cyber-cyan/30 rounded p-2 text-left transition-colors cursor-pointer">
                    <div className="font-mono text-[9px] text-cyber-cyan font-bold">{label}</div>
                  </button>
                ))}
              </div>
              <div><div className={lbl}>Custom</div>
                <div className="flex gap-1">
                  <input id="mcp-tn" placeholder="tool_name" className={`${inputCls} flex-[.4]`}/>
                  <input id="mcp-ta" placeholder='{"cmd":"ls"}' className={`${inputCls} flex-[.6]`}/>
                  <button onClick={() => {
                    const tn = (document.getElementById('mcp-tn') as HTMLInputElement)?.value
                    let ta = {}; try { ta = JSON.parse((document.getElementById('mcp-ta') as HTMLInputElement)?.value || '{}') } catch {}
                    if (tn) mcpCall(tn, ta)
                  }} className={btnPri}>▶</button>
                </div>
              </div>
              <div className={termCls}>{mcpOut}</div>
            </div>
          )}

          {/* ── DOCKER ───────────────────────────────── */}
          {tab === 'docker' && (
            <div className="p-3 flex flex-col gap-3 overflow-y-auto h-full">
              <div><div className={lbl}>Schnell-Befehle</div>
                <div className="flex gap-1 flex-wrap">
                  {['docker ps','docker images','docker run --rm hello-world','git status','git log --oneline -5','docker buildx ls'].map(c => (
                    <button key={c} onClick={() => runDocker(c)} className={btnGhost}>{c.split(' ')[1] || c}</button>
                  ))}
                </div>
              </div>
              <div><div className={lbl}>Custom Befehl</div>
                <div className="flex gap-2">
                  <input value={dockerCmd} onChange={e => setDockerCmd(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') runDocker(dockerCmd) }}
                    placeholder="docker build -t myapp ." className={inputCls}/>
                  <button onClick={() => runDocker(dockerCmd)} className={btnPri}>▶</button>
                </div>
              </div>
              <div className={termCls}>{dockerOut}</div>
              <div><div className={lbl}>Git Clone</div>
                <div className="flex gap-2">
                  <input value={gitUrl} onChange={e => setGitUrl(e.target.value)} placeholder="https://github.com/user/repo.git" className={inputCls}/>
                  <button onClick={() => { if (gitUrl) runMcpShell(`git clone ${gitUrl}`) }} className={btnGreen}>⬇ Clone</button>
                </div>
              </div>
              <div><div className={lbl}>BuildKit Build</div>
                <div className="flex gap-2">
                  <input id="bk-dest" placeholder="registry/image:tag" className={inputCls}/>
                  <button onClick={() => {
                    const d = (document.getElementById('bk-dest') as HTMLInputElement)?.value
                    if (d) runMcpShell(`docker buildx build --push -t ${d} .`)
                  }} className={btnPri}>🔨 Build</button>
                </div>
              </div>
            </div>
          )}

          {/* ── HELM ─────────────────────────────────── */}
          {tab === 'helm' && (
            <div className="p-3 flex flex-col gap-3 overflow-y-auto h-full">
              <div><div className={lbl}>User deployen</div>
                <div className="flex gap-2">
                  <input value={helmUser} onChange={e => setHelmUser(e.target.value)} placeholder="maxmustermann" className={`${inputCls} flex-[.4]`}/>
                  <input value={helmDomain} onChange={e => setHelmDomain(e.target.value)} placeholder="max.sandbox.example.com" className={`${inputCls} flex-[.6]`}/>
                  <button onClick={() => {
                    const u = helmUser; const d = helmDomain || `${u}.sandbox.example.com`
                    setHelmOut(`$ helm upgrade --install sandbox-${u} ./sandbox-per-user\n  --namespace user-${u} --set userId=${u}\n  --set ingress.host=${d}\n\n(Offline-Demo)\nRelease sandbox-${u} deployed → ${d}`)
                  }} className={btnGreen}>🚀</button>
                </div>
              </div>
              <div className={termCls}>{helmOut}</div>

              {[
                { label: 'deploy-sandbox-user.sh', id: 'hc1',
                  code: `#!/bin/bash\nUSER_ID=$1\nNS="user-\${USER_ID}"\nhelm upgrade --install "sandbox-$USER_ID" ./sandbox-per-user \\\n  --namespace $NS --create-namespace \\\n  --set userId=$USER_ID \\\n  --set ingress.host="$USER_ID.sandbox.example.com"` },
                { label: 'SandboxUser CRD', id: 'hc2',
                  code: `apiVersion: agent-infra.example.com/v1alpha1\nkind: SandboxUser\nmetadata:\n  name: maxmustermann\n  namespace: sandboxes\nspec:\n  userId: maxmustermann\n  subdomain: max.sandbox.example.com\n  memory: 6Gi\n  storage: 20Gi` },
                { label: 'PodSecurityStandards', id: 'hc3',
                  code: `kubectl label namespace user-max \\\n  pod-security.kubernetes.io/enforce=baseline \\\n  pod-security.kubernetes.io/audit=restricted --overwrite` },
              ].map(({ label, id, code }) => (
                <div key={id}><div className="flex items-center justify-between mb-1">
                  <span className={lbl}>{label}</span>
                  <button onClick={() => navigator.clipboard?.writeText(code)} className={btnGhost}>📋</button>
                </div>
                <div className="bg-slate-900 border border-cyber-border rounded p-2 font-mono text-[9px] text-blue-300 whitespace-pre overflow-x-auto">{code}</div>
                </div>
              ))}
            </div>
          )}

        </div>
      </div>

      {/* ── ROBOT BUTTON ──────────────────────────── */}
      <button
        onClick={handleOpen}
        aria-label="Sandbox Robot"
        className="fixed bottom-6 right-6 z-[9999] w-16 h-16 rounded-full cursor-pointer outline-none
          transition-all duration-200 hover:scale-110 active:scale-95"
        style={{
          filter: open
            ? 'drop-shadow(0 0 20px #3fb950cc)'
            : 'drop-shadow(0 0 12px #58a6ff88)',
        }}
      >
        {badge && !open && (
          <span className="absolute -top-1 -right-1 z-10 bg-red-500 text-white text-[8px] font-bold rounded-full px-1.5 py-0.5">!</span>
        )}
        <div className="absolute inset-0 rounded-full border-2 animate-ping opacity-20"
          style={{ borderColor: open ? '#3fb950' : '#58a6ff' }}/>
        <RobotSVG glowing={open}/>
      </button>
    </>
  )
}
