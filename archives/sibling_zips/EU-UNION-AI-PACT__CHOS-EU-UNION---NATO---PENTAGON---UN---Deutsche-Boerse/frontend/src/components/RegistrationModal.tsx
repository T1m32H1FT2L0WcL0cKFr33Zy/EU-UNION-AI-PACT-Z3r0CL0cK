import { useState } from 'react'
import { X, User, Mail, Key, CheckCircle, Globe, Server } from 'lucide-react'

interface Props {
  isOpen: boolean
  onClose: () => void
}

export default function RegistrationModal({ isOpen, onClose }: Props) {
  const [step, setStep] = useState<'form' | 'success'>('form')
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    organization: '',
    useCase: '',
  })
  const [loading, setLoading] = useState(false)

  if (!isOpen) return null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    
    // Simulate API call
    await new Promise(r => setTimeout(r, 1500))
    
    // Store registration request
    const registrations = JSON.parse(localStorage.getItem('hcosRegistrations') || '[]')
    registrations.push({
      ...formData,
      id: `REQ-${Date.now()}`,
      timestamp: new Date().toISOString(),
      status: 'pending'
    })
    localStorage.setItem('hcosRegistrations', JSON.stringify(registrations))
    
    setLoading(false)
    setStep('success')
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
      <div className="cyber-card w-full max-w-md rounded-lg overflow-hidden neon-border animate-fade-up">
        {/* Header */}
        <div className="bg-gradient-to-r from-cyber-cyan/20 to-cyber-magenta/20 border-b border-cyber-border p-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Globe size={20} className="text-cyber-cyan" />
            <div>
              <h2 className="text-sm font-bold text-cyber-cyan">HCOS PORTAL</h2>
              <p className="text-[10px] text-slate-400">Pre-Registration for Invite</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-500 hover:text-cyber-red">
            <X size={18} />
          </button>
        </div>

        {step === 'form' ? (
          <form onSubmit={handleSubmit} className="p-6 space-y-4">
            <div className="text-center mb-6">
              <div className="inline-flex items-center justify-center w-12 h-12 rounded-full bg-cyber-cyan/10 border border-cyber-cyan/30 mb-3">
                <Server size={24} className="text-cyber-cyan" />
              </div>
              <h3 className="text-lg font-bold text-slate-200">Request Access</h3>
              <p className="text-xs text-slate-400 mt-1">
                Join the HCOS Infrastructure Network<br />
                <span className="text-cyber-cyan">45 Nodes • 53M CPU Cores • 215K GPUs</span>
              </p>
            </div>

            <div className="space-y-3">
              <div>
                <label className="text-[10px] text-slate-500 font-mono tracking-wider uppercase mb-1 block">
                  Full Name *
                </label>
                <div className="relative">
                  <User size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData(d => ({ ...d, name: e.target.value }))}
                    className="w-full bg-cyber-bg border border-cyber-border rounded py-2 pl-9 pr-3 text-sm text-slate-200 focus:border-cyber-cyan focus:outline-none"
                    placeholder="Dr. Hnoss PrisManTHarIOn"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-500 font-mono tracking-wider uppercase mb-1 block">
                  Email Address *
                </label>
                <div className="relative">
                  <Mail size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
                  <input
                    type="email"
                    required
                    value={formData.email}
                    onChange={(e) => setFormData(d => ({ ...d, email: e.target.value }))}
                    className="w-full bg-cyber-bg border border-cyber-border rounded py-2 pl-9 pr-3 text-sm text-slate-200 focus:border-cyber-cyan focus:outline-none"
                    placeholder="admin@hcos.system"
                  />
                </div>
              </div>

              <div>
                <label className="text-[10px] text-slate-500 font-mono tracking-wider uppercase mb-1 block">
                  Organization
                </label>
                <input
                  type="text"
                  value={formData.organization}
                  onChange={(e) => setFormData(d => ({ ...d, organization: e.target.value }))}
                  className="w-full bg-cyber-bg border border-cyber-border rounded py-2 px-3 text-sm text-slate-200 focus:border-cyber-cyan focus:outline-none"
                  placeholder="CERN / NASA / University / Enterprise"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-500 font-mono tracking-wider uppercase mb-1 block">
                  Intended Use Case
                </label>
                <select
                  value={formData.useCase}
                  onChange={(e) => setFormData(d => ({ ...d, useCase: e.target.value }))}
                  className="w-full bg-cyber-bg border border-cyber-border rounded py-2 px-3 text-sm text-slate-200 focus:border-cyber-cyan focus:outline-none"
                >
                  <option value="">Select use case...</option>
                  <option value="hpc">HPC / Supercomputing</option>
                  <option value="quantum">Quantum Computing</option>
                  <option value="ai">AI / Machine Learning</option>
                  <option value="research">Academic Research</option>
                  <option value="enterprise">Enterprise Infrastructure</option>
                  <option value="network">Network / Peering</option>
                  <option value="cloud">Cloud Integration</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div className="pt-4 border-t border-cyber-border">
              <p className="text-[10px] text-slate-500 mb-4 text-center">
                By submitting, you agree to our <span className="text-cyber-cyan cursor-pointer">Terms of Service</span> and <span className="text-cyber-cyan cursor-pointer">Privacy Policy</span>.
                <br />Your data will be processed according to DSGVO/GDPR.
              </p>
              <button
                type="submit"
                disabled={loading}
                className="w-full cyber-button py-3 text-sm font-bold bg-cyber-cyan/20 hover:bg-cyber-cyan/30 disabled:opacity-50"
              >
                {loading ? (
                  <span className="flex items-center justify-center gap-2">
                    <span className="w-4 h-4 border-2 border-cyber-cyan/30 border-t-cyber-cyan rounded-full animate-spin" />
                    Processing...
                  </span>
                ) : (
                  'REQUEST INVITE'
                )}
              </button>
            </div>
          </form>
        ) : (
          <div className="p-8 text-center">
            <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-cyber-green/20 border border-cyber-green/40 mb-4">
              <CheckCircle size={32} className="text-cyber-green" />
            </div>
            <h3 className="text-lg font-bold text-cyber-green mb-2">Registration Received!</h3>
            <p className="text-sm text-slate-400 mb-2">
              Your request ID: <span className="font-mono text-cyber-cyan">REQ-{Date.now()}</span>
            </p>
            <p className="text-xs text-slate-500 mb-6">
              We will review your application and send an invite to:<br />
              <span className="text-cyber-cyan">{formData.email}</span>
            </p>
            <p className="text-[10px] text-slate-600 mb-4">
              Expected response time: 24-48 hours<br />
              For urgent requests: contact@hcos.system
            </p>
            <button
              onClick={onClose}
              className="cyber-button py-2 px-6 text-sm"
            >
              Close
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
