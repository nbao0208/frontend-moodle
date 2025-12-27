// src/utils/auth.js

// Truy cập token và thông tin cơ bản

export const isLoggedIn = () => {
  return (
    !!sessionStorage.getItem("accessToken") &&
    !!sessionStorage.getItem("userId") &&
    !!sessionStorage.getItem("roles")
  );
};

// src/utils/auth.js

// Getters
export const getAccessToken = () => sessionStorage.getItem("accessToken");
export const getRefreshToken = () => sessionStorage.getItem("refreshToken");
export const getUserId = () => sessionStorage.getItem("userId");
export const getUsername = () => sessionStorage.getItem("username");
export const getRole = () => sessionStorage.getItem("roles");
export const getRoleId = () => sessionStorage.getItem("roleId");
export const getCourseId = () => sessionStorage.getItem("courseId");
export const getCourseName = () => sessionStorage.getItem("courseName");

// Logic
export const isTeacher = () => {
  try {
    // console.log("Is teacher", sessionStorage.getItem("isTeacher"));
    if (sessionStorage.getItem("isTeacher") === 'true') {
      return true;
    }

    return false;
  } catch (err) {
    return false;
  }
};
