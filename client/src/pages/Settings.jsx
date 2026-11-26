import { useEffect, useState } from 'react';
import { Button, Input } from '@fluentui/react-components';
import { CheckmarkCircle24Regular, Server24Regular } from '@fluentui/react-icons';
import { request } from '../api.js';
import PageHeader from '../components/PageHeader.jsx';

export default function Settings() {
  const [connection, setConnection] = useState('checking');
  const [storeName, setStoreName] = useState(() => localStorage.getItem('techmart.storeName') || 'TechMart');
  const [supportEmail, setSupportEmail] = useState(() => localStorage.getItem('techmart.supportEmail') || 'support@techmart.example');
  const [message, setMessage] = useState('');
  useEffect(() => {
    request('/health').then(() => setConnection('connected')).catch(() => setConnection('offline'));
  }, []);

  return (
    <>
      <PageHeader title="Settings" description="Manage your store preferences and application connection." />
      <div className="settings-grid">
        <article className="panel settings-card">
          <div className="settings-card-title"><div className="settings-icon"><Server24Regular /></div><div><h3>API connection</h3><p>Application server status and connection details.</p></div></div>
          <div className="setting-row"><div><strong>Connection status</strong><span>TechMart REST API</span></div><span className={`connection-status ${connection}`}>{connection === 'connected' ? <><CheckmarkCircle24Regular /> Connected</> : connection === 'checking' ? 'Checking…' : 'Unavailable'}</span></div>
          <label className="form-field settings-field"><span>API base URL</span><Input value={import.meta.env.VITE_API_URL || '/api'} readOnly /></label>
          <p className="helper-text">Configure VITE_API_URL in the client environment to use a custom API endpoint.</p>
        </article>
        <article className="panel settings-card">
          <div className="settings-card-title"><div className="settings-icon green"><CheckmarkCircle24Regular /></div><div><h3>Store profile</h3><p>Basic details for your admin workspace.</p></div></div>
          <label className="form-field settings-field"><span>Store name</span><Input value={storeName} onChange={(_, data) => { setStoreName(data.value); setMessage(''); }} /></label>
          <label className="form-field settings-field"><span>Support email</span><Input type="email" value={supportEmail} onChange={(_, data) => { setSupportEmail(data.value); setMessage(''); }} /></label>
          <Button appearance="primary" onClick={() => {
            localStorage.setItem('techmart.storeName', storeName);
            localStorage.setItem('techmart.supportEmail', supportEmail);
            setMessage('Store preferences saved on this device.');
          }}>Save preferences</Button>
          {message && <span className="settings-message" role="status">{message}</span>}
        </article>
      </div>
    </>
  );
}
