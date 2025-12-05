import { useEffect, useState, useMemo } from 'react';
import { NavLink } from 'react-router-dom'; 
import { useDispatch, useSelector } from 'react-redux';
import axiosClient from '../utils/axiosClient';
import { logoutUser } from '../authSlice';
import Navbar from '../components/Navbar';
import LoadingSpinner from '../components/common/LoadingSpinner';
import Badge from '../components/common/Badge'; 
import { FiSearch, FiCheckCircle, FiRefreshCcw, FiGrid, FiList } from 'react-icons/fi'; 
import Footer from '../components/Footer';
import AnimatedCodingJourney from './AnimatedCodingJourney';

function Problems() {
  const dispatch = useDispatch();
  const { user } = useSelector((state) => state.auth);
  const [problems, setProblems] = useState([]);
  const [solvedProblems, setSolvedProblems] = useState([]);
  const [allTags, setAllTags] = useState([]); 
  const [allCompanies, setAllCompanies] = useState([]); 
  const [loadingProblems, setLoadingProblems] = useState(true);
  const [loadingSolved, setLoadingSolved] = useState(false);
  const [viewMode, setViewMode] = useState('table'); 

  // --- INFINITE SCROLL STATE ---
  const [displayLimit, setDisplayLimit] = useState(10); // Start with 10 items
  // -----------------------------

  const [filters, setFilters] = useState({
    difficulty: 'all',
    tag: 'all',
    status: 'all',
    company: 'all',
    search: ''
  });

  const [activeTagFilters, setActiveTagFilters] = useState(['All Tags']);

  useEffect(() => {
    const fetchProblems = async () => {
      setLoadingProblems(true);
      try {
        const { data } = await axiosClient.get('/problem/getAllProblem');
        setProblems(data);

        const extractedCompanies = data.flatMap(problem => problem.companies || []);
        const uniqueCompanies = [...new Set(extractedCompanies)].sort();
        setAllCompanies(uniqueCompanies);

        const extractedTags = data.flatMap(problem => problem.tags || []);
        const uniqueTags = [...new Set(extractedTags)].sort();
        setAllTags(uniqueTags);

      } catch (error) {
        console.error('Error fetching problems:', error);
      } finally {
        setLoadingProblems(false);
      }
    };

    const fetchSolvedProblems = async () => {
      if (!user) {
        setSolvedProblems([]); 
        return;
      }
      setLoadingSolved(true);
      try {
        const { data } = await axiosClient.get('/problem/problemSolvedByUser');
        setSolvedProblems(data);
      } catch (error) {
        console.error('Error fetching solved problems:', error);
      } finally {
        setLoadingSolved(false);
      }
    };

    fetchProblems();
    fetchSolvedProblems();
  }, [user]);

  // --- INFINITE SCROLL LOGIC ---
  
  // 1. Event Listener for Scrolling
  useEffect(() => {
    const handleScroll = () => {
      // Check if user has scrolled near the bottom of the page
      if (
        window.innerHeight + document.documentElement.scrollTop + 50 >= // +50px buffer
        document.documentElement.scrollHeight
      ) {
        setDisplayLimit((prev) => prev + 10); // Load next 10
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 2. Reset limit when filters change so user sees top results first
  useEffect(() => {
    setDisplayLimit(10);
  }, [filters, activeTagFilters]);

  // -----------------------------

  const conqueredChallenges = solvedProblems.length;

  const handleLogout = () => {
    dispatch(logoutUser());
    setSolvedProblems([]);
  };

  const handleFilterChange = (e) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleTagButtonClick = (tag) => {
    if (tag === 'All Tags') {
      setActiveTagFilters(['All Tags']);
      setFilters(prev => ({ ...prev, tag: 'all' }));
    } else {
      setActiveTagFilters([tag]); 
      setFilters(prev => ({ ...prev, tag: tag }));
    }
  };

  const clearFilters = () => {
    setFilters({
      difficulty: 'all',
      tag: 'all',
      status: 'all',
      company: 'all',
      search: ''
    });
    setActiveTagFilters(['All Tags']);
  };

  const getDifficultyColor = (difficulty) => {
    switch(difficulty?.toLowerCase()) {
      case 'easy': return 'text-green-600';
      case 'medium': return 'text-yellow-600';
      case 'hard': return 'text-red-600';
      default: return 'text-gray-600';
    }
  };

  const filteredProblems = useMemo(() => {
    return problems.filter(problem => {
      const difficultyMatch = filters.difficulty === 'all' || problem.difficulty?.toLowerCase() === filters.difficulty;
      const tagMatch = filters.tag === 'all' || (problem.tags && problem.tags.includes(filters.tag));
      const companyMatch = filters.company === 'all' || (problem.companies && problem.companies.includes(filters.company));
      const statusMatch = filters.status === 'all' ||
        (filters.status === 'solved' && solvedProblems.some(sp => sp._id === problem._id)) ||
        (filters.status === 'unsolved' && !solvedProblems.some(sp => sp._id === problem._id));

      const searchMatch = filters.search === '' ||
        problem.title?.toLowerCase().includes(filters.search.toLowerCase()) ||
        problem.tags?.some(tag => tag.toLowerCase().includes(filters.search.toLowerCase())) ||
        problem.companies?.some(company => company.toLowerCase().includes(filters.search.toLowerCase()));

      return difficultyMatch && tagMatch && companyMatch && statusMatch && searchMatch;
    });
  }, [problems, filters, solvedProblems]);

  // --- SLICE DATA FOR VIEW ---
  const visibleProblems = filteredProblems.slice(0, displayLimit);
  // ---------------------------

  return (
    <div className="min-h-screen bg-base-200 text-base-content font-sans text-base sm:text-lg">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">

        {/* Your Coding Journey Header */}
        <AnimatedCodingJourney conqueredChallenges={conqueredChallenges} />
       
        {/* Filter & Sort Section */}
        <div className="bg-base-100 shadow-xl rounded-box p-4 sm:p-6 mb-6 sm:mb-8 border border-base-300">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-4 sm:gap-0 mb-4 sm:mb-6 border-b pb-4 border-base-300">
            <h2 className="text-xl sm:text-2xl md:text-3xl font-bold text-base-content">
              Filter & Sort <span className="text-base-content/60 text-base sm:text-lg md:text-xl">({filteredProblems.length})</span>
            </h2>
            <div className="flex gap-2 self-end sm:self-auto">
              <button className="btn btn-ghost btn-circle btn-sm sm:btn-md" onClick={clearFilters} title="Clear Filters">
                <FiRefreshCcw className="h-4 w-4 sm:h-5 sm:w-5" />
              </button>
              <div className="btn-group">
                <button
                  className={`btn btn-sm sm:btn-md ${viewMode === 'table' ? 'btn-active btn-primary' : 'btn-ghost'}`}
                  onClick={() => setViewMode('table')}
                  title="Table View"
                >
                  <FiList className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
                <button
                  className={`btn btn-sm sm:btn-md ${viewMode === 'grid' ? 'btn-active btn-primary' : 'btn-ghost'}`}
                  onClick={() => setViewMode('grid')}
                  title="Grid View"
                >
                  <FiGrid className="h-4 w-4 sm:h-5 sm:w-5" />
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xs:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-6 mb-4 sm:mb-6">
            {/* Search Input */}
            <label className="form-control w-full col-span-full xs:col-span-2 md:col-span-1">
              <div className="label py-1 sm:py-2">
                <span className="label-text text-base-content/80 font-medium text-sm sm:text-base md:text-lg">Search</span>
              </div>
              <label className="input input-bordered flex items-center gap-2 input-sm sm:input-md md:input-lg">
                <FiSearch className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5 opacity-70" />
                <input
                  type="text"
                  className="grow text-sm sm:text-base md:text-lg"
                  placeholder="Search by title..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                />
              </label>
            </label>

            {/* Difficulty Filter */}
            <label className="form-control w-full">
              <div className="label py-1 sm:py-2">
                <span className="label-text text-base-content/80 font-medium text-sm sm:text-base md:text-lg">Difficulty</span>
              </div>
              <select
                name="difficulty"
                className="select select-bordered select-sm sm:select-md md:select-lg text-sm sm:text-base md:text-lg"
                onChange={handleFilterChange}
              >
                <option value="all" className="text-sm sm:text-base md:text-lg">All Difficulties ({problems.length})</option>
                <option value="easy" className="text-sm sm:text-base md:text-lg">Easy</option>
                <option value="medium" className="text-sm sm:text-base md:text-lg">Medium</option>
                <option value="hard" className="text-sm sm:text-base md:text-lg">Hard</option>
              </select>
            </label>

            {/* Status Filter */}
            {user && (
              <label className="form-control w-full">
                <div className="label py-1 sm:py-2">
                  <span className="label-text text-base-content/80 font-medium text-sm sm:text-base md:text-lg">Status</span>
                </div>
                <select
                  name="status"
                  className="select select-bordered select-sm sm:select-md md:select-lg text-sm sm:text-base md:text-lg"
                  value={filters.status}
                  onChange={handleFilterChange}
                  disabled={loadingSolved}
                >
                  <option value="all" className="text-sm sm:text-base md:text-lg">All Statuses ({problems.length})</option>
                  <option value="solved" className="text-sm sm:text-base md:text-lg">Solved</option>
                  <option value="unsolved" className="text-sm sm:text-base md:text-lg">Unsolved</option>
                </select>
              </label>
            )}

            {/* Company Filter */}
            {allCompanies.length > 0 && (
              <label className="form-control w-full">
                <div className="label py-1 sm:py-2">
                  <span className="label-text text-base-content/80 font-medium text-sm sm:text-base md:text-lg">Company</span>
                </div>
                <select
                  name="company"
                  className="select select-bordered select-sm sm:select-md md:select-lg text-sm sm:text-base md:text-lg"
                  value={filters.company}
                  onChange={handleFilterChange}
                >
                  <option value="all" className="text-sm sm:text-base md:text-lg">All Companies</option>
                  {allCompanies.map(company => (
                    <option key={company} value={company} className="text-sm sm:text-base md:text-lg">{company}</option>
                  ))}
                </select>
              </label>
            )}
          </div>

          {/* Tags Button Group */}
          <div className="mb-4">
            <div className="label py-1 sm:py-2">
              <span className="label-text text-base-content/80 font-medium text-sm sm:text-base md:text-lg">Topic</span>
            </div>
            <div className="flex flex-wrap gap-1 sm:gap-2">
              <button
                className={`btn btn-xs sm:btn-sm md:btn-lg rounded-full ${
                  activeTagFilters.includes('All Tags') ? 'btn-primary' : 'btn-outline'
                } text-xs sm:text-sm md:text-lg`}
                onClick={() => handleTagButtonClick('All Tags')}
              >
                All Tags ({allTags.length})
              </button>

              {allTags.slice(0, 5).map((tag) => (
                <button
                  key={tag}
                  className={`btn btn-xs sm:btn-sm md:btn-lg rounded-full ${
                    activeTagFilters.includes(tag) ? 'btn-primary' : 'btn-outline'
                  } text-xs sm:text-sm md:text-lg`}
                  onClick={() => handleTagButtonClick(tag)}
                >
                  {tag}
                  <span className="badge badge-xs sm:badge-sm md:badge-lg badge-ghost ml-1 text-xs sm:text-sm md:text-lg rounded-full">
                    {problems.filter((p) => p.tags?.includes(tag)).length}
                  </span>
                </button>
              ))}

              {allTags.length > 5 && (
                <div className="dropdown dropdown-end">
                  <div tabIndex={0} role="button" className="btn btn-xs sm:btn-sm md:btn-lg btn-outline rounded-full text-xs sm:text-sm md:text-lg">
                    More Tags
                  </div>
                  <ul tabIndex={0} className="dropdown-content z-1 menu p-2 shadow bg-base-100 rounded-box w-52 max-h-60 overflow-y-auto text-sm sm:text-base md:text-lg">
                    {allTags.slice(5).map((tag) => (
                      <li key={tag}>
                        <a
                          className={`${
                            activeTagFilters.includes(tag) ? 'active bg-primary text-white rounded-full' : 'rounded-full'
                          } text-sm sm:text-base md:text-lg`}
                          onClick={() => handleTagButtonClick(tag)}
                        >
                          {tag}
                          <span className="badge badge-ghost ml-1 text-xs sm:text-sm md:text-lg rounded-full">
                            {problems.filter((p) => p.tags?.includes(tag)).length}
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Problems List/Table */}
        {loadingProblems ? (
          <LoadingSpinner message="Fetching problems..." />
        ) : filteredProblems.length === 0 ? (
          <div className="text-center py-8 sm:py-10 text-lg sm:text-xl md:text-2xl text-base-content/70 px-4">
            No problems match your current filters. Try adjusting them!
          </div>
        ) : (
          <div className="overflow-x-auto bg-base-100 shadow-xl rounded-box border border-base-300">
            {viewMode === 'table' ? (
              <table className="table table-auto w-full text-sm sm:text-base md:text-lg">
                <thead>
                  <tr className="border-b border-base-300">
                    <th className="text-base-content/80 font-semibold text-sm sm:text-base md:text-lg px-2 sm:px-4 py-2 sm:py-3 w-12 sm:w-16">STATUS</th>
                    <th className="text-base-content/80 font-semibold text-sm sm:text-base md:text-lg px-2 sm:px-4 py-2 sm:py-3 w-10 sm:w-12">NO.</th>
                    <th className="text-base-content/80 font-semibold text-sm sm:text-base md:text-lg px-2 sm:px-4 py-2 sm:py-3">TITLE</th>
                    <th className="text-base-content/80 font-semibold text-sm sm:text-base md:text-lg px-2 sm:px-4 py-2 sm:py-3 w-20 sm:w-28 md:w-32">DIFFICULTY</th>
                    <th className="text-base-content/80 font-semibold text-sm sm:text-base md:text-lg px-2 sm:px-4 py-2 sm:py-3">TOPICS</th>
                  </tr>
                </thead>
                {/* 
                   IMPORTANT: We map over 'visibleProblems' (which contains 10, 20, 30 items...) 
                   instead of 'filteredProblems' (which contains all items).
                */}
                <tbody>
                  {visibleProblems.map((problem, index) => (
                    <tr key={problem._id} className="hover:bg-base-200 transition-colors text-sm sm:text-base md:text-lg">
                      <td className="px-2 sm:px-4 py-3 sm:py-4">
                        {solvedProblems.some(sp => sp._id === problem._id) ? (
                          <FiCheckCircle className="text-success h-4 w-4 sm:h-5 sm:w-5 md:h-6 md:w-6" title="Solved" />
                        ) : (
                          <span className="block w-3 h-3 sm:w-4 sm:h-4 rounded-full bg-base-content/30 mx-auto" title="Unsolved"></span>
                        )}
                      </td>
                      <td className="font-mono text-base-content/70 px-2 sm:px-4 py-3 sm:py-4 text-sm sm:text-base md:text-lg">{index + 1}.</td>
                      <td className="font-semibold px-2 sm:px-4 py-3 sm:py-4 text-sm sm:text-base md:text-lg">
                        <NavLink to={`/problem/${problem._id}`} className="hover:text-primary transition-colors">
                          {problem.title}
                        </NavLink>
                      </td>
                      <td className="px-2 sm:px-4 py-3 sm:py-4">
                        <div className={`font-semibold text-xs sm:text-sm md:text-lg px-2 py-1 sm:px-3 sm:py-2 ${getDifficultyColor(problem.difficulty)}`}>
                           {problem.difficulty?.charAt(0)?.toUpperCase() + problem.difficulty?.slice(1)}
                        </div>
                      </td>
                      <td className="px-2 sm:px-4 py-3 sm:py-4">
                        <div className="flex flex-wrap gap-1">
                          {problem.tags && problem.tags.slice(0, 2).map(tag => (
                            <Badge key={tag} type="outline" className="text-xs sm:text-sm md:text-lg px-1 py-0.5 sm:px-2 sm:py-1 md:px-3 md:py-2 cursor-pointer hover:bg-base-200 transition-colors"
                                   onClick={() => handleTagButtonClick(tag)}>
                              {tag}
                            </Badge>
                          ))}
                          {problem.tags && problem.tags.length > 2 && (
                            <div className="dropdown dropdown-hover dropdown-top">
                              <div tabIndex={0} role="button" className="badge badge-outline badge-ghost text-xs sm:text-sm md:text-lg px-1 py-0.5 sm:px-2 sm:py-1 md:px-3 md:py-2 cursor-pointer hover:bg-base-200 transition-colors">
                                +{problem.tags.length - 2} more
                              </div>
                              <ul tabIndex={0} className="dropdown-content z-1 menu p-2 shadow bg-base-100 rounded-box w-52 text-sm sm:text-base md:text-lg">
                                {problem.tags.slice(2).map(tag => (
                                  <li key={tag}><a onClick={() => handleTagButtonClick(tag)} className="text-sm sm:text-base md:text-lg">{tag}</a></li>
                                ))}
                              </ul>
                            </div>
                          )}
                          {problem.companies && problem.companies.length > 0 && problem.tags.length === 0 && (
                            <Badge type="primary" className="badge-outline text-xs sm:text-sm md:text-lg px-1 py-0.5 sm:px-2 sm:py-1 md:px-3 md:py-2 cursor-pointer hover:bg-base-200 transition-colors"
                                   onClick={() => setFilters(prev => ({ ...prev, company: problem.companies[0] }))}>
                              {problem.companies[0]}
                            </Badge>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              // Grid View
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 p-4 sm:p-6">
                {/* Mapped over visibleProblems */}
                {visibleProblems.map(problem => (
                  <div
                    key={problem._id}
                    className="card bg-base-100 shadow-lg hover:shadow-xl sm:hover:shadow-2xl transition-all duration-300 transform hover:-translate-y-0.5 sm:hover:-translate-y-1 border border-base-300"
                  >
                    <div className="card-body p-4 sm:p-6">
                      <div className="flex items-center justify-between mb-3 sm:mb-4">
                        <h2 className="card-title text-lg sm:text-xl md:text-2xl font-bold">
                          <NavLink to={`/problem/${problem._id}`} className="hover:text-primary transition-colors">
                            {problem.title}
                          </NavLink>
                        </h2>
                        {solvedProblems.some(sp => sp._id === problem._id) && (
                          <Badge type="success" className="gap-1 px-2 py-1 sm:px-3 sm:py-1.5 md:px-4 md:py-2 text-xs sm:text-sm md:text-lg font-semibold">
                            <FiCheckCircle className="h-3 w-3 sm:h-4 sm:w-4 md:h-5 md:w-5" />
                            Solved
                          </Badge>
                        )}
                      </div>

                      <div className="flex flex-wrap gap-1 sm:gap-2 mb-3 sm:mb-4">
                       <div className={`font-semibold text-xs sm:text-sm md:text-lg px-2 py-1 sm:px-3 sm:py-1.5 md:px-4 md:py-2 ${getDifficultyColor(problem.difficulty)}`}>
                         {problem.difficulty?.charAt(0)?.toUpperCase() + problem.difficulty?.slice(1)}
                       </div>
                        {problem.tags && problem.tags.map(tag => (
                          <Badge key={tag} type="outline" className="text-xs sm:text-sm md:text-lg px-1 py-0.5 sm:px-2 sm:py-1 md:px-3 md:py-2 cursor-pointer hover:bg-base-200 transition-colors"
                                 onClick={() => handleTagButtonClick(tag)}>
                            {tag}
                          </Badge>
                        ))}
                      </div>

                      {problem.companies && problem.companies.length > 0 && (
                        <div className="mt-2 sm:mt-3 flex flex-wrap gap-1 sm:gap-2">
                          <span className="text-xs sm:text-sm md:text-lg font-semibold text-base-content/70">Companies:</span>
                          {problem.companies.map(company => (
                            <Badge key={company} type="primary" className="badge-outline text-xs sm:text-sm md:text-lg px-1 py-0.5 sm:px-2 sm:py-1 md:px-3 md:py-2 cursor-pointer hover:bg-base-200 transition-colors"
                                   onClick={() => setFilters(prev => ({ ...prev, company: company }))}>
                              {company}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
            
            {/* Loading Indicator at bottom (optional) */}
            {visibleProblems.length < filteredProblems.length && (
               <div className="flex justify-center p-4">
                 <span className="loading loading-dots loading-lg text-primary"></span>
               </div>
            )}
            
          </div>
        )}
      </div>
      <Footer></Footer>
    </div>
  );
}

export default Problems;