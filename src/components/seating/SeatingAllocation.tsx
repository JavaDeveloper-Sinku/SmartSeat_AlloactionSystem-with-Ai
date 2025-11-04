import React, { useState } from 'react';
import { Play, Settings, Eye, Download, AlertCircle } from 'lucide-react';
import { useData, SeatingAllocation as SeatingAllocationType, Student } from '../../contexts/DataContext';
import { generateSeatingAllocation } from '../../utils/seatingAlgorithm';
import AllocationPreview from './AllocationPreview';

export default function SeatingAllocation() {
  const [examName, setExamName] = useState('');
  const [examDate, setExamDate] = useState('');
  const [selectedClassrooms, setSelectedClassrooms] = useState<string[]>([]);
  const [rules, setRules] = useState({
    separateByDepartment: true,
    separateByCourse: false,
    alternateRollNumbers: true,
    randomShuffle: false
  });
  const [allocation, setAllocation] = useState<SeatingAllocationType | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const { students, classrooms, saveAllocation } = useData();

  const handleClassroomToggle = (classroomId: string) => {
    setSelectedClassrooms(prev =>
      prev.includes(classroomId)
        ? prev.filter(id => id !== classroomId)
        : [...prev, classroomId]
    );
  };

  const handleGenerate = async () => {
    if (!examName.trim()) {
      setError('Please enter an exam name');
      return;
    }

    if (!examDate) {
      setError('Please select an exam date');
      return;
    }

    if (selectedClassrooms.length === 0) {
      setError('Please select at least one classroom');
      return;
    }

    if (students.length === 0) {
      setError('No students available. Please upload student data first.');
      return;
    }

    const selectedClassroomData = classrooms.filter(c => selectedClassrooms.includes(c.id));
    const totalCapacity = selectedClassroomData.reduce((sum, c) => sum + (c.capacity - c.blockedSeats.length), 0);

    if (students.length > totalCapacity) {
      setError(`Not enough capacity. Students: ${students.length}, Available seats: ${totalCapacity}`);
      return;
    }

    setError('');
    setLoading(true);

    try {
      // Simulate processing time
      await new Promise(resolve => setTimeout(resolve, 2000));

      const newAllocation = generateSeatingAllocation(
        examName,
        examDate,
        students,
        selectedClassroomData,
        rules
      );

      setAllocation(newAllocation);
    } catch (err) {
      setError('Failed to generate seating allocation');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = () => {
    if (allocation) {
      saveAllocation(allocation);
      setAllocation(null);
      setExamName('');
      setExamDate('');
      setSelectedClassrooms([]);
    }
  };

  const handleExport = () => {
    if (!allocation) return;

    let csvContent = 'Classroom,Seat,Roll Number,Name,Course,Department\n';
    
    allocation.classrooms.forEach(classroomAllocation => {
      const classroom = classrooms.find(c => c.id === classroomAllocation.classroomId);
      Object.entries(classroomAllocation.assignments).forEach(([seat, student]) => {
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

  if (allocation) {
    return (
      <AllocationPreview
        allocation={allocation}
        onBack={() => setAllocation(null)}
        onSave={handleSave}
        onExport={handleExport}
      />
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-xl font-semibold text-gray-900 mb-2">Generate Seating Allocation</h3>
        <p className="text-gray-600">Create intelligent seating arrangements for exams</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Exam Details</h4>
          
          <div className="space-y-4">
            <div>
              <label htmlFor="examName" className="block text-sm font-medium text-gray-700 mb-2">
                Exam Name
              </label>
              <input
                type="text"
                id="examName"
                value={examName}
                onChange={(e) => setExamName(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                placeholder="e.g., Mid-term Examination"
              />
            </div>

            <div>
              <label htmlFor="examDate" className="block text-sm font-medium text-gray-700 mb-2">
                Exam Date
              </label>
              <input
                type="date"
                id="examDate"
                value={examDate}
                onChange={(e) => setExamDate(e.target.value)}
                className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
              />
            </div>
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <h4 className="text-lg font-semibold text-gray-900 mb-4">Allocation Rules</h4>
          
          <div className="space-y-3">
            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={rules.separateByDepartment}
                onChange={(e) => setRules(prev => ({ ...prev, separateByDepartment: e.target.checked }))}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Separate students by department</span>
            </label>

            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={rules.separateByCourse}
                onChange={(e) => setRules(prev => ({ ...prev, separateByCourse: e.target.checked }))}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Separate students by course</span>
            </label>

            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={rules.alternateRollNumbers}
                onChange={(e) => setRules(prev => ({ ...prev, alternateRollNumbers: e.target.checked }))}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Alternate roll numbers</span>
            </label>

            <label className="flex items-center gap-3">
              <input
                type="checkbox"
                checked={rules.randomShuffle}
                onChange={(e) => setRules(prev => ({ ...prev, randomShuffle: e.target.checked }))}
                className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">Random shuffle</span>
            </label>
          </div>
        </div>
      </div>

      <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
        <h4 className="text-lg font-semibold text-gray-900 mb-4">Select Classrooms</h4>
        
        {classrooms.length === 0 ? (
          <div className="text-center py-8 text-gray-500">
            <Settings className="w-12 h-12 mx-auto mb-3 text-gray-400" />
            <p>No classrooms available. Please create classrooms first.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {classrooms.map((classroom) => (
              <label
                key={classroom.id}
                className={`flex items-center gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                  selectedClassrooms.includes(classroom.id)
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-gray-200 hover:border-blue-300 hover:bg-blue-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={selectedClassrooms.includes(classroom.id)}
                  onChange={() => handleClassroomToggle(classroom.id)}
                  className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <div className="flex-1">
                  <div className="font-medium text-gray-900">{classroom.name}</div>
                  <div className="text-sm text-gray-600">
                    Capacity: {classroom.capacity - classroom.blockedSeats.length}
                  </div>
                </div>
              </label>
            ))}
          </div>
        )}

        {selectedClassrooms.length > 0 && (
          <div className="mt-4 p-4 bg-blue-50 rounded-xl">
            <div className="flex justify-between text-sm">
              <span className="text-blue-600">Total Students:</span>
              <span className="font-medium text-blue-900">{students.length}</span>
            </div>
            <div className="flex justify-between text-sm">
              <span className="text-blue-600">Total Capacity:</span>
              <span className="font-medium text-blue-900">
                {classrooms
                  .filter(c => selectedClassrooms.includes(c.id))
                  .reduce((sum, c) => sum + (c.capacity - c.blockedSeats.length), 0)}
              </span>
            </div>
          </div>
        )}
      </div>

      {error && (
        <div className="flex items-center gap-2 p-4 bg-red-50 text-red-700 rounded-xl border border-red-200">
          <AlertCircle className="w-5 h-5" />
          <span>{error}</span>
        </div>
      )}

      <div className="flex justify-end">
        <button
          onClick={handleGenerate}
          disabled={loading}
          className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-xl hover:from-blue-700 hover:to-indigo-700 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
              Generating...
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              Generate Allocation
            </>
          )}
        </button>
      </div>
    </div>
  );
}