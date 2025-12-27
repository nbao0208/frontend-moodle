// src/components/course/ParticipantsPagination.jsx
const ParticipantsPagination = ({ page, size, totalElements, setPage }) => {
    return (
        <div className="flex justify-between items-center mt-4">
            <button
                disabled={page === 0}
                onClick={() => setPage((prev) => prev - 1)}
                className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
            >
                Trước
            </button>
            <span>
        Trang {page + 1} / {Math.ceil(totalElements / size) || 1}
      </span>
            <button
                disabled={(page + 1) * size >= totalElements}
                onClick={() => setPage((prev) => prev + 1)}
                className="px-4 py-2 bg-gray-200 rounded disabled:opacity-50"
            >
                Sau
            </button>
        </div>
    );
};

export default ParticipantsPagination;
