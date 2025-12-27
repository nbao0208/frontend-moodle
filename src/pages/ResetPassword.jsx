import React from "react";
import NavBar from "../components/layout/NavBar";
import Footer from "../components/layout/Footer";
import ResetPasswordForm from "../components/reset_password/ResetPasswordForm";
import { useAuthHandlers } from "../hooks/auth/useAuthHandlers";

const ResetPassword = () => {
    const { handleResetPassword } = useAuthHandlers();

    return (
        <div className="min-h-screen flex flex-col">
            <NavBar />
            <main className="flex-grow">
                <ResetPasswordForm onSubmit={handleResetPassword} />
            </main>
            <Footer />
        </div>
    );
};

export default ResetPassword;
