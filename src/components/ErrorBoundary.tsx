import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  public state: State = { hasError: false };

  public static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  public componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Unhandled UI error:', error, info);
  }

  public render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F7F8FC] px-6 text-center">
          <div className="max-w-md bg-white border border-slate-200 rounded-xl p-8">
            <h1 className="text-2xl font-bold text-[#101B3D] mb-2">Something went wrong</h1>
            <p className="text-sm text-slate-600 mb-6">
              We encountered an unexpected display error. Reload the page to continue browsing Ayush Media Works.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 text-sm font-semibold text-white bg-[#7047EB] rounded-lg hover:bg-[#5E38D6] transition-colors"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
