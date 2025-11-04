import React, { useState } from 'react';
import { Calendar, Eye, Download, Trash2, Building2, Users } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import AllocationPreview from '../seating/AllocationPreview';

export default function AllocationHistory() {
  const [selectedAllocation, setSelectedAllocation] = useState<string | null>(null);
  const { allocations, deleteAllocation, classrooms } = useData();

  const handleView = (allocationId: string) => {
    setSelectedAllocation(allocationId);
  };

  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this allocation?')) {
      deleteAllocation(id);
    }
  };

  const handleExport = (allocation: any) => {
    let csvContent = 'Classroom,Seat,Roll Number,Name,Course,Department\n';
    
    allocation.classrooms.forEach((classroomAllocation: any) => {
      const classroom = classrooms.find(c => c.id === classroomAllocation.classroomId);
      Object.entries(classroomAllocation.assignments).forEach(([seat, student]: [string, any]) => {
        csvContent += `${classroom?.name},${seat},${student.rollNumber},${student.name},${student.course},${student.department}\n`;
      });
    });

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${allocation.examName}_seating_plan.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const selectedAllocationData = allocations.find(a => a.id === selectedAllocation);

  if (selectedAllocationData) {
    return (
      <AllocationPreview
        allocation={selectedAllocationData}
        onBack={() => setSelectedAllocation(null)}
        onSave={() => {}}
        onExport={() => handleExport(selectedAllocationData)}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Allocation History</h3>
        <p className="text-gray-600">View and manage previous seating allocations</p>
      </div>

      {allocations.length === 0 ? (
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-12 border border-white/20 text-center">
          <Calendar className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h4 className="text-lg font-medium text-gray-900 mb-2">No Allocations Yet</h4>
          <p className="text-gray-600">Your seating allocations will appear here once you create them</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-6">
          {allocations.map((allocation) => {
            const totalStudents = allocation.classrooms.reduce(
              (sum, ca) => sum + Object.keys(ca.assignments).length,
              0
            );

            return (
              <div key={allocation.id} className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-white/20 hover:shadow-lg transition-all duration-200">
                <div className="flex items-start justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-blue-100 rounded-lg">
                      <Calendar className="w-6 h-6 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-gray-900">{allocation.examName}</h4>
                      <p className="text-sm text-gray-600">{new Date(allocation.date).toLocaleDateString()}</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleView(allocation.id)}
                      className="p-2 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
                      title="View Details"
                    >
                      <Eye className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleExport(allocation)}
                      className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
                      title="Export CSV"
                    >
                      <Download className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(allocation.id)}
                      className="p-2 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Users className="w-4 h-4" />
                    <span>{totalStudents} students allocated</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm text-gray-600">
                    <Building2 className="w-4 h-4" />
                    <span>{allocation.classrooms.length} classrooms used</span>
                  </div>
                  <div className="text-xs text-gray-500">
                    Created: {new Date(allocation.createdAt).toLocaleString()}
                  </div>
                </div>

                <div className="mt-4 pt-4 border-t border-gray-200">
                  <button
                    onClick={() => handleView(allocation.id)}
                    className="w-full flex items-center justify-center gap-2 py-2 text-blue-600 hover:text-blue-700 transition-colors"
                  >
                    <Eye className="w-4 h-4" />
                    View Details
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}