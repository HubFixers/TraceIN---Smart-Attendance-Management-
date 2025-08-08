import type { CheckingSchema } from "@/store/attendanceStore";
import api from "./api";

export const getUserProfile = () => api.get('/user/profile');

export const checkIn = async (data: CheckingSchema) => await api.post("/user/check-in", data);

export const checkOut =  async (data: CheckingSchema) => await api.post("/user/check-out", data);

export const resetPassword = async (data: {accessCode: string, newPassword: string}) => {
  return await api.post("/user/reset-password", data);
}
