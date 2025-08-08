import { useState } from "react"
import { Outlet } from "react-router";
import DashboardSidebar from "@/components/dashboard/dashboard-sidebar";
import { useUser } from "@/hooks/useUser";

function DashboardLayout() {
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

    useUser();


    function closeMobileMenu() {
        setIsMobileMenuOpen((prev) => !prev);
    }
    return (
        <div className="flex h-screen bg-gray-50">
            <img
                src="/faded-logo.svg"
                alt=""
                className="fixed right-0 top-0 z-10 object-contain w-[30rem]"
            />
            <DashboardSidebar isMobileMenuOpen={isMobileMenuOpen} closeMobileMenu={closeMobileMenu} />

            {/* Main Content Area */}
            <div className="flex flex-col flex-1 md:ml-56 z-10">

                {/* Main Content*/}
                <main className="flex-1 overflow-y-auto">
                    <Outlet />
                </main>
            </div>
        </div>
    )
}






export default DashboardLayout;