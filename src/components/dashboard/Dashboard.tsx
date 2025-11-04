import React, { useState } from 'react';
import { Users, Building2, Calendar, FileText, Plus, Upload } from 'lucide-react';
import { useData } from '../../contexts/DataContext';
import StudentUpload from '../students/StudentUpload';
import ClassroomManager from '../classrooms/ClassroomManager';
import SeatingAllocation from '../seating/SeatingAllocation';
import AllocationHistory from '../allocations/AllocationHistory';

type Tab = 'overview' | 'students' | 'classrooms' | 'allocate' | 'history';

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<Tab>('overview');
  const { students, classrooms, allocations } = useData();

  const tabs = [
    { id: 'overview' as Tab, label: 'Overview', icon: FileText },
    { id: 'students' as Tab, label: 'Students', icon: Users },
    { id: 'classrooms' as Tab, label: 'Classrooms', icon: Building2 },
    { id: 'allocate' as Tab, label: 'Allocate Seats', icon: Plus },
    { id: 'history' as Tab, label: 'History', icon: Calendar },
  ];

  const renderContent = () => {
    switch (activeTab) {
      case 'students':
        return <StudentUpload />;
      case 'classrooms':
        return <ClassroomManager />;
      case 'allocate':
        return <SeatingAllocation />;
      case 'history':
        return <AllocationHistory />;
      default:
        return <OverviewContent />;
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 mb-2">Dashboard</h2>
        <p className="text-gray-600">Manage your exam seating allocations</p>
      </div>

      <div className="flex flex-wrap gap-2 mb-8 bg-white/80 backdrop-blur-lg rounded-2xl p-2 border border-white/20">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-3 rounded-xl transition-all duration-200 ${
                activeTab === tab.id
                  ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-lg'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span className="font-medium">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {renderContent()}
    </div>
  );
}

function OverviewContent() {
  const { students, classrooms, allocations } = useData();

  const stats = [
    {
      label: 'Total Students',
      value: students.length,
      icon: Users,
      color: 'from-blue-500 to-blue-600',
      bgColor: 'bg-blue-50',
      textColor: 'text-blue-700'
    },
    {
      label: 'Classrooms',
      value: classrooms.length,
      icon: Building2,
      color: 'from-green-500 to-green-600',
      bgColor: 'bg-green-50',
      textColor: 'text-green-700'
    },
    {
      label: 'Total Capacity',
      value: classrooms.reduce((sum, c) => sum + c.capacity, 0),
      icon: Calendar,
      color: 'from-purple-500 to-purple-600',
      bgColor: 'bg-purple-50',
      textColor: 'text-purple-700'
    },
    {
      label: 'Allocations',
      value: allocations.length,
      icon: FileText,
      color: 'from-orange-500 to-orange-600',
      bgColor: 'bg-orange-50',
      textColor: 'text-orange-700'
    }
  ];

  return (
    <div className="space-y-3">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-white/20 hover:shadow-lg transition-all duration-200">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-medium text-gray-600 mb-1">{stat.label}</p>
                  <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
                </div>
                <div className={`p-3 rounded-xl ${stat.bgColor}`}>
                  <Icon className={`w-6 h-6 ${stat.textColor}`} />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Recent Activity</h3>
          <div className="space-y-3">
            {allocations.slice(-3).map((allocation, index) => (
              <div key={index} className="flex items-center gap-3 p-3 bg-gray-50 rounded-xl">
                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{allocation.examName}</p>
                  <p className="text-xs text-gray-500">{new Date(allocation.createdAt).toLocaleDateString()}</p>
                </div>
              </div>
            ))}
            {allocations.length === 0 && (
              <p className="text-gray-500 text-sm">No recent activity</p>
            )}
          </div>
        </div>

        <div className="bg-white/80 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
          <div className="space-y-3">
            <button className="w-full flex items-center gap-3 p-3 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors text-left">
              <Upload className="w-5 h-5 text-blue-600" />
              <div>
                <p className="text-sm font-medium text-blue-900">Upload Students</p>
                <p className="text-xs text-blue-600">Import student data from CSV</p>
              </div>
            </button>
            <button className="w-full flex items-center gap-3 p-3 bg-green-50 hover:bg-green-100 rounded-xl transition-colors text-left">
              <Building2 className="w-5 h-5 text-green-600" />
              <div>
                <p className="text-sm font-medium text-green-900">Add Classroom</p>
                <p className="text-xs text-green-600">Create new classroom layout</p>
              </div>
            </button>
            <button className="w-full flex items-center gap-3 p-3 bg-purple-50 hover:bg-purple-100 rounded-xl transition-colors text-left">
              <Plus className="w-5 h-5 text-purple-600" />
              <div>
                <p className="text-sm font-medium text-purple-900">New Allocation</p>
                <p className="text-xs text-purple-600">Generate seating arrangement</p>
              </div>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}