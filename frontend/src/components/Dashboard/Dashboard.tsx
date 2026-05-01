import React from 'react';
import { useSelector } from 'react-redux';
import { RootState } from '../../store';
import './Dashboard.css';

const KPI_CARDS = [
  { label: 'This Month Visits', value: '24', delta: '+4 vs last month', positive: true },
  { label: 'HCPs Reached', value: '18', delta: '81% of target', positive: true },
  { label: 'Pending Follow-ups', value: '6', delta: '2 due today', positive: false },
  { label: 'Samples Distributed', value: '142', delta: '+18% vs Q1', positive: true },
];

const RECENT_ACTIVITIES = [
  { hcp: 'Dr. Priya Sharma', type: '👤 In-person', product: 'Cardivex 20mg', outcome: 'follow_up_required', date: 'Today, 2:30 PM' },
  { hcp: 'Dr. Rajesh Kumar', type: '📞 Phone', product: 'NeuroPlex XR', outcome: 'positive', date: 'Yesterday, 11:00 AM' },
  { hcp: 'Dr. Anita Patel', type: '💻 Virtual', product: 'OncoBridge 5mg', outcome: 'positive', date: 'Apr 28, 3:00 PM' },
  { hcp: 'Dr. Suresh Mehta', type: '✉️ Email', product: 'DiabeCare Pro', outcome: 'neutral', date: 'Apr 27, 9:15 AM' },
];

const OUTCOME_STYLES: Record<string, { bg: string; color: string; label: string }> = {
  positive:           { bg: '#ecfdf5', color: '#065f46', label: 'Positive' },
  neutral:            { bg: '#f3f4f6', color: '#374151', label: 'Neutral' },
  negative:           { bg: '#fef2f2', color: '#991b1b', label: 'Negative' },
  follow_up_required: { bg: '#fef3c7', color: '#92400e', label: 'Follow-up' },
};

const Dashboard: React.FC = () => {
  return (
    <div className="dashboard">
      <div className="dashboard-header">
        <div>
          <h1 className="dashboard-title">Good afternoon, Sarah 👋</h1>
          <p className="dashboard-subtitle">Here's your territory snapshot for May 2026</p>
        </div>
        <div className="dashboard-date">
          {new Date().toLocaleDateString('en-IN', { weekday: 'long', day: 'numeric', month: 'long' })}
        </div>
      </div>

      <div className="dashboard-kpis">
        {KPI_CARDS.map(kpi => (
          <div key={kpi.label} className="kpi-card">
            <div className="kpi-value">{kpi.value}</div>
            <div className="kpi-label">{kpi.label}</div>
            <div className={`kpi-delta ${kpi.positive ? 'positive' : 'warning'}`}>
              {kpi.delta}
            </div>
          </div>
        ))}
      </div>

      <div className="dashboard-grid">
        <div className="dashboard-section">
          <div className="section-header">
            <h2 className="section-title">Recent Interactions</h2>
            <button className="section-link">View all →</button>
          </div>
          <div className="activity-list">
            {RECENT_ACTIVITIES.map((act, i) => {
              const outcome = OUTCOME_STYLES[act.outcome];
              return (
                <div key={i} className="activity-item">
                  <div className="activity-left">
                    <div className="activity-icon">{act.type.split(' ')[0]}</div>
                    <div>
                      <div className="activity-hcp">{act.hcp}</div>
                      <div className="activity-meta">{act.type.slice(2)} · {act.product}</div>
                    </div>
                  </div>
                  <div className="activity-right">
                    <span className="activity-outcome" style={{ background: outcome.bg, color: outcome.color }}>
                      {outcome.label}
                    </span>
                    <span className="activity-date">{act.date}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="dashboard-section">
          <div className="section-header">
            <h2 className="section-title">Today's Schedule</h2>
            <button className="section-link">Add visit →</button>
          </div>
          <div className="schedule-list">
            {[
              { time: '10:00 AM', hcp: 'Dr. Kavitha Nair', type: 'In-person', location: 'Manipal Hospital', status: 'completed' },
              { time: '2:30 PM', hcp: 'Dr. Priya Sharma', type: 'In-person', location: 'AIIMS New Delhi', status: 'completed' },
              { time: '4:30 PM', hcp: 'Dr. Rajesh Kumar', type: 'Phone call', location: '', status: 'upcoming' },
            ].map((slot, i) => (
              <div key={i} className={`schedule-item ${slot.status}`}>
                <div className="schedule-time">{slot.time}</div>
                <div className="schedule-divider">
                  <div className={`schedule-dot ${slot.status}`}/>
                  {i < 2 && <div className="schedule-line"/>}
                </div>
                <div className="schedule-body">
                  <div className="schedule-hcp">{slot.hcp}</div>
                  <div className="schedule-meta">{slot.type}{slot.location && ` · ${slot.location}`}</div>
                </div>
                <span className={`schedule-badge ${slot.status}`}>
                  {slot.status === 'completed' ? 'Done' : 'Upcoming'}
                </span>
              </div>
            ))}
          </div>

          <div className="section-header" style={{ marginTop: 24 }}>
            <h2 className="section-title">Pending Follow-ups</h2>
          </div>
          <div className="followup-list">
            {[
              { hcp: 'Dr. Priya Sharma', action: 'Send CARDIAC-III paper', due: 'Today' },
              { hcp: 'Dr. Anita Patel', action: 'Schedule Q2 review call', due: 'May 3' },
              { hcp: 'Dr. Suresh Mehta', action: 'Confirm formulary listing', due: 'May 5' },
            ].map((f, i) => (
              <div key={i} className="followup-item">
                <div className="followup-indicator" style={{ background: i === 0 ? '#ef4444' : '#f59e0b' }}/>
                <div className="followup-body">
                  <div className="followup-hcp">{f.hcp}</div>
                  <div className="followup-action">{f.action}</div>
                </div>
                <span className="followup-due" style={{ color: i === 0 ? '#ef4444' : '#f59e0b' }}>
                  {f.due}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
