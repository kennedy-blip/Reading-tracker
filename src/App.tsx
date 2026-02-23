import { useState, useMemo } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  ResponsiveContainer,
} from 'recharts';
import { Book, BookOpen, Flame, Target, Calendar, Award, BookMarked, TrendingUp, Search, Plus, X, Loader2, User } from 'lucide-react';

// Types
interface Book {
  id: string;
  title: string;
  author: string;
  genre: string;
  pages: number;
  pagesRead: number;
  status: 'reading' | 'completed' | 'to-read';
  coverColor: string;
  startDate?: string;
  completedDate?: string;
  isbn?: string;
  thumbnail?: string;
  rating?: number;
  notes?: string;
}

interface ReadingLog {
  date: string;
  pages: number;
  duration?: number; // minutes
  bookId?: string;
}

interface ReadingStreak {
  current: number;
  longest: number;
}

interface SearchResult {
  id: string;
  title: string;
  author: string;
  pages: number;
  thumbnail?: string;
  isbn?: string;
  year?: number;
}

// Sample Data
const SAMPLE_BOOKS: Book[] = [
  { id: '1', title: 'The Midnight Library', author: 'Matt Haig', genre: 'Fiction', pages: 304, pagesRead: 304, status: 'completed', coverColor: 'from-indigo-500 to-purple-600', startDate: '2024-01-05', completedDate: '2024-01-15', rating: 5 },
  { id: '2', title: 'Atomic Habits', author: 'James Clear', genre: 'Self-Help', pages: 320, pagesRead: 320, status: 'completed', coverColor: 'from-emerald-500 to-teal-600', startDate: '2024-02-01', completedDate: '2024-02-10', rating: 5 },
  { id: '3', title: 'Project Hail Mary', author: 'Andy Weir', genre: 'Sci-Fi', pages: 496, pagesRead: 496, status: 'completed', coverColor: 'from-orange-500 to-red-600', startDate: '2024-03-01', completedDate: '2024-03-20', rating: 4 },
  { id: '4', title: 'The Psychology of Money', author: 'Morgan Housel', genre: 'Non-Fiction', pages: 256, pagesRead: 256, status: 'completed', coverColor: 'from-yellow-500 to-amber-600', startDate: '2024-04-05', completedDate: '2024-04-12', rating: 4 },
  { id: '5', title: 'Dune', author: 'Frank Herbert', genre: 'Sci-Fi', pages: 688, pagesRead: 688, status: 'completed', coverColor: 'from-cyan-500 to-blue-600', startDate: '2024-05-01', completedDate: '2024-06-01', rating: 5 },
  { id: '6', title: 'The House in the Cerulean Sea', author: 'TJ Klune', genre: 'Fantasy', pages: 398, pagesRead: 398, status: 'completed', coverColor: 'from-pink-500 to-rose-600', startDate: '2024-06-15', completedDate: '2024-06-28', rating: 4 },
  { id: '7', title: 'Thinking, Fast and Slow', author: 'Daniel Kahneman', genre: 'Psychology', pages: 499, pagesRead: 499, status: 'completed', coverColor: 'from-slate-500 to-gray-600', startDate: '2024-07-01', completedDate: '2024-07-25', rating: 4 },
  { id: '8', title: 'The Name of the Wind', author: 'Patrick Rothfuss', genre: 'Fantasy', pages: 662, pagesRead: 662, status: 'completed', coverColor: 'from-violet-500 to-purple-600', startDate: '2024-08-01', completedDate: '2024-08-28', rating: 5 },
  { id: '9', title: 'Sapiens', author: 'Yuval Noah Harari', genre: 'History', pages: 443, pagesRead: 443, status: 'completed', coverColor: 'from-stone-500 to-neutral-600', startDate: '2024-09-05', completedDate: '2024-09-25', rating: 4 },
  { id: '10', title: 'The Alchemist', author: 'Paulo Coelho', genre: 'Fiction', pages: 208, pagesRead: 208, status: 'completed', coverColor: 'from-amber-500 to-orange-600', startDate: '2024-10-01', completedDate: '2024-10-08', rating: 3 },
  { id: '11', title: '1984', author: 'George Orwell', genre: 'Fiction', pages: 328, pagesRead: 250, status: 'reading', coverColor: 'from-red-500 to-pink-600', startDate: '2024-10-15' },
  { id: '12', title: 'The Way of Kings', author: 'Brandon Sanderson', genre: 'Fantasy', pages: 1007, pagesRead: 150, status: 'reading', coverColor: 'from-teal-500 to-cyan-600', startDate: '2024-11-01' },
  { id: '13', title: 'The Seven Husbands of Evelyn Hugo', author: 'Taylor Jenkins Reid', genre: 'Fiction', pages: 400, pagesRead: 0, status: 'to-read', coverColor: 'from-fuchsia-500 to-pink-600' },
  { id: '14', title: 'The Martian', author: 'Andy Weir', genre: 'Sci-Fi', pages: 369, pagesRead: 0, status: 'to-read', coverColor: 'from-red-500 to-orange-600' },
  { id: '15', title: 'The Silent Patient', author: 'Alex Michaelides', genre: 'Thriller', pages: 336, pagesRead: 0, status: 'to-read', coverColor: 'from-gray-500 to-slate-600' },
];

