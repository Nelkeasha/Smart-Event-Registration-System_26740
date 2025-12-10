import { Search, Bell, User } from 'lucide-react';

const Topbar = () => {
    return (
        <div className="h-16 bg-white border-b border-gray-200 fixed top-0 right-0 left-64 z-10 flex items-center justify-between px-6">
            <div className="flex items-center bg-gray-100 rounded-lg px-4 py-2 w-96">
                <Search size={20} className="text-gray-500 mr-3" />
                <input
                    type="text"
                    placeholder="Global Search..."
                    className="bg-transparent border-none outline-none w-full text-gray-700"
                />
            </div>

            <div className="flex items-center space-x-4">
                <button className="p-2 hover:bg-gray-100 rounded-full relative">
                    <Bell size={20} className="text-gray-600" />
                    <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>

                <div className="flex items-center space-x-3 border-l pl-4 border-gray-200">
                    <div className="text-right hidden md:block">
                        <p className="text-sm font-medium text-gray-900">Admin User</p>
                        <p className="text-xs text-gray-500">admin@example.com</p>
                    </div>
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center text-blue-600 font-bold">
                        AU
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Topbar;
