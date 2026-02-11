import React, { useEffect, useRef, useState, useCallback } from 'react';
import { fabric } from 'fabric';
import { socket } from '../../service/socket';
import {
  PenTool, Square, Circle, Type, Eraser,
  Undo, Redo, Trash2, Download, Minus, Plus
} from 'lucide-react';

const Whiteboard = ({ roomId, username }) => {
  const canvasRef = useRef(null);
  const fabricCanvasRef = useRef(null);
  const [color, setColor] = useState('#3b82f6');
  const [brushSize, setBrushSize] = useState(3);
  const [tool, setTool] = useState('pen');
  const [history, setHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const updateBrush = useCallback(() => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;
    
    if (tool === 'pen') {
      canvas.isDrawingMode = true;
      canvas.freeDrawingBrush.color = color;
      canvas.freeDrawingBrush.width = brushSize;
    } else {
      canvas.isDrawingMode = false;
    }
  }, [tool, color, brushSize]);

  const saveState = useCallback(() => {
    if (!fabricCanvasRef.current) return;
    const newHistory = history.slice(0, historyIndex + 1);
    newHistory.push(JSON.stringify(fabricCanvasRef.current.toJSON()));
    setHistory(newHistory);
    setHistoryIndex(newHistory.length - 1);
  }, [history, historyIndex, setHistory, setHistoryIndex]);

  const initializeCanvas = useCallback(() => {
    const canvas = new fabric.Canvas(canvasRef.current, {
      isDrawingMode: true,
      width: window.innerWidth > 768 ? 800 : 350,
      height: 500,
      backgroundColor: '#ffffff',
    });
    
    fabricCanvasRef.current = canvas;
    updateBrush();
    saveState();
    
    // Handle canvas modifications
    canvas.on('object:added', saveState);
    canvas.on('object:modified', saveState);
    canvas.on('object:removed', saveState);
    
    canvas.on('path:created', (e) => {
      const path = e.path;
      socket.emit('draw', { 
        roomId, 
        data: path.toJSON(),
        type: 'draw',
        username 
      });
    });
    
    canvas.on('object:added', (e) => {
      if (e.target && e.target.type !== 'path') {
        socket.emit('draw', {
          roomId,
          data: e.target.toJSON(),
          type: 'object',
          username
        });
      }
    });
    
    // Listen for remote drawings
    socket.on('draw', (data) => {
      if (data.type === 'draw') {
        fabric.util.enlivenObjects([data.data], (objects) => {
          objects.forEach(obj => {
            canvas.add(obj);
            canvas.renderAll();
          });
        });
      } else if (data.type === 'clear') {
        canvas.clear();
        canvas.backgroundColor = '#ffffff';
        canvas.renderAll();
      }
    });
    
    socket.on('whiteboard-data', (data) => {
      if (data && data.length > 0) {
        fabric.util.enlivenObjects(data, (objects) => {
          canvas.clear();
          objects.forEach(obj => canvas.add(obj));
          canvas.renderAll();
        });
      }
    });
  }, [roomId, username, updateBrush, saveState]);

  useEffect(() => {
    initializeCanvas();
    socket.emit('join-whiteboard', roomId);
    
    return () => {
      if (fabricCanvasRef.current) {
        fabricCanvasRef.current.dispose();
      }
      socket.off('draw');
      socket.off('whiteboard-data');
    };
  }, [initializeCanvas, roomId]);

  const undo = () => {
    if (historyIndex > 0) {
      setHistoryIndex(historyIndex - 1);
      const canvas = fabricCanvasRef.current;
      fabric.util.enlivenObjects(
        [JSON.parse(history[historyIndex - 1])],
        (objects) => {
          canvas.clear();
          objects.forEach(obj => canvas.add(obj));
          canvas.renderAll();
        }
      );
    }
  };

  const redo = () => {
    if (historyIndex < history.length - 1) {
      setHistoryIndex(historyIndex + 1);
      const canvas = fabricCanvasRef.current;
      fabric.util.enlivenObjects(
        [JSON.parse(history[historyIndex + 1])],
        (objects) => {
          canvas.clear();
          objects.forEach(obj => canvas.add(obj));
          canvas.renderAll();
        }
      );
    }
  };

  const addShape = (shape) => {
    const canvas = fabricCanvasRef.current;
    if (!canvas) return;
    
    let object;
    switch (shape) {
      case 'rectangle':
        object = new fabric.Rect({
          left: 100,
          top: 100,
          fill: color,
          width: 60,
          height: 40,
          strokeWidth: 2,
          stroke: color
        });
        break;
      case 'circle':
        object = new fabric.Circle({
          left: 100,
          top: 100,
          fill: color,
          radius: 30,
          strokeWidth: 2,
          stroke: color
        });
        break;
      case 'text':
        object = new fabric.Textbox('Text', {
          left: 100,
          top: 100,
          fill: color,
          fontSize: 20,
          width: 200,
        });
        break;
      default:
        return;
    }
    
    canvas.add(object);
    canvas.setActiveObject(object);
    canvas.renderAll();
  };

  const clearCanvas = () => {
    if (fabricCanvasRef.current) {
      fabricCanvasRef.current.clear();
      fabricCanvasRef.current.backgroundColor = '#ffffff';
      fabricCanvasRef.current.renderAll();
      saveState();
      socket.emit('draw', { roomId, type: 'clear', username });
    }
  };

  const downloadCanvas = () => {
    if (!fabricCanvasRef.current) return;
    const dataURL = fabricCanvasRef.current.toDataURL({
      format: 'png',
      quality: 1
    });
    const link = document.createElement('a');
    link.href = dataURL;
    link.download = `whiteboard-${roomId}.png`;
    link.click();
  };

  const tools = [
    { id: 'pen', icon: <PenTool size={18} />, label: 'Pen' },
    { id: 'rectangle', icon: <Square size={18} />, label: 'Rectangle' },
    { id: 'circle', icon: <Circle size={18} />, label: 'Circle' },
    { id: 'text', icon: <Type size={18} />, label: 'Text' },
    { id: 'eraser', icon: <Eraser size={18} />, label: 'Eraser' },
  ];

  const colors = [
    '#3b82f6', '#ef4444', '#10b981', '#f59e0b', 
    '#8b5cf6', '#ec4899', '#000000', '#ffffff'
  ];

  return (
    <div className="card">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-4">
        <h2 className="text-xl font-bold text-gray-800 mb-2 lg:mb-0">Collaborative Whiteboard</h2>
        <div className="flex items-center space-x-2 text-sm text-gray-600">
          <div className="flex items-center">
            <div className="w-2 h-2 rounded-full bg-green-500 mr-2"></div>
            <span>Live</span>
          </div>
          <span>•</span>
          <span>Users drawing: {username}</span>
        </div>
      </div>

      {/* Toolbar */}
      <div className="flex flex-wrap gap-3 mb-4 p-3 bg-gray-50 rounded-lg">
        {/* Tools */}
        <div className="flex items-center space-x-1">
          {tools.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                setTool(t.id);
                if (t.id === 'eraser') {
                  setColor('#ffffff');
                  setBrushSize(20);
                }
                updateBrush();
                if (['rectangle', 'circle', 'text'].includes(t.id)) {
                  addShape(t.id);
                }
              }}
              className={`p-2 rounded-lg flex items-center space-x-1 ${
                tool === t.id 
                  ? 'bg-primary-100 text-primary-700' 
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
              title={t.label}
            >
              {t.icon}
              <span className="hidden sm:inline text-sm">{t.label}</span>
            </button>
          ))}
        </div>

        {/* Color Picker */}
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium text-gray-700">Color:</span>
          <div className="flex space-x-1">
            {colors.map((c) => (
              <button
                key={c}
                onClick={() => {
                  setColor(c);
                  setTool('pen');
                  updateBrush();
                }}
                className={`w-6 h-6 rounded-full border ${
                  color === c ? 'ring-2 ring-offset-1 ring-primary-500' : ''
                }`}
                style={{ backgroundColor: c }}
                title={c}
              />
            ))}
            <input
              type="color"
              value={color}
              onChange={(e) => {
                setColor(e.target.value);
                updateBrush();
              }}
              className="w-8 h-8 cursor-pointer rounded-full overflow-hidden"
            />
          </div>
        </div>

        {/* Brush Size */}
        <div className="flex items-center space-x-2">
          <button
            onClick={() => setBrushSize(Math.max(1, brushSize - 1))}
            className="p-1 rounded hover:bg-gray-200"
          >
            <Minus size={16} />
          </button>
          <div className="w-20">
            <input
              type="range"
              min="1"
              max="50"
              value={brushSize}
              onChange={(e) => {
                setBrushSize(parseInt(e.target.value));
                updateBrush();
              }}
              className="w-full"
            />
          </div>
          <button
            onClick={() => setBrushSize(Math.min(50, brushSize + 1))}
            className="p-1 rounded hover:bg-gray-200"
          >
            <Plus size={16} />
          </button>
          <span className="text-sm text-gray-600 w-12">{brushSize}px</span>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center space-x-2 ml-auto">
          <button
            onClick={undo}
            disabled={historyIndex <= 0}
            className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Undo"
          >
            <Undo size={18} />
          </button>
          <button
            onClick={redo}
            disabled={historyIndex >= history.length - 1}
            className="p-2 rounded-lg hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
            title="Redo"
          >
            <Redo size={18} />
          </button>
          <button
            onClick={clearCanvas}
            className="p-2 rounded-lg hover:bg-red-50 text-red-600"
            title="Clear"
          >
            <Trash2 size={18} />
          </button>
          <button
            onClick={downloadCanvas}
            className="p-2 rounded-lg hover:bg-green-50 text-green-600"
            title="Download"
          >
            <Download size={18} />
          </button>
        </div>
      </div>

      {/* Canvas */}
      <div className="border rounded-lg overflow-hidden bg-white">
        <canvas ref={canvasRef} />
      </div>

      {/* Instructions */}
      <div className="mt-4 p-3 bg-blue-50 rounded-lg">
        <p className="text-sm text-blue-700">
          <span className="font-medium">Tip:</span> Draw together in real-time. 
          Your changes are visible to everyone in the room instantly.
        </p>
      </div>
    </div>
  );
};

export default Whiteboard;