import React from "react";

const InputField = ({
  label,
  id,
  type = "text",
  value,
  onChange,
  isEditing,
  readOnlyAlways = false
}) => {
  const isReadOnly = readOnlyAlways || !isEditing;

  const inputClass = `transition-colors duration-300 border border-gray-300 rounded px-3 py-2 focus:outline-none focus:ring-0 focus:border-gray-300 ${
  isReadOnly
    ? "bg-gray-100 text-gray-600 cursor-not-allowed"
    : "bg-white text-black"
  }`;


  return (
    <div className="flex flex-col w-full sm:w-[48%]">
      <label htmlFor={id}>{label}</label>
      <input
        type={type}
        id={id}
        value={value}
        onChange={readOnlyAlways ? undefined : onChange}
        className={inputClass}
        disabled={readOnlyAlways ? true : !isEditing}
        readOnly={readOnlyAlways}
        tabIndex={readOnlyAlways ? -1 : 0}
      />
    </div>
  );
};

export default InputField;
