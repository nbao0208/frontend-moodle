import { Navigate } from "react-router-dom";

const isAuthenticated = () => {
    const token = sessionStorage.getItem("accessToken");
    return !!token;
};

const PublicRoute = ({ children }) => {
    return isAuthenticated() ? <Navigate to="/home" replace /> : children;
};

export default PublicRoute;
