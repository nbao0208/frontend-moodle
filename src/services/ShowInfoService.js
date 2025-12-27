import axios from "axios";
import { WEB_BASE_URL } from "../shared/constants/constants";

export const getUserById = async (userId, token) => {
  try {
    const response = await axios.get(`${WEB_BASE_URL}/user/${userId}`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });
    return response.data.data;
  } catch (error) {
    throw error;
  }
};
