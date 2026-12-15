import { Component, type ErrorInfo, type ReactNode } from 'react';
import { siteConfig } from '../config/site.config';
import { ErrorView } from './ErrorView';

interface SiteErrorBoundaryProps {
  children: ReactNode;
  /** Route pathname key so navigating resets the error state automatically. */
  resetKey: string;
}

interface SiteErrorBoundaryState {
  hasError: boolean;
  errorMessage: string | null;
}

/**
 * Catches unexpected runtime errors inside routed pages while keeping the
 * navigation header and visiting-card footer usable.
 */
export class SiteErrorBoundary extends Component<SiteErrorBoundaryProps, SiteErrorBoundaryState> {
  state: SiteErrorBoundaryState = {
    hasError: false,
    errorMessage: null,
  };

  static getDerivedStateFromError(error: Error): SiteErrorBoundaryState {
    return {
      hasError: true,
      errorMessage: error.message || 'Unexpected rendering error',
    };
  }

  componentDidUpdate(prevProps: SiteErrorBoundaryProps) {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMessage: null });
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('[SiteErrorBoundary]', error, info.componentStack);
  }

  handleReload = () => {
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <ErrorView
          eyebrow={siteConfig.errors.runtimeEyebrow}
          codeTag={siteConfig.errors.runtimeCodeTag}
          title={siteConfig.errors.runtimeTitle}
          description={siteConfig.errors.runtimeBody}
          detailLabel={this.state.errorMessage ?? undefined}
          onReload={this.handleReload}
        />
      );
    }

    return this.props.children;
  }
}
