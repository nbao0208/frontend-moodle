import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import NavBar from "../components/layout/NavBar";
import Title from "../components/layout/Title";
import ShowInfo from "../components/show_info/ShowInfo";
import Footer from "../components/layout/Footer";

const ShowInformation = () => {
    const navigate = useNavigate();

    useEffect(() => {
        const token = sessionStorage.getItem("accessToken");
        if (!token) {
            navigate("/login");
        }
    }, [navigate]);

    return (
        <div className="flex flex-col min-h-screen">
            <NavBar showRegisterButton={false} />
            <Title />
            <main className="flex-1 flex items-center justify-center px-4">
                <ShowInfo />
            </main>
            <Footer />
        </div>
    );
};

export default ShowInformation;
