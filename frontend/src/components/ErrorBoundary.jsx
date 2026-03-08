import React from 'react'

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props)
        this.state = { hasError: false, error: null, errorInfo: null }
    }

    static getDerivedStateFromError(error) {
        return { hasError: true }
    }

    componentDidCatch(error, errorInfo) {
        console.error('ErrorBoundary caught an error:', error, errorInfo)
        this.setState({ error, errorInfo })
    }

    render() {
        if (this.state.hasError) {
            return (
                <div style={{
                    padding: '40px',
                    fontFamily: 'monospace',
                    backgroundColor: '#1a1a1a',
                    color: '#ff6b6b',
                    minHeight: '100vh'
                }}>
                    <h1>⚠️ Application Error</h1>
                    <details style={{ whiteSpace: 'pre-wrap', marginTop: '20px' }}>
                        <summary style={{ cursor: 'pointer', marginBottom: '10px' }}>
                            Click to see error details
                        </summary>
                        <div style={{
                            backgroundColor: '#2a2a2a',
                            padding: '20px',
                            borderRadius: '8px',
                            overflow: 'auto'
                        }}>
                            <strong>Error:</strong>
                            <p>{this.state.error && this.state.error.toString()}</p>
                            <strong>Stack Trace:</strong>
                            <p>{this.state.errorInfo && this.state.errorInfo.componentStack}</p>
                        </div>
                    </details>
                    <button
                        onClick={() => window.location.reload()}
                        style={{
                            marginTop: '20px',
                            padding: '10px 20px',
                            backgroundColor: '#4CAF50',
                            color: 'white',
                            border: 'none',
                            borderRadius: '4px',
                            cursor: 'pointer'
                        }}
                    >
                        Reload Application
                    </button>
                </div>
            )
        }

        return this.props.children
    }
}

export default ErrorBoundary
