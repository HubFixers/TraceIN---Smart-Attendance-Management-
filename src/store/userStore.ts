import { create } from "zustand";
import type { Attendance } from "./attendanceStore";

interface UserState {
  user: {
    email: string;
    fullName: string;
    phoneNumber: string;
    password: string;
    gender: string;
    profilePicture: string;
    verified: boolean;
    studentId: string;
    role: "student" | "staff"; 
  };
  premise?: {
    address: string;
    location: {
        lat: number;
        lng: number;
    };
    radius: number;
  }
  todayAttendance?: Attendance | null;
  setUser: (user: Partial<UserState>) => void;
  setPremise: (premise: UserState["premise"]) => void;
  setTodayAttendance: (attendance: Attendance | null) => void;
}

export const useUserStore = create<UserState>((set) => ({
  user: {
    accountId: "",
    email: "",
    fullName: "",
    phoneNumber: "",
    password: "",
    gender: "",
    profilePicture: "",
    verified: false,
    studentId: "",
    role: "student", // Default role, can be changed later
  },
  premise: undefined,
  todayAttendance: null,
  setUser: (user) =>
    set((state) => ({ ...state, user: { ...state.user, ...user, } })),
  setPremise: (premise) =>
    set((state) => ({ ...state, premise })),
  setTodayAttendance: (attendance) =>
    set((state) => ({ ...state, todayAttendance: attendance })),
}));
