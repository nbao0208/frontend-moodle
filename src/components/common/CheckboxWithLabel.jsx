// 📁 components/common/CheckboxWithLabel.jsx
const CheckboxWithLabel = ({ name, label, onChange }) => {
  return (
    <label className="flex items-center gap-2 text-sm mb-4 ml-[132px]">
      <input
        type="checkbox"
        name={name}
        onChange={onChange}
        className="w-[18px] h-[12px]"
      />
      <span>{label}</span>
    </label>
  );
};

export default CheckboxWithLabel;
