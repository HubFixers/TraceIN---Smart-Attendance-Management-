import { useQuery } from "@tanstack/react-query";
import {  getUserProfile } from "../api/userApi";
import { useUserStore } from "@/store/userStore";

export function useUser() {
  const user = useUserStore((state) => state);

  return useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      const response = await getUserProfile();
      if(response.status === 200) {
        user.setUser(response.data.profile);
        user.setTodayAttendance(response.data.todayAttendance);
        user.setPremise(response.data.premise);
      }
      return response;
    },
    refetchInterval: 1000 * 60 * 3,
  });
}

