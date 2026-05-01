import React, { useEffect } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store';
import { fetchInteractions } from '../../store/slices/interactionSlice';
import './HCPProfile.css';

const OUTCOME_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  positive:            { label: 'Positive',          color: '#065f46', bg: '#ecfdf5' },
  neutral:             { label: 'Neutral',            color: '#374151', bg: '#f3f4f6' },
  negative:            { label: 'Negative',           color: '#991b1b', bg: '#fef2f2' },
  follow_up_required:  { label: 'Follow-up',          color: '#92400e', bg: '#fef3c7' },
};

const TYPE_ICONS: Record<string, string> = {
  in_person: '👤', phone: '📞', virtual: '💻', email: '✉️', conference: '🏛️',
};

interface Props {
  hcpId: number;
}

const HCPProfile: React.FC<Props> = ({ hcpId }) => {
  const dispatch = useDispatch<AppDispatch>();
  const { interactions, loading } = useSelector((s: RootState) => s.interaction);
  const { selectedHCP } = useSelector((s: RootState) => s.hcp);

  useEffect(() => {
    dispatch(fetchInteractions(hcpId));
  }, [hcpId, dispatch]);

  if (!selectedHCP) return null;

  const initials = selectedHCP.name.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();

  return (
    <div className="hcp-profile">
      <div className="hcp-profile-hero">
        <div className="hcp-profile-avatar">{initials}</div>
        <div className="hcp-profile-info">
          <h2 className="hcp-profile-name">Dr. {selectedHCP.name}</h2>
          <p className="hcp-profile-specialty">{selectedHCP.specialty} · {selectedHCP.institution}</p>
          <div className="hcp-profile-meta-row">
            {selectedHCP.territory && <span className="hcp-meta-chip">📍 {selectedHCP.territory}</span>}
            {selectedHCP.npi && <span className="hcp-meta-chip">NPI {selectedHCP.npi}</span>}
            {selectedHCP.prescriber_tier && (
              <span className="hcp-tier-badge">Tier {selectedHCP.prescriber_tier}</span>
            )}
          </div>
        </div>
        <div className="hcp-profile-stats">
          <div className="hcp-stat">
            <span className="hcp-stat-val">{interactions.length}</span>
            <span className="hcp-stat-lbl">Total Visits</span>
          </div>
          <div className="hcp-stat">
            <span className="hcp-stat-val">
              {interactions.filter(i => i.outcome === 'positive').length}
            </span>
            <span className="hcp-stat-lbl">Positive</span>
          </div>
          <div className="hcp-stat">
            <span className="hcp-stat-val">
              {interactions.filter(i => i.outcome === 'follow_up_required').length}
            </span>
            <span className="hcp-stat-lbl">Pending Follow-up</span>
          </div>
        </div>
      </div>

      <div className="hcp-interaction-log">
        <h3 className="hcp-log-title">Interaction History</h3>
        {loading ? (
          <div className="hcp-log-loading">Loading interactions…</div>
        ) : interactions.length === 0 ? (
          <div className="hcp-log-empty">No interactions logged yet.</div>
        ) : (
          <div className="hcp-log-list">
            {interactions.map(interaction => {
              const outcome = OUTCOME_CONFIG[interaction.outcome || 'neutral'];
              return (
                <div key={interaction.id} className="hcp-log-item">
                  <div className="hcp-log-left">
                    <span className="hcp-log-type-icon">
                      {TYPE_ICONS[interaction.interaction_type] || '📋'}
                    </span>
                    <div className="hcp-log-date-col">
                      <span className="hcp-log-date">
                        {new Date(interaction.interaction_date).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short', year: 'numeric'
                        })}
                      </span>
                      <span className="hcp-log-type">
                        {interaction.interaction_type.replace('_', ' ')}
                      </span>
                    </div>
                  </div>
                  <div className="hcp-log-center">
                    {interaction.products_discussed?.length > 0 && (
                      <div className="hcp-log-products">
                        {interaction.products_discussed.map(p => (
                          <span key={p} className="hcp-log-product-tag">{p}</span>
                        ))}
                      </div>
                    )}
                    {interaction.ai_summary && (
                      <p className="hcp-log-summary">{interaction.ai_summary}</p>
                    )}
                    {!interaction.ai_summary && interaction.notes && (
                      <p className="hcp-log-summary">{interaction.notes.slice(0, 120)}…</p>
                    )}
                  </div>
                  <div className="hcp-log-right">
                    <span
                      className="hcp-log-outcome"
                      style={{ background: outcome.bg, color: outcome.color }}
                    >
                      {outcome.label}
                    </span>
                    {interaction.follow_up_date && (
                      <span className="hcp-log-followup">
                        ↩ {new Date(interaction.follow_up_date).toLocaleDateString('en-IN', {
                          day: 'numeric', month: 'short'
                        })}
                      </span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default HCPProfile;
