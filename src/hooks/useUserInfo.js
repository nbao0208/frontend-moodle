import { useState, useEffect } from "react";
import { getUserById } from "../services/ShowInfoService";
import { updateUserInfo } from "../services/UpdateInfoService";

const useUserInfo = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [formData, setFormData] = useState({
    name: "",
    cccd: "",
    email: "",
    country: "",
    city: "",
    roles: [],
  });

  const accessToken =
    sessionStorage.getItem("accessToken") ||
    "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJMb25nIiwiaWF0IjoxNzUwNDI1MTk1LCJleHAiOjE3NTA0MzIzOTV9.i2A8z4v_Ct0Uf13PATZze137YLfMUFDIOne8NT4fkLk";
  const userId =
    sessionStorage.getItem("userId") || "ec2cd8ae-cef7-4d21-aa5d-7d672711215e";

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const data = await getUserById(userId, accessToken);

        const roles = data.roles || data.data?.roles;
        if (roles && roles.length > 0) {
          const role = roles[0];
          const roleId = typeof role === "string" ? role : role?.id;
          if (roleId) {
            sessionStorage.setItem("roleId", roleId);
          }
        }

        setFormData({
          name: data.fullName || "",
          cccd: data.personalId || "",
          email: data.emailAddress || "",
          country: data.country || "",
          city: data.city || "",
          roles: data.roles || [],
        });
      } catch (error) {
        console.error("Lỗi khi gọi API:", error);
        setErrorMessage("Không thể tải thông tin người dùng");
      }
    };

    fetchUser();
  }, []);

  const handleChange = (e) => {
    if (!isEditing) return;
    setFormData({ ...formData, [e.target.id]: e.target.value });
  };

  const toggleEdit = async () => {
    if (isEditing) {
      const dataToUpdate = {
        userId: userId,
        fullName: formData.name,
        personalId: formData.cccd,
        emailAddress: formData.email,
        country: formData.country,
        city: formData.city,
      };

      try {
        await updateUserInfo(dataToUpdate, accessToken);
        setSuccessMessage("Đã thay đổi thông tin thành công!");
      } catch (error) {
        setSuccessMessage("Đã có lỗi khi cập nhật thông tin.");
      }
    } else {
      setSuccessMessage("");
    }
    setIsEditing(!isEditing);
  };

  return {
    formData,
    isEditing,
    successMessage,
    errorMessage,
    handleChange,
    toggleEdit,
  };
};

export default useUserInfo;
