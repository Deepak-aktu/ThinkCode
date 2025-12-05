import React from 'react';
import { Link } from 'react-router-dom'; 
import Navbar from './Navbar'; 
import Footer from './Footer'; 
import { 
  CubeTransparentIcon, 
  BeakerIcon, 
  ArrowLeftIcon 
} from '@heroicons/react/24/outline';
import { SparklesIcon } from '@heroicons/react/24/solid';

const DSAVisualizer = () => {
  return (
    <div className="min-h-screen flex flex-col bg-base-200/50 font-sans selection:bg-primary/20">
      {/* 1. Navbar included to maintain layout consistency */}
      <Navbar />

      {/* 2. Main Content Area - Centered */}
      <main className="grow flex items-center justify-center px-4 sm:px-6 lg:px-8 py-12 relative overflow-hidden">
        
        {/* Decorative Background Elements (Blobs) */}
        <div className="absolute top-1/4 left-1/4 w-72 h-72 bg-primary/20 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob"></div>
        <div className="absolute top-1/3 right-1/4 w-72 h-72 bg-secondary/20 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-blob animation-delay-2000"></div>

        <div className="max-w-md w-full relative z-10 text-center">
          
          {/* Card Container */}
          <div className="bg-base-100 border border-base-300 rounded-2xl shadow-xl p-8 transform transition-all hover:scale-[1.01]">
            
            {/* Icon Animation */}
            <div className="relative mx-auto w-24 h-24 mb-6">
              <div className="absolute inset-0 bg-primary/10 rounded-full animate-ping opacity-75"></div>
              <div className="relative bg-base-100 rounded-full p-4 border-2 border-primary/20 flex items-center justify-center h-full w-full">
                <CubeTransparentIcon className="w-12 h-12 text-primary animate-pulse" />
              </div>
              <div className="absolute -top-1 -right-1">
                <SparklesIcon className="w-8 h-8 text-warning animate-bounce" />
              </div>
            </div>

            {/* Title & Tag */}
            <div className="space-y-2 mb-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium bg-linear-to-r from-primary/10 to-secondary/10 text-primary border border-primary/20">
                <BeakerIcon className="w-3 h-3" />
                In Development
              </span>
              <h1 className="text-3xl font-extrabold text-base-content tracking-tight">
                DSA Visualizer
              </h1>
            </div>

            {/* Description */}
            <p className="text-base-content/60 mb-8 leading-relaxed">
              We are building an interactive engine to help you visualize algorithms in real-time. 
              <br className="hidden sm:block" />
             comming soon
            </p>

            {/* Progress Bar (Fake Loading) */}
            <div className="w-full bg-base-200 rounded-full h-2.5 mb-8 overflow-hidden">
              <div 
                className="bg-linear-to-r from-primary to-secondary h-2.5 rounded-full w-[75%] animate-pulse"
                style={{ width: '85%' }}
              ></div>
            </div>

            {/* Actions */}
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
           
              <Link 
                to="/problems" 
                className="btn btn-outline border-base-300 text-base-content hover:bg-base-200 hover:border-base-content/20 btn-sm sm:btn-md"
              >
                <ArrowLeftIcon className="w-4 h-4 mr-2" />
                Solve Problems
              </Link>
            </div>

          </div>
          
         
        </div>
      </main>

      {/* 3. Footer included */}
      <Footer />
    </div>
  );
};

export default DSAVisualizer;