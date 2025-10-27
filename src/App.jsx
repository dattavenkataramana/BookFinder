import React, { useState, useEffect } from 'react';
import { Search, BookOpen, User, Calendar, Star, Loader2, AlertCircle, Filter, X } from 'lucide-react';

// JSON data from the provided input
const INITIAL_BOOKS = [
  {
    author_key: ["OL2666337A"],
    author_name: ["Peter Steele"],
    ebook_access: "no_ebook",
    edition_count: 1,
    first_publish_year: 1992,
    has_fulltext: false,
    key: "/works/OL8008880W",
    language: ["eng"],
    public_scan_b: false,
    title: "Hilarious book-titles & authors"
  },
  {
    author_key: ["OL2348743A"],
    author_name: ["G. Douglas"],
    ebook_access: "no_ebook",
    edition_count: 1,
    first_publish_year: 1922,
    has_fulltext: false,
    key: "/works/OL7645738W",
    language: ["eng"],
    public_scan_b: false,
    title: "A gossip on book-titles"
  },
  {
    author_key: ["OL1291470A"],
    author_name: ["Charles Rockwell Lanman"],
    ebook_access: "no_ebook",
    edition_count: 1,
    first_publish_year: 1909,
    has_fulltext: false,
    key: "/works/OL33140796W",
    language: ["eng"],
    public_scan_b: false,
    title: "Pali book-titles and their brief designations"
  }
];

