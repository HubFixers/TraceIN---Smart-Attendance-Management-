import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Key, Lock, ArrowRight } from 'lucide-react';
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
import { RiLoader5Fill } from "react-icons/ri";
import Alert from "@/hooks/alert";

const resetPasswordSchema = z.object({
    accessCode: z.string().min(1, "Access code is required"),
    newPassword: z.string().min(6, "Password must be at least 6 characters"),
    confirmPassword: z.string().min(6, "Please confirm your password"),
}).refine((data) => data.newPassword === data.confirmPassword, {
    message: "Passwords don't match",
    path: ["confirmPassword"],
});

type ResetPasswordFormValues = z.infer<typeof resetPasswordSchema>;

export default function ResetPasswordPage() {
    const form = useForm<ResetPasswordFormValues>({
        resolver: zodResolver(resetPasswordSchema),
        defaultValues: {
            accessCode: "",
            newPassword: "",
            confirmPassword: "",
        },
    });

    const navigate = useNavigate();

    async function onSubmit(data: ResetPasswordFormValues) {
        mutate.mutate(data);
    }

    const mutate = useMutation({
        mutationFn: async (data: ResetPasswordFormValues) => {
            const response = await api.post('/auth/reset-password', {
                accessCode: data.accessCode,
                newPassword: data.newPassword,
            });
            return response.data;
        },
        onSuccess: (data) => {
            Alert({
                message: data.message || "Password reset successfully",
                type: "success"
            });
            setTimeout(() => {
                navigate(routes.login);
            }, 3000);
        },
        onError: (err: { message: string, error: AxiosError }) => {
            Alert({ message: err.message || "Password reset failed", type: "error" });
        },
    });

    return (
        <div className="min-h-[80vh] bg-transparent md:min-h-screen flex relative overflow-hidden p-4">
            <div className="w-full max-w-md space-y-8 relative z-10 mx-auto my-auto">
                <div className="text-center animate-fade-in-up">
                    <img src="/logo.png" alt="" className="mx-auto w-[20rem]" />
                    <h2 className="text-2xl font-bold text-gray-900 mb-2">
                        Reset Password
                    </h2>
                    <p className="text-gray-600 text-xs md:text-sm">
                        Enter your access code and new password
                    </p>
                </div>

                <Form {...form}>
                    <form
                        onSubmit={form.handleSubmit(onSubmit)}
                        className="space-y-6"
                    >
                        <FormField
                            control={form.control}
                            name="accessCode"
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <div className="relative group">
                                            <Key className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 transition-colors group-focus-within:text-primary border-primary" />
                                            <Input
                                                placeholder="Access code"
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
                            name="newPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <div className="relative group">
                                            <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 transition-colors group-focus-within:text-primary" />
                                            <Input
                                                type="password"
                                                placeholder="New password"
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
                            name="confirmPassword"
                            render={({ field }) => (
                                <FormItem>
                                    <FormControl>
                                        <div className="relative group">
                                            <Lock className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4 transition-colors group-focus-within:text-primary" />
                                            <Input
                                                type="password"
                                                placeholder="Confirm new password"
                                                className="pl-10 pr-4"
                                                {...field}
                                            />
                                        </div>
                                    </FormControl>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <Button type="submit" disabled={mutate.isPending} className="w-full">
                            Reset Password
                            {mutate.isPending && <RiLoader5Fill className="animate-spin ml-2 h-4 w-4" />}
                        </Button>
                    </form>
                </Form>

                <div className="flex gap-4 items-center justify-center">
                    <hr className="w-full" />
                    <span className="text-xs text-gray-500">or</span>
                    <hr className="w-full" />
                </div>

                {/* Back to Login Link */}
                <div className="text-center animate-fade-in-up animation-delay-600">
                    <Link
                        to={routes.login}
                        className="flex items-center text-xs justify-center gap-2 text-primary hover:text-blue-700 transition-colors font-medium"
                    >
                        Back to Login <ArrowRight className="h-4 w-4" />
                    </Link>
                </div>
            </div>
        </div>
    );
}
