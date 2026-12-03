import React from 'react';

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'An unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error): void {
    console.error('Application ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center px-6 bg-[#FAFAFC] dark:bg-[#09090F] text-[#0F0E17] dark:text-[#F5F3FF]">
          <div className="max-w-md w-full rounded-xl border border-[#E4E2EE] dark:border-[#232334] bg-white dark:bg-[#11111B] p-8 text-center">
            <h1 className="font-display text-xl font-semibold mb-3">Something went wrong</h1>
            <p className="text-sm text-[#525266] dark:text-[#A1A1AA] mb-6 leading-relaxed">
              We encountered an unexpected application error. Please reload the page or return to the homepage.
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, message: '' });
                window.location.href = '/';
              }}
              className="px-5 py-2.5 text-sm font-medium rounded-lg bg-[#6D28D9] dark:bg-[#8B5CF6] text-white hover:opacity-90 transition-opacity"
            >
              Return Home
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
