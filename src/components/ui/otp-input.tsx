import type React from "react"
import { useRef, useState, useEffect } from "react"
import { Input } from "@/components/ui/input"

interface OTPInputProps {
    length: number
    onComplete: (otp: string) => void
    value?: string
    onChange?: (otp: string) => void
}

export function OTPInput({ length, onComplete, value = "", onChange }: OTPInputProps) {
    const [otp, setOtp] = useState<string[]>(new Array(length).fill(""))
    const inputRefs = useRef<(HTMLInputElement | null)[]>([])

    useEffect(() => {
        if (value) {
            const otpArray = value.split("").slice(0, length)
            while (otpArray.length < length) {
                otpArray.push("")
            }
            setOtp(otpArray)
        }
    }, [value, length])

    const handleChange = (element: HTMLInputElement, index: number) => {
        if (isNaN(Number(element.value))) return false

        const newOtp = [...otp]
        newOtp[index] = element.value
        setOtp(newOtp)

        const otpString = newOtp.join("")
        onChange?.(otpString)

        // Focus next input
        if (element.value && index < length - 1) {
            inputRefs.current[index + 1]?.focus()
        }

        // Call onComplete when all fields are filled
        if (otpString.length === length) {
            onComplete(otpString)
        }
    }

    const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>, index: number) => {
        if (e.key === "Backspace" && !otp[index] && index > 0) {
            inputRefs.current[index - 1]?.focus()
        }
    }

    const handlePaste = (e: React.ClipboardEvent) => {
        e.preventDefault()
        const pasteData = e.clipboardData.getData("text").slice(0, length)
        const newOtp = [...otp]

        for (let i = 0; i < pasteData.length; i++) {
            if (isNaN(Number(pasteData[i]))) continue
            newOtp[i] = pasteData[i]
        }

        setOtp(newOtp)
        const otpString = newOtp.join("")
        onChange?.(otpString)

        if (otpString.length === length) {
            onComplete(otpString)
        }
    }

    return (
        <div className="flex justify-center space-x-3">
            {otp.map((digit, index) => (
                <Input
                    key={index}
                    ref={(el) => (inputRefs.current[index] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleChange(e.target, index)}
                    onKeyDown={(e) => handleKeyDown(e, index)}
                    onPaste={handlePaste}
                    className="w-12 h-12 text-center text-sm md:text-2xl font-bold border-2 border-gray-200 rounded-xl focus:border-green-500 focus:ring-0 transition-all duration-300 hover:border-gray-300"
                />
            ))}
        </div>
    )
}
