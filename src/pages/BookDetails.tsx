import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { supabase, Book } from '../lib/supabase';
import { ArrowLeft, BookOpen, MessageCircle, Edit } from 'lucide-react';
import Navbar from '../components/Navbar';

export default function BookDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [book, setBook] = useState<Book | null>(null);
  const [loading, setLoading] = useState(true);
  const [requesting, setRequesting] = useState(false);

  useEffect(() => {
    fetchBook();
  }, [id]);

  const fetchBook = async () => {
    try {
      const { data, error } = await supabase
        .from('books')
        .select('*')
        .eq('id', id)
        .maybeSingle();

      if (error) throw error;
      setBook(data);
    } catch (error) {
      console.error('Error fetching book:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRequestExchange = async () => {
    if (!book || !user) return;

    setRequesting(true);
    try {
      const { data: existingConv, error: checkError } = await supabase
        .from('conversations')
        .select('id')
        .eq('book_id', book.id)
        .eq('requester_id', user.id)
        .eq('owner_id', book.user_id)
        .maybeSingle();

      if (checkError) throw checkError;

      let conversationId = existingConv?.id;

      if (!conversationId) {
        const { data: newConv, error: createError } = await supabase
          .from('conversations')
          .insert([
            {
              book_id: book.id,
              requester_id: user.id,
              owner_id: book.user_id,
            },
          ])
          .select()
          .single();

        if (createError) throw createError;
        conversationId = newConv.id;

        await supabase.from('messages').insert([
          {
            conversation_id: conversationId,
            sender_id: user.id,
            content: `Hi! I'm interested in exchanging for "${book.title}". Is it still available?`,
          },
        ]);
      }

      navigate(`/chat/${conversationId}`);
    } catch (error) {
      console.error('Error creating conversation:', error);
      alert('Failed to start conversation. Please try again.');
    } finally {
      setRequesting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen bg-gray-50">
        <Navbar />
        <div className="max-w-7xl mx-auto px-4 py-16 text-center">
          <h2 className="text-2xl font-bold text-gray-900 mb-4">Book not found</h2>
          <Link to="/" className="text-blue-600 hover:text-blue-700">
            Go back home
          </Link>
        </div>
      </div>
    );
  }

  const isOwner = user?.id === book.user_id;

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 mb-6 transition"
        >
          <ArrowLeft className="w-5 h-5" />
          Back
        </button>

        <div className="bg-white rounded-xl shadow-sm overflow-hidden">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 md:p-8">
            <div className="aspect-[3/4] bg-gradient-to-br from-blue-100 to-cyan-100 rounded-xl overflow-hidden">
              {book.image_url ? (
                <img
                  src={book.image_url}
                  alt={book.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <BookOpen className="w-24 h-24 text-blue-400" />
                </div>
              )}
            </div>

            <div className="flex flex-col">
              <div className="flex-1">
                <div className="flex items-start justify-between mb-4">
                  <div>
                    <h1 className="text-3xl font-bold text-gray-900 mb-2">{book.title}</h1>
                    <p className="text-xl text-gray-600 mb-4">by {book.author}</p>
                  </div>
                  {isOwner && (
                    <Link
                      to={`/edit-book/${book.id}`}
                      className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition"
                    >
                      <Edit className="w-5 h-5" />
                    </Link>
                  )}
                </div>

                <div className="flex flex-wrap gap-2 mb-6">
                  <span className="px-4 py-2 bg-blue-50 text-blue-700 rounded-full text-sm font-medium">
                    {book.category}
                  </span>
                  <span className="px-4 py-2 bg-green-50 text-green-700 rounded-full text-sm font-medium">
                    {book.condition}
                  </span>
                  <span
                    className={`px-4 py-2 rounded-full text-sm font-medium ${
                      book.status === 'available'
                        ? 'bg-green-50 text-green-700'
                        : 'bg-gray-100 text-gray-600'
                    }`}
                  >
                    {book.status.charAt(0).toUpperCase() + book.status.slice(1)}
                  </span>
                </div>

                {book.description && (
                  <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-2">Description</h2>
                    <p className="text-gray-600 leading-relaxed">{book.description}</p>
                  </div>
                )}
              </div>

              {!isOwner && book.status === 'available' && (
                <button
                  onClick={handleRequestExchange}
                  disabled={requesting}
                  className="w-full flex items-center justify-center gap-2 bg-blue-600 text-white py-4 rounded-lg font-semibold hover:bg-blue-700 transition disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <MessageCircle className="w-5 h-5" />
                  {requesting ? 'Starting conversation...' : 'Request Exchange'}
                </button>
              )}

              {isOwner && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <p className="text-sm text-blue-800 font-medium">
                    This is your book. You can edit or delete it from your profile.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
