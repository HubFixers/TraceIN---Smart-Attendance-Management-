import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { RiHome6Line } from "react-icons/ri";
import Alert from "@/hooks/alert";
export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export const USER_ACCESS_TOKEN: string = 'user_access_token';
export const DOMAIN: string = window.location.origin;
export const BASE_URL: string = window.location.href.includes('localhost') ? 'http://localhost:3000/api/v1' : 'https://tracein-production.up.railway.app/api/v1';


export const routes = {
  home: "/",
  login: "/login",
  register: "/register",
  resetPassword: "/reset-password",
  dashboard: "/dashboard",
}

export const navItems = [
    {
        title: "Dashboard",
        url: routes.dashboard,
        icon: RiHome6Line,
    },
]

export const copyToClipboard = ({text, alertMessage}: {
  text: string; alertMessage?:string;
}) => {
  navigator.clipboard.writeText(text)
  Alert({
    message: alertMessage || "Copied to clipboard",
    type: "success",
  })
}

export const base64ToFile = (base64String: string, filename: string, mimeType: string): File => {
        const base64WithoutPrefix = base64String.replace(/^data:.+;base64,/, '');

        const byteCharacters = atob(base64WithoutPrefix);
        const byteNumbers = new Array(byteCharacters.length);

        for (let i = 0; i < byteCharacters.length; i++) {
            byteNumbers[i] = byteCharacters.charCodeAt(i);
        }

        const byteArray = new Uint8Array(byteNumbers);

        return new File([byteArray], filename, { type: mimeType });
    };

export const formatDate = (date: Date) => {
  return new Intl.DateTimeFormat("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
  }).format(new Date(date))
}
