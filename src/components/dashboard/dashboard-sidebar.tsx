import { ArrowRight, X } from "lucide-react";
import { navItems, routes, USER_ACCESS_TOKEN } from "@/lib/utils";
import { NavLink, useLocation } from "react-router";

export default function DashboardSidebar({
    closeMobileMenu,
    isMobileMenuOpen,
}: {
    closeMobileMenu: () => void;
    isMobileMenuOpen: boolean;
}) {
    return (
        <div>
            <aside className="hidden md:flex md:w-56 md:flex-col md:fixed md:inset-y-0 bg-[#002410] z-40">
                <SidebarContent />
            </aside>

            {/* Mobile Menu Overlay */}
            {isMobileMenuOpen && (
                <div
                    className="fixed inset-0 bg-black/50 z-50 md:hidden transition-opacity duration-300 ease-in-out"
                    onClick={closeMobileMenu}
                />
            )}

            {/* Mobile Sidebar */}
            <aside
                className={`
          fixed inset-y-0 left-0 z-50 w-2/3 bg-primary shadow-lg
          transform transition-transform duration-300 ease-in-out md:hidden
          ${isMobileMenuOpen ? "translate-x-0" : "-translate-x-full"}
        `}
            >
                <SidebarContent onItemClick={closeMobileMenu} showCloseButton />
            </aside>
        </div>
    );
}

function SidebarContent({
    onItemClick,
    showCloseButton,
}: {
    onItemClick?: () => void;
    showCloseButton?: boolean;
}) {
    const location = useLocation();
    const isActive = (url: string) => {
        return location.pathname === url;
    };
    return (
        <div className="flex flex-col h-full shadow-xs text-white md:bg-white p-2">
            {/* Sidebar Header */}
            <div className="flex flex-col justify-between bg-black h-full rounded-xl">
                <div className="flex items-center justify-between">
                    <img src="/logo.png" alt="" className="w-34 mx-auto mt-8" />
                    {showCloseButton && (
                        <button
                            onClick={onItemClick}

                            className="text-primary hover:text-gray-600 absolute right-4 top-4 hover:bg-gray-100 md:hidden"
                        >
                            <X className="h-6 w-6" />
                            <span className="sr-only">Close menu</span>
                        </button>
                    )}
                </div>

                {/* Navigation */}
                <nav className="flex-1 px-4 py-5 space-y-4 md:space-y-6 md:mt-4 mt-8">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.title}
                            to={item.url}
                            onClick={onItemClick}
                            className={`
              flex items-center gap-4 p-3 rounded-lg text-base md:text-xs font-bold
              transition-all duration-200 ease-in-out group relative text-primary bg-white!
              
            `}
                        >
                            <item.icon
                                className={`
                md:h-5 md:w-5 w-7 h-7 transition-colors duration-200
              `}
                            />
                            <span className="transition-colors duration-200">{item.title}</span>
                        </NavLink>
                    ))}
                </nav>
                <button
                    onClick={() => {
                        localStorage.removeItem(USER_ACCESS_TOKEN);
                        window.location.href = routes.login;
                    }}
                    className="
              flex items-center gap-3 p-2 bg-white m-3 justify-between rounded-lg text-base md:text-xs font-normal
              transition-all duration-200 ease-in-out group relative text-red-500 cursor-pointer
            "
                >
                    <span className="transition-colors duration-200 ">Logout</span>
                    <ArrowRight
                        className={`
                w-4 transition-colors duration-200
              `}
                    />
                </button>
            </div>
        </div>
    );
}
