import React from "react"; 
import { toast, Toaster } from 'react-hot-toast'; 

function Solutions({ problem }) {

  const handleCopyCode = async (codeToCopy, index) => {
    if (codeToCopy) {
      try {
        await navigator.clipboard.writeText(codeToCopy);
        toast.success(`Solution ${index + 1} copied to clipboard!`);
      } catch (err) {
        console.error('Failed to copy code: ', err);
        toast.error('Failed to copy code.');
      }
    } else {
        toast.error('No code available to copy.');
    }
  };

  return (
    <div>
      <h2 className="text-xl font-bold mb-4">Solutions</h2>
      <div className="space-y-6">
        {problem?.referenceSolution?.length > 0 ? (
          problem.referenceSolution.map((solution, index) => (
            <div key={index} className="border border-base-300 rounded-lg">
              <div className="bg-base-200 px-4 py-2 rounded-t-lg" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}> {/* Added minimal inline style for button alignment */}
                <h3 className="font-semibold">
                  {problem?.title} - {solution?.language}
                </h3>
                {/* Copy Button */}
                <button
                  className="btn btn-sm btn-outline" // Using existing btn-sm btn-outline for minimal styling
                  onClick={() => handleCopyCode(solution?.completeCode, index)}
                  aria-label={`Copy solution ${index + 1} code`}
                >
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 5H6a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2v-1M8 5a2 2 0 002 2h2a2 2 0 002-2M8 5a2 2 0 012-2h2a2 2 0 012 2m0 0h2a2 2 0 012 2v3m-4 4v7m-4-7V7m0 7h-4" /></svg>
                  Copy
                </button>
              </div>
              <div className="p-4">
                <pre className="bg-base-300 p-4 rounded text-sm overflow-x-auto">
                  <code>{solution?.completeCode}</code>
                </pre>
              </div>
            </div>
          ))
        ) : (
          <p className="text-gray-500">
            Solutions will be available after you solve the problem.
          </p>
        )}
      </div>
      <Toaster /> {/* Toaster for this component */}
    </div>
  );
}

export default Solutions;