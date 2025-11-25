import { useState, useEffect, useRef } from 'react';
import LiveKitService from './livekit.js';

function App() {
    const [connectionState, setConnectionState] = useState('disconnected'); // disconnected, connecting, connected
    const [isMicActive, setIsMicActive] = useState(false);
    const [error, setError] = useState('');
    const [config, setConfig] = useState({
        url: 'wss://voice-agent-8dlca0ok.livekit.cloud',
        token: ''
    });

    const liveKitService = useRef(new LiveKitService());
    const visualizerRef = useRef(null);

    // Audio visualizer animation
    useEffect(() => {
        if (!isMicActive || !visualizerRef.current) return;

        const bars = visualizerRef.current.children;
        const animate = () => {
            for (let bar of bars) {
                const height = Math.random() * 40 + 10;
                bar.style.height = `${height}px`;
            }
        };

        const interval = setInterval(animate, 100);
        return () => clearInterval(interval);
    }, [isMicActive]);

    const handleConnect = async () => {
        if (!config.token.trim()) {
            setError('Please enter a LiveKit token');
            return;
        }

        setError('');
        setConnectionState('connecting');

        try {
            await liveKitService.current.connect(config.url, config.token);
            setConnectionState('connected');
        } catch (err) {
            setError(`Connection failed: ${err.message}`);
            setConnectionState('disconnected');
        }
    };

    const handleDisconnect = async () => {
        try {
            if (isMicActive) {
                await liveKitService.current.disableMicrophone();
                setIsMicActive(false);
            }
            await liveKitService.current.disconnect();
            setConnectionState('disconnected');
        } catch (err) {
            setError(`Disconnect failed: ${err.message}`);
        }
    };

    const toggleMicrophone = async () => {
        try {
            if (isMicActive) {
                await liveKitService.current.disableMicrophone();
                setIsMicActive(false);
            } else {
                await liveKitService.current.enableMicrophone();
                setIsMicActive(true);
            }
        } catch (err) {
            setError(`Microphone error: ${err.message}`);
        }
    };

    return (
        <div className="app">
            <header className="header">
                <h1>🎙️ Voice AI Agent</h1>
                <p>Powered by LiveKit & Gemini</p>
            </header>

            <div className="voice-card">
                {connectionState === 'disconnected' && (
                    <div className="connection-form">
                        <div className="form-group">
                            <label>LiveKit Server URL</label>
                            <input
                                type="text"
                                value={config.url}
                                onChange={(e) => setConfig({ ...config, url: e.target.value })}
                                placeholder="wss://your-server.livekit.cloud"
                            />
                        </div>

                        <div className="form-group">
                            <label>Access Token</label>
                            <input
                                type="text"
                                value={config.token}
                                onChange={(e) => setConfig({ ...config, token: e.target.value })}
                                placeholder="Enter your LiveKit token"
                            />
                        </div>

                        {error && <div className="error">{error}</div>}

                        <button className="btn btn-primary" onClick={handleConnect}>
                            Connect to Agent
                        </button>
                    </div>
                )}

                {connectionState === 'connecting' && (
                    <div className="status">
                        <div className="status-dot connecting"></div>
                        <span className="status-text">Connecting to voice agent...</span>
                    </div>
                )}

                {connectionState === 'connected' && (
                    <div className="voice-controls">
                        <div className="status">
                            <div className="status-dot connected"></div>
                            <span className="status-text">Connected to voice agent</span>
                        </div>

                        <button
                            className={`mic-button ${isMicActive ? 'active' : ''}`}
                            onClick={toggleMicrophone}
                            title={isMicActive ? 'Stop talking' : 'Start talking'}
                        >
                            {isMicActive ? '🎤' : '🔇'}
                        </button>

                        {isMicActive && (
                            <div className="visualizer" ref={visualizerRef}>
                                {[...Array(20)].map((_, i) => (
                                    <div key={i} className="visualizer-bar" style={{ height: '20px' }}></div>
                                ))}
                            </div>
                        )}

                        {error && <div className="error">{error}</div>}

                        <button className="btn btn-danger" onClick={handleDisconnect}>
                            Disconnect
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
}

export default App;
