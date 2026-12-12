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
        <div className="min-h-screen bg-[#FBF7F2] flex items-center justify-center px-6 py-16">
          <div className="max-w-md w-full bg-[#FFFDF9] border border-[#C8A97E]/40 rounded-2xl p-8 text-center shadow-sm">
            <p className="text-xs tracking-[0.2em] uppercase text-[#9A7B4F] mb-2">
              Phoenix Bridal Studio Trichy
            </p>
            <h1 className="font-serif text-3xl text-[#3B0D24] mb-3">
              Something interrupted your view
            </h1>
            <p className="text-sm text-[#5C3D4B] mb-6 leading-relaxed">
              We could not complete that request. Please refresh the page or reach us directly on
              WhatsApp at +91 63796 39596.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-6 py-2.5 rounded-full bg-[#3B0D24] text-[#FBF7F2] text-sm font-medium hover:bg-[#521433] transition-colors cursor-pointer"
            >
              Reload Studio Page
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
