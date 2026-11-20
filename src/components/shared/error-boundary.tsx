import { Component, type ErrorInfo, type ReactNode } from "react"
import { ErrorState } from "./error-state"

interface State { error: Error | null }

export class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null }
  static getDerivedStateFromError(error: Error): State { return { error } }
  componentDidCatch(error: Error, info: ErrorInfo) { console.error(error, info.componentStack) }
  render() {
    return this.state.error
      ? <ErrorState message={this.state.error.message} onRetry={() => this.setState({ error: null })} />
      : this.props.children
  }
}
