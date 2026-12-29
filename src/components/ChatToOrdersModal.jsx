import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  MessageSquarePlus,
  Sparkles,
  Trash2,
  X,
} from 'lucide-react';
import useFocusTrap from '../hooks/useFocusTrap';
import { findLikelyDuplicate, parseChatMessages } from '../utils/chatParser';
import { hasValidationErrors, validateOrderForm } from '../utils/validation';
import CustomSelect from './CustomSelect';

const PRIORITY_OPTIONS = [
  { value: '', label: 'Select priority...' },
  { value: 'HIGH', label: 'High Priority' },
  { value: 'MEDIUM', label: 'Medium Priority' },
  { value: 'LOW', label: 'Low Priority' },
];

function buildExampleChat(chefs) {
  const c1 = chefs[0]?.name || 'Alex';
  const c2 = chefs[1]?.name || 'Sam';
  const c3 = chefs[2]?.name || c1;
  return [
    `[28/12/26, 10:15 AM] ${c1}: Good morning everyone!`,
    `[28/12/26, 10:16 AM] ${c1}: ${c2} needs to book the auditorium by Friday urgent.`,
    `${c3} will create the teaser reel by tomorrow`,
    `kal tak poster bana do @${c1} urgent`,
  ].join('\n');
}

export default function ChatToOrdersModal({
  chefs,
  existingOrders,
  now,
  onAddOrders,
  onClose,
}) {
  const [rawText, setRawText] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [hasParsed, setHasParsed] = useState(false);
  const [ignoredCount, setIgnoredCount] = useState(0);
  const [errorsById, setErrorsById] = useState({});
  const [validationBanner, setValidationBanner] = useState('');
  const textareaRef = useRef(null);
  const modalRef = useRef(null);

  useFocusTrap(modalRef, true);

  useEffect(() => {
    const timer = window.setTimeout(() => textareaRef.current?.focus(), 50);
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      window.clearTimeout(timer);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  const chefOptions = useMemo(
    () => [
      { value: '', label: 'Select chef...' },
      ...chefs.map((chef) => ({ value: chef.id, label: chef.name })),
    ],
    [chefs]
  );

  const sampleLine = useMemo(() => {
    const name = chefs[0]?.name || 'Alex';
    return `${name} will book the auditorium by Friday urgent`;
  }, [chefs]);

  const handleTryExample = () => {
    setRawText(buildExampleChat(chefs));
    setHasParsed(false);
    setSuggestions([]);
    setErrorsById({});
    setValidationBanner('');
    textareaRef.current?.focus();
  };

  const handleParse = () => {
    const result = parseChatMessages(rawText, chefs, existingOrders, now);
    setSuggestions(result.suggestions);
    setIgnoredCount(result.ignoredCount);
    setErrorsById({});
    setValidationBanner('');
    setHasParsed(true);
  };

  const updateSuggestion = (tempId, field, value) => {
    setSuggestions((prev) =>
      prev.map((item) => {
        if (item.tempId !== tempId) return item;
        const updated = { ...item, [field]: value };
        if (field === 'title') {
          const dup = findLikelyDuplicate(value, existingOrders);
          updated.duplicateOf = dup ? `#${dup.id}: ${dup.title}` : null;
        }
        return updated;
      })
    );
    if (errorsById[tempId]?.[field]) {
      setErrorsById((prev) => {
        const nextItem = { ...prev[tempId] };
        delete nextItem[field];
        const next = { ...prev, [tempId]: nextItem };
        if (Object.keys(nextItem).length === 0) delete next[tempId];
        return next;
      });
    }
    if (validationBanner) setValidationBanner('');
  };

  const removeSuggestion = (tempId) => {
    setSuggestions((prev) => prev.filter((item) => item.tempId !== tempId));
    setErrorsById((prev) => {
      const next = { ...prev };
      delete next[tempId];
      return next;
    });
  };

  const approvedCount = suggestions.filter((s) => s.approved).length;
  const isParseDisabled = !rawText.trim();

  const handleAddApproved = () => {
    const approved = suggestions.filter((s) => s.approved);
    if (approved.length === 0) return;

    const nextErrors = {};
    const validPayloads = [];

    approved.forEach((item) => {
      const itemErrors = validateOrderForm(
        {
          title: item.title,
          description: '',
          chefId: item.chefId,
          deadline: item.deadline,
          priority: item.priority,
          status: 'todo',
        },
        { isEditing: false }
      );

      if (hasValidationErrors(itemErrors)) {
        nextErrors[item.tempId] = itemErrors;
      } else {
        validPayloads.push({
          title: item.title.trim(),
          description: `Imported from chat: "${item.sourceText}"`,
          chefId: item.chefId,
          deadline: new Date(item.deadline).toISOString(),
          priority: item.priority,
          status: 'todo',
          isOutdoorEvent: false,
          eventDate: null,
        });
      }
    });

    // Block adding if ANY approved suggestion is missing required fields or has a past deadline
    const invalidCount = Object.keys(nextErrors).length;
    if (invalidCount > 0) {
      setErrorsById(nextErrors);
      setValidationBanner(
        `Fix ${invalidCount} ${
          invalidCount === 1 ? 'order' : 'orders'
        } highlighted below (missing fields or past deadline) before adding.`
      );
      return;
    }

    onAddOrders(validPayloads);
    onClose();
  };

  const isDeadlinePast = (deadlineStr) => {
    if (!deadlineStr) return false;
    const parsed = new Date(deadlineStr);
    if (Number.isNaN(parsed.getTime())) return false;
    return parsed.getTime() <= now;
  };

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="chat-orders-title"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <div className="modal-panel modal-panel-lg" ref={modalRef}>
        <div className="modal-header chat-modal-header">
          <div className="modal-title-wrap">
            <span className="chat-modal-icon" aria-hidden="true">
              <MessageSquarePlus size={19} strokeWidth={2.1} />
            </span>
            <div>
              <h2 id="chat-orders-title" className="modal-title">
                Turn Chat Into Orders
              </h2>
              <p className="modal-subtitle">
                Paste WhatsApp or Discord messages &mdash; unknown fields stay blank for you to review.
              </p>
            </div>
          </div>

          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close chat parser modal"
            style={{ width: 34, height: 34 }}
          >
            <X size={16} />
          </button>
        </div>

        <div className="modal-form">
          <div className="chat-input-card">
            <div className="chat-input-header">
              <label htmlFor="chat-paste-input" className="form-label">
                Paste group chat messages
              </label>
              <button
                type="button"
                className="chat-example-btn"
                onClick={handleTryExample}
              >
                <Sparkles size={12} aria-hidden="true" />
                <span>Try an example</span>
              </button>
            </div>

            <textarea
              ref={textareaRef}
              id="chat-paste-input"
              className="form-control chat-textarea"
              rows={5}
              placeholder="Paste your group chat here, one message per line"
              value={rawText}
              onChange={(e) => setRawText(e.target.value)}
            />

            <div className="chat-hint-chips" aria-label="Supported formats">
              <span className="chat-hint-chip">WhatsApp / Discord</span>
              <span className="chat-hint-chip">today / tomorrow</span>
              <span className="chat-hint-chip">kal tak / aaj tak</span>
              <span className="chat-hint-chip">by Friday</span>
              <span className="chat-hint-chip">@Chef</span>
            </div>

            <div className="chat-parse-row">
              <span className="outdoor-helper-text">
                {isParseDisabled
                  ? 'Paste at least one message above to enable parsing.'
                  : 'Rule-based parser (no AI API) — review suggestions before adding.'}
              </span>
              <button
                type="button"
                className={`chat-parse-btn ${isParseDisabled ? 'is-disabled' : ''}`}
                onClick={handleParse}
                disabled={isParseDisabled}
              >
                <Sparkles size={14} aria-hidden="true" />
                <span>Parse Messages</span>
              </button>
            </div>
          </div>

          {hasParsed && (
            <div className="chat-results-section">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                <span className="form-label">
                  Suggested orders ({suggestions.length})
                </span>
                {ignoredCount > 0 && (
                  <span className="phase-badge tabular-nums">
                    {ignoredCount} ignored (greetings / non-tasks)
                  </span>
                )}
              </div>

              {validationBanner && (
                <div className="weather-ticket-strip error" role="alert">
                  <span className="weather-ticket-strip-content">
                    <AlertCircle size={13} aria-hidden="true" />
                    <span>{validationBanner}</span>
                  </span>
                </div>
              )}

              {suggestions.length === 0 ? (
                <div className="search-empty-state" style={{ padding: 24 }}>
                  <h3>No tasks found</h3>
                  <p>
                    Try a message like{' '}
                    <code style={{ color: 'var(--accent-gold)' }}>
                      &ldquo;{sampleLine}&rdquo;
                    </code>
                  </p>
                </div>
              ) : (
                <div className="chat-suggestion-list">
                  {suggestions.map((item) => {
                    const itemErrors = errorsById[item.tempId] || {};
                    const pastFlag = isDeadlinePast(item.deadline);
                    return (
                      <div
                        key={item.tempId}
                        className={`chat-suggestion-card ${
                          item.approved ? '' : 'is-unchecked'
                        } ${item.duplicateOf ? 'has-duplicate' : ''}`}
                      >
                        <div className="chat-suggestion-top">
                          <label className="outdoor-checkbox-label" style={{ flex: 1, minWidth: 0 }}>
                            <input
                              type="checkbox"
                              className="outdoor-checkbox"
                              checked={item.approved}
                              onChange={(e) =>
                                updateSuggestion(item.tempId, 'approved', e.target.checked)
                              }
                            />
                            <span style={{ fontSize: 12, color: 'var(--text-muted)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                              From: &ldquo;{item.sourceText}&rdquo;
                            </span>
                          </label>

                          <button
                            type="button"
                            className="card-icon-btn danger"
                            onClick={() => removeSuggestion(item.tempId)}
                            aria-label="Remove suggestion"
                            title="Remove suggestion"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>

                        {item.duplicateOf && (
                          <div className="weather-ticket-strip warning">
                            <span className="weather-ticket-strip-content">
                              <AlertTriangle size={13} aria-hidden="true" />
                              <span>Likely duplicate of {item.duplicateOf}</span>
                            </span>
                          </div>
                        )}

                        {pastFlag && !itemErrors.deadline && (
                          <div className="weather-ticket-strip error">
                            <span className="weather-ticket-strip-content">
                              <AlertCircle size={13} aria-hidden="true" />
                              <span>Past deadline &mdash; please update before adding</span>
                            </span>
                          </div>
                        )}

                        <div className="form-field">
                          <input
                            type="text"
                            className={`form-control ${itemErrors.title ? 'has-error' : ''}`}
                            placeholder="Order title *"
                            value={item.title}
                            onChange={(e) =>
                              updateSuggestion(item.tempId, 'title', e.target.value)
                            }
                            aria-label="Suggested order title"
                          />
                          {itemErrors.title && (
                            <span className="form-error" role="alert">
                              <AlertCircle size={12} aria-hidden="true" />
                              {itemErrors.title}
                            </span>
                          )}
                        </div>

                        <div className="chat-suggestion-fields">
                          <div className="form-field">
                            <CustomSelect
                              value={item.chefId}
                              options={chefOptions}
                              onChange={(val) =>
                                updateSuggestion(item.tempId, 'chefId', val)
                              }
                              ariaLabel="Suggested chef"
                              isActive={Boolean(item.chefId)}
                            />
                            {itemErrors.chefId && (
                              <span className="form-error" role="alert">
                                <AlertCircle size={12} aria-hidden="true" />
                                {itemErrors.chefId}
                              </span>
                            )}
                          </div>

                          <div className="form-field">
                            <input
                              type="datetime-local"
                              className={`form-control ${
                                itemErrors.deadline || pastFlag ? 'has-error' : ''
                              }`}
                              style={{ height: 36, fontSize: 12.5 }}
                              value={item.deadline}
                              onChange={(e) =>
                                updateSuggestion(item.tempId, 'deadline', e.target.value)
                              }
                              aria-label="Suggested deadline"
                            />
                            {itemErrors.deadline && (
                              <span className="form-error" role="alert">
                                <AlertCircle size={12} aria-hidden="true" />
                                {itemErrors.deadline}
                              </span>
                            )}
                          </div>

                          <div className="form-field">
                            <CustomSelect
                              value={item.priority}
                              options={PRIORITY_OPTIONS}
                              onChange={(val) =>
                                updateSuggestion(item.tempId, 'priority', val)
                              }
                              ariaLabel="Suggested priority"
                              isActive={Boolean(item.priority)}
                              align="right"
                            />
                            {itemErrors.priority && (
                              <span className="form-error" role="alert">
                                <AlertCircle size={12} aria-hidden="true" />
                                {itemErrors.priority}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          <div className="modal-actions chat-modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancel
            </button>
            {hasParsed && suggestions.length > 0 && (
              <button
                type="button"
                className="btn-primary modal-submit-btn"
                onClick={handleAddApproved}
                disabled={approvedCount === 0}
                style={{ opacity: approvedCount > 0 ? 1 : 0.5 }}
              >
                Add {approvedCount} Approved {approvedCount === 1 ? 'Order' : 'Orders'}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
