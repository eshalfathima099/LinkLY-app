import { useState, useEffect } from 'react'
import './App.css'

function App() {

  const [name, setName] = useState('')
  const [bio, setBio] = useState('')
  const [username, setUsername] = useState('')
  const [avatar, setAvatar] = useState('')
  const [accentColor, setAccentColor] = useState('#6366f1')
  const [links, setLinks] = useState([])
  const [linkLabel, setLinkLabel] = useState('')
  const [linkUrl, setLinkUrl] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [copied, setCopied] = useState(false)
  const [loaded, setLoaded] = useState(false)
  const [darkMode, setDarkMode] = useState(false)
  const [showPreview, setShowPreview] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadStatus, setUploadStatus] = useState('idle')

  const darkenColor = (color, percent) => {
    const num = parseInt(color.slice(1), 16)

    const amt = Math.round(2.55 * percent)

    const R = Math.max((num >> 16) - amt, 0)
    const G = Math.max(((num >> 8) & 0x00ff) - amt, 0)
    const B = Math.max((num & 0x0000ff) - amt, 0)

    return `rgb(${R}, ${G}, ${B})`
  }

  useEffect(() => {
    if (!loaded) return

    const data = {
      name,
      bio,
      username,
      avatar,
      accentColor,
      links,
      darkMode
    }
    
    console.log("Saving:", data)

    localStorage.setItem(
      'linkbio-data',
      JSON.stringify(data)
    )
  }, [
    name,
    bio,
    username,
    avatar,
    accentColor,
    links,
    darkMode
  ])

  useEffect(() => {
    const savedData =
      localStorage.getItem('linkbio-data')
    
    console.log("LOADING:", savedData)

    if (savedData) {
      const parsedData =
        JSON.parse(savedData)
 
      setName(parsedData.name || '')
      setBio(parsedData.bio || '')
      setUsername(parsedData.username || '')
      setAvatar(parsedData.avatar || '')
      setAccentColor(
        parsedData.accentColor || '#6366f1'
      )
      setLinks(parsedData.links || [])
      setDarkMode(parsedData.darkMode || false)
    }
    setLoaded(true)

  }, [])

  const addLink = () => {
  if (!linkLabel || !linkUrl) return

  if (editingId) {
    setLinks(
      links.map((link) =>
        link.id === editingId
          ? {
              ...link,
              label: linkLabel,
              url: linkUrl
            }
          : link
      )
    )

    setEditingId(null)
  } else {
    const newLink = {
      id: Date.now(),
      label: linkLabel,
      url: linkUrl,
      enabled: true
    }

    setLinks([...links, newLink])
  }

  setLinkLabel('')
  setLinkUrl('')
}

  const deleteLink = (id) => {
    setLinks(
      links.filter((link) => link.id !== id)
    )
  }

  const toggleLink = (id) => {
    setLinks(
      links.map((link) =>
        link.id === id
          ? {
              ...link,
              enabled: !link.enabled
            }
          : link
      )
    )
  }

  const editLink = (link) => {
    setLinkLabel(link.label)
    setLinkUrl(link.url)

    setEditingId(link.id)
  }

  const copyProfileLink = async () => {
    const profileLink = `https://linkbio.vercel.app/${username}`

    await navigator.clipboard.writeText(profileLink)

    setCopied(true)

    setTimeout(() => {
      setCopied(false)
    }, 2000)
  }
  return (

    //container
    <div
      className="container"
      style={{
        backgroundColor: darkMode ? '#131212' : '#e7c34bbd',
        color: darkMode ? '#ffffff' : '#000000'
      }}
    >

      
      {!showPreview ? (
        <div
          className="editor"
          style={{
            backgroundColor: darkMode ? '#0b0b0b' : '#e7c34bbd',
            color: darkMode ? '#ffffff' : '#000000'
          }}
          
      >    <button
            className={`theme-toggle ${darkMode ? 'light-btn' : 'dark-btn'}`}
            onClick={() => setDarkMode(!darkMode)}
            >
          {darkMode ? '☀️' : '🌙'}
          </button>

          <h1 className="app-title">
            LinkLY
          </h1>

          <h2>Profile Setup</h2>

          <input
            type="text"
            className="form-input"
            placeholder="Name"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />

          <input
            type="text"
            className="form-input"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
          />

          <textarea
            placeholder="Bio"
            className="form-input"
            value={bio}
            onChange={(e) => setBio(e.target.value)}
          />

          <h3 className="section-title">
            Upload Image
          </h3>

          <label
            className="file-upload-btn"
            style={{
              backgroundColor: darkenColor(accentColor, 30)
            }}
          >
            {
              uploadStatus === 'uploading'
                ? 'Uploading Image...'
                : uploadStatus === 'uploaded'
                ? 'Image Uploaded ✓'
                : 'Choose Image'
            }

            <input
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const file = e.target.files[0]

                if (file) {
                  setUploadStatus('uploading')

                  setTimeout(() => {
                    setAvatar(URL.createObjectURL(file))
                    setUploadStatus('uploaded')
                  }, 2000)
                }
              }}
            />
          </label>

          <h3 className="section-title">
            Or Paste Image URL
          </h3>

          <input
            type="text"
            className="form-input"
            placeholder="Image URL"
            onChange={(e) => setAvatar(e.target.value)}
          />

          <div className="bottom-row">

            <div className="color-section">
              <label className="section-title">
                Color
              </label>

              <input
                className="color-picker"
                type="color"
                value={accentColor}
                onChange={(e) => setAccentColor(e.target.value)}
                style={{
                  border: `3px solid ${accentColor}`
                }}
              />
            </div>

            <button
              className="save-btn"
              style={{
                backgroundColor: darkenColor(accentColor, 30)
              }}
              onClick={() => setShowPreview(true)}
            >
              Save Profile
            </button>

          </div>

          <h2>Link Manager</h2>

          <input
            className="form-input"
            type="text"
            placeholder="Link Label"
            value={linkLabel}
            onChange={(e) => setLinkLabel(e.target.value)}
          />

          <input
            type="text"
            className="form-input"
            placeholder="Link URL"
            value={linkUrl}
            onChange={(e) => setLinkUrl(e.target.value)}
          />

          <button
            className="action-btn"
            style={{
              backgroundColor: darkenColor(accentColor, 30)
            }}
            onClick={addLink}
          >
            {editingId ? 'Save Changes' : 'Add Link'}
          </button>

          
          {links.map((link) => (
            <div
              key={link.id}
              style={{
                border: '1px solid gray',
                padding: '10px',
                marginTop: '10px'
              }}
            >
              <p>{link.label}</p>

              <button
                className="action-btn"
                style={{
                  backgroundColor: darkenColor(accentColor, 20)
                }}
                onClick={() => editLink(link)}
              >
                Edit
              </button>

              <button
                className="action-btn"
                style={{
                  backgroundColor: darkenColor(accentColor, 30)
                }}
                onClick={() => toggleLink(link.id)}
              >
                {link.enabled ? 'Disable' : 'Enable'}
              </button>

              <button
                className="action-btn"
                style={{
                  backgroundColor: darkenColor(accentColor, 25)
                }}
                onClick={() => deleteLink(link.id)}
              >
                Delete
              </button>

            </div>
          ))}

        </div>

       ) : (

        <div
          className="preview"
          style={{
            border: `6px solid ${accentColor}`,
            backgroundColor: darkMode ? '#060606' : '#cdb154bd',
            color: darkMode ? '#ffffff' : '#000000'
          }}
        >
          <button
            className={`theme-toggle ${darkMode ? 'light-btn' : 'dark-btn'}`}
            onClick={() => setDarkMode(!darkMode)}
            >
          {darkMode ? '☀️' : '🌙'}
          </button>
        
          <h3
            className="username-text"
            style={{ color: accentColor }}
          >
            @{username || 'username'}
          </h3>

          {avatar && (
            <img
              src={avatar}
              alt="Profile"
              className="avatar-image"
              style={{
                border: `5px solid ${accentColor}`
              }}
            />
          )}

          <br />

          <p style={{ color: accentColor}}>
            {name || 'Your Name'}
          </p>

          <p>{bio || 'Your bio appears here...'}</p>
          
          <br />

          <button
            className="copy-btn"
            style={{
              backgroundColor: darkenColor(accentColor, 20)
            }}
            onClick={copyProfileLink}
          >
            {copied ? 'Copied!' : 'Copy Profile Link'}
          </button>

          <div className="preview-links">
          
            {links
              .filter((link) => link.enabled)
              .map((link) => (
                <a
                  key={link.id}
                  href={link.url}
                  target="_blank"
                  rel="noreferrer"
                >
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
          
            <button
              className="edit-btn"
              style={{
                backgroundColor: darkenColor(accentColor, 30)
              }}
              onClick={() => setShowPreview(false)}
            >
             ← Edit Profile 
            </button>

        </div>
       )}

    </div>
  )
}

export default App