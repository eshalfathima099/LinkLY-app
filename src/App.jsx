import React, { useState, useEffect } from 'react'
import './App.css'

/* ----------------- Helper UI components (top-level to avoid remounting) ----------------- */

const TopThemeToggle = ({ darkMode, setDarkMode }) => (
  <button className={`theme-toggle ${darkMode ? 'light-btn' : 'dark-btn'}`} onClick={() => setDarkMode(!darkMode)}>
    {darkMode ? '☀️' : '🌙'}
  </button>
)

const LivePreview = ({ name, username, bio, avatar, links, accentColor, darkMode, hideLinks = false, hideCopy = false, copyProfileLink, darkenColor }) => (
  <div className="preview small-preview" style={{ border: `4px solid ${accentColor}`, backgroundColor: darkMode ? '#060606' : '#f7ecd7' }}>
    <h3 className="username-text" style={{ color: accentColor }}>@{username || 'username'}</h3>
    {avatar && <img src={avatar} alt="Profile" className="avatar-image" style={{ border: `4px solid ${accentColor}` }} />}
    <p style={{ color: accentColor }}>{name || 'Your Name'}</p>
    <p>{bio || 'Your bio appears here...'}</p>

    {!hideLinks && (
      <div className="preview-links" style={{ marginTop: 12 }}>
        {links.filter(l => l.enabled).map(l => (
          <a key={l.id} href={l.url} target="_blank" rel="noreferrer">
            <button className="link-button" style={{ background: `linear-gradient(135deg, ${darkenColor(accentColor, 60)}, ${accentColor}, ${darkenColor(accentColor, 20)})` }}>{l.label}</button>
          </a>
        ))}
      </div>
    )}

    {!hideCopy && (
      <button className="copy-btn" style={{ backgroundColor: darkenColor(accentColor, 20) }} onClick={copyProfileLink}>
        Copy Profile Link
      </button>
    )}
  </div>
)

/* ----------------- Main App ----------------- */

