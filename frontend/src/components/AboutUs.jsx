
import React from 'react';
import useInView from '../hooks/useInView'; 
import Navbar from './Navbar';
import Footer from './Footer';
function AboutUs() {
  const [missionRef, missionInView] = useInView({ threshold: 0.1 });
  const [storyRef, storyInView] = useInView({ threshold: 0.1 });

  // Function to split text into words for individual animation
  const animateWords = (text) => {
    return text.split(' ').map((word, index) => (
      <span
        key={index}
        className={`inline-block opacity-0 animate-fadeIn`}
        style={{ animationDelay: `${index * 50}ms`, animationFillMode: 'forwards' }}
      >
        {word}&nbsp; {/* Add non-breaking space */}
      </span>
    ));
  };

  const missionText = "At ThinkCode, we believe in empowering developers worldwide. Our mission is to provide an accessible and engaging platform for mastering coding skills, acing interviews, and solving real-world problems through innovative tools like DSA visualizers and AI interview features. We are dedicated to building a community where every coder can thrive.";
  const storyText = "Born from a passion for simplifying the complex world of data structures and algorithms, ThinkCode was founded in 2025. Our journey began with a simple idea: to create a single, intuitive platform where aspiring and experienced developers alike could hone their skills, visualize abstract concepts, and confidently prepare for technical interviews. We're committed to continuous innovation, guided by the feedback and needs of our growing global community.";


  return (
    <div>
        <Navbar></Navbar>
    <div className="container mx-auto px-4 py-16 bg-base-100 text-base-content min-h-[calc(100vh-var(--navbar-height)-var(--footer-height))] flex flex-col justify-center">
      {/* Our Mission Section */}
      <section ref={missionRef} className={`text-center mb-20 max-w-4xl mx-auto opacity-0 ${missionInView ? 'animate-fadeInUp' : ''}`}>
        <h1 className="text-5xl font-extrabold mb-8">
          <span className="text-primary dark:text-primary-focus">Our</span> Mission
        </h1>
        <p className="text-lg leading-relaxed text-base-content/80">
          {missionInView ? animateWords(missionText) : <span className="opacity-0">{missionText}</span>}
        </p>
      </section>

      {/* Our Story Section */}
      <section ref={storyRef} className={`text-center max-w-4xl mx-auto opacity-0 ${storyInView ? 'animate-fadeInUp animation-delay-400' : ''}`}>
        <h2 className="text-4xl font-bold mb-8">
          <span className="text-primary dark:text-primary-focus">Our</span> Story
        </h2>
        <p className="text-lg leading-relaxed text-base-content/80">
          {storyInView ? animateWords(storyText) : <span className="opacity-0">{storyText}</span>}
        </p>
      </section>
    </div>
    <Footer></Footer>
    </div>
  );
}

export default AboutUs;