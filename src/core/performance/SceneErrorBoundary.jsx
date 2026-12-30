import React from 'react';

export class SceneErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[3D Scene Error]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="fixed inset-0 flex items-center justify-center bg-ivory-100 px-6 text-center">
          <div className="glass-surface max-w-md rounded-2xl p-8">
            <p className="editorial-kicker mb-3">WebGL Fallback</p>
            <h2 className="font-editorial text-3xl text-ink-900">
              3D view unavailable on this device
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-500">
              Your browser could not initialize the interactive architectural scene. Please enable
              hardware acceleration or refresh to try again.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