const SAMPLE_LOGS: ReadingLog[] = [
  { date: '2024-01-05', pages: 50 },
  { date: '2024-01-06', pages: 45 },
  { date: '2024-01-07', pages: 60 },
  { date: '2024-01-08', pages: 55 },
  { date: '2024-01-09', pages: 48 },
  { date: '2024-01-10', pages: 52 },
  { date: '2024-01-11', pages: 50 },
  { date: '2024-01-12', pages: 40 },
  { date: '2024-01-13', pages: 55 },
  { date: '2024-01-14', pages: 49 },
  { date: '2024-02-01', pages: 50 },
  { date: '2024-02-02', pages: 55 },
  { date: '2024-02-03', pages: 60 },
  { date: '2024-02-04', pages: 50 },
  { date: '2024-02-05', pages: 45 },
  { date: '2024-02-06', pages: 58 },
  { date: '2024-02-07', pages: 52 },
  { date: '2024-02-08', pages: 50 },
  { date: '2024-02-09', pages: 47 },
  { date: '2024-03-01', pages: 65 },
  { date: '2024-03-02', pages: 70 },
  { date: '2024-03-03', pages: 68 },
  { date: '2024-03-04', pages: 72 },
  { date: '2024-03-05', pages: 65 },
  { date: '2024-03-06', pages: 70 },
  { date: '2024-03-07', pages: 68 },
  { date: '2024-03-08', pages: 72 },
  { date: '2024-03-09', pages: 65 },
  { date: '2024-03-10', pages: 70 },
  { date: '2024-03-11', pages: 68 },
  { date: '2024-03-12', pages: 72 },
  { date: '2024-03-13', pages: 65 },
  { date: '2024-03-14', pages: 70 },
  { date: '2024-03-15', pages: 68 },
  { date: '2024-03-16', pages: 72 },
  { date: '2024-03-17', pages: 65 },
  { date: '2024-03-18', pages: 70 },
  { date: '2024-03-19', pages: 68 },
  { date: '2024-04-05', pages: 55 },
  { date: '2024-04-06', pages: 58 },
  { date: '2024-04-07', pages: 52 },
  { date: '2024-04-08', pages: 50 },
  { date: '2024-04-09', pages: 47 },
  { date: '2024-04-10', pages: 53 },
  { date: '2024-04-11', pages: 55 },
  { date: '2024-05-01', pages: 80 },
  { date: '2024-05-02', pages: 75 },
  { date: '2024-05-03', pages: 85 },
  { date: '2024-05-04', pages: 78 },
  { date: '2024-05-05', pages: 82 },
  { date: '2024-05-06', pages: 80 },
  { date: '2024-05-07', pages: 75 },
  { date: '2024-05-08', pages: 85 },
  { date: '2024-05-09', pages: 78 },
  { date: '2024-05-10', pages: 82 },
  { date: '2024-05-11', pages: 80 },
  { date: '2024-05-12', pages: 75 },
  { date: '2024-05-13', pages: 85 },
  { date: '2024-05-14', pages: 78 },
  { date: '2024-05-15', pages: 82 },
  { date: '2024-05-16', pages: 80 },
  { date: '2024-05-17', pages: 75 },
  { date: '2024-05-18', pages: 85 },
  { date: '2024-05-19', pages: 78 },
  { date: '2024-05-20', pages: 82 },
  { date: '2024-05-21', pages: 80 },
  { date: '2024-05-22', pages: 75 },
  { date: '2024-05-23', pages: 85 },
  { date: '2024-05-24', pages: 78 },
  { date: '2024-05-25', pages: 82 },
  { date: '2024-05-26', pages: 80 },
  { date: '2024-05-27', pages: 75 },
  { date: '2024-05-28', pages: 85 },
  { date: '2024-05-29', pages: 78 },
  { date: '2024-05-30', pages: 82 },
  { date: '2024-05-31', pages: 80 },
  { date: '2024-06-01', pages: 75 },
  { date: '2024-06-02', pages: 85 },
  { date: '2024-06-03', pages: 78 },
  { date: '2024-06-04', pages: 82 },
  { date: '2024-06-05', pages: 80 },
  { date: '2024-06-06', pages: 75 },
  { date: '2024-06-07', pages: 85 },
  { date: '2024-06-08', pages: 78 },
  { date: '2024-06-09', pages: 82 },
  { date: '2024-06-10', pages: 80 },
  { date: '2024-06-11', pages: 75 },
  { date: '2024-06-12', pages: 85 },
  { date: '2024-06-13', pages: 78 },
  { date: '2024-06-14', pages: 82 },
  { date: '2024-06-15', pages: 80 },
  { date: '2024-06-16', pages: 75 },
  { date: '2024-06-17', pages: 85 },
  { date: '2024-06-18', pages: 78 },
  { date: '2024-06-19', pages: 82 },
  { date: '2024-06-20', pages: 80 },
  { date: '2024-06-21', pages: 75 },
  { date: '2024-06-22', pages: 85 },
  { date: '2024-06-23', pages: 78 },
  { date: '2024-06-24', pages: 82 },
  { date: '2024-06-25', pages: 80 },
  { date: '2024-06-26', pages: 75 },
  { date: '2024-06-27', pages: 85 },
  { date: '2024-06-28', pages: 78 },
  { date: '2024-07-01', pages: 60 },
  { date: '2024-07-02', pages: 55 },
  { date: '2024-07-03', pages: 65 },
  { date: '2024-07-04', pages: 58 },
  { date: '2024-07-05', pages: 62 },
  { date: '2024-07-06', pages: 60 },
  { date: '2024-07-07', pages: 55 },
  { date: '2024-07-08', pages: 65 },
  { date: '2024-07-09', pages: 58 },
  { date: '2024-07-10', pages: 62 },
  { date: '2024-07-11', pages: 60 },
  { date: '2024-07-12', pages: 55 },
  { date: '2024-07-13', pages: 65 },
  { date: '2024-07-14', pages: 58 },
  { date: '2024-07-15', pages: 62 },
  { date: '2024-07-16', pages: 60 },
  { date: '2024-07-17', pages: 55 },
  { date: '2024-07-18', pages: 65 },
  { date: '2024-07-19', pages: 58 },
  { date: '2024-07-20', pages: 62 },
  { date: '2024-07-21', pages: 60 },
  { date: '2024-07-22', pages: 55 },
  { date: '2024-07-23', pages: 65 },
  { date: '2024-07-24', pages: 58 },
  { date: '2024-07-25', pages: 62 },
  { date: '2024-08-01', pages: 70 },
  { date: '2024-08-02', pages: 75 },
  { date: '2024-08-03', pages: 68 },
  { date: '2024-08-04', pages: 72 },
  { date: '2024-08-05', pages: 70 },
  { date: '2024-08-06', pages: 75 },
  { date: '2024-08-07', pages: 68 },
  { date: '2024-08-08', pages: 72 },
  { date: '2024-08-09', pages: 70 },
  { date: '2024-08-10', pages: 75 },
  { date: '2024-08-11', pages: 68 },
  { date: '2024-08-12', pages: 72 },
  { date: '2024-08-13', pages: 70 },
  { date: '2024-08-14', pages: 75 },
  { date: '2024-08-15', pages: 68 },
  { date: '2024-08-16', pages: 72 },
  { date: '2024-08-17', pages: 70 },
  { date: '2024-08-18', pages: 75 },
  { date: '2024-08-19', pages: 68 },
  { date: '2024-08-20', pages: 72 },
  { date: '2024-08-21', pages: 70 },
  { date: '2024-08-22', pages: 75 },
  { date: '2024-08-23', pages: 68 },
  { date: '2024-08-24', pages: 72 },
  { date: '2024-08-25', pages: 70 },
  { date: '2024-08-26', pages: 75 },
  { date: '2024-08-27', pages: 68 },
  { date: '2024-08-28', pages: 72 },
  { date: '2024-09-05', pages: 50 },
  { date: '2024-09-06', pages: 55 },
  { date: '2024-09-07', pages: 52 },
  { date: '2024-09-08', pages: 58 },
  { date: '2024-09-09', pages: 50 },
  { date: '2024-09-10', pages: 55 },
  { date: '2024-09-11', pages: 52 },
  { date: '2024-09-12', pages: 58 },
  { date: '2024-09-13', pages: 50 },
  { date: '2024-09-14', pages: 55 },
  { date: '2024-09-15', pages: 52 },
  { date: '2024-09-16', pages: 58 },
  { date: '2024-09-17', pages: 50 },
  { date: '2024-09-18', pages: 55 },
  { date: '2024-09-19', pages: 52 },
  { date: '2024-09-20', pages: 58 },
  { date: '2024-09-21', pages: 50 },
  { date: '2024-09-22', pages: 55 },
  { date: '2024-09-23', pages: 52 },
  { date: '2024-09-24', pages: 58 },
  { date: '2024-09-25', pages: 50 },
  { date: '2024-10-01', pages: 45 },
  { date: '2024-10-02', pages: 50 },
  { date: '2024-10-03', pages: 48 },
  { date: '2024-10-04', pages: 52 },
  { date: '2024-10-05', pages: 45 },
  { date: '2024-10-06', pages: 50 },
  { date: '2024-10-07', pages: 48 },
  { date: '2024-10-08', pages: 52 },
  { date: '2024-10-15', pages: 40 },
  { date: '2024-10-16', pages: 45 },
  { date: '2024-10-17', pages: 42 },
  { date: '2024-10-18', pages: 48 },
  { date: '2024-10-19', pages: 40 },
  { date: '2024-10-20', pages: 45 },
  { date: '2024-10-21', pages: 42 },
  { date: '2024-10-22', pages: 48 },
  { date: '2024-10-23', pages: 40 },
  { date: '2024-10-24', pages: 45 },
  { date: '2024-10-25', pages: 42 },
  { date: '2024-10-26', pages: 48 },
  { date: '2024-10-27', pages: 40 },
  { date: '2024-10-28', pages: 45 },
  { date: '2024-10-29', pages: 42 },
  { date: '2024-10-30', pages: 48 },
  { date: '2024-10-31', pages: 40 },
  { date: '2024-11-01', pages: 55 },
  { date: '2024-11-02', pages: 50 },
  { date: '2024-11-03', pages: 58 },
  { date: '2024-11-04', pages: 52 },
  { date: '2024-11-05', pages: 55 },
  { date: '2024-11-06', pages: 50 },
  { date: '2024-11-07', pages: 58 },
  { date: '2024-11-08', pages: 52 },
  { date: '2024-11-09', pages: 55 },
  { date: '2024-11-10', pages: 50 },
  { date: '2024-11-11', pages: 58 },
  { date: '2024-11-12', pages: 52 },
  { date: '2024-11-13', pages: 55 },
  { date: '2024-11-14', pages: 50 },
  { date: '2024-11-15', pages: 58 },
];

