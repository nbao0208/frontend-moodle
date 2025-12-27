import axios from 'axios';
import { WEB_BASE_URL } from '../shared/constants/constants';

export const login = async (username, password) => {
    const res = await axios.post(`${WEB_BASE_URL}/auth/login`, {
        username: username,
        password: password
    });

    return res.data;
};
