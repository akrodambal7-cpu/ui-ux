/**
 * ErrorBoundary.jsx — React ErrorBoundary displaying Page 500 (TP5 Section 4)
 */
import React from 'react';
import ErrorPage from '../pages/ErrorPage';

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('ErrorBoundary caught error:', error, info);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
    window.location.href = '/';
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorPage
          code="500"
          onRetry={this.handleReset}
          errorMessage={this.state.error?.message}
        />
      );
    }
    return this.props.children;
  }
}

export default ErrorBoundary;
