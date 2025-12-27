import axios from "axios";
import { WEB_BASE_URL } from "../shared/constants/constants";

export const forgotPassword = async (email) => {
    const response = await axios.post(`${WEB_BASE_URL}/auth/forgot-password`, {
            email: email
        });
    return response.data;
};
