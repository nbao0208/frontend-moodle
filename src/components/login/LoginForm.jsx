import React, { useState } from "react";
import { Link } from "react-router-dom";
import InputField from "../common/InputField";
import PrimaryButton from "../common/PrimaryButton";

// Form đăng nhập chính
const LoginForm = ({ onSubmit }) => {
    const [username, setUsername] = useState("");
    const [password, setPassword] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        if (onSubmit) onSubmit(username, password);
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100 px-4">
            <div className="bg-white border border-gray-300 rounded-2xl p-8 w-full max-w-md shadow-md">
                <h2 className="text-2xl font-bold text-center mb-6">Đăng nhập</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <InputField
                        label="Tên đăng nhập"
                        value={username}
                        onChange={(e) => setUsername(e.target.value)}
                    />

                    <InputField
                        label="Mật khẩu"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />

                    <div className="pt-4">
                        <PrimaryButton text="Đăng nhập" />
                    </div>

                    <p className="text-center text-sm text-black mt-2">
                        <Link to="/forgot-password" className="text-blue-600 hover:underline">
                            Quên mật khẩu?
                        </Link>
                    </p>
                </form>
            </div>
        </div>
    );
};

export default LoginForm;
