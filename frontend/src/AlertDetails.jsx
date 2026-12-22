
import { useEffect, useState } from "react";
import { getAlertDetail, updateAlert } from "./api";

function AlertDetails({ alertId, onClose, onUpdated }) {
  const [alert, setAlert] = useState(null);
  const [investigationNotes, setInvestigationNotes] = useState("");
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    async function loadAlert() {
      try {
        setLoading(true);
        setError("");

        const data = await getAlertDetail(alertId);

        console.log("ALERT API DATA:", data);
        console.log("INVESTIGATION NOTES:", data.investigation_notes);

        setAlert(data);
        setInvestigationNotes(data.investigation_notes || "");
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    }

    loadAlert();
  }, [alertId]);

  async function handleSaveNotes() {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const updatedAlert = await updateAlert(alertId, {
        investigation_notes: investigationNotes,
      });

      setAlert(updatedAlert);
      setInvestigationNotes(updatedAlert.investigation_notes || "");
      setSuccess("Investigation notes saved successfully.");

      if (onUpdated) {
        onUpdated(updatedAlert);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function handleResolutionToggle() {
    try {
      setSaving(true);
      setError("");
      setSuccess("");

      const updatedAlert = await updateAlert(alertId, {
        is_resolved: !alert.is_resolved,
        investigation_notes: investigationNotes,
      });

      setAlert(updatedAlert);
      setInvestigationNotes(updatedAlert.investigation_notes || "");

      setSuccess(
        updatedAlert.is_resolved
          ? "Alert marked as resolved."
          : "Alert reopened successfully."
      );

      if (onUpdated) {
        onUpdated(updatedAlert);
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p>Loading alert details...</p>;
  }

  if (error && !alert) {
    return (
      <section className="panel alert-details">
        <p className="error-message">{error}</p>
        <button onClick={onClose}>Back to alerts</button>
      </section>
    );
  }

  if (!alert) {
    return <p>Alert not found.</p>;
  }

  return (
    <section className="panel alert-details">
      <div className="panel-heading">
        <div>
          <h3>Alert Investigation</h3>
          <p>Review and manage security incident #{alert.id}</p>
        </div>

        <button
          className="view-all-button"
          onClick={onClose}
        >
          Back to alerts
        </button>
      </div>

      <div className="alert-detail-grid">
        <div className="detail-item">
          <span>THREAT TYPE</span>
          <strong>{alert.alert_type}</strong>
        </div>

        <div className="detail-item">
          <span>SEVERITY</span>
          <strong>{alert.severity}</strong>
        </div>

        <div className="detail-item">
          <span>SOURCE IP</span>
          <strong>{alert.source_ip}</strong>
        </div>

        <div className="detail-item">
          <span>STATUS</span>
          <strong>
            {alert.is_resolved ? "Resolved" : "Open"}
          </strong>
        </div>

        <div className="detail-item">
          <span>DETECTED</span>
          <strong>
            {new Date(alert.created_at).toLocaleString()}
          </strong>
        </div>

        <div className="detail-item">
          <span>RESOLVED AT</span>
          <strong>
            {alert.resolved_at
              ? new Date(alert.resolved_at).toLocaleString()
              : "Not resolved"}
          </strong>
        </div>
      </div>

      <div className="alert-description">
        <h4>Threat Description</h4>
        <p>{alert.description}</p>
      </div>

      <div className="investigation-section">
        <h4>Investigation Notes</h4>

        <textarea
          value={investigationNotes}
          onChange={(event) =>
            setInvestigationNotes(event.target.value)
          }
          placeholder="Record investigation findings, actions taken, and recommendations..."
          rows={6}
        />

        <div className="investigation-actions">
          <button
            className="view-all-button"
            onClick={handleSaveNotes}
            disabled={saving}
          >
            {saving ? "Saving..." : "Save Notes"}
          </button>

          <button
            className={
              alert.is_resolved
                ? "reopen-alert-button"
                : "resolve-alert-button"
            }
            onClick={handleResolutionToggle}
            disabled={saving}
          >
            {saving
              ? "Updating..."
              : alert.is_resolved
                ? "Reopen Alert"
                : "Resolve Alert"}
          </button>
        </div>

        {error && (
          <p className="error-message">{error}</p>
        )}

        {success && (
          <p className="success-message">{success}</p>
        )}
      </div>
    </section>
  );
}

export default AlertDetails;
