import React, { useState } from "react";
import NavBar from "../components/layout/NavBar";
import Footer from "../components/layout/Footer";
import { useAuthHandlers } from "../hooks/useAuthHandlers.js";
import { Link } from "react-router-dom";
import FormInput from "../components/common/FormInput";
import PrimaryButton from "../components/common/PrimaryButton";
import CheckboxWithLabel from "../components/common/CheckboxWithLabel";

function Register() {
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    fullName: "",
    idCard: "",
    email: "",
    city: "",
    country: "",
    username: "",
    password: "",
    confirmPassword: "",
    agree: false,
  });

  const { handleRegister } = useAuthHandlers();

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const passwordRegex =
    /^(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*#?&])[A-Za-z\d@$!%*#?&]{8,}$/;

  const goNext = (e) => {
    e.preventDefault();
    if (!formData.fullName || !formData.idCard || !formData.email) {
      alert("Vui lòng điền đủ thông tin!");
      return;
    }

    if (!emailRegex.test(formData.email)) {
      alert("Email không hợp lệ!");
      return;
    }

    setStep(2);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.username || !formData.password || !formData.confirmPassword) {
      alert("Vui lòng điền đủ thông tin đăng nhập!");
      return;
    }

    if (!emailRegex.test(formData.email)) {
      alert("Email không hợp lệ!");
      setStep(1);
      return;
    }

    if (!passwordRegex.test(formData.password)) {
      alert(
        "Mật khẩu cần ít nhất 8 ký tự, bao gồm chữ hoa, số và ký tự đặc biệt!"
      );
      return;
    }

    if (formData.password !== formData.confirmPassword) {
      alert("Mật khẩu không khớp!");
      return;
    }

    if (!formData.agree) {
      alert("Bạn cần đồng ý với điều khoản!");
      return;
    }

    await handleRegister(formData);
  };

  return (
    <div>
      <NavBar />
      <div className="flex flex-col justify-center items-center min-h-[calc(100vh-150px)] px-5 py-8 bg-gray-100">
        <div className="bg-white rounded-2xl shadow-md p-10 w-full max-w-2xl box-border">
          <h2 className="text-center font-bold text-xl mb-5">
            Đăng ký tài khoản
          </h2>

          {step === 1 && (
            <form className="w-full" onSubmit={goNext}>
              <FormInput
                label="Họ và tên"
                name="fullName"
                onChange={handleChange}
              />
              <FormInput
                label="Số CCCD"
                name="idCard"
                onChange={handleChange}
              />
              <FormInput
                label="Địa chỉ email"
                name="email"
                onChange={handleChange}
              />
              <FormInput
                label="Thành phố"
                name="city"
                onChange={handleChange}
              />
              <FormInput
                label="Quốc gia"
                name="country"
                onChange={handleChange}
              />
              <PrimaryButton text="Tiếp theo" />
            </form>
          )}

          {step === 2 && (
            <form className="w-full" onSubmit={handleSubmit}>
              <FormInput
                label="Tên đăng nhập"
                name="username"
                onChange={handleChange}
              />
              <FormInput
                label="Mật khẩu"
                name="password"
                type="password"
                onChange={handleChange}
              />
              <FormInput
                label="Xác nhận"
                name="confirmPassword"
                type="password"
                onChange={handleChange}
              />
              <CheckboxWithLabel
                name="agree"
                label="Tôi đồng ý với các điều khoản và điều kiện"
                onChange={handleChange}
              />
              <PrimaryButton text="Đăng ký" />
            </form>
          )}

          <div className="text-right mt-3 text-sm text-blue-600 underline">
            <Link to="/login" className="text-blue-500 hover:underline">
              Đã có tài khoản? Đăng nhập
            </Link>
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default Register;
