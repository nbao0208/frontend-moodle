import React from "react";
import InputField from "../input_field_info/InputField";
import useUserInfo from "../../hooks/useUserInfo";

const ShowInfo = () => {
  const {
    formData,
    isEditing,
    successMessage,
    errorMessage,
    handleChange,
    toggleEdit,
  } = useUserInfo();

  return (
    <form className="bg-white text-black shadow-lg rounded-xl p-8 w-full max-w-2xl border-2 border-gray-500">
      <div className="flex flex-wrap gap-4">
        <InputField
          label="Họ và tên"
          id="name"
          value={formData.name}
          onChange={handleChange}
          isEditing={isEditing}
        />

        <InputField
          label="CCCD"
          id="cccd"
          value={formData.cccd}
          onChange={handleChange}
          isEditing={isEditing}
        />

        <InputField
          label="Email"
          id="email"
          value={formData.email}
          onChange={handleChange}
          isEditing={isEditing}
        />

        <InputField
          label="Quốc gia"
          id="country"
          value={formData.country}
          onChange={handleChange}
          isEditing={isEditing}
        />

        <InputField
          label="Thành phố"
          id="city"
          value={formData.city}
          onChange={handleChange}
          isEditing={isEditing}
        />
        <InputField
          label="Vai trò"
          id="roles"
          value={Array.isArray(formData.roles) ? formData.roles.join(", ") : formData.roles}
          isEditing={isEditing}
          readOnlyAlways={true}
        />
      </div>

      <div className="text-center mt-6">
        {successMessage && (
          <p className="text-green-600 font-semibold mb-4">{successMessage}</p>
        )}
        <button
          type="button"
          className="bg-blue-400 hover:bg-blue-500 text-black font-semibold px-6 py-2 rounded"
          onClick={toggleEdit}
        >
          {isEditing
            ? "✅ Xác nhận thay đổi thông tin"
            : "📝 Thay đổi thông tin"}
        </button>
      </div>
    </form>
  );
};

export default ShowInfo;
