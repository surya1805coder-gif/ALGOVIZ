import { useState } from 'react';
import SortingViz from './components/SortingViz';
import SearchingViz from './components/SearchingViz';
import GraphViz from './components/GraphViz';
import TreeViz from './components/TreeViz';

type Tab = 'sorting' | 'searching' | 'graphs' | 'trees';

const tabs = [
  { id: 'sorting' as Tab, label: 'Sorting' },
  { id: 'searching' as Tab, label: 'Searching' },
  { id: 'graphs' as Tab, label: 'Graphs' },
  { id: 'trees' as Tab, label: 'Trees' },
];

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('sorting');

  return (
    <div className="grid-layout">
      {/* Shared Header */}
      <header className="v3-header stagger-1">
        <div className="logo-group">
          <div className="logo-mark mono">A</div>
          <div className="logo-text space"><b>ALGO</b><span>//VISUALIZER</span></div>
        </div>
        <div className="nav-pills mono">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`nav-pill ${activeTab === tab.id ? 'active' : ''}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="status-indicator mono hidden sm:flex">
          <div className="status-dot"></div>
          System Ready
        </div>
      </header>

      {/* Render the Active Visualizer */}
      {activeTab === 'sorting' && <SortingViz />}
      {activeTab === 'searching' && <SearchingViz />}
      {activeTab === 'graphs' && <GraphViz />}
      {activeTab === 'trees' && <TreeViz />}
    </div>
  );
}
