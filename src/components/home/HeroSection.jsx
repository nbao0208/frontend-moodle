import React, { useEffect, useState } from "react";
import { motion } from "framer-motion";
import { useNavigate } from "react-router-dom";

const HeroSection = () => {
    const navigate = useNavigate();
    const [hasToken, setHasToken] = useState(false);

    useEffect(() => {
        const checkToken = () => {
            const token = sessionStorage.getItem("accessToken");
            setHasToken(!!token);
        };

        checkToken();

        const interval = setInterval(checkToken, 500); // kiểm tra mỗi 500ms

        return () => clearInterval(interval);
    }, []);


    const handleClick = () => {
        if (hasToken) {
            navigate("/home");
        } else {
            navigate("/login");
        }
    };

    return (
        <motion.section
            className="relative bg-[#2da7f8] pb-[100px] overflow-hidden"
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
        >
            <div className="container mx-auto px-6 pt-20 grid grid-cols-1 md:grid-cols-2 items-center">
                {/* Text section */}
                <motion.div
                    className="text-white z-10 md:pr-8"
                    initial={{ opacity: 0, x: -50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, delay: 0.2 }}
                >
                    <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-6">
                        <span className="text-orange-400">Học</span> Online Đã Trở <br /> Nên Dễ Dàng Hơn
                    </h1>
                    <p className="mb-6 uppercase text-sm tracking-wide">
                        Học mọi lúc, mọi nơi – tiếp cận kiến thức theo cách của bạn!
                    </p>

                    {!hasToken && (
                        <motion.button
                            className="bg-white text-black px-6 py-3 rounded-md font-semibold hover:bg-gray-100 transition transform hover:scale-105 shadow-md hover:shadow-lg"
                            whileHover={{ scale: 1.05 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={handleClick}
                        >
                            Tham gia ngay!
                        </motion.button>
                    )}
                </motion.div>

                {/* Image section */}
                <motion.div
                    className="relative w-full flex justify-center items-end mt-10 md:mt-0 z-10"
                    initial={{ opacity: 0, x: 50 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.8, delay: 0.4 }}
                >
                    <div className="relative w-[250px] h-[350px] md:w-[300px] md:h-[400px] flex justify-center items-end translate-y-8">
                        <img
                            src="/assets/student.png"
                            alt="Student"
                            className="w-[280%] max-w-none h-auto object-contain absolute bottom-0 right-[-25%] transition-transform duration-500 hover:scale-105"
                        />
                    </div>
                </motion.div>
            </div>

            {/* Curved bottom shape */}
            <div className="absolute bottom-0 left-0 w-full z-[10]">
                <svg
                    className="w-full h-[100px]"
                    viewBox="0 0 1440 320"
                    xmlns="http://www.w3.org/2000/svg"
                    preserveAspectRatio="none"
                >
                    <path
                        fill="#ffffff"
                        d="M0,0 Q720,160 1440,0 L1440,320 L0,320 Z"
                    />
                </svg>
            </div>

            {/* Mask trắng để che phần ảnh bị dư */}
            <div className="absolute bottom-0 left-0 w-full h-[60px] bg-white z-[11] pointer-events-none" />
        </motion.section>
    );
};

export default HeroSection;
