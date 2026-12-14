import { Component, type ErrorInfo } from 'react';
import type { ErrorBoundaryProps, ErrorBoundaryState } from './types.ts';

export default class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, error: '' };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.log(error.message, errorInfo);
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error: error.message };
  }

  reset = () => {
    this.setState({ hasError: false, error: '' });
  };

  render() {
    if (this.state.hasError) {
      return (
        <>
          <p>Something went wrong: {this.state.error}</p>
          <button onClick={this.reset}>Reset error</button>
        </>
      );
    }

    return this.props.children;
  }
}
