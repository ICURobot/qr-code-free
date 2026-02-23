import { useState, useRef } from 'react'
import { QRCodeCanvas } from 'qrcode.react'
import './App.css'

const TABS = ['URL', 'Text', 'Contact']

function normalizeUrl(url) {
  const trimmed = url.trim()
  if (!trimmed) return ''
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  return `https://${trimmed}`
}

function buildVCard({ firstName, lastName, phone, email, company, website }) {
  const name = [lastName, firstName].filter(Boolean).join(';')
  const fullName = [firstName, lastName].filter(Boolean).join(' ')
  const url = website ? normalizeUrl(website) : ''
  const lines = [
    'BEGIN:VCARD',
    'VERSION:3.0',
    `N:${name}`,
    `FN:${fullName}`,
    phone ? `TEL:${phone}` : '',
    email ? `EMAIL:${email}` : '',
    company ? `ORG:${company}` : '',
    url ? `URL:${url}` : '',
    'END:VCARD',
  ]
  return lines.filter(Boolean).join('\n')
}

function UrlForm({ value, onChange }) {
  return (
    <div className="form-group">
      <label htmlFor="url-input">Website URL</label>
      <input
        id="url-input"
        type="text"
        placeholder="example.com or https://example.com"
        value={value}
        onChange={e => onChange(e.target.value)}
        autoComplete="off"
        spellCheck={false}
      />
      <p className="hint">
        <code>https://</code> will be added automatically if omitted — scanners
        will open the URL directly, not search for it.
      </p>
    </div>
  )
}

function TextForm({ value, onChange }) {
  return (
    <div className="form-group">
      <label htmlFor="text-input">Plain Text</label>
      <textarea
        id="text-input"
        placeholder="Enter any text to encode…"
        value={value}
        onChange={e => onChange(e.target.value)}
        rows={4}
      />
    </div>
  )
}

function ContactForm({ value, onChange }) {
  const set = field => e => onChange({ ...value, [field]: e.target.value })
  return (
    <div className="contact-form">
      <div className="form-row">
        <div className="form-group">
          <label>First Name</label>
          <input
            type="text"
            placeholder="Jane"
            value={value.firstName}
            onChange={set('firstName')}
          />
        </div>
        <div className="form-group">
          <label>Last Name</label>
          <input
            type="text"
            placeholder="Smith"
            value={value.lastName}
            onChange={set('lastName')}
          />
        </div>
      </div>
      <div className="form-group">
        <label>Phone</label>
        <input
          type="tel"
          placeholder="+1 555 000 0000"
          value={value.phone}
          onChange={set('phone')}
        />
      </div>
      <div className="form-group">
        <label>Email</label>
        <input
          type="email"
          placeholder="jane@example.com"
          value={value.email}
          onChange={set('email')}
        />
      </div>
      <div className="form-group">
        <label>Company</label>
        <input
          type="text"
          placeholder="Acme Inc."
          value={value.company}
          onChange={set('company')}
        />
      </div>
      <div className="form-group">
        <label>Website</label>
        <input
          type="text"
          placeholder="example.com"
          value={value.website}
          onChange={set('website')}
        />
      </div>
    </div>
  )
}

const EMPTY_CONTACT = {
  firstName: '',
  lastName: '',
  phone: '',
  email: '',
  company: '',
  website: '',
}

