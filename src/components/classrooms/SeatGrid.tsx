import React from 'react';
import { Classroom, Student } from '../../contexts/DataContext';

interface SeatGridProps {
  classroom: Classroom;
  assignments?: { [seatNumber: string]: Student };
  onSeatClick?: (seatId: string) => void;
  editable?: boolean;
}

export default function SeatGrid({ classroom, assignments, onSeatClick, editable = false }: SeatGridProps) {
  const getSeatId = (row: number, col: number) => `R${row}C${col}`;
  
  const getSeatStatus = (seatId: string) => {
    if (classroom.blockedSeats.includes(seatId)) return 'blocked';
    if (assignments && assignments[seatId]) return 'occupied';
    return 'available';
  };

  const getSeatColor = (status: string) => {
    switch (status) {
      case 'blocked': return 'bg-gray-400 cursor-not-allowed';
      case 'occupied': return 'bg-green-500 text-white';
      case 'available': return editable ? 'bg-blue-100 hover:bg-blue-200 cursor-pointer' : 'bg-gray-100';
      default: return 'bg-gray-100';
    }
  };

  const handleSeatClick = (seatId: string) => {
    if (editable && onSeatClick && !assignments) {
      onSeatClick(seatId);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-center">
        <div className="bg-gray-800 text-white px-6 py-2 rounded-lg text-sm font-medium">
          FRONT / BOARD
        </div>
      </div>

      <div 
        className="grid gap-2 mx-auto max-w-4xl"
        style={{ 
          gridTemplateColumns: `repeat(${classroom.columns}, minmax(0, 1fr))`,
          aspectRatio: `${classroom.columns}/${classroom.rows}`
        }}
      >
        {Array.from({ length: classroom.rows }, (_, row) =>
          Array.from({ length: classroom.columns }, (_, col) => {
            const seatId = getSeatId(row + 1, col + 1);
            const status = getSeatStatus(seatId);
            const student = assignments?.[seatId];
            
            return (
              <div
                key={seatId}
                onClick={() => handleSeatClick(seatId)}
                className={`
                  aspect-square rounded-lg flex flex-col items-center justify-center text-xs font-medium
                  border-2 border-white/50 transition-all duration-200
                  ${getSeatColor(status)}
                `}
                title={
                  student 
                    ? `${student.name} (${student.rollNumber})`
                    : status === 'blocked' 
                    ? 'Blocked seat' 
                    : `Seat ${seatId}`
                }
              >
                <div className="text-center">
                  <div className="text-xs opacity-75">{seatId}</div>
                  {student && (
                    <div className="text-xs mt-1 leading-tight">
                      <div className="truncate max-w-full">{student.rollNumber}</div>
                    </div>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="flex items-center justify-center gap-6 text-sm">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-100 border-2 border-white/50 rounded"></div>
          <span>Available</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-green-500 border-2 border-white/50 rounded"></div>
          <span>Occupied</span>
        </div>
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 bg-gray-400 border-2 border-white/50 rounded"></div>
          <span>Blocked</span>
        </div>
      </div>
    </div>
  );
}