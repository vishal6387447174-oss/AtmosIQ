import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, errorMessage: error?.message || 'Unexpected rendering error' };
  }

  componentDidCatch(error: Error) {
    console.error('[AtmosIQ ErrorBoundary]', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-[#F6F8FC] dark:bg-[#080F1D] p-6">
          <div className="max-w-lg w-full rounded-xl bg-white dark:bg-[#111E32] border border-slate-200 dark:border-slate-800 p-6 space-y-4">
            <div className="flex items-center gap-3 text-rose-600 dark:text-[#F06475]">
              <AlertTriangle className="w-5 h-5 shrink-0" />
              <h2 className="text-base font-semibold">Application state interrupted</h2>
            </div>
            <p className="text-sm text-slate-600 dark:text-[#9BAAC0] break-words">
              {this.state.errorMessage}
            </p>
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium bg-[#3478F6] text-white hover:bg-[#5798FF] transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reload AtmosIQ
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
