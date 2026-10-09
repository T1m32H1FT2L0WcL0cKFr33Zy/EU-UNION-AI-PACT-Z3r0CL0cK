import { useState, useEffect } from 'react'
import { Shield, User, Mail, Calendar, AlertTriangle, CheckCircle, X, Eye, EyeOff, Scroll, Users, Clock } from 'lucide-react'

interface Props {
  onLogin: (userData: { name: string; email: string; nickname: string; age: number }) => void
}

const FORBIDDEN_WORDS = [
  'sex', 'porn', 'xxx', 'adult', 'nsfw', 'nude', 'naked', 'fuck', 'shit', 'ass', 'bitch',
  'hitler', 'nazi', 'kkk', 'isis', 'terror', 'kill', 'death', 'murder', 'rape', 'abuse',
  'child', 'kid', 'minor', 'underage', 'cp', 'illegal', 'drug', 'cocaine', 'heroin'
]

const WAITLIST_KEY = 'hcos_waitlist'
const LOGIN_LOG_KEY = 'hcos_login_log'

export default function LoginScreen({ onLogin }: Props) {
  const [step, setStep] = useState<'welcome' | 'tos' | 'register' | 'waitlist' | 'success'>('welcome')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    nickname: '',
    age: '',
    acceptTos: false,
    acceptAge: false,
    acceptHumanRights: false,
    acceptNoIllegal: false
  })
  const [showPassword, setShowPassword] = useState(false)
  const [errors, setErrors] = useState<string[]>([])
  const [waitlist, setWaitlist] = useState<any[]>([])
  const [myLoginLog, setMyLoginLog] = useState<any[]>([])
  const [currentUser, setCurrentUser] = useState<string>('')

  useEffect(() => {
    const saved = localStorage.getItem(WAITLIST_KEY)
    if (saved) setWaitlist(JSON.parse(saved))
    const savedLog = localStorage.getItem(LOGIN_LOG_KEY)
    if (savedLog) setMyLoginLog(JSON.parse(savedLog))
  }, [])

  const validateNickname = (nick: string): boolean => {
    const lower = nick.toLowerCase()
    return !FORBIDDEN_WORDS.some(word => lower.includes(word))
  }

  const handleRegister = () => {
    const errs: string[] = []
    
    if (!formData.name.trim()) errs.push('Name ist erforderlich')
    if (!formData.email.includes('@')) errs.push('Gültige E-Mail erforderlich')
    if (!formData.nickname.trim()) errs.push('Nickname ist erforderlich')
    if (!validateNickname(formData.nickname)) {
      errs.push('Nickname enthält verbotene Wörter (Obszönitäten, Gewalt, Illegalität)')
      errs.push('STRIKTE VERBOTENE THEMEN: Pornografie, Gewalt, Kinder, Drogen, Hass')
    }
    if (!formData.age || parseInt(formData.age) < 18) errs.push('FSK 18+: Mindestalter 18 Jahre')
    if (!formData.acceptTos) errs.push('Einverständniserklärung erforderlich')
    if (!formData.acceptAge) errs.push('Altersbestätigung erforderlich')
    if (!formData.acceptHumanRights) errs.push('Menschenrechte müssen anerkannt werden')
    if (!formData.acceptNoIllegal) errs.push('Verpflichtung zu legaler Nutzung erforderlich')
    
    if (errs.length > 0) {
      setErrors(errs)
      return
    }

    // Add to waitlist
    const newEntry = {
      id: `WL-${Date.now()}`,
      nickname: formData.nickname,
      name: formData.name,
      email: formData.email,
      age: parseInt(formData.age),
      timestamp: new Date().toISOString(),
      status: 'pending',
      approved: false
    }
    
    const updated = [...waitlist, newEntry]
    setWaitlist(updated)
    localStorage.setItem(WAITLIST_KEY, JSON.stringify(updated))
    
    setStep('success')
  }

  const handleApprove = (id: string) => {
    const updated = waitlist.map(w => w.id === id ? { ...w, approved: true, status: 'approved' } : w)
    setWaitlist(updated)
    localStorage.setItem(WAITLIST_KEY, JSON.stringify(updated))
    
    // Auto-login for demo
    const user = updated.find(w => w.id === id)
    if (user) {
      onLogin({ name: user.name, email: user.email, nickname: user.nickname, age: user.age })
    }
  }

  const renderWelcome = () => (
    <div className="text-center space-y-6 animate-fade-up">
      {/* Vatican-inspired Header */}
      <div className="relative">
        <div className="absolute -top-20 left-1/2 -translate-x-1/2 w-32 h-32 opacity-20">
          <img 
            src="/assets/vatican-bg.jpg" 
            alt="" 
            className="w-full h-full object-cover rounded-full blur-sm"
          />
        </div>
        <h1 className="text-3xl font-bold text-cyber-cyan tracking-wider relative z-10">
          HCOS PORTAL
        </h1>
        <p className="text-sm text-slate-400 mt-2 font-mono tracking-widest">
          HUMAN-COSMIC OPERATING SYSTEM
        </p>
        <p className="text-xs text-cyber-magenta/60 mt-1 italic">
          „Gott wir Lieben dich, im Kollektiven Ganzen"
        </p>
      </div>

      <div className="cyber-card p-6 max-w-md mx-auto">
        <div className="flex items-center gap-3 mb-4 text-cyber-green">
          <Shield size={24} />
          <span className="font-bold tracking-wider">GESCHÜTZTER BEREICH</span>
        </div>
        
        <div className="space-y-2 text-sm text-slate-300 text-left">
          <p>• FSK 18+ Altersbeschränkung</p>
          <p>• Strikte Einverständniserklärung</p>
          <p>• Menschenrechte & Völkerschutz</p>
          <p>• Keine illegalen Inhalte</p>
          <p>• Keine Obszönitäten oder Hass</p>
        </div>

        <button 
          onClick={() => setStep('tos')}
          className="w-full mt-6 cyber-button py-3 bg-cyber-cyan/20 hover:bg-cyber-cyan/30"
        >
          ZUM PORTAL ZUGANG
        </button>

        {/* Demo Login für Testzwecke */}
        <div className="mt-4 pt-4 border-t border-cyber-border/50">
          <p className="text-[10px] text-slate-500 mb-2">ODER</p>
          <button 
            onClick={() => onLogin({ 
              name: 'Demo User', 
              email: 'demo@hcos.system', 
              nickname: 'DemoKnight_2026', 
              age: 25 
            })}
            className="w-full cyber-button py-2 bg-cyber-green/10 hover:bg-cyber-green/20 text-cyber-green text-xs"
          >
            ⚡ DEMO-ZUGANG (Sofort)
          </button>
          <p className="text-[9px] text-slate-600 mt-2">
            Überspringt Registrierung für Testzwecke
          </p>
        </div>
      </div>

      <p className="text-[10px] text-slate-600 max-w-md mx-auto">
        Vatican - Schirmherr • ShineHealthCare • Kollektives Ganzen
      </p>
    </div>
  )

  const renderTos = () => (
    <div className="max-w-2xl mx-auto animate-fade-up">
      <div className="flex items-center gap-2 mb-4">
        <Scroll size={20} className="text-cyber-cyan" />
        <h2 className="text-xl font-bold text-cyber-cyan">EINVERSTÄNDNISERKLÄRUNG</h2>
      </div>

      <div className="cyber-card p-6 space-y-4 max-h-[60vh] overflow-y-auto">
        <div className="border-l-2 border-cyber-magenta pl-4 py-2 bg-cyber-magenta/5">
          <h3 className="text-sm font-bold text-cyber-magenta flex items-center gap-2">
            <AlertTriangle size={16} />
            STRENG VERBOTEN - AUTOMATISCHE EXKLUSION
          </h3>
          <ul className="text-xs text-slate-300 mt-2 space-y-1">
            <li>• Pornografische Inhalte jeglicher Art</li>
            <li>• Gewaltverherrlichung & Terrorismus</li>
            <li>• Kinder- & Jugendgefährdung</li>
            <li>• Drogenhandel & -konsum</li>
            <li>• Hassrede & Diskriminierung</li>
            <li>• Obszöne oder anstößige Nicknames</li>
            <li>• Illegale Aktivitäten aller Art</li>
          </ul>
        </div>

        <div className="border-l-2 border-cyber-green pl-4 py-2 bg-cyber-green/5">
          <h3 className="text-sm font-bold text-cyber-green">MENSCHENRECHTE & GRUNDSÄTZE</h3>
          <p className="text-xs text-slate-300 mt-2">
            Ich bekenne mich zu den universellen Menschenrechten, der Allgemeinen 
            Erklärung der Menschenrechte und dem Schutz des kollektiven Ganzen. 
            Jede Verletzung dieser Grundsätze führt zum sofortigen Ausschluss.
          </p>
        </div>

        <div className="border-l-2 border-cyber-orange pl-4 py-2 bg-cyber-orange/5">
          <h3 className="text-sm font-bold text-cyber-orange">RECHTLICHE KONSEQUENZEN</h3>
          <p className="text-xs text-slate-300 mt-2">
            Bei Verstoß gegen diese Bestimmungen behält sich das System vor, 
            alle Daten an zuständige Behörden (INTERPOL, BKA, LKA) weiterzuleiten. 
            Verstöße gegen die Einverständniserklärung können strafrechtlich verfolgt werden.
          </p>
          <p className="text-xs text-cyber-red mt-2 font-bold">
            Bei Zuwiderhandlung: Ausschluss + Meldung an Behörden
          </p>
        </div>

        <div className="border-l-2 border-cyber-cyan pl-4 py-2 bg-cyber-cyan/5">
          <h3 className="text-sm font-bold text-cyber-cyan">DATENSCHUTZ (DSGVO)</h3>
          <p className="text-xs text-slate-300 mt-2">
            Alle personenbezogenen Daten werden gemäß DSGVO verarbeitet. 
            Das Recht auf Löschung ist eingeschränkt bei Verdacht auf Straftaten.
          </p>
        </div>
      </div>

      <div className="flex gap-3 mt-4">
        <button 
          onClick={() => setStep('welcome')}
          className="cyber-button flex-1 py-3"
        >
          ZURÜCK
        </button>
        <button 
          onClick={() => setStep('register')}
          className="cyber-button flex-1 py-3 bg-cyber-green/20 hover:bg-cyber-green/30"
        >
          AKZEPTIEREN & WEITER
        </button>
      </div>
    </div>
  )

  const renderRegister = () => (
    <div className="max-w-md mx-auto animate-fade-up">
      <div className="flex items-center gap-2 mb-4">
        <User size={20} className="text-cyber-cyan" />
        <h2 className="text-xl font-bold text-cyber-cyan">REGISTRIERUNG</h2>
      </div>

      {errors.length > 0 && (
        <div className="mb-4 p-3 bg-cyber-red/10 border border-cyber-red/30 rounded">
          {errors.map((err, i) => (
            <p key={i} className="text-xs text-cyber-red flex items-center gap-1">
              <AlertTriangle size={12} /> {err}
            </p>
          ))}
        </div>
      )}

      <div className="cyber-card p-6 space-y-4">
        <div>
          <label className="text-[10px] text-slate-500 font-mono uppercase">Vollständiger Name *</label>
          <input
            type="text"
            value={formData.name}
            onChange={e => setFormData(d => ({ ...d, name: e.target.value }))}
            className="w-full bg-cyber-bg border border-cyber-border rounded py-2 px-3 text-sm text-slate-200 focus:border-cyber-cyan focus:outline-none"
            placeholder="Max Mustermann"
          />
        </div>

        <div>
          <label className="text-[10px] text-slate-500 font-mono uppercase">E-Mail *</label>
          <input
            type="email"
            value={formData.email}
            onChange={e => setFormData(d => ({ ...d, email: e.target.value }))}
            className="w-full bg-cyber-bg border border-cyber-border rounded py-2 px-3 text-sm text-slate-200 focus:border-cyber-cyan focus:outline-none"
            placeholder="user@example.com"
          />
        </div>

        <div>
          <label className="text-[10px] text-slate-500 font-mono uppercase">
            Nickname (öffentlich) *
            <span className="text-cyber-red ml-1">- Keine Obszönitäten!</span>
          </label>
          <input
            type="text"
            value={formData.nickname}
            onChange={e => setFormData(d => ({ ...d, nickname: e.target.value }))}
            className="w-full bg-cyber-bg border border-cyber-border rounded py-2 px-3 text-sm text-slate-200 focus:border-cyber-cyan focus:outline-none"
            placeholder="CyberUser_2026"
          />
          <p className="text-[9px] text-slate-500 mt-1">
            Verboten: Porno, Gewalt, Hass, Drogen, Kinderbezug
          </p>
        </div>

        <div>
          <label className="text-[10px] text-slate-500 font-mono uppercase">
            Alter * 
            <span className="text-cyber-red">(FSK 18+)</span>
          </label>
          <input
            type="number"
            min="18"
            max="120"
            value={formData.age}
            onChange={e => setFormData(d => ({ ...d, age: e.target.value }))}
            className="w-full bg-cyber-bg border border-cyber-border rounded py-2 px-3 text-sm text-slate-200 focus:border-cyber-cyan focus:outline-none"
            placeholder="18"
          />
        </div>

        <div className="space-y-2 pt-2 border-t border-cyber-border">
          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.acceptAge}
              onChange={e => setFormData(d => ({ ...d, acceptAge: e.target.checked }))}
              className="mt-0.5 accent-cyber-cyan"
            />
            <span className="text-xs text-slate-300">
              Ich bestätige, dass ich <strong className="text-cyber-cyan">mindestens 18 Jahre alt</strong> bin (FSK 18)
            </span>
          </label>

          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.acceptTos}
              onChange={e => setFormData(d => ({ ...d, acceptTos: e.target.checked }))}
              className="mt-0.5 accent-cyber-cyan"
            />
            <span className="text-xs text-slate-300">
              Ich akzeptiere die <strong className="text-cyber-magenta">Einverständniserklärung</strong> und die Konsequenzen bei Verstoß
            </span>
          </label>

          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.acceptHumanRights}
              onChange={e => setFormData(d => ({ ...d, acceptHumanRights: e.target.checked }))}
              className="mt-0.5 accent-cyber-cyan"
            />
            <span className="text-xs text-slate-300">
              Ich bekenne mich zu den <strong className="text-cyber-green">Menschenrechten</strong> und dem Völkerschutz
            </span>
          </label>

          <label className="flex items-start gap-2 cursor-pointer">
            <input
              type="checkbox"
              checked={formData.acceptNoIllegal}
              onChange={e => setFormData(d => ({ ...d, acceptNoIllegal: e.target.checked }))}
              className="mt-0.5 accent-cyber-cyan"
            />
            <span className="text-xs text-slate-300">
              Ich verpflichte mich zu <strong className="text-cyber-orange">ausschließlich legaler Nutzung</strong>. 
              Bei Verstoß: Ausschluss + Meldung an Behörden
            </span>
          </label>
        </div>

        <button 
          onClick={handleRegister}
          className="w-full cyber-button py-3 bg-cyber-cyan/20 hover:bg-cyber-cyan/30 font-bold"
        >
          REGISTRIERUNG ABSCHLIESSEN
        </button>
      </div>
    </div>
  )

  const renderSuccess = () => (
    <div className="text-center space-y-6 animate-fade-up max-w-md mx-auto">
      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-cyber-green/20 border border-cyber-green/40">
        <CheckCircle size={32} className="text-cyber-green" />
      </div>
      
      <h2 className="text-xl font-bold text-cyber-green">ANMELDUNG ERFOLGREICH</h2>
      
      <div className="cyber-card p-4 text-left space-y-2">
        <p className="text-xs text-slate-300">
          <strong>Request ID:</strong> <span className="font-mono text-cyber-cyan">WL-{Date.now()}</span>
        </p>
        <p className="text-xs text-slate-300">
          <strong>Nickname:</strong> <span className="text-cyber-cyan">{formData.nickname}</span>
        </p>
        <p className="text-xs text-slate-500">
          Dein Account wurde zur Warteliste hinzugefügt. Nach Prüfung erhältst du Zugang.
        </p>
      </div>

      <button 
        onClick={() => setStep('waitlist')}
        className="cyber-button py-3 px-6"
      >
        WARTELISTE & LOG ANSEHEN
      </button>
    </div>
  )

  const renderWaitlist = () => (
    <div className="max-w-4xl mx-auto animate-fade-up">
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Users size={20} className="text-cyber-cyan" />
          <h2 className="text-xl font-bold text-cyber-cyan">WARTELISTE & SYSTEM LOG</h2>
        </div>
        <button onClick={() => setStep('welcome')} className="text-slate-500 hover:text-cyber-cyan">
          <X size={20} />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        {/* Public Waitlist */}
        <div className="cyber-card p-4">
          <h3 className="text-sm font-bold text-cyber-cyan mb-3 flex items-center gap-2">
            <Users size={14} />
            ÖFFENTLICHE WARTELISTE
            <span className="text-[10px] text-slate-500 font-normal">(Nicknames only)</span>
          </h3>
          <div className="space-y-2 max-h-[50vh] overflow-y-auto">
            {waitlist.length === 0 ? (
              <p className="text-xs text-slate-500 text-center py-4">Noch keine Einträge</p>
            ) : (
              waitlist.map((entry, idx) => (
                <div key={entry.id} className="flex items-center justify-between p-2 bg-cyber-bg rounded border border-cyber-border/50">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-slate-500 font-mono">#{idx + 1}</span>
                    <span className={`text-sm ${entry.approved ? 'text-cyber-green' : 'text-cyber-cyan'}`}>
                      {entry.nickname}
                    </span>
                  </div>
                  <span className={`text-[10px] px-2 py-0.5 rounded ${
                    entry.approved 
                      ? 'bg-cyber-green/20 text-cyber-green' 
                      : 'bg-cyber-orange/20 text-cyber-orange'
                  }`}>
                    {entry.approved ? 'APPROVED' : 'PENDING'}
                  </span>
                </div>
              ))
            )}
          </div>
          
          {/* Demo approval buttons */}
          {waitlist.filter(w => !w.approved).length > 0 && (
            <div className="mt-4 pt-3 border-t border-cyber-border">
              <p className="text-[10px] text-slate-500 mb-2">Demo: Genehmigen (Admin Funktion)</p>
              <div className="flex flex-wrap gap-2">
                {waitlist.filter(w => !w.approved).slice(0, 3).map(w => (
                  <button
                    key={w.id}
                    onClick={() => handleApprove(w.id)}
                    className="text-[10px] cyber-button py-1 px-2 bg-cyber-green/20"
                  >
                    ✓ {w.nickname}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Personal Log */}
        <div className="cyber-card p-4">
          <h3 className="text-sm font-bold text-cyber-magenta mb-3 flex items-center gap-2">
            <Clock size={14} />
            DEIN PERSÖNLICHES LOG
            <span className="text-[10px] text-slate-500 font-normal">(Nur du siehst dies)</span>
          </h3>
          
          {myLoginLog.length === 0 ? (
            <div className="text-center py-8">
              <p className="text-xs text-slate-500">Noch keine Login-Versuche</p>
              <p className="text-[10px] text-slate-600 mt-2">
                Nach erfolgreicher Anmeldung erscheinen hier deine Sessions
              </p>
            </div>
          ) : (
            <div className="space-y-2 max-h-[50vh] overflow-y-auto">
              {myLoginLog.map((log, idx) => (
                <div key={idx} className="p-2 bg-cyber-bg rounded border border-cyber-border/50 text-xs">
                  <div className="flex justify-between text-[10px] text-slate-500">
                    <span>{new Date(log.timestamp).toLocaleDateString()}</span>
                    <span className={log.success ? 'text-cyber-green' : 'text-cyber-red'}>
                      {log.success ? 'SUCCESS' : 'FAILED'}
                    </span>
                  </div>
                  <div className="text-cyber-cyan font-mono mt-1">{log.ip || '127.0.0.1'}</div>
                </div>
              ))}
            </div>
          )}

          <div className="mt-4 pt-3 border-t border-cyber-border">
            <p className="text-[10px] text-slate-500">
              <strong className="text-cyber-magenta">Hinweis:</strong> Jeder Benutzer sieht nur sein eigenes Log. 
              Dies dient der Datensicherheit und Privatsphäre.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-6 text-center">
        <p className="text-[10px] text-slate-600 max-w-lg mx-auto">
          <strong className="text-cyber-magenta">Sicherheitshinweis:</strong> Bei Verdacht auf Verstoß gegen die 
          Nutzungsbedingungen (Pornografie, Gewalt, Illegalität) wird der Account sofort gesperrt und 
          die Daten werden zur weiteren Prüfung aufbewahrt.
        </p>
      </div>
    </div>
  )

  return (
    <div className="fixed inset-0 z-50 bg-cyber-bg flex items-center justify-center p-4 overflow-y-auto">
      {/* Background Images */}
      <div className="fixed inset-0 pointer-events-none opacity-10">
        <div className="absolute top-10 left-10 w-64 h-64 rounded-full bg-cyber-cyan blur-3xl" />
        <div className="absolute bottom-10 right-10 w-64 h-64 rounded-full bg-cyber-magenta blur-3xl" />
      </div>

      <div className="relative z-10 w-full max-w-4xl">
        {step === 'welcome' && renderWelcome()}
        {step === 'tos' && renderTos()}
        {step === 'register' && renderRegister()}
        {step === 'waitlist' && renderWaitlist()}
        {step === 'success' && renderSuccess()}
      </div>
    </div>
  )
}
