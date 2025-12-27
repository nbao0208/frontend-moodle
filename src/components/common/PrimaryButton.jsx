const PrimaryButton = ({ text }) => (
    <button
        type="submit"
        className="w-full bg-indigo-600 text-white font-bold py-2 rounded-xl hover:bg-indigo-700 transition"
    >
        {text}
    </button>
);

export default PrimaryButton;
