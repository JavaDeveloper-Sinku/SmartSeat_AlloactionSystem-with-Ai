import React, { useState } from 'react';
import { ArrowLeft, Save, Download, Eye, Building2 } from 'lucide-react';
import { SeatingAllocation } from '../../contexts/DataContext';
import { useData } from '../../contexts/DataContext';
import SeatGrid from '../classrooms/SeatGrid';

interface AllocationPreviewProps {
  allocation: SeatingAllocation;
  onBack: () => void;
  onSave: () => void;
  onExport: () => void;
}

export default function AllocationPreview({ allocation, onBack, onSave, onExport }: AllocationPreviewProps) {
  const [selectedClassroom, setSelectedClassroom] = useState(0);
  const { classrooms } = useData();

  const allocatedClassrooms = allocation.classrooms.map(ca => {
    const classroom = classrooms.find(c => c.id === ca.classroomId);
    return { ...ca, classroom };
  });

  const totalAllocated = allocation.classrooms.reduce(
    (sum, ca) => sum + Object.keys(ca.assignments).length,
    0
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            onClick={onBack}
            className="flex items-center gap-2 px-3 py-2 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back
          </button>
          <div>
            <h3 className="text-xl font-semibold text-gray-900">{allocation.examName}</h3>
            <p className="text-gray-600">Seating Allocation Preview</p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={onExport}
            className="flex items-center gap-2 px-4 py-2 bg-green-100 text-green-700 rounded-lg hover:bg-green-200 transition-colors"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </button>
          <button
            onClick={onSave}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-lg hover:from-blue-700 hover:to-indigo-700 transition-all duration-200"
          >
            <Save className="w-4 h-4" />
            Save Allocation
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-4 border border-white/20">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{allocation.date}</div>
            <div className="text-sm text-gray-600">Exam Date</div>
          </div>
        </div>
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-4 border border-white/20">
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{totalAllocated}</div>
            <div className="text-sm text-gray-600">Students Allocated</div>
          </div>
        </div>
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-4 border border-white/20">
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{allocation.classrooms.length}</div>
            <div className="text-sm text-gray-600">Classrooms Used</div>
          </div>
        </div>
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-4 border border-white/20">
          <div className="text-center">
            <div className="text-2xl font-bold text-orange-600">
              {Math.round((totalAllocated / allocatedClassrooms.reduce((sum, ac) => sum + (ac.classroom?.capacity || 0), 0)) * 100)}%
            </div>
            <div className="text-sm text-gray-600">Utilization</div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Classrooms</h4>
          <div className="space-y-2">
            {allocatedClassrooms.map((ac, index) => (
              <button
                key={ac.classroomId}
                onClick={() => setSelectedClassroom(index)}
                className={`w-full flex items-center gap-3 p-3 rounded-xl transition-colors text-left ${
                  selectedClassroom === index
                    ? 'bg-blue-100 text-blue-900'
                    : 'hover:bg-gray-100'
                }`}
              >
                <Building2 className="w-4 h-4" />
                <div className="flex-1">
                  <div className="font-medium">{ac.classroom?.name}</div>
                  <div className="text-sm opacity-75">
                    {Object.keys(ac.assignments).length} students
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="lg:col-span-3 bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          {allocatedClassrooms[selectedClassroom] && (
            <>
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h4 className="text-lg font-semibold text-gray-900">
                    {allocatedClassrooms[selectedClassroom].classroom?.name}
                  </h4>
                  <p className="text-gray-600">
                    {Object.keys(allocatedClassrooms[selectedClassroom].assignments).length} students assigned
                  </p>
                </div>
              </div>
              
              <SeatGrid
                classroom={allocatedClassrooms[selectedClassroom].classroom!}
                assignments={allocatedClassrooms[selectedClassroom].assignments}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}