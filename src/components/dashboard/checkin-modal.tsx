import { useState, useEffect } from "react";
import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MapPin, Loader2, XCircle, AlertTriangle } from "lucide-react";
import { useAttendanceStore } from "@/store/attendanceStore";
import { useLocation } from "@/hooks/useLocation";
import CameraCapture from "../camera-capture";
import { uploadToCloudinary } from "@/api/utilityApi";
import { base64ToFile } from "@/lib/utils";
import Alert from "@/hooks/alert";
import { RiLoader5Fill } from "react-icons/ri";
import { FaCheck } from "react-icons/fa";
import { useUserStore } from "@/store/userStore";
import { LocationService } from "@/services/location-service";
interface CheckInModalProps {
    isOpen: boolean;
    onClose: () => void;
}

export const CheckInModal = ({ isOpen, onClose }: CheckInModalProps) => {
    const [step, setStep] = useState<
        "location" | "camera" | "processing" | "success" | "error"
    >("location");
    const [photo, setPhoto] = useState<string | null>(null);
    const [isWithinPremises, setIsWithinPremises] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);
    const { coords } = useLocation();
    const { user, premise } = useUserStore((state) => state);

    const { checkIn } = useAttendanceStore();

    const handleLocationRequest = async () => {
        setIsLoading(true);
        setError(null);
        try {
            if (coords === null) {
                throw new Error("Geolocation is not available or permission denied.");
            }
            else if (coords) {
                const { withinRange, distance } = LocationService.isWithinPremises(
                    coords!.latitude,
                    coords!.longitude,
                    premise!.location.lat,
                    premise!.location.lng,
                    premise!.radius
                );
                Alert({
                    message: "Location Check",
                    description: `You are ${withinRange ? "within" : "outside"} the premises. Distance: ${distance.toFixed(2)} meters.`,
                    type: withinRange ? "success" : "error",
                })
                if (!withinRange) {
                    setIsWithinPremises(false);
                    setError("You are not within the premises. Please move closer.");
                    setStep("error");
                    return;
                } else {
                    setStep("camera");
                }
            }
        } catch (err) {
            setError(err instanceof Error ? err.message : "Failed to get location");
            setStep("error");
        } finally {
            setIsLoading(false);
        }
    };
    const handleCapture = (imageData: string) => {
        setPhoto(imageData);
    };

    const processCheckIn = async () => {
        if (!location) return;

        try {
            setStep("processing");
            const uploadImage = await uploadToCloudinary(
                await base64ToFile(photo!, "checkin-photo.jpg", "jpeg")
            );
            if (uploadImage.success) {
                await checkIn({
                    location: {
                        longitude: coords!.longitude,
                        latitude: coords!.latitude,
                    },
                    photo: uploadImage.url!,
                });
            }

            setStep("success");
        } catch (err) {
            console.error("Check-in failed:", err);
            Alert({
                message: "Unable to submit checkin",
                description: "please try again",
                type: "error",
            });
            setStep("camera");
        }
    };

    const resetModal = () => {
        setStep("location");
        setPhoto(null);
        setIsWithinPremises(false);
        setError(null);
        setIsLoading(false);
    };

    const handleClose = () => {
        resetModal();
        onClose();
    };

    useEffect(() => {
        handleLocationRequest();
    }, []);

    return (
        <Dialog open={isOpen} onOpenChange={handleClose}>
            <DialogContent className="sm:max-w-md">
                <DialogHeader>
                    <DialogTitle>Check In</DialogTitle>
                </DialogHeader>

                <div className="space-y-4">
                    {step === "location" && (
                        <Card className="p-0">
                            <CardContent className="py-6 ">
                                <div className="text-center space-y-4">
                                    <MapPin className="w-12 h-12 mx-auto text-primary" />
                                    <div>
                                        <h3 className="font-semibold mb-2">Enable Location</h3>
                                        <p className="text-sm text-gray-600 mb-4">
                                            We need to verify you're within the premises before
                                            checking in.
                                        </p>
                                    </div>
                                    <Button
                                        onClick={handleLocationRequest}
                                        disabled={isLoading}
                                        className="w-full"
                                    >
                                        {isLoading ? (
                                            <>
                                                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                                                Getting Location...
                                            </>
                                        ) : (
                                            <>
                                                <MapPin className="w-4 h-4 mr-2" />
                                                Enable Location
                                            </>
                                        )}
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {step === "camera" && (
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-center space-y-4">
                                    <CameraCapture
                                        mode="verification"
                                        onCapture={handleCapture}
                                        onRetake={() => setPhoto(null)}
                                        registeredImage={user.profilePicture}
                                        onFaceMatch={(result) =>
                                            console.log("Match result:", result)
                                        }
                                    />
                                    <Button
                                        disabled={photo == null}
                                        onClick={() => processCheckIn()}
                                        className="w-full"
                                    >
                                        Submit
                                    </Button>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {step === "processing" && (
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-center space-y-4">
                                    <RiLoader5Fill className="w-12 h-12 mx-auto text-primary animate-spin" />

                                    <div>
                                        <h3 className="font-semibold mb-2">Processing Check-In</h3>
                                        <p className="text-sm text-gray-600">
                                            Please wait while we process your check-in...
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {step === "success" && (
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-center space-y-4">
                                    <FaCheck className="w-12 h-12 mx-auto text-green-700" />
                                    <div>
                                        <h3 className="font-semibold text-green-700 mb-2">
                                            Check-In Successful!
                                        </h3>
                                        <p className="text-sm text-gray-600">
                                            You have been successfully checked in.
                                        </p>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}

                    {step === "error" && (
                        <Card>
                            <CardContent className="pt-6">
                                <div className="text-center space-y-4">
                                    {isWithinPremises === false ? (
                                        <AlertTriangle className="w-12 h-12 mx-auto text-red-700" />
                                    ) : (
                                        <XCircle className="w-12 h-12 mx-auto text-red-700" />
                                    )}
                                    <div>
                                        <h3 className="font-semibold text-red-700 mb-2">
                                            {isWithinPremises === false
                                                ? "Location Issue"
                                                : "Check-In Failed"}
                                        </h3>
                                        <p className="text-sm text-gray-600 mb-4">{error}</p>
                                    </div>
                                    <div className="space-y-2">
                                        <Button
                                            onClick={() => handleLocationRequest()}
                                            variant="outline"
                                            className="w-full"
                                        >
                                            Try Again
                                        </Button>
                                        <Button
                                            onClick={handleClose}
                                            variant="ghost"
                                            className="w-full"
                                        >
                                            Cancel
                                        </Button>
                                    </div>
                                </div>
                            </CardContent>
                        </Card>
                    )}
                </div>
            </DialogContent>
        </Dialog>
    );
};