const BookFinder = () => {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchType, setSearchType] = useState('title');
  const [books, setBooks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [selectedBook, setSelectedBook] = useState(null);
  const [filters, setFilters] = useState({
    hasImage: false,
    minYear: '',
    maxYear: ''
  });
  const [showFilters, setShowFilters] = useState(false);

  // Load JSON data on mount
  useEffect(() => {
    setBooks(INITIAL_BOOKS);
  }, []);

  const searchTypes = [
    { value: 'title', label: 'Title', placeholder: 'e.g., Harry Potter' },
    { value: 'author', label: 'Author', placeholder: 'e.g., J.K. Rowling' },
    { value: 'q', label: 'General', placeholder: 'e.g., fantasy adventure' },
    { value: 'subject', label: 'Subject', placeholder: 'e.g., science fiction' }
  ];

  const searchBooks = async () => {
    if (!searchQuery.trim()) {
      setError('Please enter a search term');
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(
        `https://openlibrary.org/search.json?${searchType}=${encodeURIComponent(searchQuery)}&limit=50`
      );
      
      if (!response.ok) {
        throw new Error('Failed to fetch books');
      }
      
      const data = await response.json();
      
      let filteredBooks = data.docs || [];
      
      // Apply filters
      if (filters.hasImage) {
        filteredBooks = filteredBooks.filter(book => book.cover_i);
      }
      
      if (filters.minYear) {
        filteredBooks = filteredBooks.filter(book => 
          book.first_publish_year >= parseInt(filters.minYear)
        );
      }
      
      if (filters.maxYear) {
        filteredBooks = filteredBooks.filter(book => 
          book.first_publish_year <= parseInt(filters.maxYear)
        );
      }
      
      setBooks(filteredBooks);
      
      if (filteredBooks.length === 0) {
        setError('No books found matching your criteria');
      }
    } catch (err) {
      setError('Failed to fetch books. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      searchBooks();
    }
  };

  const getCoverUrl = (coverId, size = 'M') => {
    return coverId 
      ? `https://covers.openlibrary.org/b/id/${coverId}-${size}.jpg`
      : null;
  };

  const BookCard = ({ book }) => (
    <div 
      className="bg-white rounded-lg shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden cursor-pointer transform hover:-translate-y-1"
      onClick={() => setSelectedBook(book)}
    >
      <div className="h-64 bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center overflow-hidden">
        {book.cover_i ? (
          <img 
            src={getCoverUrl(book.cover_i, 'L')} 
            alt={book.title}
            className="h-full w-full object-cover"
            onError={(e) => {
              e.target.src = '';
              e.target.style.display = 'none';
            }}
          />
        ) : (
          <BookOpen className="w-20 h-20 text-gray-400" />
        )}
      </div>
      <div className="p-4">
        <h3 className="font-bold text-lg mb-2 line-clamp-2 text-gray-800">
          {book.title}
        </h3>
        <div className="flex items-center text-sm text-gray-600 mb-2">
          <User className="w-4 h-4 mr-1" />
          <span className="line-clamp-1">
            {book.author_name?.join(', ') || 'Unknown Author'}
          </span>
        </div>
        {book.first_publish_year && (
          <div className="flex items-center text-sm text-gray-500">
            <Calendar className="w-4 h-4 mr-1" />
            <span>{book.first_publish_year}</span>
          </div>
        )}
        {book.ratings_average && (
          <div className="flex items-center text-sm text-yellow-600 mt-2">
            <Star className="w-4 h-4 mr-1 fill-current" />
            <span>{book.ratings_average.toFixed(1)}</span>
          </div>
        )}
      </div>
    </div>
  );

  const BookModal = ({ book, onClose }) => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50" onClick={onClose}>
      <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex justify-between items-center">
          <h2 className="text-2xl font-bold text-gray-800">Book Details</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700">
            <X className="w-6 h-6" />
          </button>
        </div>
        
        <div className="p-6">
          <div className="flex flex-col md:flex-row gap-6">
            <div className="flex-shrink-0">
              {book.cover_i ? (
                <img 
                  src={getCoverUrl(book.cover_i, 'L')} 
                  alt={book.title}
                  className="w-48 h-72 object-cover rounded-lg shadow-lg"
                />
              ) : (
                <div className="w-48 h-72 bg-gradient-to-br from-blue-100 to-purple-100 rounded-lg flex items-center justify-center">
                  <BookOpen className="w-20 h-20 text-gray-400" />
                </div>
              )}
            </div>
            
            <div className="flex-1">
              <h3 className="text-2xl font-bold mb-3 text-gray-800">{book.title}</h3>
              
              {book.author_name && (
                <div className="mb-3">
                  <span className="font-semibold text-gray-700">Author(s):</span>
                  <p className="text-gray-600">{book.author_name.join(', ')}</p>
                </div>
              )}
              
              {book.first_publish_year && (
                <div className="mb-3">
                  <span className="font-semibold text-gray-700">First Published:</span>
                  <p className="text-gray-600">{book.first_publish_year}</p>
                </div>
              )}
              
              {book.publisher && (
                <div className="mb-3">
                  <span className="font-semibold text-gray-700">Publisher(s):</span>
                  <p className="text-gray-600">{book.publisher.slice(0, 3).join(', ')}</p>
                </div>
              )}
              
              {book.isbn && (
                <div className="mb-3">
                  <span className="font-semibold text-gray-700">ISBN:</span>
                  <p className="text-gray-600">{book.isbn[0]}</p>
                </div>
              )}
              
              {book.subject && (
                <div className="mb-3">
                  <span className="font-semibold text-gray-700">Subjects:</span>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {book.subject.slice(0, 10).map((subject, idx) => (
                      <span key={idx} className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                        {subject}
                      </span>
                    ))}
                  </div>
                </div>
              )}
              
              {book.ratings_average && (
                <div className="mb-3">
                  <span className="font-semibold text-gray-700">Rating:</span>
                  <div className="flex items-center gap-2 mt-1">
                    <Star className="w-5 h-5 text-yellow-500 fill-current" />
                    <span className="text-gray-600">{book.ratings_average.toFixed(1)} / 5</span>
                  </div>
                </div>
              )}
              
              {book.key && (
                <a 
                  href={`https://openlibrary.org${book.key}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block mt-4 bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  View on Open Library
                </a>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <BookOpen className="w-12 h-12 text-blue-600" />
            <h1 className="text-5xl font-bold text-gray-800">Book Finder</h1>
          </div>
          <p className="text-gray-600 text-lg">Discover your next great read</p>
        </div>

        {/* Search Section */}
        <div className="max-w-4xl mx-auto mb-8">
          <div className="bg-white rounded-2xl shadow-lg p-6">
            {/* Search Type Tabs */}
            <div className="flex flex-wrap gap-2 mb-4">
              {searchTypes.map(type => (
                <button
                  key={type.value}
                  onClick={() => setSearchType(type.value)}
                  className={`px-4 py-2 rounded-lg font-medium transition-all ${
                    searchType === type.value
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {type.label}
                </button>
              ))}
            </div>

            {/* Search Input */}
            <div className="flex gap-3 mb-4">
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder={searchTypes.find(t => t.value === searchType)?.placeholder}
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none"
                />
              </div>
              <button
                onClick={searchBooks}
                disabled={loading}
                className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed flex items-center gap-2 font-medium"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Searching...
                  </>
                ) : (
                  <>
                    <Search className="w-5 h-5" />
                    Search
                  </>
                )}
              </button>
            </div>

            {/* Filters Toggle */}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-2 text-blue-600 hover:text-blue-700 font-medium"
            >
              <Filter className="w-4 h-4" />
              {showFilters ? 'Hide Filters' : 'Show Filters'}
            </button>

            {/* Filters */}
            {showFilters && (
              <div className="mt-4 p-4 bg-gray-50 rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={filters.hasImage}
                      onChange={(e) => setFilters({...filters, hasImage: e.target.checked})}
                      className="w-4 h-4"
                    />
                    <span className="text-sm text-gray-700">Only books with covers</span>
                  </label>
                  
                  <div>
                    <label className="text-sm text-gray-700 block mb-1">Min Year</label>
                    <input
                      type="number"
                      value={filters.minYear}
                      onChange={(e) => setFilters({...filters, minYear: e.target.value})}
                      placeholder="e.g., 2000"
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                    />
                  </div>
                  
                  <div>
                    <label className="text-sm text-gray-700 block mb-1">Max Year</label>
                    <input
                      type="number"
                      value={filters.maxYear}
                      onChange={(e) => setFilters({...filters, maxYear: e.target.value})}
                      placeholder="e.g., 2024"
                      className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Error Message */}
        {error && (
          <div className="max-w-4xl mx-auto mb-8 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-3">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Results */}
        {books.length > 0 && (
          <div>
            <h2 className="text-2xl font-bold text-gray-800 mb-6 max-w-7xl mx-auto">
              Found {books.length} book{books.length !== 1 ? 's' : ''}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6 max-w-7xl mx-auto">
              {books.map((book, index) => (
                <BookCard key={`${book.key}-${index}`} book={book} />
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && books.length === 0 && !error && (
          <div className="text-center py-20">
            <BookOpen className="w-24 h-24 text-gray-300 mx-auto mb-4" />
            <h3 className="text-2xl font-semibold text-gray-600 mb-2">Start Your Search</h3>
            <p className="text-gray-500">Enter a book title, author, or subject to discover amazing books</p>
          </div>
        )}
      </div>

      {/* Book Details Modal */}
      {selectedBook && (
        <BookModal book={selectedBook} onClose={() => setSelectedBook(null)} />
      )}
    </div>
  );
};

export default BookFinder;