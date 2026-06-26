import React, { useState, useEffect } from 'react';
import { db } from './firebase';
import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
} from 'firebase/firestore';

function App() {
  const [bookmarks, setBookmarks] = useState([]);
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');
  const [code, setCode] = useState('');
  const [searchTerm, setSearchTerm] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [copiedId, setCopiedId] = useState(null);
  const [showForm, setShowForm] = useState(true);

  useEffect(() => {
    const bookmarkCollection = collection(db, 'bookmarks');
    const unsubscribe = onSnapshot(bookmarkCollection, (snapshot) => {
      const data = snapshot.docs.map((doc) => ({ id: doc.id, ...doc.data() }));
      setBookmarks(data);
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!name || !code) return alert('Name aur Code dalna lazmi hai!');

    let cleanCode = code.trim();
    if (!cleanCode.startsWith('javascript:')) {
      cleanCode = 'javascript:' + cleanCode;
    }

    try {
      if (editingId) {
        const docRef = doc(db, 'bookmarks', editingId);
        await updateDoc(docRef, { name, desc, code: cleanCode });
        setEditingId(null);
      } else {
        await addDoc(collection(db, 'bookmarks'), {
          name,
          desc,
          code: cleanCode,
        });
      }
      setName('');
      setDesc('');
      setCode('');
    } catch (err) {
      alert('Cloud database mein save nahi ho saka!');
    }
  };

  const handleEdit = (bookmark) => {
    setEditingId(bookmark.id);
    setName(bookmark.name);
    setDesc(bookmark.desc);
    setCode(bookmark.code);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (
      confirm(
        'Kya aap is tool ko cloud database se hamesha ke liye delete karna chahte hain?'
      )
    ) {
      try {
        await deleteDoc(doc(db, 'bookmarks', id));
        if (editingId === id) cancelEdit();
      } catch (err) {
        alert('Delete karne mein masla hua!');
      }
    }
  };

  const handleCopy = async (jsCode, id) => {
    try {
      await navigator.clipboard.writeText(jsCode);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      alert('Copy karne mein koi masla hua!');
    }
  };

  const cancelEdit = () => {
    setEditingId(null);
    setName('');
    setDesc('');
    setCode('');
  };

  const filteredBookmarks = bookmarks.filter(
    (b) =>
      b.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (b.desc && b.desc.toLowerCase().includes(searchTerm.toLowerCase()))
  );
  return (
    <div
      style={{
        padding: '40px 30px',
        maxWidth: '1440px',
        margin: '0 auto',
        fontFamily:
          '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        backgroundColor: '#090d16',
        color: '#f8fafc',
        minHeight: '100vh',
        boxSizing: 'border-box',
      }}
    >
      {/* Top Professional Navbar */}
      <header
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          justifyContent: 'space-between',
          alignItems: 'center',
          borderBottom: '1px solid #1e293b',
          paddingBottom: '24px',
          marginBottom: '35px',
          gap: '20px',
        }}
      >
        <div>
          <h1
            style={{
              fontSize: '1.75rem',
              fontWeight: '700',
              color: '#f8fafc',
              margin: '0 0 4px 0',
              letterSpacing: '-0.5px',
            }}
          >
            Tools Management System
          </h1>
          <p
            style={{
              color: '#64748b',
              fontSize: '0.9rem',
              margin: 0,
              fontWeight: '500',
            }}
          >
            Cloud Console • Connected to Firebase Firestore
          </p>
        </div>

        <input
          type="text"
          placeholder="Search tools by name or description..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          style={{
            width: '100%',
            maxWidth: '400px',
            padding: '12px 18px',
            borderRadius: '8px',
            border: '1px solid #1e293b',
            backgroundColor: '#111827',
            color: '#ffffff',
            fontSize: '0.9rem',
            outline: 'none',
            transition: '0.2s border-color',
          }}
          onFocus={(e) => (e.target.style.borderColor = '#3b82f6')}
          onBlur={(e) => (e.target.style.borderColor = '#1e293b')}
        />
      </header>

      {/* Main Container Layout */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: showForm ? '360px 1fr' : '1fr',
          gap: '40px',
        }}
      >
        {/* Left Professional Input Section */}
        {showForm && (
          <div
            style={{
              backgroundColor: '#111827',
              padding: '24px',
              borderRadius: '12px',
              border: '1px solid #1e293b',
              height: 'fit-content',
              position: 'sticky',
              top: '24px',
            }}
          >
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                marginBottom: '24px',
              }}
            >
              <h2
                style={{
                  margin: 0,
                  fontSize: '1rem',
                  fontWeight: '600',
                  color: '#f8fafc',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px',
                }}
              >
                {editingId ? 'Modify Record' : 'Create New Asset'}
              </h2>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#64748b',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: '600',
                }}
              >
                Hide Console
              </button>
            </div>

            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '18px' }}>
                <label
                  style={{
                    display: 'block',
                    marginBottom: '6px',
                    color: '#94a3b8',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                  }}
                >
                  Asset Title
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g., Eligibility Form"
                  style={{
                    width: '100%',
                    padding: '11px',
                    borderRadius: '6px',
                    border: '1px solid #1e293b',
                    backgroundColor: '#090d16',
                    color: 'white',
                    boxSizing: 'border-box',
                    outline: 'none',
                    fontSize: '0.9rem',
                  }}
                />
              </div>
              <div style={{ marginBottom: '18px' }}>
                <label
                  style={{
                    display: 'block',
                    marginBottom: '6px',
                    color: '#94a3b8',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                  }}
                >
                  Description Note
                </label>
                <textarea
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Provide short purpose of this script..."
                  rows="2"
                  style={{
                    width: '100%',
                    padding: '11px',
                    borderRadius: '6px',
                    border: '1px solid #1e293b',
                    backgroundColor: '#090d16',
                    color: 'white',
                    boxSizing: 'border-box',
                    resize: 'none',
                    outline: 'none',
                    fontSize: '0.9rem',
                  }}
                ></textarea>
              </div>
              <div style={{ marginBottom: '24px' }}>
                <label
                  style={{
                    display: 'block',
                    marginBottom: '6px',
                    color: '#94a3b8',
                    fontSize: '0.8rem',
                    fontWeight: '600',
                    textTransform: 'uppercase',
                  }}
                >
                  JavaScript Payload
                </label>
                <textarea
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  placeholder="javascript:(function(){...})()"
                  rows="7"
                  style={{
                    width: '100%',
                    padding: '11px',
                    borderRadius: '6px',
                    border: '1px solid #1e293b',
                    backgroundColor: '#090d16',
                    color: '#38bdf8',
                    boxSizing: 'border-box',
                    fontFamily: 'Fira Code, monospace',
                    outline: 'none',
                    fontSize: '0.8rem',
                    lineHeight: '1.4',
                  }}
                ></textarea>
              </div>

              <button
                type="submit"
                style={{
                  width: '100%',
                  padding: '12px',
                  borderRadius: '6px',
                  border: 'none',
                  fontWeight: '600',
                  cursor: 'pointer',
                  color: 'white',
                  backgroundColor: editingId ? '#059669' : '#2563eb',
                  fontSize: '0.9rem',
                  letterSpacing: '0.3px',
                }}
              >
                {editingId ? 'Update Record' : 'Save To Cloud'}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  style={{
                    width: '100%',
                    padding: '11px',
                    borderRadius: '6px',
                    border: 'none',
                    fontWeight: '500',
                    cursor: 'pointer',
                    color: '#94a3b8',
                    backgroundColor: '#1f2937',
                    marginTop: '10px',
                    fontSize: '0.9rem',
                  }}
                >
                  Cancel Operation
                </button>
              )}
            </form>
          </div>
        )}

        {/* Right Section Corporate Cards */}
        <div>
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '24px',
            }}
          >
            <h2
              style={{
                margin: 0,
                fontSize: '0.9rem',
                fontWeight: '600',
                color: '#64748b',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
              }}
            >
              Active Database Records ({bookmarks.length})
            </h2>
            {!showForm && (
              <button
                type="button"
                onClick={() => setShowForm(true)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '6px',
                  border: '1px solid #2563eb',
                  backgroundColor: 'transparent',
                  color: '#3b82f6',
                  cursor: 'pointer',
                  fontWeight: '600',
                  fontSize: '0.85rem',
                }}
              >
                Open Console
              </button>
            )}
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
              gap: '20px',
            }}
          >
            {filteredBookmarks.map((b) => (
              <div
                key={b.id}
                style={{
                  backgroundColor: '#111827',
                  border: '1px solid #1e293b',
                  borderRadius: '8px',
                  padding: '22px',
                  display: 'flex',
                  flexDirection: 'column',
                  boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  transition: '0.2s border-color',
                }}
                onMouseEnter={(e) =>
                  (e.currentTarget.style.borderColor = '#2563eb')
                }
                onMouseLeave={(e) =>
                  (e.currentTarget.style.borderColor = '#1e293b')
                }
              >
                <div style={{ marginBottom: '20px' }}>
                  <h3
                    style={{
                      margin: '0 0 8px 0',
                      color: '#f8fafc',
                      fontSize: '1.1rem',
                      fontWeight: '600',
                      letterSpacing: '-0.3px',
                    }}
                  >
                    {b.name}
                  </h3>
                  <p
                    style={{
                      color: '#64748b',
                      fontSize: '0.85rem',
                      margin: 0,
                      lineHeight: '1.5',
                      minHeight: '38px',
                    }}
                  >
                    {b.desc || 'No description asset attached.'}
                  </p>
                </div>

                {/* Clean Actions Layout */}
                <div
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '10px',
                    marginTop: 'auto',
                    paddingTop: '16px',
                    borderTop: '1px solid #1e293b',
                  }}
                >
                  {/* Cleanest Link Element - Strict Name Delivery */}
                  <div
                    dangerouslySetInnerHTML={{
                      __html: `<a href="${b.code.replace(
                        /"/g,
                        '&quot;'
                      )}" style="display: block; width: 100%; padding: 10px; border-radius: 6px; background-color: #1f2937; color: #3b82f6; text-decoration: none; font-size: 0.85rem; text-align: center; font-weight: 600; cursor: grab; box-sizing: border-box; border: 1px solid #1e293b;" title="Drag straight to Bar">${
                        b.name
                      }</a>`,
                    }}
                  />

                  <div style={{ display: 'flex', gap: '8px', width: '100%' }}>
                    <button
                      type="button"
                      onClick={() => handleCopy(b.code, b.id)}
                      style={{
                        flex: 2,
                        padding: '9px',
                        borderRadius: '6px',
                        border: 'none',
                        fontWeight: '600',
                        cursor: 'pointer',
                        color: 'white',
                        backgroundColor:
                          copiedId === b.id ? '#059669' : '#2563eb',
                        fontSize: '0.8rem',
                        transition: '0.15s',
                      }}
                    >
                      {copiedId === b.id ? 'Copied ✓' : 'Copy Code'}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEdit(b)}
                      style={{
                        flex: 1,
                        padding: '9px',
                        borderRadius: '6px',
                        border: '1px solid #1e293b',
                        backgroundColor: '#111827',
                        cursor: 'pointer',
                        color: '#d97706',
                        fontWeight: '600',
                        fontSize: '0.8rem',
                      }}
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(b.id)}
                      style={{
                        flex: 1,
                        padding: '9px',
                        borderRadius: '6px',
                        border: '1px solid #1e293b',
                        backgroundColor: '#111827',
                        cursor: 'pointer',
                        color: '#dc2626',
                        fontWeight: '600',
                        fontSize: '0.8rem',
                      }}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filteredBookmarks.length === 0 && (
            <div
              style={{
                textAlign: 'center',
                padding: '80px 20px',
                color: '#475569',
              }}
            >
              <p
                style={{
                  margin: '0 0 6px 0',
                  fontSize: '1rem',
                  fontWeight: '500',
                }}
              >
                No active records found
              </p>
              <p style={{ fontSize: '0.85rem', margin: 0 }}>
                Add items from the panel or review filters.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default App;
