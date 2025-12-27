import { useEffect, useState } from "react";
import Navbar from "../components/home/HomeNavBar";
import HeroSection from "../components/home/HeroSection";
import Footer from "../components/layout/Footer";

export default function Home() {
    const [loggedIn, setLoggedIn] = useState(false);

    useEffect(() => {
        const token = sessionStorage.getItem("accessToken");
        setLoggedIn(!!token);
    }, []);

    return (
        <div className="min-h-screen flex flex-col">
            <Navbar loggedIn={loggedIn} />

            <main className="flex-grow">
                <HeroSection />
            </main>

            <Footer />
        </div>
    );
}
