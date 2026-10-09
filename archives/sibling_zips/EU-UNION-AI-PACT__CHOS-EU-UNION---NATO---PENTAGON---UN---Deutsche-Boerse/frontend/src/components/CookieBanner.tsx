import { useState, useEffect } from 'react'
import { Shield, X, ChevronDown, ChevronUp } from 'lucide-react'

export default function CookieBanner() {
  const [visible, setVisible] = useState(false)
  const [expanded, setExpanded] = useState(false)
  const [preferences, setPreferences] = useState({
    essential: true,
    analytics: false,
    marketing: false,
  })

  useEffect(() => {
    const consent = localStorage.getItem('cookieConsent')
    if (!consent) setVisible(true)
  }, [])

  const acceptAll = () => {
    localStorage.setItem('cookieConsent', JSON.stringify({
      essential: true,
      analytics: true,
      marketing: true,
      timestamp: new Date().toISOString()
    }))
    setVisible(false)
  }

  const savePreferences = () => {
    localStorage.setItem('cookieConsent', JSON.stringify({
      ...preferences,
      timestamp: new Date().toISOString()
    }))
    setVisible(false)
  }

  if (!visible) return null

  return (
    <div className="fixed bottom-0 left-0 right-0 z-50 bg-cyber-card border-t border-cyber-border p-4 shadow-[0_-4px_20px_rgba(0,0,0,0.8)]">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-start gap-4">
          <Shield size={24} className="text-cyber-cyan shrink-0 mt-1" />
          <div className="flex-1">
            <h3 className="text-sm font-bold text-cyber-cyan mb-1">DSGVO / GDPR Cookie Consent</h3>
            <p className="text-xs text-slate-400 mb-3">
              Wir verwenden Cookies und ähnliche Technologien, um Ihre Erfahrung zu verbessern, 
              Sicherheit zu gewährleisten und unsere Dienste zu analysieren. 
              Dies ist das HCOS Portal (Hnoss Systemic Cosmic Operating System).
            </p>
            
            {expanded && (
              <div className="mb-4 space-y-2 bg-cyber-bg/50 rounded p-3 border border-cyber-border/50">
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-cyber-green">Essential (Required)</div>
                    <div className="text-[10px] text-slate-500">System functionality, security, authentication</div>
                  </div>
                  <input type="checkbox" checked disabled className="accent-cyber-cyan" />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-cyber-cyan">Analytics</div>
                    <div className="text-[10px] text-slate-500">Usage statistics, performance monitoring</div>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={preferences.analytics}
                    onChange={(e) => setPreferences(p => ({ ...p, analytics: e.target.checked }))}
                    className="accent-cyber-cyan cursor-pointer"
                  />
                </div>
                <div className="flex items-center justify-between">
                  <div>
                    <div className="text-xs font-bold text-cyber-magenta">Marketing</div>
                    <div className="text-[10px] text-slate-500">Personalized content, third-party integrations</div>
                  </div>
                  <input 
                    type="checkbox" 
                    checked={preferences.marketing}
                    onChange={(e) => setPreferences(p => ({ ...p, marketing: e.target.checked }))}
                    className="accent-cyber-cyan cursor-pointer"
                  />
                </div>
              </div>
            )}

            <div className="flex items-center gap-2 flex-wrap">
              <button 
                onClick={acceptAll}
                className="cyber-button text-xs py-2 px-4 bg-cyber-cyan/20 hover:bg-cyber-cyan/30"
              >
                Accept All
              </button>
              <button 
                onClick={expanded ? savePreferences : () => setExpanded(true)}
                className="cyber-button text-xs py-2 px-4"
              >
                {expanded ? 'Save Preferences' : 'Customize'}
              </button>
              <button 
                onClick={() => setExpanded(!expanded)}
                className="text-[10px] text-slate-500 hover:text-cyber-cyan flex items-center gap-1 ml-2"
              >
                {expanded ? <><ChevronUp size={12} /> Less</> : <><ChevronDown size={12} /> More info</>}
              </button>
              <span className="text-[10px] text-slate-600 ml-auto">
                HCOS v2.026 • DSGVO Compliant
              </span>
            </div>
          </div>
          <button 
            onClick={() => setVisible(false)}
            className="text-slate-500 hover:text-cyber-red transition-colors"
          >
            <X size={18} />
          </button>
        </div>
      </div>
    </div>
  )
}
