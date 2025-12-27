import { HomeIcon } from '@heroicons/react/24/solid';
import IconWithText from '../common/IconWithText';
import { Link, useNavigate } from 'react-router-dom';
import { useEffect, useState } from 'react';

const NavBar = ({ showRegisterButton = true }) => {
    const [isLoggedIn, setIsLoggedIn] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const token = localStorage.getItem("access_token");
        setIsLoggedIn(!!token); // true nếu có token
    }, []);

    const handleLogout = () => {
        localStorage.removeItem("access_token");
        setIsLoggedIn(false);
        navigate("/login");
    };

    return (
        <nav className="bg-indigo-700 text-white p-4 flex justify-between items-center">
            {/* Logo Home */}
            <Link to="/home" className="flex items-center">
                <IconWithText
                    icon={HomeIcon}
                    text="Home"
                    iconClass="w-6 h-6 text-black"
                    textClass="font-bold"
                />
            </Link>

            {/* Hiển thị khác nhau tùy theo login */}
            {isLoggedIn ? (
                <div className="flex gap-4 items-center">
                    <Link to="/profile" className="hover:underline">Thông tin cá nhân</Link>
                    <button onClick={handleLogout} className="bg-red-500 px-3 py-1 rounded hover:bg-red-600">
                        Đăng xuất
                    </button>
                </div>
            ) : (
                showRegisterButton && (
                    <Link to="/register">
                        <button className="bg-orange-400 px-4 py-1 rounded">Đăng kí</button>
                    </Link>
                )
            )}
        </nav>
    );
};

export default NavBar;
