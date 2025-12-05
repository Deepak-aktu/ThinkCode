import React from 'react';
import { useSpring, animated } from 'react-spring';
import { useInView } from 'react-intersection-observer';
import { NavLink } from 'react-router';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

const HomePage = () => {
  // --- Hero Section Animations ---
  const heroTextProps = useSpring({
    from: { opacity: 0, transform: 'translateY(40px)' },
    to: { opacity: 1, transform: 'translateY(0px)' },
    config: { mass: 1, tension: 120, friction: 14 },
    delay: 200,
  });

  const companyNames = [
  "Apple", "Google", "Amazon", "Microsoft", "Meta", "Tesla", "Spotify", "Netflix"
];

  const heroButtonsProps = useSpring({
    from: { opacity: 0, transform: 'translateY(20px)' },
    to: { opacity: 1, transform: 'translateY(0px)' },
    config: { mass: 1, tension: 120, friction: 14 },
    delay: 500,
  });

  // --- Section 2: Core Offerings Animations ---
  const [refOfferings, inViewOfferings] = useInView({
    triggerOnce: true,
    threshold: 0.2,
  });

  const offeringCardAnimation = (delay) => useSpring({
    opacity: inViewOfferings ? 1 : 0,
    transform: inViewOfferings ? 'translateY(0px)' : 'translateY(50px)',
    config: { mass: 1, tension: 180, friction: 20 },
    delay: delay,
  });

  // --- Section 3: New Features Showcase ---
  const [refNewFeatures, inViewNewFeatures] = useInView({
    triggerOnce: true,
    threshold: 0.2,
  });

  const newFeatureAnimation = (delay) => useSpring({
    opacity: inViewNewFeatures ? 1 : 0,
    transform: inViewNewFeatures ? 'translateY(0px)' : 'translateY(50px)',
    config: { mass: 1, tension: 180, friction: 20 },
    delay: delay,
  });

  // --- Section 4: Difficulty Showcase Animations ---
  const [refDifficulty, inViewDifficulty] = useInView({
    triggerOnce: true,
    threshold: 0.2,
  });

  const difficultyCardAnimation = (delay) => useSpring({
    opacity: inViewDifficulty ? 1 : 0,
    transform: inViewDifficulty ? 'translateY(0px)' : 'translateY(50px)',
    config: { mass: 1, tension: 180, friction: 20 },
    delay: delay,
  });

  // --- Section 5: Final CTA Animations ---
  const [refCta, inViewCta] = useInView({
    triggerOnce: true,
    threshold: 0.3,
  });

  const ctaProps = useSpring({
    opacity: inViewCta ? 1 : 0,
    transform: inViewCta ? 'scale(1)' : 'scale(0.95)',
    config: { mass: 1, tension: 150, friction: 18 },
    delay: 100,
  });

  return (
    <div>
      <Navbar />
      <div className="min-h-screen bg-base-200 text-base-content antialiased font-sans overflow-hidden">
        
        {/* Hero Section */}
        <section className="relative h-[calc(100vh-4rem)] md:h-[calc(100vh-5rem)] flex items-center justify-center text-center overflow-hidden py-16">
          <div className="absolute inset-0 z-0 opacity-10" style={{
            backgroundImage: "url(\"data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%239C92AC' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zm0-30V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E\")",
            backgroundSize: '300px 300px',
            animation: 'pan-bg 40s linear infinite',
          }}></div>
          
          <div className="absolute inset-0 bg-linear-to-br from-base-300/50 to-primary/30 z-0"></div>
          
          <div className="relative z-10 px-6 max-w-5xl mx-auto">
            <animated.h1 style={heroTextProps} className="text-5xl lg:text-7xl font-extrabold leading-tight mb-4 text-transparent bg-clip-text bg-linear-to-r from-primary to-secondary drop-shadow-lg">
              {/* Master the Code. <br className="hidden md:block" /> Master Your Future. */}
              {/* Code. Visualize. Conquer. */}
              {/* Where Coders Evolve into Developers. */}
              Think. Code. Conquer.
            </animated.h1>
            <animated.p style={heroTextProps} className="text-xl lg:text-2xl text-base-content/80 mb-10 max-w-3xl mx-auto">
           Visualize algorithms, crack interviews with AI guidance, and solve real-world problems—all in one place built to make you unstoppable.
            </animated.p>
            <animated.div style={heroButtonsProps} className="flex flex-col sm:flex-row justify-center gap-5">
                <button className="group btn bg-gray-900 text-white border-gray-900 hover:bg-gray-800 hover:border-gray-800 shadow-sm transform hover:scale-[1.02] active:scale-100 transition-all duration-200 font-medium px-8 py-3 rounded-lg min-h-12">
        <span className="flex items-center gap-2">
          <NavLink to={`/problems`}>Explore Problems</NavLink>
          <svg className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7l5 5m0 0l-5 5m5-5H6" />
          </svg>
        </span>
      </button>

      <button className="group btn bg-transparent text-gray-700 border-gray-300 hover:border-gray-400 hover:bg-gray-50/50 shadow-sm transform hover:scale-[1.02] active:scale-100 transition-all duration-200 font-normal px-8 py-3 rounded-lg min-h-12">
        <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-success opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-success"></span>
              </span>
        <span className="flex items-center gap-2">
          
           <NavLink to={`/interviews`}> AI Interview Prep</NavLink>
         
          <svg className="w-4 h-4 group-hover:scale-110 transition-transform duration-200" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
          </svg>
        </span>
      </button>
      
    </animated.div>

    {/* Professional metrics */}
    <animated.div 
      style={heroButtonsProps}
      className="flex flex-wrap justify-center gap-6 mt-12 pt-8 border-t border-gray-200/60"
    >
      <div className="text-center">
        <div className="text-sm text-gray-500 font-medium">Problems</div>
        <div className="text-lg text-gray-900 font-light">20+</div>
      </div>
      <div className="text-center">
        <div className="text-sm text-gray-500 font-medium">Companies</div>
        <div className="text-lg text-gray-900 font-light">10+</div>
      </div>
      <div className="text-center">
        <div className="text-sm text-gray-500 font-medium">Success Rate</div>
        <div className="text-lg text-gray-900 font-light">94%</div>
      </div>
    </animated.div>
        
          </div>
        </section>

        <section className="overflow-hidden whitespace-nowrap py-8 md:py-12 px-4 md:px-16 bg-base-100 dark:bg-base-200 text-center relative">


  {/* Gradient edges - responsive sizes */}
  <div className="absolute left-0 top-0 bottom-0 w-8 md:w-16 lg:w-24 bg-linear-to-r from-gray-50 to-transparent dark:from-base-200 z-10"></div>
  <div className="absolute right-0 top-0 bottom-0 w-8 md:w-16 lg:w-24 bg-linear-to-l from-gray-50 to-transparent dark:from-base-200 z-10"></div>

  {/* Responsive heading */}
  <h2 className="font-sans text-lg md:text-xl lg:text-2xl font-semibold text-gray-600 dark:text-base-content/70 mb-6 md:mb-8 tracking-wider uppercase">
    Trusted By Industry Leaders
  </h2>
  
  {/* Marquee container with responsive spacing and animation */}
  <div 
    className="inline-flex items-center space-x-12 md:space-x-16 lg:space-x-20"
    style={{ animation: 'scroll-left 40s linear infinite' }}
  >
    {companyNames.map((name, index) => (
      <span
        key={`original-${index}`}
        className="font-sans text-xl md:text-2xl lg:text-3xl font-light text-gray-400 dark:text-base-content/50 hover:text-gray-600 dark:hover:text-base-content/80 transition-all duration-500 hover:scale-110"
      >
        {name}
      </span>
    ))}
    {companyNames.map((name, index) => (
      <span
        key={`duplicate-${index}`}
        className="font-sans text-xl md:text-2xl lg:text-3xl font-light text-gray-400 dark:text-base-content/50 hover:text-gray-600 dark:hover:text-base-content/80 transition-all duration-500 hover:scale-110"
      >
        {name}
      </span>
    ))}
  </div>
</section>

        {/* Core Offerings Section */}
        <section ref={refOfferings} className="py-24 md:py-32 bg-base-100 text-center relative overflow-hidden">
          <div className="absolute inset-0 z-0 opacity-10" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='40' height='40' viewBox='0 0 40 40' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='%23ffffff' fill-opacity='0.1' fill-rule='evenodd'%3E%3Cpath d='M0 40L40 0H20L0 20V40zm20 0L40 20V0H20l-20 20h20z'/%3E%3C/g%3E%3C/svg%3E")`,
            backgroundSize: '200px 200px'
          }}></div>
          
          <div className="container mx-auto px-6 relative z-10">
            <h2 className="text-4xl lg:text-5xl font-extrabold mb-4 text-base-content">Your Comprehensive Toolkit for Growth.</h2>
            <p className="text-xl text-base-content/70 mb-16 max-w-3xl mx-auto">
              ThinkCode equips you with everything needed to transform your coding aspirations into achievements.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {/* Card 1: Problem Library */}
              <animated.div 
                style={offeringCardAnimation(0)} 
                className="bg-base-200 rounded-xl p-6 border border-base-300 shadow-sm hover:shadow-md transition-all duration-300 group hover:-translate-y-1"
              >
                <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-primary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2"></path>
                    <rect x="8" y="2" width="8" height="4" rx="1" ry="1"></rect>
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-3 text-base-content">Vast Problem Library</h3>
                <p className="text-base-content/70 text-sm leading-relaxed">
                  Dive into curated problems, from fundamentals to advanced puzzles. Filter by topic, company, or difficulty.
                </p>
              </animated.div>

              {/* Card 2: Adaptive Learning */}
              <animated.div 
                style={offeringCardAnimation(150)} 
                className="bg-base-200 rounded-xl p-6 border border-base-300 shadow-sm hover:shadow-md transition-all duration-300 group hover:-translate-y-1"
              >
                <div className="w-12 h-12 bg-secondary/10 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-secondary" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline>
                  </svg>
                </div>
                
              <h3 className="text-xl font-semibold mb-3 text-base-content">Company-wise Problems</h3>
