import React from "react";
import NavBar from "../components/layout/NavBar";
import LoginForm from "../components/login/LoginForm";
import Footer from "../components/layout/Footer";
import { useAuthHandlers } from "../hooks/auth/useAuthHandlers";

const Login = () => {
    const { handleLogin } = useAuthHandlers();

    return (
        <div className="min-h-screen flex flex-col">
            <NavBar />
            <main className="flex-grow">
                <LoginForm onSubmit={handleLogin} />
            </main>
            <Footer />
        </div>
    );
};

export default Login;
