import { CircleCheck, MapPin, Clock, Calendar, Timer, LogOut } from 'lucide-react'
import { format } from "date-fns"
import { CgSandClock } from "react-icons/cg"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { useUserStore } from "@/store/userStore"
import { useAttendanceStore } from "@/store/attendanceStore"
import { useState, useEffect } from "react"
import { CheckInModal } from "@/components/dashboard/checkin-modal"
import { CheckOutModal } from "@/components/dashboard/checkout-modal"
import { useLocation } from "@/hooks/useLocation"
import { Button } from "@/components/ui/button"
import { routes, USER_ACCESS_TOKEN } from '@/lib/utils'

const Dashboard = () => {
    const { user, todayAttendance } = useUserStore((state) => state)
    const { getAllAttendances, attendances } = useAttendanceStore()
    const { isGeolocationEnabled } = useLocation();
    const [showCheckInModal, setShowCheckInModal] = useState(false)
    const [showCheckOutModal, setShowCheckOutModal] = useState(false)
    const [currentTime, setCurrentTime] = useState(new Date())

    const today = format(new Date(), "EEEE, MMMM do, yyyy")

    useEffect(() => {
        const timer = setInterval(() => setCurrentTime(new Date()), 1000)
        return () => clearInterval(timer)
    }, []);

    const handleCheckIn = () => {
        setShowCheckInModal(true)
    }

    const handleCheckOut = () => {
        setShowCheckOutModal(true)
    }

    useEffect(() => {
        getAllAttendances()
    }, [])

    // Calculate duration between check-in and check-out
    const calculateDuration = (checkIn: Date, checkOut?: Date) => {
        if (!checkOut) return "In Progress"

        const duration = new Date(checkOut).getTime() - new Date(checkIn).getTime()
        const hours = Math.floor(duration / (1000 * 60 * 60))
        const minutes = Math.floor((duration % (1000 * 60 * 60)) / (1000 * 60))

        return `${hours}h ${minutes}m`
    }

    // Get status badge
    const getStatusBadge = (checkOut?: Date) => {
        if (checkOut) {
            return <Badge variant="default" className="bg-green-100 text-green-800">Present</Badge>
        }
        return <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">In Progress</Badge>
    }

    return (
        <div className="min-h-screen bg-gray-50 p-4 lg:p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-4">
                    <span className="text-gray-500 text-sm">{today}</span>
                    <span className="text-gray-400 text-sm">{format(currentTime, "HH:mm:ss")}</span>
                </div>
                <div className="flex items-center gap-4">
                    <button className='cursor-pointer bg-transparent text-red-500 p-0! shadow-none text-xs flex items-center justify-center gap-2' onClick={() => {
                        localStorage.removeItem(USER_ACCESS_TOKEN);
                        window.location.href = routes.login;
                    }}>Logout <LogOut size={16} /></button>
                </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Welcome Section */}
                <div className="lg:col-span-2 bg-white rounded-2xl p-6 flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800">Hey {user.fullName}.</h1>
                        <h2 className="font-bold text-sm text-gray-500 mb-2">{user.role == "student" ? "STUDENTID" : "STAFF ID"} : {user.studentId}</h2>
                        <p className="text-gray-600 text-sm leading-relaxed mb-4">
                            Welcome back! We're here to support you<br />
                            on your learning journey. Dive into your<br />
                            classes and keep progressing towards<br />
                            your goals.
                        </p>
                        <div className="flex items-center gap-4">
                            {/* Profile Verification Status */}
                            <div
                                className={`flex items-center px-3 py-1 rounded-full text-xs font-medium ${user.verified
                                    ? "bg-green-100 text-green-700"
                                    : "bg-blue-100 text-blue-800"
                                    }`}
                            >
                                <span className="mr-2">Profile:</span>
                                {user.verified ? (
                                    <span className="font-semibold flex items-center gap-2">
                                        Verified <CircleCheck className="text-green-700" />
                                    </span>
                                ) : (
                                    <span className="font-semibold flex items-center gap-2">
                                        Pending <CgSandClock className="animate-spin" />
                                    </span>
                                )}
                            </div>
                        </div>
                    </div>
                    <div className="hidden md:block">
                        <img src="/illus.svg" alt="Illustration" />
                    </div>
                </div>

                {/* Attendance Card */}
                <Card className="bg-white border-0 h-fit">
                    <CardHeader className="pb-3">
                        <CardTitle className="text-lg flex items-center gap-2">
                            <Clock className="w-5 h-5" />
                            Today Attendance
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 flex items-center flex-col">
                        {/* Status Badge */}
                        {todayAttendance ? (
                            <Badge variant="default" className="bg-green-100 text-green-800">Checked in</Badge>
                        ) : (
                            <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">Not checked in</Badge>
                        )}
                        {todayAttendance && !todayAttendance.checkOutTime ? (
                            <Button
                                onClick={handleCheckOut}
                                className="w-full"
                            >
                                Check out
                            </Button>
                        ) : !todayAttendance ? (
                            <Button
                                onClick={handleCheckIn}
                                className="w-full"
                            >
                                Check in
                            </Button>
                        ) : null}
                        {/* Location Status */}
                        <div className="flex items-center justify-center gap-2 text-xs text-gray-500">
                            <MapPin className="w-3 h-3" />
                            {isGeolocationEnabled && <span>Location tracking enabled</span>}
                            {!isGeolocationEnabled && <span>Location tracking disabled</span>}
                        </div>
                    </CardContent>
                </Card>
            </div>

            {/* Attendance Records Table */}
            <Card className="mt-6 bg-white border-0">
                <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Calendar className="w-5 h-5" />
                        Attendance Records
                    </CardTitle>
                </CardHeader>
                <CardContent>
                    {attendances.length === 0 ? (
                        <div className="text-center py-8 text-gray-500">
                            <Calendar className="w-10 h-10 mx-auto mb-4 opacity-50" />
                            <p className='text-sm'>No attendance records found</p>
                        </div>
                    ) : (
                        <div className="overflow-x-auto grid grid-cols-1">
                            <Table>
                                <TableHeader>
                                    <TableRow>
                                        <TableHead>Date</TableHead>
                                        <TableHead>Check In</TableHead>
                                        <TableHead>Check Out</TableHead>
                                        <TableHead>Duration</TableHead>
                                        <TableHead>Status</TableHead>
                                        <TableHead className="hidden md:table-cell">Location</TableHead>
                                    </TableRow>
                                </TableHeader>
                                <TableBody>
                                    {attendances
                                        .sort((a, b) => new Date(b.checkInTime).getTime() - new Date(a.checkInTime).getTime())
                                        .map((attendance) => (
                                            <TableRow key={attendance._id}>
                                                <TableCell className="font-medium">
                                                    {format(new Date(attendance.checkInTime), "MMM dd, yyyy")}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Clock className="w-4 h-4 text-green-600" />
                                                        {format(new Date(attendance.checkInTime), "HH:mm")}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {attendance.checkOutTime ? (
                                                        <div className="flex items-center gap-2">
                                                            <Clock className="w-4 h-4 text-red-600" />
                                                            {format(new Date(attendance.checkOutTime), "HH:mm")}
                                                        </div>
                                                    ) : (
                                                        <span className="text-gray-400">--:--</span>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    <div className="flex items-center gap-2">
                                                        <Timer className="w-4 h-4 text-blue-600" />
                                                        {calculateDuration(attendance.checkInTime, attendance.checkOutTime)}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {getStatusBadge(attendance.checkOutTime)}
                                                </TableCell>
                                                <TableCell className="hidden md:table-cell">
                                                    <div className="flex items-center gap-1 text-sm text-gray-500">
                                                        <MapPin className="w-3 h-3" />
                                                        <span>
                                                            {attendance.checkInLocation.latitude.toFixed(4)},
                                                            {attendance.checkInLocation.longitude.toFixed(4)}
                                                        </span>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                </TableBody>
                            </Table>
                        </div>
                    )}
                </CardContent>
            </Card>

            {/* Modals */}
            <CheckInModal
                isOpen={showCheckInModal}
                onClose={() => setShowCheckInModal(false)}
            />
            <CheckOutModal
                isOpen={showCheckOutModal}
                onClose={() => setShowCheckOutModal(false)}
            />
        </div >
    )
}

export default Dashboard
