// src/components/course/ParticipantsSearch.jsx
const ParticipantsSearch = ({ search, setSearch }) => {
    return (
        <input
            type="text"
            placeholder="Tìm kiếm theo tên học sinh..."
            className="w-full border rounded px-3 py-2 mb-4"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
        />
    );
};

export default ParticipantsSearch;
