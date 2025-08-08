import { Button } from "../ui/button"
import { useUserStore } from "@/store/userStore"
import { SlMenu } from "react-icons/sl";

function DashboardHeader({ toggleMobileMenu }: { toggleMobileMenu: () => void }) {

    const userStore = useUserStore((state) => state.user);

    return (
        <header className="top-0 right-0 left-0 md:left-56 h-auto bg-white z-30 px-4 md:px-6 py-5 border-b border-slate-100 shadow-xs">
            <div className="flex flex-row lg:items-center justify-between gap-4">
                {/* Left side - Mobile menu button and page title */}
                <div className="flex items-center gap-4">
                    {/* Mobile Menu Button */}
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={toggleMobileMenu}
                        className="text-gray-600 hover:text-gray-900 hover:bg-gray-100 md:hidden"
                    >
                        <SlMenu className="h-5 w-5" />
                        <span className="sr-only">Open menu</span>
                    </Button>

                    {/* Page Title */}
                    <div>
                        <h1 className="text-base md:text-lg font-bold text-slate-800">Welcome back, {userStore.username}! 👋</h1>

                    </div>
                </div>


            </div>

        </header>
    )
}

export default DashboardHeader;