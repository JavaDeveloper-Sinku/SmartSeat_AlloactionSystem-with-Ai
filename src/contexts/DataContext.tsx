import React, { createContext, useContext, useState, useEffect } from 'react';

export interface Student {
  id: string;
  rollNumber: string;
  name: string;
  course: string;
  semester: string;
  department: string;
}

export interface Classroom {
  id: string;
  name: string;
  capacity: number;
  rows: number;
  columns: number;
  blockedSeats: string[];
}

export interface SeatingAllocation {
  id: string;
  examName: string;
  date: string;
  classrooms: {
    classroomId: string;
    assignments: { [seatNumber: string]: Student };
  }[];
  createdAt: string;
}

interface DataContextType {
  students: Student[];
  classrooms: Classroom[];
  allocations: SeatingAllocation[];
  addStudents: (students: Student[]) => void;
  addClassroom: (classroom: Classroom) => void;
  updateClassroom: (id: string, classroom: Partial<Classroom>) => void;
  deleteClassroom: (id: string) => void;
  saveAllocation: (allocation: SeatingAllocation) => void;
  deleteAllocation: (id: string) => void;
}

const DataContext = createContext<DataContextType | undefined>(undefined);

export function DataProvider({ children }: { children: React.ReactNode }) {
  const [students, setStudents] = useState<Student[]>([]);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [allocations, setAllocations] = useState<SeatingAllocation[]>([]);

  useEffect(() => {
    const savedStudents = localStorage.getItem('smartseat_students');
    const savedClassrooms = localStorage.getItem('smartseat_classrooms');
    const savedAllocations = localStorage.getItem('smartseat_allocations');

    if (savedStudents) setStudents(JSON.parse(savedStudents));
    if (savedClassrooms) setClassrooms(JSON.parse(savedClassrooms));
    if (savedAllocations) setAllocations(JSON.parse(savedAllocations));
  }, []);

  const addStudents = (newStudents: Student[]) => {
    const updated = [...students, ...newStudents];
    setStudents(updated);
    localStorage.setItem('smartseat_students', JSON.stringify(updated));
  };

  const addClassroom = (classroom: Classroom) => {
    const updated = [...classrooms, classroom];
    setClassrooms(updated);
    localStorage.setItem('smartseat_classrooms', JSON.stringify(updated));
  };

  const updateClassroom = (id: string, updates: Partial<Classroom>) => {
    const updated = classrooms.map(c => c.id === id ? { ...c, ...updates } : c);
    setClassrooms(updated);
    localStorage.setItem('smartseat_classrooms', JSON.stringify(updated));
  };

  const deleteClassroom = (id: string) => {
    const updated = classrooms.filter(c => c.id !== id);
    setClassrooms(updated);
    localStorage.setItem('smartseat_classrooms', JSON.stringify(updated));
  };

  const saveAllocation = (allocation: SeatingAllocation) => {
    const updated = [...allocations, allocation];
    setAllocations(updated);
    localStorage.setItem('smartseat_allocations', JSON.stringify(updated));
  };

  const deleteAllocation = (id: string) => {
    const updated = allocations.filter(a => a.id !== id);
    setAllocations(updated);
    localStorage.setItem('smartseat_allocations', JSON.stringify(updated));
  };

  return (
    <DataContext.Provider value={{
      students,
      classrooms,
      allocations,
      addStudents,
      addClassroom,
      updateClassroom,
      deleteClassroom,
      saveAllocation,
      deleteAllocation
    }}>
      {children}
    </DataContext.Provider>
  );
}

export function useData() {
  const context = useContext(DataContext);
  if (context === undefined) {
    throw new Error('useData must be used within a DataProvider');
  }
  return context;
}