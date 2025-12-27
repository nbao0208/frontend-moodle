import { useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import { Menu, ChevronDown, X } from "lucide-react";
import { Link } from "react-router-dom";

const Navbar = () => {
    const navigate = useNavigate();
    const [menuOpen, setMenuOpen] = useState(false);
    const [userDropdownOpen, setUserDropdownOpen] = useState(false);
    const [isAuthenticated, setIsAuthenticated] = useState(false);

    useEffect(() => {
        const token = sessionStorage.getItem("accessToken");
        setIsAuthenticated(!!token);
    }, []);

    const handleLogout = () => {
        sessionStorage.clear();
        setIsAuthenticated(false);
        setUserDropdownOpen(false);
        setMenuOpen(false);
        navigate("/home");
    };

    const toggleMenu = () => {
        setMenuOpen(!menuOpen);
        if (!menuOpen) setUserDropdownOpen(false);
    };

    const toggleUserDropdown = () => {
        setUserDropdownOpen(!userDropdownOpen);
        if (!userDropdownOpen) setMenuOpen(false);
    };

    const handleCourseClick = () => {
        if (isAuthenticated) {
            navigate("/course");
        } else {
            navigate("/login");
        }
    };

    return (
        <>
            {(menuOpen || userDropdownOpen) && (
                <div
                    onClick={() => {
                        setMenuOpen(false);
                        setUserDropdownOpen(false);
                    }}
                    className="fixed inset-0 bg-black/40 z-40"
                />
            )}

            <nav className="w-full fixed top-0 left-0 bg-[#2da7f8] px-6 py-4 z-50 flex items-center justify-between">
                {/* Hamburger menu on the left (for mobile) */}
                <div className="md:hidden relative z-50">
                    <button
                        onClick={toggleMenu}
                        className="text-white hover:scale-110 transition-transform duration-200"
                    >
                        {menuOpen ? <X size={24} /> : <Menu size={24} />}
                    </button>

                    {menuOpen && (
                        <div className="absolute left-0 mt-2 w-40 bg-white rounded shadow-md text-sm">
                            <a
                                href="/"
                                className="block px-4 py-2 text-gray-700 hover:bg-gray-100 hover:pl-6 transition-all"
                            >
                                HOME
                            </a>
                            <button
                                onClick={() => {
                                    handleCourseClick();
                                    setMenuOpen(false);
                                }}
                                className="block w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 hover:pl-6 transition-all"
                            >
                                COURSE
                            </button>
                        </div>
                    )}
                </div>

                {/* Center nav links for desktop */}
                <div className="hidden md:flex absolute left-1/2 transform -translate-x-1/2 gap-8 text-white font-semibold text-base">
                    <a
                        href="/"
                        className="hover:text-orange-300 hover:scale-105 transition-all"
                    >
                        HOME
                    </a>
                    <button
                        onClick={handleCourseClick}
                        className="hover:text-orange-300 hover:scale-105 transition-all"
                    >
                        COURSE
                    </button>
                </div>

                {/* Right dropdown for user/auth buttons */}
                <div className="ml-auto flex items-center space-x-4 relative z-50">
                    {!isAuthenticated ? (
                        <>
                            <Link to="/register">
                                <button className="h-9 bg-orange-400 text-white px-4 rounded-md text-sm font-medium hover:opacity-90 hover:scale-105 transition-all duration-200 shadow-md">
                                    Đăng ký
                                </button>
                            </Link>
                            <Link to="/login">
                                <button className="h-9 bg-blue-200 text-gray-800 px-4 rounded-md text-sm font-medium hover:opacity-90 hover:scale-105 transition-all duration-200 shadow-md">
                                    Đăng nhập
                                </button>
                            </Link>
                        </>
                    ) : (
                        <>
                            <button
                                onClick={toggleUserDropdown}
                                className="text-white font-semibold flex items-center space-x-1 hover:scale-105 transition-all"
                            >
                                <span>Menu</span>
                                <ChevronDown size={18} />
                            </button>

                            {userDropdownOpen && (
                                <div className="absolute right-0 top-12 w-48 bg-white rounded shadow-md text-sm">
                                    <Link
                                        to="/info"
                                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100 hover:pl-6 transition-all"
                                    >
                                        Thông tin cá nhân
                                    </Link>
                                    <Link
                                        to="/grades"
                                        className="block px-4 py-2 text-gray-700 hover:bg-gray-100 hover:pl-6 transition-all"
                                    >
                                        Điểm số
                                    </Link>
                                    <button
                                        onClick={handleLogout}
                                        className="w-full text-left px-4 py-2 text-gray-700 hover:bg-gray-100 hover:pl-6 transition-all"
                                    >
                                        Đăng xuất
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </nav>
        </>
    );
};

export default Navbar;