export default function App() {
  const [activeTab, setActiveTab] = useState('URL')
  const [urlValue, setUrlValue] = useState('')
  const [textValue, setTextValue] = useState('')
  const [contactValue, setContactValue] = useState(EMPTY_CONTACT)
  const [size, setSize] = useState(240)
  const [fgColor, setFgColor] = useState('#000000')
  const [bgColor, setBgColor] = useState('#ffffff')
  const canvasRef = useRef(null)

  function getQrValue() {
    if (activeTab === 'URL') return normalizeUrl(urlValue)
    if (activeTab === 'Text') return textValue.trim()
    if (activeTab === 'Contact') return buildVCard(contactValue)
    return ''
  }

  const qrValue = getQrValue()
  const hasValue = qrValue.length > 0

  function handleDownload() {
    const canvas = canvasRef.current?.querySelector('canvas')
    if (!canvas) return
    const link = document.createElement('a')
    link.download = `qr-${activeTab.toLowerCase()}.png`
    link.href = canvas.toDataURL('image/png')
    link.click()
  }

  const tabIcons = { URL: '🔗', Text: '📝', Contact: '👤' }

  return (
    <div className="app">
      <header className="app-header">
        <h1>QR Code Generator</h1>
        <p className="subtitle">Create QR codes for URLs, plain text, or contact cards</p>
      </header>

      <main className="app-main">
        <section className="card input-card">
          <nav className="tabs" role="tablist">
            {TABS.map(tab => (
              <button
                key={tab}
                role="tab"
                aria-selected={activeTab === tab}
                className={`tab-btn${activeTab === tab ? ' active' : ''}`}
                onClick={() => setActiveTab(tab)}
              >
                <span className="tab-icon">{tabIcons[tab]}</span>
                {tab}
              </button>
            ))}
          </nav>

          <div className="tab-content">
            {activeTab === 'URL' && (
              <UrlForm value={urlValue} onChange={setUrlValue} />
            )}
            {activeTab === 'Text' && (
              <TextForm value={textValue} onChange={setTextValue} />
            )}
            {activeTab === 'Contact' && (
              <ContactForm value={contactValue} onChange={setContactValue} />
            )}
          </div>

          <div className="options-bar">
            <div className="option-group">
              <label htmlFor="size-range">
                Size <span className="size-label">{size}px</span>
              </label>
              <input
                id="size-range"
                type="range"
                min={128}
                max={512}
                step={16}
                value={size}
                onChange={e => setSize(Number(e.target.value))}
              />
            </div>

            <div className="color-options">
              <label className="color-option">
                <span>Foreground</span>
                <input
                  type="color"
                  value={fgColor}
                  onChange={e => setFgColor(e.target.value)}
                />
                <span
                  className="color-swatch"
                  style={{ background: fgColor }}
                />
              </label>
              <label className="color-option">
                <span>Background</span>
                <input
                  type="color"
                  value={bgColor}
                  onChange={e => setBgColor(e.target.value)}
                />
                <span
                  className="color-swatch"
                  style={{ background: bgColor }}
                />
              </label>
            </div>
          </div>
        </section>

        <section className="card output-card">
          <h2 className="output-title">Your QR Code</h2>
          <div className="qr-wrapper" ref={canvasRef}>
            {hasValue ? (
              <QRCodeCanvas
                value={qrValue}
                size={size}
                fgColor={fgColor}
                bgColor={bgColor}
                level="M"
                includeMargin={true}
              />
            ) : (
              <div
                className="qr-placeholder"
                style={{ width: size, height: size }}
              >
                <svg viewBox="0 0 24 24" fill="none" className="placeholder-icon">
                  <rect x="3" y="3" width="8" height="8" rx="1" stroke="currentColor" strokeWidth="1.5" />
                  <rect x="13" y="3" width="8" height="8" rx="1" stroke="currentColor" strokeWidth="1.5" />
                  <rect x="3" y="13" width="8" height="8" rx="1" stroke="currentColor" strokeWidth="1.5" />
                  <rect x="13" y="13" width="4" height="4" fill="currentColor" rx="0.5" />
                  <rect x="19" y="13" width="2" height="2" fill="currentColor" rx="0.5" />
                  <rect x="13" y="19" width="2" height="2" fill="currentColor" rx="0.5" />
                  <rect x="19" y="17" width="2" height="4" fill="currentColor" rx="0.5" />
                  <rect x="5" y="5" width="4" height="4" fill="currentColor" rx="0.5" />
                  <rect x="15" y="5" width="4" height="4" fill="currentColor" rx="0.5" />
                  <rect x="5" y="15" width="4" height="4" fill="currentColor" rx="0.5" />
                </svg>
                <span>Fill in the form to generate your QR code</span>
              </div>
            )}
          </div>

          {hasValue && (
            <div className="qr-actions">
              <button className="btn-primary" onClick={handleDownload}>
                ↓ Download PNG
              </button>
              {activeTab === 'URL' && (
                <p className="encoded-value">
                  Encodes:{' '}
                  <a href={qrValue} target="_blank" rel="noopener noreferrer">
                    {qrValue}
                  </a>
                </p>
              )}
            </div>
          )}
        </section>
      </main>
    </div>
  )
}
