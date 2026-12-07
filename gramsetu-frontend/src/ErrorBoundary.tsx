import { Component, type ErrorInfo, type ReactNode } from "react";

type State = { error: Error | null };

/** Shows a readable message instead of a blank page if something in the UI throws. */
export default class ErrorBoundary extends Component<{ children: ReactNode }, State> {
  state: State = { error: null };

  static getDerivedStateFromError(error: Error): State {
    return { error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error("GramSetu UI error:", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <main className="content inner-page" style={{ textAlign: "center" }}>
        <h1 style={{ fontSize: 32 }}>Something went wrong</h1>
        <p style={{ color: "var(--muted)", margin: "12px 0 24px" }}>
          GramSetu hit an unexpected error. Please reload the page.
        </p>
        <pre
          style={{
            display: "inline-block", maxWidth: "100%", overflow: "auto", textAlign: "left",
            padding: 14, borderRadius: 12, fontSize: 12, color: "#9b2f2f", background: "rgba(200,76,76,.1)",
          }}
        >
          {this.state.error.message}
        </pre>
        <div style={{ marginTop: 24 }}>
          <button className="soft-button primary" onClick={() => window.location.reload()}>
            Reload page
          </button>
        </div>
      </main>
    );
  }
}
