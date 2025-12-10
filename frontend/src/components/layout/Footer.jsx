const Footer = () => {
    return (
        <div className="h-12 bg-white border-t border-gray-200 fixed bottom-0 right-0 left-64 z-10 flex items-center justify-between px-6 text-sm text-gray-500">
            <p>&copy; 2025 SmartEvent Registration System. All rights reserved.</p>
            <div className="flex space-x-4">
                <a href="#" className="hover:text-blue-600">Privacy Policy</a>
                <a href="#" className="hover:text-blue-600">Terms of Service</a>
            </div>
        </div>
    );
};

export default Footer;
