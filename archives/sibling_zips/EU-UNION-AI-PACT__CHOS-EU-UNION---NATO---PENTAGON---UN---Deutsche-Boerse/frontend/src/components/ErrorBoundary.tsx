import { Component, ReactNode } from 'react'

interface Props { children: ReactNode; fallback?: ReactNode }
interface State { hasError: boolean; error: string }

export default class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, error: '' }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error: String(error) }
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback ?? (
        <div className="flex flex-col items-center justify-center h-full gap-4 text-center p-8">
          <div className="font-mono text-cyber-red text-lg">⚠ RENDER ERROR</div>
          <div className="font-mono text-slate-500 text-xs max-w-md break-all">{this.state.error}</div>
          <button className="cyber-btn" onClick={() => this.setState({ hasError: false, error: '' })}>
            RETRY
          </button>
        </div>
      )
    }
    return this.props.children
  }
}
