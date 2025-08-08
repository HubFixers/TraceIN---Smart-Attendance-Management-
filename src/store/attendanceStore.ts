import api from '@/api/api';
import { checkIn, checkOut } from '@/api/userApi';
import Alert from '@/hooks/alert';
import { create } from 'zustand';

export interface UserLocation {
  latitude: number;
  longitude: number;
}

export interface Attendance {
  _id?: string;
  userId: string;
  checkInTime: Date;
  checkOutTime?: Date;
  checkInLocation: UserLocation;
  checkOutLocation?: UserLocation;
  checkInPhoto?: string | null;
  checkOutPhoto?: string | null;
  createdAt?: Date;
  updatedAt?: Date;
}

export interface CheckingSchema {
  location: {
    longitude: number;
    latitude: number;
  },
  photo: string;
}

interface AttendanceStore {
  attendances: Attendance[];
  checkIn: (attendance: CheckingSchema) => Promise<void>;
  checkOut: (attendanceId:CheckingSchema) => void;
  getAllAttendances: () => Promise<void>;
}

export const useAttendanceStore = create<AttendanceStore>((set,get) => ({
  attendances: [],
  checkIn: async (attendance: CheckingSchema) => {
   try {
     await checkIn(attendance);
  await  get().getAllAttendances();
   } catch(error) {
     Alert({
        message: error?.message || "Unable to submit checkout",
        description: "please try again",
        type: "error",
      })
     throw new Error('Failed to check in');
   }
  },
  checkOut: async (
    data: CheckingSchema
  )  => {
   try {
     await checkOut(data);
    get().getAllAttendances();
   } catch (error) {
    Alert({
        message: error?.message || "Unable to submit checkout",
        description: "please try again",
        type: "error",
      })
     throw new Error('Failed to check out');
   }
  },
  getAllAttendances: async () => {
    try {
      const response = await api.get('/user/attendances');
      const data: Attendance[] = response.data.attendances;

      set({ attendances: data });
    } catch (error) {
      console.error('Error fetching attendances:', error);
    }
  }
}))