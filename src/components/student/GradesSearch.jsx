// src/components/student/GradesSearch.jsx
const GradesSearch = ({ searchTerm, setSearchTerm }) => {
    return (
        <input
            type="text"
            placeholder="Tìm kiếm theo tên khóa học..."
            className="w-full p-3 border rounded-lg mb-4"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
        />
    );
};

export default GradesSearch;
