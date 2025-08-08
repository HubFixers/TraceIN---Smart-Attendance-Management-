import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { z } from "zod"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Link, useNavigate } from "react-router"
import { base64ToFile, routes } from "@/lib/utils"
import {
    useMutation,
} from '@tanstack/react-query'
import api from "@/api/api"
import { useState, useRef, } from "react"
import { Checkbox } from "@/components/ui/checkbox"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import Alert from "@/hooks/alert"
import { uploadToCloudinary } from "@/api/utilityApi"
import { RiLoader5Fill } from "react-icons/ri";
import CameraCapture from "@/components/camera-capture"

const registerSchema = z
    .object({
        fullName: z.string().min(1, "Full name is required"),
        email: z.string().email("Please enter a valid email address"),
        phoneNumber: z.string().min(1, "Phone number is required").refine((value) => value.length >= 10, {
            message: "Phone number must be at least 10 digits",
        }),
        gender: z.enum(["male", "female"], {
            errorMap: () => ({ message: "Please select a gender" }),
        }),
        password: z.string().min(6, "Password must be at least 6 characters"),
        faceImage: z.string().min(1, "Face image is required for verification"),
        checked: z.boolean().refine((value) => value, {
            message: "You must agree to the terms and conditions",
        }),
        accessCode: z.string().min(1, "Access code is required"),
    })


type RegisterFormValues = z.infer<typeof registerSchema>

export default function SignupPage() {

    const canvasRef = useRef<HTMLCanvasElement>(null)
    const [submitting, setSubmitting] = useState(false)
    const form = useForm<RegisterFormValues>({
        resolver: zodResolver(registerSchema),
        defaultValues: {
            email: "",
            phoneNumber: "",
            faceImage: "",
            checked: false,
            accessCode: "",
        },
    })
    const navigate = useNavigate();
    async function onSubmit(data: RegisterFormValues) {
        if (data.faceImage) {
            setSubmitting(true);
            await uploadToCloudinary(base64ToFile(data.faceImage, 'face_image.jpg', 'image/jpeg')).then((response) => {
                if (response.success) {
                    data.faceImage = response.url!;
                    mutation.mutate({
                        fullName: data.fullName,
                        email: data.email,
                        phoneNumber: data.phoneNumber,
                        profilePicture: response.url!,
                        gender: data.gender,
                        password: data.password,
                        accessCode: data.accessCode,
                    });

                } else {
                    Alert({
                        message: "Failed to upload face image. Please try again.",
                        type: "error",
                        description: response.message || "An error occurred while uploading the image."
                    });
                    setSubmitting(false);

                    return;
                }
            }).catch((error) => {
                Alert({
                    message: "An error occurred while uploading the face image.",
                    type: "error",
                    description: error.message || "Please try again later."
                });
                setSubmitting(false);

                return;
            });
        }
        else {
            Alert({
                message: "Face image is required for registration.",
                type: "error",
                description: "Please capture a clear photo of your face for identity verification."
            })
        }
    }

    const mutation = useMutation({
        mutationFn: async (data: {
            fullName: string;
            email: string;
            phoneNumber: string;
            profilePicture: string;
            gender: string
            password: string;
            accessCode: string;
        }) => {
            const response = await api.post('/auth/signup', data)
            return response.data
        },
        onSuccess: (data) => {
            Alert({
                message: data.message || "Registration request submitted successfully. Please check your email for further instructions.",
                type: "success",
            })
            setSubmitting(false);

            setTimeout(() => {
                navigate(routes.login)
            }, 2000);
        },
        onError: (error) => {
            setSubmitting(false);

            Alert({
                message: error?.message || "An error occurred while submitting your registration request.",
                type: "error",
                description: "Please try again later or contact support if the issue persists."
            })
        },
    })


    return (
        <div className="min-h-screen flex relative p-4 bg-gray-50">
            <div className="w-full max-w-md space-y-6 mx-auto my-auto">
                <div className="text-center">
                    <img src="/logo.png" alt="" className="mx-auto w-[20rem]" />
                    <h2 className="text-xl md:text-2xl font-bold text-gray-900 mb-2">Create Account</h2>
                    <p className="text-gray-600 text-xs md:text-sm">Get started with TraceIN</p>
                </div>

                <Form {...form}>
                    <div className="space-y-4">
                        {/* Face Image Capture Section */}
                        <CameraCapture onCapture={(imageData) => {
                            form.setValue('faceImage', imageData);
                        }} />
                        {form.formState.errors.faceImage && (
                            <p className="text-red-500 text-xs text-center mt-1">
                                {form.formState.errors.faceImage.message}
                            </p>
                        )}

                        <FormField
                            control={form.control}
                            name="fullName"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Full Name</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Input
                                                type="text"
                                                placeholder="Full Name"
                                                className="pr-4"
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
                            name="email"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Email Address</FormLabel>
                                    <FormControl>
                                        <div className="relative">

                                            <Input
                                                type="email"
                                                placeholder="Email Address"
                                                className="pr-4"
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
                            name="phoneNumber"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Phone Number</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Input
                                                type="tel"
                                                placeholder="Phone Number"
                                                className="pl-4 pr-4"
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
                            name="gender"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Gender</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Select
                                                value={field.value}
                                                onValueChange={field.onChange}
                                            >
                                                <SelectTrigger className="w-full">
                                                    <SelectValue placeholder="Select gender" />
                                                </SelectTrigger>
                                                <SelectContent>
                                                    <SelectItem value="male">Male</SelectItem>
                                                    <SelectItem value="female">Female</SelectItem>
                                                </SelectContent>
                                            </Select>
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
                                    <FormLabel>Password</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Input
                                                type="password"
                                                placeholder="Password"
                                                className="pr-4"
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
                            name="accessCode"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Access Code</FormLabel>
                                    <FormControl>
                                        <div className="relative">
                                            <Input
                                                type="text"
                                                placeholder="Access Code"
                                                className="pr-4"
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
                            name="checked"
                            render={({ field }) => (
                                <FormItem className="flex flex-row items-start space-x-1 space-y-0">
                                    <FormControl>
                                        <Checkbox
                                            checked={field.value}
                                            onCheckedChange={field.onChange}
                                        />
                                    </FormControl>
                                    <div className="space-y-1 leading-none">
                                        <FormLabel className="text-xs font-normal">
                                            I agree to the terms and conditions
                                        </FormLabel>
                                        <FormMessage />
                                    </div>
                                </FormItem>
                            )}
                        />

                        <Button
                            type="submit"
                            className="w-full mt-6"
                            disabled={submitting}
                            onClick={form.handleSubmit(onSubmit)}
                        >
                            Submit Request
                            {submitting && <RiLoader5Fill className="animate-spin ml-2 h-4 w-4" />}
                        </Button>
                    </div>
                </Form>

                <div className="flex gap-4 items-center justify-center">
                    <hr className="w-full" />
                    <span className="text-xs text-gray-500">or</span>
                    <hr className="w-full" />
                </div>

                <div className="text-center animate-fade-in-up animation-delay-600">
                    <Link
                        to={routes.login}
                        className="flex items-center text-xs justify-center gap-2 text-primary hover:text-green-700 transition-colors font-medium"
                    >
                        <ArrowLeft className="h-4 w-4" /> Sign in to your account
                    </Link>
                </div>
            </div>

            {/* Hidden canvas for image capture */}
            <canvas ref={canvasRef} className="hidden" />
        </div>
    )
}