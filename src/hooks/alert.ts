import { toast } from "sonner";

export default function Alert({
  message,
  description,
  type,
}: {
  message?: string;
  description?: string;
  type?: "success" | "error";
}) {
  switch (type) {
    case "success":
      return toast.success(message, {
        position: "top-center",
        description,
        style: {
          background: "#ffffff",
          color: "#1fc97a",
          border: "0px solid #00c951",
          fontFamily: "Satoshi, sans-serif"
        }
      });
    case "error":
      return toast.error(message, {
        description,
        position: "top-center",
        style: {
            background: "#ffffff",
            color: "red",
            border: "0px solid #fb2c36",
            fontFamily: "Satoshi, sans-serif"
        },
        descriptionClassName: "text-red-500",
      });
    default:
      return toast(message, {
        description,
        position: "top-center",
      });
  }
}
