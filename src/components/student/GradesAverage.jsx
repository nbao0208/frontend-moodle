// src/components/student/GradesAverage.jsx
const GradesAverage = ({ averageScore }) => {
    return (
        <div className="mt-4 text-right text-gray-600">
            Điểm trung bình:{" "}
            <span className="text-blue-600 font-semibold">{averageScore}</span>
        </div>
    );
};

export default GradesAverage;
