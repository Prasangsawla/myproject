import React, { useEffect, useState, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState, AppDispatch } from '../../store';
import { setLogMode, updateDraft, saveInteraction, resetDraft } from '../../store/slices/interactionSlice';
import { fetchHCPs, selectHCP } from '../../store/slices/hcpSlice';
import { sendChatMessage, addUserMessage, clearChat } from '../../store/slices/chatSlice';
import './LogInteraction.css';

const PRODUCTS = ['Cardivex 10mg', 'Cardivex 20mg', 'NeuroPlex XR', 'OncoBridge 5mg', 'DiabeCare Pro'];
const TOPICS = ['Efficacy data', 'Side effects', 'Dosing guidelines', 'Patient cases', 'Clinical trials', 'Reimbursement', 'Formulary access'];
const INTERACTION_TYPES = [
  { value: 'in_person', label: 'In Person', icon: '👤' },
  { value: 'phone', label: 'Phone', icon: '📞' },
  { value: 'virtual', label: 'Virtual', icon: '💻' },
  { value: 'email', label: 'Email', icon: '✉️' },
  { value: 'conference', label: 'Conference', icon: '🏛️' },
];
const OUTCOMES = [
  { value: 'positive', label: 'Positive', color: '#10b981' },
  { value: 'neutral', label: 'Neutral', color: '#6b7280' },
  { value: 'negative', label: 'Negative', color: '#ef4444' },
  { value: 'follow_up_required', label: 'Follow-up Required', color: '#f59e0b' },
];

