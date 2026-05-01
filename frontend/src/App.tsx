import React, { useState } from 'react';
import { Provider } from 'react-redux';
import { store } from './store';
import Sidebar from './components/Layout/Sidebar';
import LogInteractionScreen from './components/LogInteraction/LogInteractionScreen';
import Dashboard from './components/Dashboard/Dashboard';
import './App.css';

type Screen = 'dashboard' | 'hcp' | 'log' | 'territory' | 'calendar' | 'samples' | 'reports';

const App: React.FC = () => {
  const [screen, setScreen] = useState<Screen>('log');

  const renderScreen = () => {
    switch (screen) {
      case 'dashboard': return <Dashboard />;
      case 'log':       return <LogInteractionScreen />;
      default:
        return (
          <div className="app-placeholder">
            <div className="app-placeholder-icon">🚧</div>
            <h2>Coming soon</h2>
            <p>This module is under construction.</p>
          </div>
        );
    }
  };

  return (
    <Provider store={store}>
      <div className="app-shell">
        <Sidebar activeId={screen} onNavigate={(id) => setScreen(id as Screen)} />
        <main className="app-main">
          {renderScreen()}
        </main>
      </div>
    </Provider>
  );
};

export default App;
