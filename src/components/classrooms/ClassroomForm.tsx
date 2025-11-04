import React, { useState, useEffect } from 'react';
import { Save, X, Grid3X3 } from 'lucide-react';
import { useData, Classroom } from '../../contexts/DataContext';
import SeatGrid from './SeatGrid';

interface ClassroomFormProps {
  classroom?: Classroom | null;
  onClose: () => void;
}

export default function ClassroomForm({ classroom, onClose }: ClassroomFormProps) {
  const [formData, setFormData] = useState({
    name: '',
    rows: 5,
    columns: 8,
    blockedSeats: [] as string[]
  });
  const [showPreview, setShowPreview] = useState(false);
  const { addClassroom, updateClassroom } = useData();

  useEffect(() => {
    if (classroom) {
      setFormData({
        name: classroom.name,
        rows: classroom.rows,
        columns: classroom.columns,
        blockedSeats: [...classroom.blockedSeats]
      });
    }
  }, [classroom]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const classroomData: Classroom = {
      id: classroom?.id || Date.now().toString(),
      name: formData.name,
      rows: formData.rows,
      columns: formData.columns,
      capacity: formData.rows * formData.columns - formData.blockedSeats.length,
      blockedSeats: formData.blockedSeats
    };

    if (classroom) {
      updateClassroom(classroom.id, classroomData);
    } else {
      addClassroom(classroomData);
    }

    onClose();
  };

  const handleSeatToggle = (seatId: string) => {
    setFormData(prev => ({
      ...prev,
      blockedSeats: prev.blockedSeats.includes(seatId)
        ? prev.blockedSeats.filter(id => id !== seatId)
        : [...prev.blockedSeats, seatId]
    }));
  };

  const previewClassroom: Classroom = {
    id: 'preview',
    name: formData.name || 'Preview',
    rows: formData.rows,
    columns: formData.columns,
    capacity: formData.rows * formData.columns - formData.blockedSeats.length,
    blockedSeats: formData.blockedSeats
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">
            {classroom ? 'Edit Classroom' : 'Create New Classroom'}
          </h3>
          <p className="text-gray-600">Configure classroom layout and seating arrangement</p>
        </div>
        <button
          onClick={onClose}
          className="p-2 text-gray-400 hover:text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label htmlFor="name" className="block text-sm font-medium text-gray-700 mb-2">
                Classroom Name
              </label>
              <input
                type="text"
                id="name"
                value={formData.name}
                onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                placeholder="e.g., Room A-101"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label htmlFor="rows" className="block text-sm font-medium text-gray-700 mb-2">
                  Rows
                </label>
                <input
                  type="number"
                  id="rows"
                  min="1"
                  max="20"
                  value={formData.rows}
                  onChange={(e) => setFormData(prev => ({ ...prev, rows: parseInt(e.target.value) || 1 }))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
              <div>
                <label htmlFor="columns" className="block text-sm font-medium text-gray-700 mb-2">
                  Columns
                </label>
                <input
                  type="number"
                  id="columns"
                  min="1"
                  max="20"
                  value={formData.columns}
                  onChange={(e) => setFormData(prev => ({ ...prev, columns: parseInt(e.target.value) || 1 }))}
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                />
              </div>
            </div>

            <div className="p-4 bg-blue-50 rounded-xl">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-blue-600">Total Seats:</span>
                  <span className="font-medium text-blue-900 ml-2">{formData.rows * formData.columns}</span>
                </div>
                <div>
                  <span className="text-blue-600">Blocked:</span>
                  <span className="font-medium text-blue-900 ml-2">{formData.blockedSeats.length}</span>
                </div>
                <div>
                  <span className="text-blue-600">Available:</span>
                  <span className="font-medium text-green-600 ml-2">{formData.rows * formData.columns - formData.blockedSeats.length}</span>
                </div>
                <div>
                  <span className="text-blue-600">Capacity:</span>
                  <span className="font-medium text-blue-900 ml-2">{formData.rows * formData.columns - formData.blockedSeats.length}</span>
                </div>
              </div>
            </div>

            <div className="flex gap-3">
              <button
                type="button"
                onClick={() => setShowPreview(!showPreview)}
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 border border-gray-200 text-gray-700 rounded-xl hover:bg-gray-50 transition-colors"
              >
                <Grid3X3 className="w-4 h-4" />
                {showPreview ? 'Hide Preview' : 'Show Preview'}
              </button>
              <button
                type="submit"
                className="flex-1 flex items-center justify-center gap-2 py-3 px-4 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200"
              >
                <Save className="w-4 h-4" />
                {classroom ? 'Update' : 'Create'}
              </button>
            </div>
          </form>
        </div>

        {showPreview && (
          <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <h4 className="text-lg font-semibold text-gray-900 mb-4">Layout Preview</h4>
            <p className="text-sm text-gray-600 mb-4">Click seats to block/unblock them</p>
            <SeatGrid 
              classroom={previewClassroom} 
              onSeatClick={handleSeatToggle}
              editable={true}
            />
          </div>
        )}
      </div>
    </div>
  );
}