const LogInteractionScreen: React.FC = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { logMode, currentDraft, loading: saveLoading, saveSuccess, error } = useSelector((s: RootState) => s.interaction);
  const { hcps, selectedHCP } = useSelector((s: RootState) => s.hcp);
  const { messages, loading: chatLoading, readyToSave, interactionDraft } = useSelector((s: RootState) => s.chat);

  const [chatInput, setChatInput] = useState('');
  const [samplesInput, setSamplesInput] = useState({ product: '', quantity: 1 });
  const chatEndRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    dispatch(fetchHCPs());
  }, [dispatch]);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (messages.length === 0 && logMode === 'chat') {
      dispatch(sendChatMessage({
        content: selectedHCP
          ? `Hi, I need to log an interaction with Dr. ${selectedHCP.name} (${selectedHCP.specialty}).`
          : 'Hi, I need to log a new HCP interaction.',
        hcpId: selectedHCP?.id,
        history: [],
      }));
    }
  }, [logMode]);

  const handleModeSwitch = (mode: 'form' | 'chat') => {
    dispatch(setLogMode(mode));
    if (mode === 'chat') {
      dispatch(clearChat());
    }
  };

  const handleSendChat = async () => {
    if (!chatInput.trim()) return;
    const content = chatInput;
    setChatInput('');
    dispatch(addUserMessage(content));
    dispatch(sendChatMessage({
      content,
      hcpId: selectedHCP?.id,
      history: messages,
    }));
  };

  const handleSaveFromChat = () => {
    if (interactionDraft && selectedHCP) {
      dispatch(saveInteraction({ ...interactionDraft, hcp_id: selectedHCP.id }));
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHCP) return;
    dispatch(saveInteraction({ ...currentDraft, hcp_id: selectedHCP.id }));
  };

  const toggleProduct = (product: string) => {
    const list = currentDraft.products_discussed || [];
    dispatch(updateDraft({
      products_discussed: list.includes(product)
        ? list.filter(p => p !== product)
        : [...list, product]
    }));
  };

  const toggleTopic = (topic: string) => {
    const list = currentDraft.topics_covered || [];
    dispatch(updateDraft({
      topics_covered: list.includes(topic)
        ? list.filter(t => t !== topic)
        : [...list, topic]
    }));
  };

  const addSample = () => {
    if (!samplesInput.product) return;
    const existing = currentDraft.samples_provided || [];
    dispatch(updateDraft({
      samples_provided: [...existing, { ...samplesInput }]
    }));
    setSamplesInput({ product: '', quantity: 1 });
  };

  if (saveSuccess) {
    return (
      <div className="lis-success">
        <div className="lis-success-card">
          <div className="lis-success-icon">✓</div>
          <h2>Interaction Logged</h2>
          <p>The interaction has been successfully recorded in the CRM.</p>
          <button className="lis-btn-primary" onClick={() => dispatch(resetDraft())}>
            Log Another Interaction
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="lis-root">
      <div className="lis-header">
        <div className="lis-header-left">
          <span className="lis-breadcrumb">HCP Module</span>
          <span className="lis-breadcrumb-sep">›</span>
          <span className="lis-breadcrumb active">Log Interaction</span>
        </div>
        <div className="lis-mode-toggle">
          <button
            className={`lis-mode-btn ${logMode === 'form' ? 'active' : ''}`}
            onClick={() => handleModeSwitch('form')}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <rect x="1" y="1" width="12" height="2.5" rx="1" fill="currentColor" opacity="0.7"/>
              <rect x="1" y="5.5" width="8" height="2.5" rx="1" fill="currentColor"/>
              <rect x="1" y="10" width="10" height="2.5" rx="1" fill="currentColor" opacity="0.7"/>
            </svg>
            Structured Form
          </button>
          <button
            className={`lis-mode-btn ${logMode === 'chat' ? 'active' : ''}`}
            onClick={() => handleModeSwitch('chat')}
          >
            <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
              <path d="M1 2a1 1 0 011-1h10a1 1 0 011 1v7a1 1 0 01-1 1H8l-3 3v-3H2a1 1 0 01-1-1V2z" fill="currentColor"/>
            </svg>
            AI Chat
          </button>
        </div>
      </div>

      <div className="lis-body">
        {/* HCP Selector — always visible */}
        <div className="lis-hcp-selector">
          <label className="lis-label">Healthcare Professional</label>
          <div className="lis-hcp-select-wrap">
            <select
              className="lis-select"
              value={selectedHCP?.id || ''}
              onChange={e => {
                const hcp = hcps.find(h => h.id === Number(e.target.value));
                dispatch(selectHCP(hcp || null));
              }}
            >
              <option value="">Select HCP...</option>
              {hcps.map(h => (
                <option key={h.id} value={h.id}>
                  Dr. {h.name} — {h.specialty} · {h.institution}
                </option>
              ))}
            </select>
            {selectedHCP && (
              <div className="lis-hcp-badge">
                <div className="lis-hcp-avatar">
                  {selectedHCP.name.split(' ').map(n => n[0]).join('').slice(0,2).toUpperCase()}
                </div>
                <div className="lis-hcp-info">
                  <span className="lis-hcp-name">Dr. {selectedHCP.name}</span>
                  <span className="lis-hcp-meta">{selectedHCP.specialty} · {selectedHCP.institution}</span>
                </div>
                <div className={`lis-tier-badge tier-${selectedHCP.prescriber_tier?.toLowerCase()}`}>
                  {selectedHCP.prescriber_tier || 'Tier 1'}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* MODE: STRUCTURED FORM */}
        {logMode === 'form' && (
          <form className="lis-form" onSubmit={handleFormSubmit}>
            <div className="lis-form-row two-col">
              <div className="lis-field">
                <label className="lis-label">Interaction Type</label>
                <div className="lis-type-grid">
                  {INTERACTION_TYPES.map(t => (
                    <button
                      key={t.value}
                      type="button"
                      className={`lis-type-btn ${currentDraft.interaction_type === t.value ? 'active' : ''}`}
                      onClick={() => dispatch(updateDraft({ interaction_type: t.value }))}
                    >
                      <span className="lis-type-icon">{t.icon}</span>
                      {t.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="lis-field">
                <label className="lis-label">Date & Time</label>
                <input
                  type="datetime-local"
                  className="lis-input"
                  value={currentDraft.interaction_date || ''}
                  onChange={e => dispatch(updateDraft({ interaction_date: e.target.value }))}
                  required
                />
                <label className="lis-label" style={{ marginTop: '12px' }}>Location</label>
                <input
                  type="text"
                  className="lis-input"
                  placeholder="Office, hospital, clinic..."
                  value={currentDraft.location || ''}
                  onChange={e => dispatch(updateDraft({ location: e.target.value }))}
                />
              </div>
            </div>

            <div className="lis-field">
              <label className="lis-label">Products Discussed</label>
              <div className="lis-tag-grid">
                {PRODUCTS.map(p => (
                  <button
                    key={p}
                    type="button"
                    className={`lis-tag ${(currentDraft.products_discussed || []).includes(p) ? 'active' : ''}`}
                    onClick={() => toggleProduct(p)}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </div>

            <div className="lis-field">
              <label className="lis-label">Topics Covered</label>
              <div className="lis-tag-grid">
                {TOPICS.map(t => (
                  <button
                    key={t}
                    type="button"
                    className={`lis-tag secondary ${(currentDraft.topics_covered || []).includes(t) ? 'active' : ''}`}
                    onClick={() => toggleTopic(t)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            <div className="lis-field">
              <label className="lis-label">Samples Provided</label>
              <div className="lis-samples-wrap">
                <div className="lis-samples-add">
                  <select
                    className="lis-select-sm"
                    value={samplesInput.product}
                    onChange={e => setSamplesInput(s => ({ ...s, product: e.target.value }))}
                  >
                    <option value="">Select product...</option>
                    {PRODUCTS.map(p => <option key={p} value={p}>{p}</option>)}
                  </select>
                  <input
                    type="number"
                    className="lis-input-sm"
                    min={1}
                    max={99}
                    value={samplesInput.quantity}
                    onChange={e => setSamplesInput(s => ({ ...s, quantity: Number(e.target.value) }))}
                    placeholder="Qty"
                  />
                  <button type="button" className="lis-btn-add" onClick={addSample}>+ Add</button>
                </div>
                <div className="lis-samples-list">
                  {(currentDraft.samples_provided || []).map((s, i) => (
                    <div key={i} className="lis-sample-chip">
                      {s.product} × {s.quantity}
                      <button
                        type="button"
                        onClick={() => dispatch(updateDraft({
                          samples_provided: (currentDraft.samples_provided || []).filter((_, idx) => idx !== i)
                        }))}
                      >×</button>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="lis-field">
              <label className="lis-label">Outcome</label>
              <div className="lis-outcome-grid">
                {OUTCOMES.map(o => (
                  <button
                    key={o.value}
                    type="button"
                    className={`lis-outcome-btn ${currentDraft.outcome === o.value ? 'active' : ''}`}
                    style={{ '--outcome-color': o.color } as React.CSSProperties}
                    onClick={() => dispatch(updateDraft({ outcome: o.value as any }))}
                  >
                    <span className="lis-outcome-dot" />
                    {o.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="lis-form-row two-col">
              <div className="lis-field">
                <label className="lis-label">Notes</label>
                <textarea
                  className="lis-textarea"
                  rows={4}
                  placeholder="Detailed notes about the interaction..."
                  value={currentDraft.notes || ''}
                  onChange={e => dispatch(updateDraft({ notes: e.target.value }))}
                />
              </div>
              <div className="lis-field">
                <label className="lis-label">Next Steps</label>
                <textarea
                  className="lis-textarea"
                  rows={4}
                  placeholder="Follow-up actions, commitments..."
                  value={currentDraft.next_steps || ''}
                  onChange={e => dispatch(updateDraft({ next_steps: e.target.value }))}
                />
                <label className="lis-label" style={{ marginTop: '12px' }}>Follow-up Date</label>
                <input
                  type="date"
                  className="lis-input"
                  value={currentDraft.follow_up_date || ''}
                  onChange={e => dispatch(updateDraft({ follow_up_date: e.target.value }))}
                />
              </div>
            </div>

            {error && <div className="lis-error">{error}</div>}

            <div className="lis-form-actions">
              <button type="button" className="lis-btn-secondary" onClick={() => dispatch(resetDraft())}>
                Clear
              </button>
              <button
                type="submit"
                className="lis-btn-primary"
                disabled={saveLoading || !selectedHCP}
              >
                {saveLoading ? <span className="lis-spinner" /> : null}
                {saveLoading ? 'Saving...' : 'Save Interaction'}
              </button>
            </div>
          </form>
        )}

        {/* MODE: AI CHAT */}
        {logMode === 'chat' && (
          <div className="lis-chat">
            <div className="lis-chat-header">
              <div className="lis-chat-ai-badge">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="7" stroke="currentColor" strokeWidth="1.5"/>
                  <path d="M5 8.5l2 2 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
                AI Assistant · gemma2-9b-it + LangGraph
              </div>
              <button className="lis-chat-clear" onClick={() => dispatch(clearChat())}>
                New conversation
              </button>
            </div>

            <div className="lis-chat-messages">
              {messages.map(msg => (
                <div key={msg.id} className={`lis-msg lis-msg-${msg.role}`}>
                  {msg.role === 'assistant' && (
                    <div className="lis-msg-avatar">AI</div>
                  )}
                  <div className="lis-msg-bubble">
                    <p>{msg.content}</p>
                    <span className="lis-msg-time">
                      {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                </div>
              ))}
              {chatLoading && (
                <div className="lis-msg lis-msg-assistant">
                  <div className="lis-msg-avatar">AI</div>
                  <div className="lis-msg-bubble lis-typing">
                    <span /><span /><span />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {readyToSave && interactionDraft && (
              <div className="lis-chat-save-banner">
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <circle cx="8" cy="8" r="7" fill="#10b981" opacity="0.15"/>
                  <path d="M5 8l2.5 2.5L11 5.5" stroke="#10b981" strokeWidth="1.5" strokeLinecap="round"/>
                </svg>
                <span>Interaction data captured. Ready to save?</span>
                <button className="lis-btn-save-chat" onClick={handleSaveFromChat}>
                  Save to CRM
                </button>
              </div>
            )}

            <div className="lis-chat-input-wrap">
              <input
                ref={chatInputRef}
                type="text"
                className="lis-chat-input"
                placeholder="Describe your interaction... (e.g. 'Met Dr. Chen today at UCSF, discussed Cardivex dosing')"
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) handleSendChat(); }}
                disabled={chatLoading}
              />
              <button
                className="lis-chat-send"
                onClick={handleSendChat}
                disabled={chatLoading || !chatInput.trim()}
              >
                <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
                  <path d="M2 8l12-6-5 6 5 6z" fill="currentColor"/>
                </svg>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LogInteractionScreen;
