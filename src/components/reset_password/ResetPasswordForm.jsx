import React, { useState } from "react";
import InputField from "../common/InputField";
import PrimaryButton from "../common/PrimaryButton";

const ResetPasswordForm = ({ onSubmit }) => {
    const [confirmCode, setConfirmCode] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();

        if (password !== confirmPassword) {
            alert("Mật khẩu không khớp!");
            return;
        }

        // Gửi mã và mật khẩu cho hàm xử lý
        onSubmit(confirmCode, password);
    };

    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100 px-4">
            <div className="bg-white border border-gray-300 rounded-2xl p-8 w-full max-w-md shadow-md">
                <h2 className="text-2xl font-bold text-center mb-6">Đặt lại mật khẩu</h2>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <InputField
                        label="Mã xác nhận"
                        value={confirmCode}
                        onChange={(e) => setConfirmCode(e.target.value)}
                    />
                    <InputField
                        label="Mật khẩu mới"
                        type="password"
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                    />
                    <InputField
                        label="Nhập lại mật khẩu"
                        type="password"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                    />

                    <div className="pt-4">
                        <PrimaryButton text="Đặt lại mật khẩu" />
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ResetPasswordForm;
