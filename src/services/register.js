import axios from 'axios';

export const register = async (formData) => {
  const {
    fullName,
    idCard,
    email,
    city,
    country,
    username,
    password
  } = formData;

  // Payload cần đúng key theo Swagger backend
  const payload = {
    username,
    password,
    personalId: idCard,
    fullName,
    emailAddress: email,
    country,
    city
  };

  try {
    // Gửi POST request tới API
    const response = await axios.post(
      'http://localhost:8080/api/v1/auth/register',
      payload,
      {
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    // ✅ Trả về phần dữ liệu thực sự
    return response.data;
  } catch (error) {
    // ✅ Log lỗi chi tiết để dễ debug
    console.error("Lỗi từ server khi gọi register:", error);
    throw error; // ném lại lỗi để component xử lý tiếp
  }
};
