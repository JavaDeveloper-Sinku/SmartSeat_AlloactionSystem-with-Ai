import React, { useState } from 'react';
import { Building2, Plus, Edit, Trash2, Grid3X3 } from 'lucide-react';
import { useData, Classroom } from '../../contexts/DataContext';
import ClassroomForm from './ClassroomForm';
import SeatGrid from './SeatGrid';

export default function ClassroomManager() {
  const [showForm, setShowForm] = useState(false);
  const [editingClassroom, setEditingClassroom] = useState<Classroom | null>(null);
  const [viewingClassroom, setViewingClassroom] = useState<Classroom | null>(null);
  const { classrooms, deleteClassroom } = useData();

  const handleEdit = (classroom: Classroom) => {
    setEditingClassroom(classroom);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this classroom?')) {
      deleteClassroom(id);
    }
  };

  const handleFormClose = () => {
    setShowForm(false);
    setEditingClassroom(null);
  };

  if (viewingClassroom) {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-xl font-semibold text-gray-900">{viewingClassroom.name}</h3>
            <p className="text-gray-600">Classroom Layout</p>
          </div>
          <button
            onClick={() => setViewingClassroom(null)}
            className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors"
          >
            Back to List
          </button>
        </div>
        <SeatGrid classroom={viewingClassroom} />
      </div>
    );
  }

  if (showForm) {
    return (
      <ClassroomForm
        classroom={editingClassroom}
        onClose={handleFormClose}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h3 className="text-xl font-semibold text-gray-900">Classroom Management</h3>
          <p className="text-gray-600">Manage classroom layouts and seating arrangements</p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200"
        >
          <Plus className="w-4 h-4" />
          Add Classroom
        </button>
      </div>

      {classrooms.length === 0 ? (
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-12 border border-white/20 text-center">
          <Building2 className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 mb-2">No Classrooms Yet</h4>
          <p className="text-gray-600 mb-6">Create your first classroom to start managing seating arrangements</p>
          <button
            onClick={() => setShowForm(true)}
            className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 mx-auto"
          >
            <Plus className="w-4 h-4" />
            Create Classroom
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {classrooms.map((classroom) => (
            <div key={classroom.id} className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-white/20 hover:shadow-lg transition-all duration-200">
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-blue-100 rounded-lg">
                    <Building2 className="w-6 h-6 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="text-lg font-semibold text-gray-900">{classroom.name}</h4>
                    <p className="text-sm text-gray-600">Capacity: {classroom.capacity}</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setViewingClassroom(classroom)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="View Layout"
                  >
                    <Grid3X3 className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleEdit(classroom)}
                    className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                    title="Edit"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(classroom.id)}
                    className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                    title="Delete"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Dimensions:</span>
                  <span className="font-medium text-gray-900">{classroom.rows} × {classroom.columns}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Blocked Seats:</span>
                  <span className="font-medium text-gray-900">{classroom.blockedSeats.length}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Available:</span>
                  <span className="font-medium text-green-600">{classroom.capacity - classroom.blockedSeats.length}</span>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setViewingClassroom(classroom)}
                  className="w-full flex items-center justify-center gap-2 py-2 text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <Grid3X3 className="w-4 h-4" />
                  View Layout
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}