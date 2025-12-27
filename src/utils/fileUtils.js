// utils/fileUtils.js

export const base64ToBlob = (base64Data, contentType = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') => {
    // 1. Nếu chuỗi có prefix "data:application/pdf;base64,...", hãy cắt nó đi
    const base64Content = base64Data.includes(',') ? base64Data.split(',')[1] : base64Data;

    // 2. Giải mã Base64 thành chuỗi nhị phân (binary string)
    const byteCharacters = atob(base64Content);

    // 3. Chuyển đổi từng ký tự thành số (byte numbers)
    const byteNumbers = new Array(byteCharacters.length);
    for (let i = 0; i < byteCharacters.length; i++) {
        byteNumbers[i] = byteCharacters.charCodeAt(i);
    }

    // 4. Tạo mảng Uint8Array
    const byteArray = new Uint8Array(byteNumbers);

    // 5. Tạo Blob từ mảng byte
    return new Blob([byteArray], { type: contentType });
};