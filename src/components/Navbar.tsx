import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { BookOpen, Plus, User, MessageCircle, LogOut } from 'lucide-react';

export default function Navbar() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <nav className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link to="/" className="flex items-center gap-2 group">
            <div className="bg-blue-600 p-2 rounded-lg group-hover:bg-blue-700 transition">
              <BookOpen className="w-6 h-6 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900">BookExchange</span>
          </Link>

          <div className="flex items-center gap-4">
            <Link
              to="/add-book"
              className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
            >
              <Plus className="w-4 h-4" />
              <span className="hidden sm:inline">Add Book</span>
            </Link>

            <Link
              to="/chats"
              className="p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              title="Chats"
            >
              <MessageCircle className="w-6 h-6" />
            </Link>

            <Link
              to="/profile"
              className="p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              title="Profile"
            >
              <User className="w-6 h-6" />
            </Link>

            <button
              onClick={handleSignOut}
              className="p-2 text-gray-700 hover:bg-gray-100 rounded-lg transition"
              title="Sign Out"
            >
              <LogOut className="w-6 h-6" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
