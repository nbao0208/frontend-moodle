import React, { useState } from "react";
import { Link } from "react-router-dom";
import InputField from '../common/InputField';

const ForgotPasswordForm = ({ onSubmit }) => {
    const [email, setEmail] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);
        try {
            if (onSubmit) await onSubmit(email);
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100">
            <div className="bg-white border border-gray-300 rounded-2xl p-8 w-full max-w-md shadow-md">
                <h2 className="text-2xl font-bold text-center mb-6">Lấy lại mật khẩu</h2>

                <form className="space-y-4" onSubmit={handleSubmit}>
                    <InputField
                        label="Email của bạn"
                        type="text"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                    />

                    <div className="pt-4">
                        <button
                            type="submit"
                            disabled={isLoading}
                            className={`w-full py-2 px-4 rounded-md font-semibold text-white bg-indigo-600 hover:bg-indigo-700 transition duration-300 disabled:opacity-50 flex items-center justify-center gap-2`}
                        >
                            {isLoading && (
                                <svg className="animate-spin h-5 w-5 text-white" viewBox="0 0 24 24">
                                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" fill="none" />
                                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3.5-3.5L12 0v4a8 8 0 00-8 8z" />
                                </svg>
                            )}
                            {isLoading ? "Đang gửi..." : "Gửi mã"}
                        </button>
                    </div>

                    <div className="text-right">
                        <Link to="/login" className="text-sm text-indigo-700 font-medium hover:underline">
                            Quay lại đăng nhập
                        </Link>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ForgotPasswordForm;
