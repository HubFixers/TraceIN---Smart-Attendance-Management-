import { useState, useRef, useCallback, useEffect } from "react";
import { Camera, RotateCcw, Check, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { RiLoader3Line } from "react-icons/ri";
import Alert from "@/hooks/alert";
import * as faceapi from 'face-api.js';

interface CameraCaptureProps {
    onCapture: (imageData: string) => void;
    onClose?: () => void;
    onRetake?: () => void;
    onFaceMatch?: (result: { isMatch: boolean; similarity: number; imageData: string }) => void;
    registeredImage?: string;
    title?: string;
    description?: string;
    mode?: 'registration' | 'verification';
}

async function loadModels() {
    await faceapi.nets.tinyFaceDetector.loadFromUri('/models');
    await faceapi.nets.faceLandmark68Net.loadFromUri('/models');
    await faceapi.nets.faceRecognitionNet.loadFromUri('/models');
}

async function getFaceDescriptor(image: HTMLImageElement | HTMLVideoElement | HTMLCanvasElement) {
    const detection = await faceapi
        .detectSingleFace(image, new faceapi.TinyFaceDetectorOptions())
        .withFaceLandmarks()
        .withFaceDescriptor();
    return detection?.descriptor || null;
}

async function compareFaces(
    registeredDescriptor: Float32Array,
    currentDescriptor: Float32Array,
    threshold = 0.8
) {
    const distance = faceapi.euclideanDistance(registeredDescriptor, currentDescriptor);
    return {
        distance,
        isMatch: distance <= threshold,
        similarity: Math.max(0, 1 - distance) * 100
    };
}

function createImage(src: string): Promise<HTMLImageElement> {
    return new Promise((resolve, reject) => {
        const img = new Image();
        img.crossOrigin = 'Anonymous';
        img.src = src;
        img.onload = () => resolve(img);
        img.onerror = reject;
    });
}

export default function CameraCapture({
    onCapture,
    onClose,
    onRetake,
    onFaceMatch,
    registeredImage,
    title = "Face Verification",
    description = "Please capture a clear photo of your face for identity verification",
    mode = 'registration'
}: CameraCaptureProps) {
    const [isCameraOpen, setIsCameraOpen] = useState(false);
    const [capturedImage, setCapturedImage] = useState<string | null>(null);
    const [stream, setStream] = useState<MediaStream | null>(null);
    const [isVideoReady, setIsVideoReady] = useState(false);
    const [isModelsLoaded, setIsModelsLoaded] = useState(false);
    const [faceDetections, setFaceDetections] = useState<faceapi.FaceDetection[]>([]);
    const [isComparing, setIsComparing] = useState(false);
    const [verificationStatus, setVerificationStatus] = useState<'idle' | 'verifying' | 'success' | 'failed'>('idle');
    const videoRef = useRef<HTMLVideoElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const detectionIntervalRef = useRef<NodeJS.Timeout | null>(null);

    useEffect(() => {
        loadModels().then(() => {
            setIsModelsLoaded(true);
        }).catch(error => {
            console.error("Error loading models:", error);
            Alert({ message: "Face recognition features unavailable", type: "error" });
        });
    }, []);

    useEffect(() => {
        if (stream && videoRef.current && !videoRef.current.srcObject) {
            videoRef.current.srcObject = stream;
            videoRef.current.onloadedmetadata = () => setIsVideoReady(true);
            videoRef.current.oncanplay = () => videoRef.current?.play().catch(console.error);
        }
    }, [stream]);

    const startCamera = useCallback(async () => {
        try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
                video: { width: { ideal: 640 }, height: { ideal: 480 }, facingMode: 'user' }
            });
            setStream(mediaStream);
            setIsCameraOpen(true);
            setIsVideoReady(false);
            setFaceDetections([]);
            setVerificationStatus('idle');
            setCapturedImage(null);
        } catch (error) {
            console.error("Error accessing camera:", error);
            Alert({ message: "Camera access denied. Please allow camera permissions.", type: "error" });
        }
    }, []);

    const stopCamera = useCallback(() => {
        if (stream) {
            stream.getTracks().forEach(track => track.stop());
            setStream(null);
        }
        if (videoRef.current) videoRef.current.srcObject = null;
        if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
        setIsCameraOpen(false);
        setIsVideoReady(false);
        onClose?.();
    }, [stream, onClose]);

    const startFaceDetection = useCallback(() => {
        if (!videoRef.current || !isModelsLoaded) return;

        detectionIntervalRef.current = setInterval(async () => {
            try {
                const detections = await faceapi.detectAllFaces(
                    videoRef.current!,
                    new faceapi.TinyFaceDetectorOptions()
                );
                setFaceDetections(detections);
            } catch (error) {
                console.error("Face detection error:", error);
            }
        }, 500);
    }, [isModelsLoaded]);

    const compareWithRegisteredFace = useCallback(async (capturedImage: string) => {
        if (!registeredImage || !onFaceMatch) return;

        setIsComparing(true);
        setVerificationStatus('verifying');

        try {
            const [registeredImg, capturedImg] = await Promise.all([
                createImage(registeredImage),
                createImage(capturedImage)
            ]);

            const [registeredDescriptor, capturedDescriptor] = await Promise.all([
                getFaceDescriptor(registeredImg),
                getFaceDescriptor(capturedImg)
            ]);

            if (!registeredDescriptor || !capturedDescriptor) {
                setVerificationStatus('failed');
                onFaceMatch({ isMatch: false, similarity: 0, imageData: capturedImage });
                Alert({ message: "Could not detect faces for comparison", type: "error" });
                return;
            }

            const result = await compareFaces(registeredDescriptor, capturedDescriptor);
            const matchResult = {
                ...result,
                imageData: capturedImage
            };

            onFaceMatch(matchResult);

            if (result.isMatch) {
                setVerificationStatus('success');
                setCapturedImage(capturedImage);
                Alert({
                    message: `Verification successful (${result.similarity.toFixed(1)}% match)`,
                    type: "success"
                });
            } else {
                setVerificationStatus('failed');
                Alert({
                    message: `Verification failed (${result.similarity.toFixed(1)}% match)`,
                    type: "error"
                });
            }
        } catch (error) {
            console.error("Face comparison error:", error);
            setVerificationStatus('failed');
            Alert({ message: "Error during verification", type: "error" });
            onFaceMatch({ isMatch: false, similarity: 0, imageData: capturedImage });
        } finally {
            setIsComparing(false);
        }
    }, [registeredImage, onFaceMatch]);

    const captureImage = useCallback(async () => {
        if (!videoRef.current || !canvasRef.current || !isVideoReady) {
            Alert({ message: "Camera not ready. Please try again.", type: "error" });
            return;
        }

        const canvas = canvasRef.current;
        const video = videoRef.current;
        const context = canvas.getContext('2d');

        if (!context || video.videoWidth <= 0 || video.videoHeight <= 0) {
            Alert({ message: "Please wait for the camera to fully load", type: "error" });
            return;
        }

        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        context.drawImage(video, 0, 0, canvas.width, canvas.height);

        // Final face detection check
        const currentDetections = await faceapi.detectAllFaces(
            video,
            new faceapi.TinyFaceDetectorOptions()
        );

        if (currentDetections.length === 0) {
            Alert({ message: "No face detected. Please try again.", type: "error" });
            return;
        }

        if (currentDetections.length > 1) {
            Alert({ message: "Multiple faces detected. Only one face allowed.", type: "error" });
            return;
        }

        const imageData = canvas.toDataURL('image/jpeg', 0.8);
        onCapture(imageData);

        if (mode === 'verification' && registeredImage) {
            await compareWithRegisteredFace(imageData);
        } else {
            setCapturedImage(imageData);
            stopCamera();
        }
    }, [onCapture, stopCamera, isVideoReady, registeredImage, compareWithRegisteredFace, mode]);

    const retakeImage = useCallback(() => {
        setCapturedImage(null);
        startCamera();
        onRetake?.();
    }, [startCamera, onRetake]);

    const removeCapturedImage = useCallback(() => {
        setCapturedImage(null);
        stopCamera();
    }, [stopCamera]);

    useEffect(() => {
        if (isVideoReady && isModelsLoaded && isCameraOpen) {
            startFaceDetection();
        }

        return () => {
            if (detectionIntervalRef.current) {
                clearInterval(detectionIntervalRef.current);
            }
        };
    }, [isVideoReady, isModelsLoaded, isCameraOpen, startFaceDetection]);

    useEffect(() => {
        return () => {
            if (stream) stream.getTracks().forEach(track => track.stop());
            if (detectionIntervalRef.current) clearInterval(detectionIntervalRef.current);
        };
    }, [stream]);

    return (
        <div className="space-y-4 p-4 border rounded-lg bg-gray-50" aria-describedby="camera-description">
            <div className="text-center">
                <h3 className="text-sm font-medium text-gray-700 mb-2">{title}</h3>
                <p id="camera-description" className="text-xs text-gray-500 mb-4">{description}</p>
            </div>

            {!isCameraOpen && !capturedImage && (
                <div className="text-center">
                    <div className="w-48 h-36 mx-auto border-2 border-dashed border-gray-300 rounded-lg flex items-center justify-center mb-4">
                        <Camera className="h-12 w-12 text-gray-400" />
                    </div>
                    <Button
                        type="button"
                        variant="outline"
                        onClick={startCamera}
                        className="w-full"
                        disabled={!isModelsLoaded}
                    >
                        <Camera className="h-4 w-4 mr-2" />
                        {isModelsLoaded ? 'Open Camera' : 'Loading Models...'}
                    </Button>
                </div>
            )}

            {isCameraOpen && !capturedImage && (
                <div className="text-center">
                    <div className="relative inline-block">
                        <video
                            ref={videoRef}
                            autoPlay
                            playsInline
                            muted
                            className="w-48 h-36 rounded-lg border-2 border-blue-300 bg-black object-cover"
                            style={{ transform: 'scaleX(-1)' }}
                            aria-label="Camera preview"
                        />
                        {!isVideoReady && (
                            <div className="absolute inset-0 flex items-center justify-center bg-gray-200 rounded-lg">
                                <RiLoader3Line className="animate-spin h-6 w-6 mx-auto mb-2 text-gray-500" />
                                <p className="text-xs text-gray-500">Loading camera...</p>
                            </div>
                        )}
                        {verificationStatus === 'verifying' && (
                            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 rounded-lg">
                                <div className="text-center text-white">
                                    <RiLoader3Line className="animate-spin h-6 w-6 mx-auto mb-2" />
                                    <p className="text-xs">Verifying...</p>
                                </div>
                            </div>
                        )}
                        <div className="absolute inset-0 border-2 border-primary rounded-lg pointer-events-none">
                            {[['top-2', 'left-2'], ['top-2', 'right-2'], ['bottom-2', 'left-2'], ['bottom-2', 'right-2']].map(([y, x]) => (
                                <div key={`${y}-${x}`} className={`absolute ${y} ${x} w-4 h-4 border-${x.includes('left') ? 'l' : 'r'}-2 border-${y.includes('top') ? 't' : 'b'}-2 border-primary`}></div>
                            ))}
                        </div>
                    </div>
                    <div className="flex gap-2 mt-4">
                        <Button
                            type="button"
                            onClick={captureImage}
                            className="flex-1"
                            disabled={!isVideoReady || isComparing}
                        >
                            <Camera className="h-4 w-4 mr-2" />
                            {isComparing ? 'Processing...' : isVideoReady ? 'Capture' : 'Loading...'}
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={stopCamera}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                    {faceDetections.length > 0 && (
                        <p className={`text-xs mt-2 ${faceDetections.length > 1 ? 'text-red-500' : 'text-green-600'
                            }`}>
                            {faceDetections.length > 1 ? '⚠ Multiple faces detected' : '✓ Face detected'}
                        </p>
                    )}
                </div>
            )}

            {(capturedImage || verificationStatus === 'success') && (
                <div className="text-center">
                    <div className="relative inline-block">
                        <img
                            src={capturedImage || ''}
                            alt="Captured"
                            className="w-48 h-36 rounded-lg border-2 border-green-300 object-cover"
                            style={{ transform: 'scaleX(-1)' }}
                        />
                        {verificationStatus === 'success' && (
                            <div className="absolute -top-2 -right-2 bg-green-500 rounded-full p-1">
                                <Check className="h-3 w-3 text-white" />
                            </div>
                        )}
                    </div>
                    <div className="flex gap-2 mt-4">
                        <Button
                            type="button"
                            variant="outline"
                            onClick={retakeImage}
                            className="flex-1"
                        >
                            <RotateCcw className="h-4 w-4 mr-2" />
                            Retake
                        </Button>
                        <Button
                            type="button"
                            variant="outline"
                            onClick={removeCapturedImage}
                        >
                            <X className="h-4 w-4" />
                        </Button>
                    </div>
                    {verificationStatus === 'success' && (
                        <p className="text-xs text-green-600 mt-2">✓ Verification successful</p>
                    )}
                    {mode === 'registration' && (
                        <p className="text-xs text-green-600 mt-2">✓ Image captured successfully</p>
                    )}
                </div>
            )}

            <canvas ref={canvasRef} className="hidden" />
        </div>
    );
}