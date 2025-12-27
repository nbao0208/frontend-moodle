// 📁 components/common/FormInput.jsx
const FormInput = ({ label, name, type = "text", onChange }) => {
  return (
    <div className="mb-4 flex items-center gap-2">
      <label className="w-36 text-right text-sm font-medium">{label}</label>
      <input
        name={name}
        type={type}
        onChange={onChange}
        className="flex-1 p-3 border border-gray-300 rounded-lg text-base"
      />
    </div>
  );
};

export default FormInput;
