export default function MenuDropdown() {
    return (
        <div className="absolute right-6 top-16 bg-white border rounded-md shadow-md w-40 z-50">
            <ul className="text-sm">
                <li className="px-4 py-2 hover:bg-gray-100">Thông tin cá nhân</li>
                <li className="px-4 py-2 hover:bg-gray-100">Đăng xuất</li>
            </ul>
        </div>
    );
}