<p className="text-base-content/70 text-sm leading-relaxed">
  Practice coding questions asked by top tech companies like Google, Amazon, Microsoft, Meta, and Apple.
</p>

              </animated.div>

              {/* Card 3: Interactive Editor */}
              <animated.div 
                style={offeringCardAnimation(300)} 
                className="bg-base-200 rounded-xl p-6 border border-base-300 shadow-sm hover:shadow-md transition-all duration-300 group hover:-translate-y-1"
              >
                <div className="w-12 h-12 bg-accent/10 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-accent" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <polyline points="4 17 10 11 4 5"></polyline>
                    <line x1="12" y1="19" x2="20" y2="19"></line>
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-3 text-base-content">Code Editor</h3>
                <p className="text-base-content/70 text-sm leading-relaxed">
                  Practice in our browser-based IDE with syntax highlighting, auto-completion, and instant feedback.
                </p>
              </animated.div>

              {/* Card 4: Competitive Arenas */}
              <animated.div 
                style={offeringCardAnimation(450)} 
                className="bg-base-200 rounded-xl p-6 border border-base-300 shadow-sm hover:shadow-md transition-all duration-300 group hover:-translate-y-1"
              >
                <div className="w-12 h-12 bg-info/10 rounded-lg flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-info" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6"></path>
                    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18"></path>
                    <path d="M4 22h16"></path>
                    <path d="M10 10l-2 2l2 2"></path>
                    <path d="M14 10l2 2l-2 2"></path>
                    <path d="M16 16v3a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2v-3"></path>
                    <path d="M12 15v5"></path>
                  </svg>
                </div>
                <h3 className="text-xl font-semibold mb-3 text-base-content">Competitive Arena</h3>
                <p className="text-base-content/70 text-sm leading-relaxed">
                  Test skills in real-time contests, climb leaderboards, and earn exclusive badges and recognition.
                </p>
              </animated.div>
            </div>
          </div>
        </section>

        {/* New Features Section - AI Mock Interview & DSA Visualizer */}
        <section ref={refNewFeatures} className="py-24 md:py-32 bg-base-300 text-center relative overflow-hidden">
          <div className="absolute inset-0 z-0 opacity-10" style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23000000' fill-opacity='0.1'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
            backgroundSize: '300px 300px'
          }}></div>
          
          <div className="container mx-auto px-6 relative z-10">
            <h2 className="text-4xl lg:text-5xl font-extrabold mb-4 text-base-content">Innovative Learning Tools</h2>
            <p className="text-xl text-base-content/70 mb-16 max-w-3xl mx-auto">
              Experience cutting-edge features designed to accelerate your learning and interview preparation.
            </p>
            
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 max-w-6xl mx-auto">
              {/* AI Mock Interview Card */}
              <animated.div 
                style={newFeatureAnimation(0)} 
                className="card bg-base-200 shadow-xl p-8 rounded-xl transform hover:-translate-y-2 hover:shadow-primary/30 transition duration-300 ease-in-out group border border-base-300 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-linear-to-br from-base-200 via-base-200 to-primary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="w-20 h-20 bg-linear-to-r from-primary to-secondary rounded-full flex items-center justify-center mx-auto mb-6 text-primary-content text-3xl group-hover:scale-110 transition-transform duration-300 ease-in-out">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"></path>
                      <circle cx="9" cy="7" r="4"></circle>
                      <path d="M23 21v-2a4 4 0 0 0-3-3.87"></path>
                      <path d="M16 3.13a4 4 0 0 1 0 7.75"></path>
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-base-content">AI Mock Interviews</h3>
                  <p className="text-base-content/80 mb-6 leading-relaxed">
                    Practice with our intelligent AI interviewer that adapts to your skill level. Get real-time feedback on your problem-solving approach, communication skills.
                  </p>
                  <ul className="text-base-content/70 mb-6 text-left space-y-2">
                    <li className="flex items-center">
                      <svg className="w-5 h-5 text-success mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Realistic technical questions
                    </li>
                    <li className="flex items-center">
                      <svg className="w-5 h-5 text-success mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Personalized feedback
                    </li>
                    <li className="flex items-center">
                      <svg className="w-5 h-5 text-success mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Company-specific scenarios
                    </li>
                  </ul>
                  <button className="btn btn-primary font-semibold px-8 py-3 rounded-full transform hover:scale-105 transition duration-300 ease-in-out">
                    <NavLink to={`interviews`}>Try AI Interview</NavLink>
                  </button>
                </div>
              </animated.div>

              {/* DSA Visualizer Card */}
              <animated.div 
                style={newFeatureAnimation(150)} 
                className="card bg-base-200 shadow-xl p-8 rounded-xl transform hover:-translate-y-2 hover:shadow-secondary/30 transition duration-300 ease-in-out group border border-base-300 relative overflow-hidden"
              >
                <div className="absolute inset-0 bg-linear-to-br from-base-200 via-base-200 to-secondary/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="w-20 h-20 bg-linear-to-r from-secondary to-accent rounded-full flex items-center justify-center mx-auto mb-6 text-secondary-content text-3xl group-hover:scale-110 transition-transform duration-300 ease-in-out">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-10 w-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <polygon points="12 2 22 8.5 22 15.5 12 22 2 15.5 2 8.5 12 2"></polygon>
                      <line x1="12" y1="22" x2="12" y2="15.5"></line>
                      <polyline points="22 8.5 12 15.5 2 8.5"></polyline>
                      <polyline points="2 15.5 12 8.5 22 15.5"></polyline>
                      <line x1="12" y1="15.5" x2="12" y2="8.5"></line>
                    </svg>
                  </div>
                  <h3 className="text-2xl font-bold mb-4 text-base-content">DSA Visualizer</h3>
                  <p className="text-base-content/80 mb-6 leading-relaxed">
                    Watch algorithms and data structures come to life with our interactive visualizer. Understand complex concepts through step-by-step animations and real-time code execution.
                  </p>
                  <ul className="text-base-content/70 mb-6 text-left space-y-2">
                    <li className="flex items-center">
                      <svg className="w-5 h-5 text-success mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Interactive algorithm animations
                    </li>
                    <li className="flex items-center">
                      <svg className="w-5 h-5 text-success mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Step-by-step execution
                    </li>
                    <li className="flex items-center">
                      <svg className="w-5 h-5 text-success mr-2" fill="currentColor" viewBox="0 0 20 20">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Multiple data structures
                    </li>
                  </ul>
                  <button className="btn btn-secondary font-semibold px-8 py-3 rounded-full transform hover:scale-105 transition duration-300 ease-in-out">
                    <NavLink to={`/visualizer`}>Explore Visualizer</NavLink>
                  </button>
                </div>
              </animated.div>
            </div>
          </div>
        </section>

        {/* Difficulty Showcase Section */}
        <section ref={refDifficulty} className="py-24 md:py-32 bg-base-100 text-center relative overflow-hidden">
          <div className="container mx-auto px-6 relative z-10">
            <h2 className="text-4xl lg:text-5xl font-extrabold mb-4 text-base-content">Forge Your Path. Master Every Level.</h2>
            <p className="text-xl text-base-content/70 mb-16 max-w-3xl mx-auto">
              From your first lines of code to advanced algorithmic challenges, ThinkCode supports your journey at every step.
            </p>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
              {/* Easy Peasy Card */}
              <animated.div style={difficultyCardAnimation(0)} className="card bg-base-200 shadow-lg p-6 rounded-xl transform hover:-translate-y-1 hover:shadow-success/20 transition duration-300 ease-in-out group border border-base-300 relative overflow-hidden">
                <div className="absolute inset-0 bg-linear-to-br from-base-200 via-base-200 to-success/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="w-14 h-14 bg-success rounded-full flex items-center justify-center mx-auto mb-4 text-success-content text-2xl group-hover:scale-105 transition-transform duration-300 ease-in-out">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path>
                      <polyline points="22 4 12 14.01 9 11.01"></polyline>
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-base-content">Novice Navigator</h3>
                  <p className="text-base-content/80 mb-4 text-sm leading-relaxed">Perfect for beginners to grasp foundational concepts, master basic syntax, and build confidence. Includes interactive tutorials.</p>
                  <button className="btn btn-success btn-sm font-medium px-6 py-2 rounded-full transform hover:scale-105 transition duration-300 ease-in-out">
                    <NavLink to={`/problems`}>Start Easy</NavLink>
                  </button>
                </div>
              </animated.div>

              {/* Medium Gains Card */}
              <animated.div style={difficultyCardAnimation(150)} className="card bg-base-200 shadow-lg p-6 rounded-xl transform hover:-translate-y-1 hover:shadow-warning/20 transition duration-300 ease-in-out group border border-base-300 relative overflow-hidden">
                <div className="absolute inset-0 bg-linear-to-br from-base-200 via-base-200 to-warning/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="w-14 h-14 bg-warning rounded-full flex items-center justify-center mx-auto mb-4 text-warning-content text-2xl group-hover:scale-105 transition-transform duration-300 ease-in-out">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M12 2L2 7l10 5l10-5l-10-5z"></path>
                      <path d="M2 17l10 5l10-5"></path>
                      <path d="M2 12l10 5l10-5"></path>
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-base-content">Skill Sculptor</h3>
                  <p className="text-base-content/80 mb-4 text-sm leading-relaxed">Sharpen your problem-solving skills with medium-difficulty problems covering data structures, algorithms.</p>
                  <button className="btn btn-warning btn-sm font-medium px-6 py-2 rounded-full transform hover:scale-105 transition duration-300 ease-in-out">
                    <NavLink to={`/problems`}>Boost Skills</NavLink>
                  </button>
                </div>
              </animated.div>

              {/* Hardcore Mode Card */}
              <animated.div style={difficultyCardAnimation(300)} className="card bg-base-200 shadow-lg p-6 rounded-xl transform hover:-translate-y-1 hover:shadow-error/20 transition duration-300 ease-in-out group border border-base-300 relative overflow-hidden">
                <div className="absolute inset-0 bg-linear-to-br from-base-200 via-base-200 to-error/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                <div className="relative z-10">
                  <div className="w-14 h-14 bg-error rounded-full flex items-center justify-center mx-auto mb-4 text-error-content text-2xl group-hover:scale-105 transition-transform duration-300 ease-in-out">
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"></path>
                      <polyline points="14 2 14 8 20 8"></polyline>
                      <line x1="16" y1="13" x2="8" y2="13"></line>
                      <line x1="16" y1="17" x2="8" y2="17"></line>
                      <line x1="10" y1="9" x2="8" y2="9"></line>
                    </svg>
                  </div>
                  <h3 className="text-xl font-bold mb-2 text-base-content">Master Mindset</h3>
                  <p className="text-base-content/80 mb-4 text-sm leading-relaxed">Tackle advanced challenges designed to push your limits, prepare for technical interviews, and innovate complex solutions.</p>
                  <button className="btn btn-error btn-sm font-medium px-6 py-2 rounded-full transform hover:scale-105 transition duration-300 ease-in-out">
                    <NavLink to={`/problems`}>Conquer Hard</NavLink>
                  </button>
                </div>
              </animated.div>
            </div>
          </div>
        </section>
        
        

        {/* Final Call to Action Section */}
        <section ref={refCta} className="py-24 md:py-32 bg-base-300 text-center relative overflow-hidden">
          <div className="container mx-auto px-6 relative z-10">
            <animated.div style={ctaProps} className="max-w-4xl mx-auto">
              <h2 className="text-4xl lg:text-6xl font-extrabold mb-6 text-transparent bg-clip-text bg-linear-to-r from-info to-primary leading-tight drop-shadow-lg">
                Ready to Transform Your Coding Journey?
              </h2>
              <p className="text-xl text-base-content/70 mb-10 max-w-2xl mx-auto">
                Join the ThinkCode  today and start building the future.
              </p>
             
            </animated.div>
          </div>
        </section>
      </div>
      <Footer />
    </div>
  );
};

export default HomePage;