function App() {
  // profile + links state
  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [username, setUsername] = useState('')
  const [avatar, setAvatar] = useState('')
  const [accentColor, setAccentColor] = useState('#6366f1')
  const [links, setLinks] = useState([])
  const [linkLabel, setLinkLabel] = useState('')
  const [linkUrl, setLinkUrl] = useState('')
  const [editingId, setEditingId] = useState(null)

  // UI state
  const [copied, setCopied] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [uploadStatus, setUploadStatus] = useState('idle')

  // navigation
  const [currentPage, setCurrentPage] = useState('home') // home, profile, linkManager, addLink, linkAdded, viewAll, linkly
  const [profileStep, setProfileStep] = useState(1)

  const darkenColor = (color, percent) => {
    const num = parseInt(color.slice(1), 16)
    const amt = Math.round(2.55 * percent)
    const R = Math.max((num >> 16) - amt, 0)
    const G = Math.max(((num >> 8) & 0x00ff) - amt, 0)
    const B = Math.max((num & 0x0000ff) - amt, 0)
    return `rgb(${R}, ${G}, ${B})`
  }

  // persist/load
  useEffect(() => {
    if (!loaded) return
    const data = { name, bio, username, avatar, accentColor, links, darkMode }
    localStorage.setItem('linkbio-data', JSON.stringify(data))
  }, [name, bio, username, avatar, accentColor, links, darkMode, loaded])

  useEffect(() => {
    const savedData = localStorage.getItem('linkbio-data')
    if (savedData) {
      const parsedData = JSON.parse(savedData)
      setName(parsedData.name || '')
      setBio(parsedData.bio || '')
      setUsername(parsedData.username || '')
      setAvatar(parsedData.avatar || '')
      setAccentColor(parsedData.accentColor || '#6366f1')
      setLinks(parsedData.links || [])
      setDarkMode(parsedData.darkMode || false)
    }
    setLoaded(true)
  }, [])

  const goTo = (page, opts = {}) => {
    if (page.startsWith('profileStep')) {
      setCurrentPage('profile')
      const step = parseInt(page.replace('profileStep', ''), 10)
      setProfileStep(step)
    } else {
      setCurrentPage(page)
    }
    if (opts.resetEditing) {
      setEditingId(null)
      setLinkLabel('')
      setLinkUrl('')
    }
  }

  const profileCreated = Boolean(name || username || bio || avatar)

  // link operations
  const addLink = () => {
    if (!linkLabel || !linkUrl) return
    if (editingId) {
      setLinks(prev => prev.map(l => l.id === editingId ? { ...l, label: linkLabel, url: linkUrl } : l))
      setEditingId(null)
    } else {
      setLinks(prev => [...prev, { id: Date.now(), label: linkLabel, url: linkUrl, enabled: true }])
    }
    setLinkLabel('')
    setLinkUrl('')
    if (currentPage === 'addLink') goTo('linkAdded')
  }

  const deleteLink = (id) => setLinks(prev => prev.filter(l => l.id !== id))
  const toggleLink = (id) =>
    setLinks(prev => prev.map(l =>
      l.id === id ? { ...l, enabled: !Boolean(l.enabled) } : l
    ))
  const editLink = (link) => {
    setEditingId(link.id)
    setLinkLabel(link.label)
    setLinkUrl(link.url)
    goTo('addLink')
  }

  const copyProfileLink = async () => {
    const profileLink = `https://linkbio.vercel.app/${username}`
    try {
      await navigator.clipboard.writeText(profileLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (e) {}
  }

  const handleFilePick = (file) => {
    if (!file) return
    setUploadStatus('uploading')
    setTimeout(() => {
      setAvatar(URL.createObjectURL(file))
      setUploadStatus('uploaded')
    }, 600)
  }


  const HomePage = (
    <div className="editor" style={{ backgroundColor: darkMode ? '#0b0b0b' : '#e7c34bbd' }}>
      <TopThemeToggle darkMode={darkMode} setDarkMode={setDarkMode} />
      <h1 className="app-title">LinkLY</h1>
      <br />
      <br />
      <h2 className="app-home-title">HOME</h2>

      <div style={{ display: 'flex', flexDirection: 'column', gap: 12, width: '100%', alignItems: 'center' }}>
        <button className="save-btn" style={{ backgroundColor: darkenColor(accentColor, 30), width: '80%' }} onClick={() => goTo('profileStep1')}>
          {profileCreated ? 'Edit Profile' : 'Setup Profile'}
        </button>

        <button className="action-btn" style={{ backgroundColor: darkenColor(accentColor, 30), width: '80%' }} onClick={() => goTo('linkManager')}>
          Link Manager
        </button>

        <button className="action-btn" style={{ backgroundColor: darkenColor(accentColor, 25), width: '80%' }} onClick={copyProfileLink}>
          {copied ? 'Copied!' : 'Copy Profile Link'}
        </button>

        <button className="action-btn" style={{ backgroundColor: darkenColor(accentColor, 20), width: '80%' }} onClick={() => goTo('linkly')}>
          View Linkly Page
        </button>

        {/* Accent color picker (label above, picker centered) */}
        <div className="accent-container">
          <div className="accent-label" style={{ color: darkMode ? '#fff' : '#111' }}>Accent</div>
          <input
            className="color-picker"
            type="color"
            value={accentColor}
            onChange={(e) => setAccentColor(e.target.value)}
            style={{ border: `3px solid ${accentColor}` }}
          />
        </div>
      </div>
    </div>
  )

  const ProfileStepPage = (
    <div className="editor" style={{ backgroundColor: darkMode ? '#0b0b0b' : '#e7c34bbd' }}>
      <TopThemeToggle darkMode={darkMode} setDarkMode={setDarkMode} />
      <h2>Profile Setup — Step {profileStep} / 3</h2>

      {/* preview card: no links, no copy button */}
      <div style={{ width: '100%', marginBottom: 12 }}>
        <LivePreview name={name} username={username} bio={bio} avatar={avatar} links={links} accentColor={accentColor} darkMode={darkMode} hideLinks={true} hideCopy={true} darkenColor={darkenColor} />
      </div>

      {profileStep === 1 && (
        <>
          <input className="form-input" type="text" placeholder="Name" value={name} onChange={e => setName(e.target.value)} />
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
            <button className="action-btn" style={{backgroundColor: darkenColor(accentColor, 25)}} onClick={() => goTo('home')}>Cancel</button>
            <button className="save-btn" style={{ backgroundColor: darkenColor(accentColor, 30) }} onClick={() => goTo('profileStep2')}>Save & Next</button>
          </div>
        </>
      )}

      {profileStep === 2 && (
        <>
          <input className="form-input" type="text" placeholder="Username" value={username} onChange={e => setUsername(e.target.value)} />
          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
            <button className="action-btn" style={{backgroundColor: darkenColor(accentColor, 25)}} onClick={() => goTo('profileStep1')}>Back</button>
            <button className="save-btn" style={{ backgroundColor: darkenColor(accentColor, 30) }} onClick={() => goTo('profileStep3')}>Save & Next</button>
          </div>
        </>
      )}

      {profileStep === 3 && (
        <>
          <textarea className="form-input" placeholder="Bio" value={bio} onChange={e => setBio(e.target.value)} />
          <h3 className="section-title">Upload Avatar</h3>

          <label className="file-upload-btn" style={{ backgroundColor: darkenColor(accentColor, 30) }}>
            {uploadStatus === 'uploading' ? 'Uploading...' : uploadStatus === 'uploaded' ? 'Uploaded ✓' : 'Choose image'}
            <input type="file" accept="image/*" hidden onChange={e => handleFilePick(e.target.files[0])} />
          </label>

          <h3 className="section-title">Or Paste Image URL</h3>
          <input className="form-input" type="text" placeholder="Image URL" value={avatar} onChange={e => setAvatar(e.target.value)} />

          <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
            <button className="action-btn" style={{backgroundColor: darkenColor(accentColor, 25)}} onClick={() => goTo('profileStep2')}>Back</button>
            <button className="save-btn" style={{ backgroundColor: darkenColor(accentColor, 30) }} onClick={() => goTo('linkManager')}>Save & Finish</button>
          </div>
        </>
      )}
    </div>
  )

  const LinkManagerPage = (
    <div className="editor" style={{ backgroundColor: darkMode ? '#0b0b0b' : '#e7c34bbd' }}>
      <TopThemeToggle darkMode={darkMode} setDarkMode={setDarkMode} />
      <h2>Link Manager</h2>

      <div style={{ display: 'flex', gap: 8, width: '100%', justifyContent: 'space-between' }}>
        <button className="action-btn" style={{ backgroundColor: darkenColor(accentColor, 30), width: '32%' }} onClick={() => goTo('addLink', { resetEditing: true })}>Add Link</button>
        <button className="action-btn" style={{ backgroundColor: darkenColor(accentColor, 25), width: '32%' }} onClick={() => goTo('viewAll')}>View All Links</button>
        <button className="action-btn" style={{ backgroundColor: darkenColor(accentColor, 20),width: '32%' }} onClick={() => goTo('home')}>Home</button>
      </div>

      <div style={{ marginTop: 12, width: '100%' }}>
        <p style={{ textAlign: 'center' }}>Manage links via "View All Links".</p>
      </div>
    </div>
  )

  const AddLinkPage = (
    <div className="editor" style={{ backgroundColor: darkMode ? '#0b0b0b' : '#e7c34bbd' }}>
      <TopThemeToggle darkMode={darkMode} setDarkMode={setDarkMode} />
      <h2>{editingId ? 'Edit Link' : 'Add Link'}</h2>

      <input className="form-input" value={linkLabel} onChange={e => setLinkLabel(e.target.value)} placeholder="Link label" />
      <input className="form-input" value={linkUrl} onChange={e => setLinkUrl(e.target.value)} placeholder="Link URL (https://...)" />

      <div style={{ display: 'flex', justifyContent: 'space-between', width: '100%' }}>
        <button className="action-btn" style={{backgroundColor: darkenColor(accentColor, 25)}} onClick={() => { setEditingId(null); setLinkLabel(''); setLinkUrl(''); goTo('linkManager') }}>Cancel</button>
        <button className="save-btn" style={{ backgroundColor: darkenColor(accentColor, 30) }} onClick={addLink}>{editingId ? 'Save' : 'Done'}</button>
      </div>
    </div>
  )

  const LinkAddedPage = (
    <div className="editor" style={{ backgroundColor: darkMode ? '#0b0b0b' : '#e7c34bbd' }}>
      <TopThemeToggle darkMode={darkMode} setDarkMode={setDarkMode} />
      <h2>Link Added Successfully</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 8, width: '100%', alignItems: 'center' }}>
        <button className="action-btn" style={{backgroundColor: darkenColor(accentColor, 30)}} onClick={() => goTo('addLink', { resetEditing: true })}>Add More Link</button>
        <button className="action-btn" style={{backgroundColor: darkenColor(accentColor, 25)}} onClick={() => goTo('linkManager')}>Go to Link Manager</button>
        <button className="action-btn" style={{backgroundColor: darkenColor(accentColor, 20)}} onClick={() => goTo('linkly')}>Go to Linkly Page</button>
      </div>
    </div>
  )

  const ViewAllLinksPage = (
    <div className="editor" style={{ backgroundColor: darkMode ? '#0b0b0b' : '#e7c34bbd' }}>
      <TopThemeToggle darkMode={darkMode} setDarkMode={setDarkMode} />
      <h2>All Links</h2>

      <div style={{ width: '100%' }}>
        {links.length === 0 ? <p>No links.</p> : links.map(l => (
          <div key={l.id} style={{ border: '1px solid gray', padding: 10, marginTop: 8 }}>
            <p style={{ margin: 0 }}>{l.label} — {l.url}</p>
            <div style={{ display: 'flex', gap: 8, marginTop: 8 }}>
              <button className="action-btn" style={{backgroundColor: darkenColor(accentColor, 20)}} onClick={() => editLink(l)}>Edit</button>
              <button className="action-btn" style={{backgroundColor: darkenColor(accentColor, 30)}} onClick={() => toggleLink(l.id)}>{l.enabled ? 'Disable' : 'Enable'}</button>
              <button className="action-btn" style={{backgroundColor: darkenColor(accentColor, 25)}} onClick={() => deleteLink(l.id)}>Delete</button>
            </div>
          </div>
        ))}
      </div>

      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <button className="action-btn" style={{backgroundColor: darkenColor(accentColor, 20)}} onClick={() => goTo('linkManager')}>Go to Link Manager</button>
        <button className="action-btn" style={{backgroundColor: darkenColor(accentColor, 25)}} onClick={() => goTo('home')}>Home</button>
      </div>
    </div>
  )

  const LinklyPage = (
    <div className="preview" style={{ border: `6px solid ${accentColor}`, backgroundColor: darkMode ? '#060606' : '#cdb154bd' }}>
      <TopThemeToggle darkMode={darkMode} setDarkMode={setDarkMode} />
      <h3 className="username-text" style={{ color: accentColor }}>@{username || 'username'}</h3>
      {avatar && <img src={avatar} alt="Profile" className="avatar-image" style={{ border: `5px solid ${accentColor}` }} />}
      <p style={{ color: accentColor }}>{name || 'Your Name'}</p>
      <p style={{color: 'white'}}>{bio || 'Your bio appears here...'}</p>

      <div style={{ display: 'flex', gap: 8, marginTop: 12 }}>
        <button className="copy-btn" style={{ backgroundColor: darkenColor(accentColor, 20) }} onClick={copyProfileLink}>{copied ? 'Copied!' : 'Copy Profile Link'}</button>
        <button className="home-btn" style={{ backgroundColor: darkenColor(accentColor, 30) }} onClick={() => goTo('home')}>Home</button>
      </div>

      <div className="preview-links" style={{ marginTop: 18 }}>
        {links
          .filter(link => link.enabled === true)
          .map(link => (
            <a key={link.id} href={link.url} target="_blank" rel="noreferrer">
              <button
                className="link-button"
                style={{
                  background: `linear-gradient(
                    135deg,
                    ${darkenColor(accentColor, 60)},
                    ${accentColor},
                    ${darkenColor(accentColor, 20)}
                  )`
                }}
              >
                {link.label}
              </button>
            </a>
          ))}
      </div>
    </div>
  )

  /* ----------------- Main render ----------------- */
  return (
    <div className="container" style={{ backgroundColor: darkMode ? '#131212' : '#e7c34bbd' }}>
      {currentPage === 'home' && HomePage}
      {currentPage === 'profile' && ProfileStepPage}
      {currentPage === 'linkManager' && LinkManagerPage}
      {currentPage === 'addLink' && AddLinkPage}
      {currentPage === 'linkAdded' && LinkAddedPage}
      {currentPage === 'viewAll' && ViewAllLinksPage}
      {currentPage === 'linkly' && LinklyPage}
    </div>
  )
}

export default App