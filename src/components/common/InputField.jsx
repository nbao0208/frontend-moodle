const InputField = ({ label, type = "text", value, onChange }) => (
    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-2 sm:gap-4 w-full">
        <label className="sm:min-w-[120px] font-medium">{label}</label>
        <input
            type={type}
            value={value}
            onChange={onChange}
            className="w-full sm:flex-1 p-2 rounded-md bg-gray-200 outline-none"
        />
    </div>
);

export default InputField;