const YEARLY_GOAL = 12000; // pages per year

// Color palette for charts
const COLORS = [
  '#6366f1', // indigo
  '#10b981', // emerald
  '#f59e0b', // amber
  '#ef4444', // red
  '#8b5cf6', // violet
  '#06b6d4', // cyan
  '#ec4899', // pink
  '#84cc16', // lime
];

const COVER_COLORS = [
  'from-indigo-500 to-purple-600',
  'from-emerald-500 to-teal-600',
  'from-orange-500 to-red-600',
  'from-yellow-500 to-amber-600',
  'from-cyan-500 to-blue-600',
  'from-pink-500 to-rose-600',
  'from-violet-500 to-purple-600',
  'from-stone-500 to-neutral-600',
  'from-fuchsia-500 to-pink-600',
  'from-teal-500 to-cyan-600',
];

const GENRES = ['Fiction', 'Sci-Fi', 'Fantasy', 'Self-Help', 'Non-Fiction', 'Psychology', 'History', 'Thriller', 'Romance', 'Mystery'];

export function App() {
  const [books, setBooks] = useState<Book[]>(SAMPLE_BOOKS);
  const [logs] = useState<ReadingLog[]>(SAMPLE_LOGS);
  const [activeTab, setActiveTab] = useState<'overview' | 'shelf' | 'stats'>('overview');
  const [yearlyGoal, setYearlyGoal] = useState<number>(YEARLY_GOAL);
  
  // Search and Add Book states
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedBook, setSelectedBook] = useState<SearchResult | null>(null);
  const [newBookData, setNewBookData] = useState({
    genre: 'Fiction',
    pages: 0,
    status: 'to-read' as 'reading' | 'completed' | 'to-read',
  });

  // Calculate stats
  const stats = useMemo(() => {
    const completedBooks = books.filter(b => b.status === 'completed');
    const currentlyReading = books.filter(b => b.status === 'reading');
    const toRead = books.filter(b => b.status === 'to-read');
    const totalPagesRead = completedBooks.reduce((sum, b) => sum + b.pages, 0) + 
                          currentlyReading.reduce((sum, b) => sum + b.pagesRead, 0);
    
    // Calculate streak
    const streak = calculateStreak(logs);
    
    // Genre breakdown
    const genreData = books.reduce((acc, book) => {
      const pages = book.status === 'completed' ? book.pages : book.pagesRead;
      if (!acc[book.genre]) acc[book.genre] = 0;
      acc[book.genre] += pages;
      return acc;
    }, {} as Record<string, number>);

    const genreChartData = Object.entries(genreData).map(([name, value]) => ({ name, value }));

    // Monthly data for bar chart
    const monthlyData = logs.reduce((acc, log) => {
      const month = log.date.substring(0, 7); // YYYY-MM
      if (!acc[month]) acc[month] = 0;
      acc[month] += log.pages;
      return acc;
    }, {} as Record<string, number>);

    const chartData = Object.entries(monthlyData)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, pages]) => ({
        month: new Date(month + '-01').toLocaleDateString('en-US', { month: 'short' }),
        pages,
      }));

    return {
      completedBooks: completedBooks.length,
      currentlyReading: currentlyReading.length,
      toRead: toRead.length,
      totalPagesRead,
      totalPages: books.reduce((sum, b) => sum + b.pages, 0),
      streak,
      genreChartData,
      chartData,
      goalProgress: Math.min((totalPagesRead / yearlyGoal) * 100, 100),
    };
  }, [books, logs, yearlyGoal]);

  // Calculate reading streak
  function calculateStreak(logs: ReadingLog[]): ReadingStreak {
    if (logs.length === 0) return { current: 0, longest: 0 };
    
    const sortedLogs = [...logs].sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
    const dates = sortedLogs.map(log => log.date);
    
    // Find current streak (from most recent backwards)
    let currentStreak = 0;
    let longestStreak = 0;
    let tempStreak = 0;
    
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    // Check if there's reading today or yesterday for current streak
    const lastLogDate = new Date(sortedLogs[sortedLogs.length - 1].date);
    lastLogDate.setHours(0, 0, 0, 0);
    
    const daysDiff = Math.floor((today.getTime() - lastLogDate.getTime()) / (1000 * 60 * 60 * 24));
    
    if (daysDiff <= 1) {
      // Calculate current streak
      let checkDate = new Date(lastLogDate);
      while (dates.includes(checkDate.toISOString().split('T')[0])) {
        currentStreak++;
        checkDate.setDate(checkDate.getDate() - 1);
      }
    }
    
    // Calculate longest streak
    let prevDate = new Date(sortedLogs[0].date);
    tempStreak = 1;
    longestStreak = 1;
    
    for (let i = 1; i < sortedLogs.length; i++) {
      const currentDate = new Date(sortedLogs[i].date);
      const diffDays = Math.floor((currentDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24));
      
      if (diffDays === 1) {
        tempStreak++;
        longestStreak = Math.max(longestStreak, tempStreak);
      } else if (diffDays > 1) {
        tempStreak = 1;
      }
      prevDate = currentDate;
    }
    
    return { current: currentStreak, longest: longestStreak };
  }

  // Search books using Open Library API
  const searchBooks = async (query: string) => {
    if (!query.trim()) {
      setSearchResults([]);
      return;
    }
    
    setIsSearching(true);
    try {
      const response = await fetch(
        `https://openlibrary.org/search.json?q=${encodeURIComponent(query)}&limit=10&fields=title,author_name,first_publish_year,number_of_pages_median,cover_i,isbn`
      );
      const data = await response.json();
      
      if (!data.docs || data.docs.length === 0) {
        setSearchResults([]);
        setIsSearching(false);
        return;
      }
      
      const results: SearchResult[] = data.docs.map((doc: any) => ({
        id: doc.key || `${doc.title}-${doc.author_name?.[0]}`,
        title: doc.title || 'Unknown Title',
        author: doc.author_name?.[0] || 'Unknown Author',
        pages: doc.number_of_pages_median || 0,
        thumbnail: doc.cover_i ? `https://covers.openlibrary.org/b/id/${doc.cover_i}-M.jpg` : undefined,
        isbn: doc.isbn?.[0] || undefined,
        year: doc.first_publish_year || undefined,
      }));
      
      setSearchResults(results);
    } catch (error) {
      console.error('Search error:', error);
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  // Add book to library
  const addBook = () => {
    if (!selectedBook) return;
    
    const randomColor = COVER_COLORS[Math.floor(Math.random() * COVER_COLORS.length)];
    const status = newBookData.status;
    const newBook: Book = {
      id: Date.now().toString(),
      title: selectedBook.title,
      author: selectedBook.author,
      genre: newBookData.genre,
      pages: newBookData.pages || selectedBook.pages || 300,
      pagesRead: status === 'completed' ? (newBookData.pages || selectedBook.pages || 300) : 0,
      status: status,
      coverColor: randomColor,
      thumbnail: selectedBook.thumbnail,
      isbn: selectedBook.isbn,
      startDate: status !== 'to-read' ? new Date().toISOString().split('T')[0] : undefined,
      completedDate: status === 'completed' ? new Date().toISOString().split('T')[0] : undefined,
    };
    
    setBooks(prev => [...prev, newBook]);
    closeAddModal();
  };

  // Close modal and reset states
  const closeAddModal = () => {
    setShowAddModal(false);
    setSelectedBook(null);
    setSearchQuery('');
    setSearchResults([]);
    setNewBookData({ genre: 'Fiction', pages: 0, status: 'to-read' });
  };

  // Get book cover gradient
  const getCoverStyle = (color: string) => {
    return `bg-gradient-to-br ${color}`;
  };

  // Render book shelf
  const renderBookShelf = () => {
    const readingBooks = books.filter(b => b.status === 'reading');
    const completedBooks = books.filter(b => b.status === 'completed');
    const toReadBooks = books.filter(b => b.status === 'to-read');

    const BookCard = ({ book }: { book: Book }) => (
      <div className="group relative bg-white rounded-xl shadow-md hover:shadow-xl transition-all duration-300 overflow-hidden border border-slate-200">
        <div className={`h-32 ${getCoverStyle(book.coverColor)} flex items-center justify-center relative`}>
          <div className="absolute inset-0 bg-black/10"></div>
          {book.thumbnail ? (
            <img src={book.thumbnail} alt={book.title} className="w-full h-full object-cover" />
          ) : (
            <div className="relative text-white/90 font-bold text-sm text-center px-2 leading-tight">
              {book.title.length > 25 ? book.title.substring(0, 25) + '...' : book.title}
            </div>
          )}
        </div>
        <div className="p-3">
          <h4 className="font-semibold text-slate-800 text-sm truncate">{book.title}</h4>
          <p className="text-xs text-slate-500 truncate">{book.author}</p>
          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">{book.genre}</span>
            {book.status === 'reading' && (
              <span className="text-xs text-indigo-600 font-medium">
                {book.pagesRead}/{book.pages} pages
              </span>
            )}
            {book.status === 'completed' && (
              <span className="text-xs text-emerald-600 font-medium">✓ Done</span>
            )}
            {book.status === 'to-read' && (
              <span className="text-xs text-amber-600 font-medium">To Read</span>
            )}
          </div>
        </div>
      </div>
    );

    return (
      <div className="space-y-8">
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-indigo-600" />
            Currently Reading ({readingBooks.length})
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {readingBooks.map(book => <BookCard key={book.id} book={book} />)}
          </div>
        </div>
        
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <Award className="w-5 h-5 text-emerald-600" />
            Completed ({completedBooks.length})
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {completedBooks.map(book => <BookCard key={book.id} book={book} />)}
          </div>
        </div>
        
        <div>
          <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
            <BookMarked className="w-5 h-5 text-amber-600" />
            Reading List ({toReadBooks.length})
          </h3>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {toReadBooks.map(book => <BookCard key={book.id} book={book} />)}
          </div>
        </div>
      </div>
    );
  };

  // Custom tooltip for charts
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-slate-200">
          <p className="font-semibold text-slate-800">{label}</p>
          <p className="text-indigo-600 font-bold">{payload[0].value.toLocaleString()} pages</p>
        </div>
      );
    }
    return null;
  };

  const PieTooltip = ({ active, payload }: any) => {
    if (active && payload && payload.length) {
      return (
        <div className="bg-white p-3 rounded-lg shadow-lg border border-slate-200">
          <p className="font-semibold text-slate-800">{payload[0].name}</p>
          <p className="text-indigo-600 font-bold">{payload[0].value.toLocaleString()} pages</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-sm border-b border-slate-200 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 p-2 rounded-xl">
                <Book className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-800">Reading Tracker</h1>
                <p className="text-xs text-slate-500">Your personal library dashboard</p>
              </div>
            </div>
            <nav className="flex gap-2">
              <button
                onClick={() => setActiveTab('overview')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'overview'
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setActiveTab('shelf')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'shelf'
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Book Shelf
              </button>
              <button
                onClick={() => setActiveTab('stats')}
                className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                  activeTab === 'stats'
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Statistics
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="bg-white rounded-2xl p-5 shadow-md border border-slate-200">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-indigo-100 p-2 rounded-lg">
                    <BookOpen className="w-5 h-5 text-indigo-600" />
                  </div>
                  <span className="text-sm text-slate-500">Books Completed</span>
                </div>
                <p className="text-2xl font-bold text-slate-800">{stats.completedBooks}</p>
                <p className="text-xs text-slate-400 mt-1">of {books.length} total books</p>
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-md border border-slate-200">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-emerald-100 p-2 rounded-lg">
                    <Book className="w-5 h-5 text-emerald-600" />
                  </div>
                  <span className="text-sm text-slate-500">Pages Read</span>
                </div>
                <p className="text-2xl font-bold text-slate-800">{stats.totalPagesRead.toLocaleString()}</p>
                <p className="text-xs text-slate-400 mt-1">out of {stats.totalPages.toLocaleString()} pages</p>
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-md border border-slate-200">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-orange-100 p-2 rounded-lg">
                    <Flame className="w-5 h-5 text-orange-600" />
                  </div>
                  <span className="text-sm text-slate-500">Reading Streak</span>
                </div>
                <p className="text-2xl font-bold text-slate-800">{stats.streak.current} days</p>
                <p className="text-xs text-slate-400 mt-1">Best: {stats.streak.longest} days</p>
              </div>

              <div className="bg-white rounded-2xl p-5 shadow-md border border-slate-200">
                <div className="flex items-center gap-3 mb-2">
                  <div className="bg-purple-100 p-2 rounded-lg">
                    <Target className="w-5 h-5 text-purple-600" />
                  </div>
                  <span className="text-sm text-slate-500">Yearly Goal</span>
                </div>
                <p className="text-2xl font-bold text-slate-800">{Math.round(stats.goalProgress)}%</p>
                <p className="text-xs text-slate-400 mt-1">{stats.totalPagesRead.toLocaleString()} / {yearlyGoal.toLocaleString()}</p>
              </div>
            </div>

            {/* Charts Row */}
            <div className="grid md:grid-cols-2 gap-6">
              {/* Pages Read Chart */}
              <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-indigo-600" />
                  Pages Read by Month
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stats.chartData}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                      <XAxis dataKey="month" />
                      <YAxis />
                      <Tooltip content={<CustomTooltip />} />
                      <Bar dataKey="pages" fill="url(#gradient)" radius={[4, 4, 0, 0]} />
                      <defs>
                        <linearGradient id="gradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#6366f1" />
                          <stop offset="100%" stopColor="#8b5cf6" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Genre Breakdown */}
              <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200">
                <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                  <BookMarked className="w-5 h-5 text-purple-600" />
                  Genre Breakdown
                </h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.genreChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                      >
                        {stats.genreChartData.map((_, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip content={<PieTooltip />} />
                      <Legend 
                        layout="vertical" 
                        verticalAlign="middle" 
                        align="right"
                        formatter={(value) => (
                          <span className="text-xs text-slate-600">{value}</span>
                        )}
                      />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Yearly Goal Progress */}
            <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-bold text-slate-800 flex items-center gap-2">
                  <Target className="w-5 h-5 text-indigo-600" />
                  Yearly Reading Goal
                </h3>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={yearlyGoal}
                    onChange={(e) => setYearlyGoal(Number(e.target.value))}
                    className="w-24 px-2 py-1 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <span className="text-sm text-slate-500">pages</span>
                </div>
              </div>
              <div className="space-y-3">
                <div className="h-8 bg-slate-100 rounded-full overflow-hidden relative">
                  <div
                    className="h-full bg-gradient-to-r from-indigo-500 to-purple-600 rounded-full transition-all duration-500 flex items-center justify-end pr-3"
                    style={{ width: `${stats.goalProgress}%` }}
                  >
                    {stats.goalProgress > 10 && (
                      <span className="text-xs font-bold text-white">{Math.round(stats.goalProgress)}%</span>
                    )}
                  </div>
                </div>
                <div className="flex justify-between text-sm text-slate-600">
                  <span>{stats.totalPagesRead.toLocaleString()} pages read</span>
                  <span>{yearlyGoal.toLocaleString()} pages goal</span>
                </div>
                <div className="text-xs text-slate-400">
                  {stats.goalProgress >= 100 ? (
                    <span className="text-emerald-600 font-medium">🎉 Goal completed! Amazing work!</span>
                  ) : (
                    <span>{(yearlyGoal - stats.totalPagesRead).toLocaleString()} pages remaining</span>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Book Shelf Tab */}
        {activeTab === 'shelf' && (
          <div className="space-y-6">
            {/* Search and Add Book Section */}
            <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200">
              <div className="flex items-center gap-3 mb-4">
                <h2 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                  <BookMarked className="w-6 h-6 text-indigo-600" />
                  My Library
                </h2>
                <button
                  onClick={() => setShowAddModal(true)}
                  className="ml-auto flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                >
                  <Plus className="w-4 h-4" />
                  Add Book
                </button>
              </div>
              
              {/* Search Bar */}
              <div className="relative mb-6">
                <div className="flex items-center gap-2 bg-slate-100 rounded-xl px-4 py-3">
                  <Search className="w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    placeholder="Search for books to add (e.g., 'The Great Gatsby', 'Dune')..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      searchBooks(e.target.value);
                    }}
                    className="flex-1 bg-transparent outline-none text-slate-700 placeholder-slate-400"
                  />
                  {isSearching && <Loader2 className="w-5 h-5 text-indigo-600 animate-spin" />}
                </div>
                
                {/* Search Results Dropdown */}
                {searchResults.length > 0 && (
                  <div className="absolute z-10 w-full mt-2 bg-white rounded-xl shadow-xl border border-slate-200 max-h-96 overflow-y-auto">
                    {searchResults.map((result) => (
                      <div
                        key={result.id}
                        className="flex items-center gap-3 p-3 hover:bg-slate-50 cursor-pointer border-b border-slate-100 last:border-0"
                        onClick={() => {
                          setSelectedBook(result);
                          setShowAddModal(true);
                        }}
                      >
                        {result.thumbnail ? (
                          <img src={result.thumbnail} alt={result.title} className="w-12 h-16 object-cover rounded shadow-sm" />
                        ) : (
                          <div className="w-12 h-16 bg-gradient-to-br from-slate-200 to-slate-300 rounded flex items-center justify-center">
                            <Book className="w-6 h-6 text-slate-400" />
                          </div>
                        )}
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-slate-800 truncate">{result.title}</p>
                          <p className="text-sm text-slate-500 truncate">{result.author}</p>
                          <p className="text-xs text-slate-400 flex items-center gap-2 mt-1">
                            {result.pages ? <span>{result.pages} pages</span> : <span>Unknown pages</span>}
                            {result.year && <span>• {result.year}</span>}
                          </p>
                        </div>
                        <div className="text-xs px-2 py-1 bg-indigo-100 text-indigo-600 rounded-full font-medium">Add</div>
                      </div>
                    ))}
                  </div>
                )}
                
                {searchQuery && !isSearching && searchResults.length === 0 && (
                  <div className="absolute z-10 w-full mt-2 bg-white rounded-xl shadow-xl border border-slate-200 p-4 text-center text-slate-500">
                    No books found. Try a different search term.
                  </div>
                )}
              </div>
              
              {renderBookShelf()}
            </div>
          </div>
        )}

        {/* Statistics Tab */}
        {activeTab === 'stats' && (
          <div className="space-y-6">
            {/* Detailed Stats */}
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl p-6 text-white">
                <h3 className="text-sm font-medium opacity-80">Total Books</h3>
                <p className="text-4xl font-bold mt-2">{books.length}</p>
                <div className="mt-4 text-sm opacity-80">
                  <p>Completed: {stats.completedBooks}</p>
                  <p>Reading: {stats.currentlyReading}</p>
                  <p>To Read: {stats.toRead}</p>
                </div>
              </div>

              <div className="bg-gradient-to-br from-emerald-500 to-teal-600 rounded-2xl p-6 text-white">
                <h3 className="text-sm font-medium opacity-80">Average Pages/Book</h3>
                <p className="text-4xl font-bold mt-2">
                  {Math.round(stats.totalPages / books.length)}
                </p>
                <div className="mt-4 text-sm opacity-80">
                  <p>Longest: 1007 pages</p>
                  <p>Shortest: 208 pages</p>
                </div>
              </div>

              <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl p-6 text-white">
                <h3 className="text-sm font-medium opacity-80">Reading Speed</h3>
                <p className="text-4xl font-bold mt-2">
                  {Math.round(stats.totalPagesRead / 335)} 
                  <span className="text-lg font-normal opacity-80"> pages/day</span>
                </p>
                <div className="mt-4 text-sm opacity-80">
                  <p>Based on 335 reading days</p>
                  <p>Est. completion: ~{Math.round((yearlyGoal - stats.totalPagesRead) / 55)} days</p>
                </div>
              </div>
            </div>

            {/* Detailed Genre Chart */}
            <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-4">Genre Distribution</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.genreChartData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                    <XAxis dataKey="name" />
                    <YAxis />
                    <Tooltip content={<CustomTooltip />} />
                    <Bar dataKey="value">
                      {stats.genreChartData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Reading Calendar Heatmap-like view */}
            <div className="bg-white rounded-2xl p-6 shadow-md border border-slate-200">
              <h3 className="text-lg font-bold text-slate-800 mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5 text-indigo-600" />
                Reading Activity (2024)
              </h3>
              <div className="grid grid-cols-12 gap-1">
                {['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'].map((month, idx) => {
                  const monthLogs = logs.filter(log => log.date.startsWith(`2024-${String(idx + 1).padStart(2, '0')}`));
                  const total = monthLogs.reduce((sum, log) => sum + log.pages, 0);
                  const intensity = total > 1000 ? 'bg-indigo-600' : 
                                   total > 500 ? 'bg-indigo-500' : 
                                   total > 200 ? 'bg-indigo-400' : 
                                   total > 0 ? 'bg-indigo-300' : 'bg-slate-100';
                  return (
                    <div key={month} className="text-center">
                      <div className={`h-16 rounded-lg ${intensity} flex items-center justify-center text-white text-xs font-bold`}>
                        {total > 0 ? total : ''}
                      </div>
                      <div className="text-xs text-slate-500 mt-1">{month}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Add Book Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-slate-200 flex items-center justify-between">
              <h3 className="text-xl font-bold text-slate-800 flex items-center gap-2">
                <Plus className="w-5 h-5 text-indigo-600" />
                Add Book to Library
              </h3>
              <button onClick={closeAddModal} className="p-2 hover:bg-slate-100 rounded-lg transition-colors">
                <X className="w-5 h-5 text-slate-500" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              {selectedBook ? (
                <>
                  {/* Selected Book Preview */}
                  <div className="flex gap-4 p-4 bg-slate-50 rounded-xl">
                    {selectedBook.thumbnail ? (
                      <img src={selectedBook.thumbnail} alt={selectedBook.title} className="w-20 h-28 object-cover rounded-lg shadow-md" />
                    ) : (
                      <div className="w-20 h-28 bg-gradient-to-br from-slate-200 to-slate-300 rounded-lg flex items-center justify-center">
                        <Book className="w-8 h-8 text-slate-400" />
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="font-bold text-slate-800">{selectedBook.title}</p>
                      <p className="text-sm text-slate-500 flex items-center gap-1">
                        <User className="w-3 h-3" />
                        {selectedBook.author}
                      </p>
                      <p className="text-sm text-slate-400 mt-1">
                        {selectedBook.pages ? `${selectedBook.pages} pages` : 'Unknown page count'}
                      </p>
                    </div>
                  </div>

                  {/* Book Details Form */}
                  <div className="space-y-4">
                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Genre</label>
                      <select
                        value={newBookData.genre}
                        onChange={(e) => setNewBookData({ ...newBookData, genre: e.target.value })}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        {GENRES.map(genre => (
                          <option key={genre} value={genre}>{genre}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-1">Pages</label>
                      <input
                        type="number"
                        value={newBookData.pages || selectedBook.pages || 0}
                        onChange={(e) => setNewBookData({ ...newBookData, pages: Number(e.target.value) })}
                        className="w-full px-3 py-2 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>

                    <div>
                      <label className="block text-sm font-medium text-slate-700 mb-2">Status</label>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { value: 'to-read' as const, label: 'To Read', color: 'bg-amber-100 text-amber-700 hover:bg-amber-200' },
                          { value: 'reading' as const, label: 'Reading', color: 'bg-indigo-100 text-indigo-700 hover:bg-indigo-200' },
                          { value: 'completed' as const, label: 'Completed', color: 'bg-emerald-100 text-emerald-700 hover:bg-emerald-200' },
                        ].map((status) => (
                          <button
                            key={status.value}
                            onClick={() => setNewBookData({ ...newBookData, status: status.value })}
                            className={`px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                              newBookData.status === status.value ? status.color + ' ring-2 ring-offset-1 ring-slate-300' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                            }`}
                          >
                            {status.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={closeAddModal}
                      className="flex-1 px-4 py-2 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors font-medium"
                    >
                      Cancel
                    </button>
                    <button
                      onClick={addBook}
                      className="flex-1 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium flex items-center justify-center gap-2"
                    >
                      <Plus className="w-4 h-4" />
                      Add to Library
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center py-8">
                  <div className="bg-slate-100 rounded-full p-4 inline-block mb-4">
                    <Search className="w-8 h-8 text-slate-400" />
                  </div>
                  <p className="text-slate-600">Search for a book above to add it to your library</p>
                  <p className="text-sm text-slate-400 mt-2">Try searching for popular titles like "Dune" or "The Great Gatsby"</p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-slate-200 mt-12 bg-white/50">
        <div className="max-w-7xl mx-auto px-4 py-6 text-center text-sm text-slate-500">
          <p>Reading Tracker © 2024 • Keep turning pages! 📚</p>
        </div>
      </footer>
    </div>
  );
}