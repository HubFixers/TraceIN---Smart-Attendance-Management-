import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { User, Lock, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
    Form,
    FormControl,
    FormField,
    FormItem,
    FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Link, useNavigate } from "react-router";
import { routes } from "@/lib/utils";
import { useMutation } from "@tanstack/react-query";
import api from "@/api/api";
import type { AxiosError } from "axios";
import { getUserProfile } from "@/api/userApi";
import { useEffect } from "react";
import { RiLoader5Fill } from "react-icons/ri";
import Alert from "@/hooks/alert";


const loginSchema = z.object({
    emailOrUsername: z.string().min(1, "Email or username is required"),
    password: z.string().min(6, "Password must be at least 6 characters"),

});

type LoginFormValues = z.infer<typeof loginSchema>;

export default function LoginPage() {
    const form = useForm<LoginFormValues>({
        resolver: zodResolver(loginSchema),
        defaultValues: {
            emailOrUsername: "",
            password: "",
        },
    });
    const navigate = useNavigate();

    async function onSubmit(data: LoginFormValues) {
        mutate.mutate(data);
    }

    const mutate = useMutation({
        mutationFn: async (data: LoginFormValues) => {
            const response = await api.post('/auth/login', {
                emailOrUsername: data.emailOrUsername,
                password: data.password,
            });
            return response.data;
        },
        onSuccess: (data) => {
            Alert({
                message: data.message,
                type: "success"
            });
            setTimeout(() => {
                window.location.href = routes.dashboard;
            }, 3000);

            navigate(routes.dashboard);
        },
        onError: (err: { message: string, error: AxiosError }) => {
            Alert({ message: err.message || "Login failed", type: "error" });
        },
    })

    const authenticate = async () => {
        const resp = await getUserProfile();
        if (resp.status == 200) {
            window.location.href = routes.dashboard;
        }
    }

    useEffect(() => {
        authenticate();
    }, []);

    return (
        <div className="min-h-[80vh] bg-transparent md:min-h-screen flex relative overflow-hidden p-4">
            <div className="w-full max-w-md space-y-8 relative z-10 mx-auto my-auto">
                <div className="text-center animate-fade-in-up">
                    <img src="/logo.png" alt="" className="mx-auto w-[20rem]" />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        Welcome Back
                    </h2>
                    <p className="text-gray-600 text-xs md:text-sm">
                        Sign in to your dashboard
                    </p>
                </div>

                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-6"
                    >
                        <FormField
                            control={form.control}
                            name="emailOrUsername"
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <div className="relative group">
                                            <User className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 transition-colors group-focus-within:text-primary border-primary" />
                                            <Input
                                                placeholder="Student ID or email address"
                                                className="pl-10 pr-4"
                                                {...field}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <div className="relative group">
                                            <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 transition-colors group-focus-within:text-primary" />
                                            <Input
                                                type="password"
                                                placeholder="Password"
                                                className="pl-10 pr-4"
                                                {...field}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                        <div className="flex justify-end">
                            <Link
                                to={routes.resetPassword}
                                className="text-xs text-primary hover:underline"
                            >
                                Forgot password?
                            </Link>
                        </div>

                        <Button type="submit" disabled={mutate.isPending} className="w-full">
                            Sign In to Dashboard
                            {mutate.isPending && <RiLoader5Fill className="animate-spin ml-2 h-4 w-4" />}
                        </Button>
                    </form>
                </Form>


                <div className="flex gap-4 items-center justify-center">
                    <hr className="w-full" />
                    <span className="text-xs text-gray-500">or</span>
                    <hr className="w-full" />
                </div>

                {/* Registration Link */}
                <div className="text-center animate-fade-in-up animation-delay-600">
                    <Link
                        to={routes.register}
                        className="flex items-center text-xs justify-center gap-2 text-primary hover:text-blue-700 transition-colors font-medium"
                    >
                        Register <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>

            </div>
        </div>
    );
}
