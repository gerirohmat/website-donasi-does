import { Component, type ReactNode, type ErrorInfo } from 'react';

interface Props {
  children: ReactNode;
  onFallback: () => void;
}

/** Keeps room navigation available if the lazy-loaded 3D module cannot start. */
export default class SchoolMapBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Viewer peta 3D tidak dapat dimulai:', error, info.componentStack);
  }

  render() {
    if (!this.state.failed) return this.props.children;
    return (
      <div className="campus-map-placeholder" role="alert">
        <strong>Peta 3D belum dapat dimuat</strong>
        <p>Gunakan denah 2D atau daftar ruangan di bawah untuk melihat kebutuhan sekolah.</p>
        <button type="button" className="campus-donate" onClick={this.props.onFallback}>Buka denah 2D</button>
      </div>
    );
  }
}
