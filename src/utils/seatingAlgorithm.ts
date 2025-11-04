import { Student, Classroom, SeatingAllocation } from '../contexts/DataContext';

interface AllocationRules {
  separateByDepartment: boolean;
  separateByCourse: boolean;
  alternateRollNumbers: boolean;
  randomShuffle: boolean;
}

export function generateSeatingAllocation(
  examName: string,
  examDate: string,
  students: Student[],
  classrooms: Classroom[],
  rules: AllocationRules
): SeatingAllocation {
  // Sort classrooms by capacity (largest first)
  const sortedClassrooms = [...classrooms].sort((a, b) => 
    (b.capacity - b.blockedSeats.length) - (a.capacity - a.blockedSeats.length)
  );

  // Prepare students based on rules
  let processedStudents = [...students];

  if (rules.randomShuffle) {
    processedStudents = shuffleArray(processedStudents);
  } else {
    // Sort by roll number if not shuffling
    processedStudents.sort((a, b) => a.rollNumber.localeCompare(b.rollNumber));
  }

  if (rules.separateByDepartment) {
    processedStudents = separateByAttribute(processedStudents, 'department');
  }

  if (rules.separateByCourse) {
    processedStudents = separateByAttribute(processedStudents, 'course');
  }

  if (rules.alternateRollNumbers && !rules.randomShuffle) {
    processedStudents = alternateRollNumbers(processedStudents);
  }

  // Allocate students to classrooms
  const classroomAllocations = [];
  let studentIndex = 0;

  for (const classroom of sortedClassrooms) {
    const assignments: { [seatNumber: string]: Student } = {};
    const availableSeats = generateAvailableSeats(classroom);
    
    let seatIndex = 0;
    while (seatIndex < availableSeats.length && studentIndex < processedStudents.length) {
      const seatId = availableSeats[seatIndex];
      const student = processedStudents[studentIndex];
      
      assignments[seatId] = student;
      seatIndex++;
      studentIndex++;
    }

    classroomAllocations.push({
      classroomId: classroom.id,
      assignments
    });

    if (studentIndex >= processedStudents.length) break;
  }

  return {
    id: Date.now().toString(),
    examName,
    date: examDate,
    classrooms: classroomAllocations,
    createdAt: new Date().toISOString()
  };
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

function separateByAttribute(students: Student[], attribute: keyof Student): Student[] {
  const groups: { [key: string]: Student[] } = {};
  
  students.forEach(student => {
    const key = student[attribute];
    if (!groups[key]) groups[key] = [];
    groups[key].push(student);
  });

  // Interleave students from different groups
  const result: Student[] = [];
  const groupKeys = Object.keys(groups);
  let maxGroupSize = Math.max(...Object.values(groups).map(g => g.length));
  
  for (let i = 0; i < maxGroupSize; i++) {
    for (const key of groupKeys) {
      if (groups[key][i]) {
        result.push(groups[key][i]);
      }
    }
  }
  
  return result;
}

function alternateRollNumbers(students: Student[]): Student[] {
  // Group by department/course prefix
  const groups: { [prefix: string]: Student[] } = {};
  
  students.forEach(student => {
    const prefix = student.rollNumber.replace(/\d+$/, ''); // Remove trailing numbers
    if (!groups[prefix]) groups[prefix] = [];
    groups[prefix].push(student);
  });

  // Sort within each group by roll number
  Object.keys(groups).forEach(prefix => {
    groups[prefix].sort((a, b) => a.rollNumber.localeCompare(b.rollNumber));
  });

  // Alternate between groups
  const result: Student[] = [];
  const prefixes = Object.keys(groups);
  let maxLength = Math.max(...Object.values(groups).map(g => g.length));
  
  for (let i = 0; i < maxLength; i++) {
    for (const prefix of prefixes) {
      if (groups[prefix][i]) {
        result.push(groups[prefix][i]);
      }
    }
  }
  
  return result;
}

function generateAvailableSeats(classroom: Classroom): string[] {
  const seats: string[] = [];
  
  // Generate seats in a pattern that distributes students well
  // Use a checkerboard-like pattern for better separation
  for (let row = 1; row <= classroom.rows; row++) {
    for (let col = 1; col <= classroom.columns; col++) {
      const seatId = `R${row}C${col}`;
      if (!classroom.blockedSeats.includes(seatId)) {
        seats.push(seatId);
      }
    }
  }
  
  // Shuffle seats to avoid predictable patterns
  return shuffleArray(seats);
}