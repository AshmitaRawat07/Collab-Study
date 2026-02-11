import React, { useState, useEffect, useRef } from 'react';
import ReactQuill from 'react-quill';
import 'react-quill/dist/quill.snow.css';
import { 
  Save, Upload, Download, Users, 
  Eye, EyeOff, Lock, Globe 
} from 'lucide-react';

const DocumentEditor = ({ roomId, username }) => {
  const [content, setContent] = useState('');
  const [documents, setDocuments] = useState([]);
  const [activeDoc, setActiveDoc] = useState(null);
  const [isPublic, setIsPublic] = useState(true);
  const [showHistory, setShowHistory] = useState(false);
  const quillRef = useRef(null);

  const modules = {
    toolbar: [
      [{ 'header': [1, 2, 3, false] }],
      ['bold', 'italic', 'underline', 'strike'],
      [{ 'list': 'ordered'}, { 'list': 'bullet' }],
      [{ 'script': 'sub'}, { 'script': 'super' }],
      [{ 'indent': '-1'}, { 'indent': '+1' }],
      [{ 'direction': 'rtl' }],
      [{ 'size': ['small', false, 'large', 'huge'] }],
      [{ 'color': [] }, { 'background': [] }],
      [{ 'font': [] }],
      [{ 'align': [] }],
      ['clean'],
      ['code-block', 'blockquote'],
      ['link', 'image', 'video'],
    ],
  };

  const formats = [
    'header',
    'bold', 'italic', 'underline', 'strike',
    'list', 'bullet', 'indent',
    'script',
    'direction',
    'size',
    'color', 'background',
    'font',
    'align',
    'clean',
    'code-block', 'blockquote',
    'link', 'image', 'video'
  ];

  useEffect(() => {
    // Load existing documents
    const savedDocs = localStorage.getItem(`docs_${roomId}`);
    if (savedDocs) {
      const parsedDocs = JSON.parse(savedDocs);
      setDocuments(parsedDocs);
      if (parsedDocs.length > 0) {
        setActiveDoc(parsedDocs[0]);
        setContent(parsedDocs[0].content);
      }
    }
  }, [roomId]);

  const createNewDocument = () => {
    const newDoc = {
      id: Date.now(),
      title: `Document ${documents.length + 1}`,
      content: '',
      createdBy: username,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isPublic: true,
      version: 1
    };
    
    const updatedDocs = [newDoc, ...documents];
    setDocuments(updatedDocs);
    setActiveDoc(newDoc);
    setContent('');
    localStorage.setItem(`docs_${roomId}`, JSON.stringify(updatedDocs));
  };

  const saveDocument = () => {
    if (!activeDoc) return;
    
    const updatedDoc = {
      ...activeDoc,
      content,
      updatedAt: new Date().toISOString(),
      version: activeDoc.version + 1
    };
    
    const updatedDocs = documents.map(doc => 
      doc.id === activeDoc.id ? updatedDoc : doc
    );
    
    setDocuments(updatedDocs);
    setActiveDoc(updatedDoc);
    localStorage.setItem(`docs_${roomId}`, JSON.stringify(updatedDocs));
    
    // Emit save event to other users
    console.log('Document saved:', updatedDoc.title);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = (event) => {
      const text = event.target.result;
      createNewDocument();
      setTimeout(() => {
        setContent(text);
        saveDocument();
      }, 100);
    };
    
    reader.readAsText(file);
  };

  const downloadDocument = () => {
    if (!activeDoc) return;
    
    const blob = new Blob([content], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeDoc.title}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const exportAsPDF = () => {
    alert('PDF export would be implemented here');
    // In a real app, use jsPDF or similar library
  };

  return (
    <div className="card">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-6">
        <h2 className="text-xl font-bold text-gray-800 mb-2 lg:mb-0">Collaborative Documents</h2>
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setIsPublic(!isPublic)}
            className={`flex items-center space-x-1 px-3 py-1.5 rounded-lg text-sm ${
              isPublic 
                ? 'bg-green-100 text-green-700' 
                : 'bg-gray-100 text-gray-700'
            }`}
          >
            {isPublic ? <Globe size={14} /> : <Lock size={14} />}
            <span>{isPublic ? 'Public' : 'Private'}</span>
          </button>
          <button
            onClick={() => setShowHistory(!showHistory)}
            className="flex items-center space-x-1 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 rounded-lg text-sm"
          >
            {showHistory ? <EyeOff size={14} /> : <Eye size={14} />}
            <span>History</span>
          </button>
        </div>
      </div>

      <div className="flex flex-col lg:flex-row gap-6">
        {/* Sidebar - Document List */}
        <div className="lg:w-1/4">
          <div className="bg-gray-50 rounded-lg p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <h3 className="font-medium text-gray-700">Documents</h3>
              <span className="text-sm text-gray-500">{documents.length} docs</span>
            </div>
            
            <button
              onClick={createNewDocument}
              className="w-full mb-3 px-4 py-2 bg-primary-500 text-white rounded-lg hover:bg-primary-600 font-medium"
            >
              + New Document
            </button>
            
            <label className="w-full mb-3 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 font-medium text-gray-700 flex items-center justify-center cursor-pointer">
              <Upload size={16} className="mr-2" />
              Upload File
              <input
                type="file"
                accept=".txt,.md,.html,.js,.jsx,.ts,.tsx,.json"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <div className="space-y-2 max-h-64 overflow-y-auto">
            {documents.map((doc) => (
              <button
                key={doc.id}
                onClick={() => {
                  setActiveDoc(doc);
                  setContent(doc.content);
                }}
                className={`w-full text-left p-3 rounded-lg transition-colors ${
                  activeDoc?.id === doc.id
                    ? 'bg-primary-50 border border-primary-200'
                    : 'bg-gray-50 hover:bg-gray-100'
                }`}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="font-medium text-gray-800 truncate">
                      {doc.title}
                    </div>
                    <div className="text-xs text-gray-500 mt-1">
                      by {doc.createdBy}
                    </div>
                  </div>
                  <div className="text-xs text-gray-400">
                    v{doc.version}
                  </div>
                </div>
                <div className="text-xs text-gray-500 mt-2">
                  Updated {new Date(doc.updatedAt).toLocaleDateString()}
                </div>
              </button>
            ))}
            
            {documents.length === 0 && (
              <div className="text-center py-4 text-gray-500">
                No documents yet. Create one!
              </div>
            )}
          </div>
        </div>

        {/* Main Editor */}
        <div className="flex-1">
          {/* Editor Header */}
          {activeDoc ? (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-2">
                <input
                  type="text"
                  value={activeDoc.title}
                  onChange={(e) => {
                    setActiveDoc({
                      ...activeDoc,
                      title: e.target.value
                    });
                  }}
                  className="text-xl font-bold bg-transparent border-none focus:outline-none focus:ring-0 text-gray-800"
                />
                <div className="flex items-center space-x-2">
                  <button
                    onClick={saveDocument}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-green-500 text-white rounded-lg hover:bg-green-600 text-sm"
                  >
                    <Save size={14} />
                    <span>Save</span>
                  </button>
                  <button
                    onClick={downloadDocument}
                    className="flex items-center space-x-1 px-3 py-1.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 text-sm"
                  >
                    <Download size={14} />
                    <span>Download</span>
                  </button>
                </div>
              </div>
              
              <div className="flex items-center text-sm text-gray-500 space-x-4">
                <div className="flex items-center">
                  <Users size={12} className="mr-1" />
                  <span>Created by {activeDoc.createdBy}</span>
                </div>
                <div>Version {activeDoc.version}</div>
                <div>Last updated: {new Date(activeDoc.updatedAt).toLocaleString()}</div>
              </div>
            </div>
          ) : (
            <div className="text-center py-8 text-gray-500">
              Select or create a document to start editing
            </div>
          )}

          {/* Quill Editor */}
          <div className="bg-white border rounded-lg overflow-hidden">
            <ReactQuill
              ref={quillRef}
              theme="snow"
              value={content}
              onChange={setContent}
              modules={modules}
              formats={formats}
              className="h-64"
              readOnly={!activeDoc}
            />
          </div>

          {/* Editor Stats */}
          {activeDoc && (
            <div className="mt-4 flex items-center justify-between text-sm text-gray-500">
              <div>
                Characters: {content.length} | Words: {content.split(/\s+/).filter(Boolean).length}
              </div>
              <div className="flex items-center space-x-4">
                <button
                  onClick={exportAsPDF}
                  className="text-blue-600 hover:text-blue-700"
                >
                  Export as PDF
                </button>
                <button
                  onClick={() => navigator.clipboard.writeText(content)}
                  className="text-gray-600 hover:text-gray-700"
                >
                  Copy All
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Version History (Collapsible) */}
      {showHistory && activeDoc && (
        <div className="mt-6 p-4 bg-gray-50 rounded-lg">
          <h4 className="font-medium text-gray-700 mb-3">Version History</h4>
          <div className="space-y-2">
            <div className="flex items-center justify-between p-2 bg-white rounded">
              <div>
                <div className="font-medium">Current Version</div>
                <div className="text-xs text-gray-500">
                  {new Date(activeDoc.updatedAt).toLocaleString()}
                </div>
              </div>
              <div className="text-sm font-mono">v{activeDoc.version}</div>
            </div>
            {/* More history items would go here */}
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentEditor;