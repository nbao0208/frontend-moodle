import React from "react";
import NavBar from "../components/layout/NavBar";
import ForgotPasswordForm from "../components/forgot_password/ForgotPasswordForm";
import Footer from "../components/layout/Footer";
import { useAuthHandlers } from "../hooks/auth/useAuthHandlers";

const ForgotPassword = () => {
    const { handleForgotPassword } = useAuthHandlers();

    return (
        <div className="min-h-screen flex flex-col">
            <NavBar />
            <main className="flex-grow">
                <ForgotPasswordForm onSubmit={handleForgotPassword} />
            </main>
            <Footer />
        </div>
    );
};

export default ForgotPassword;
