import React, { useState, useEffect } from 'react';

const AnimatedCodingJourney = ({ conqueredChallenges }) => {
  const messages = [
    "Your Coding Journey",
    "Unlock New Challenges",
    "Master Algorithms",
    "Become a Coding Hero!"
  ];
  const [currentMessageIndex, setCurrentMessageIndex] = useState(0);
  const [displayedText, setDisplayedText] = useState("");
  const [isDeleting, setIsDeleting] = useState(false);
  const [typingSpeed, setTypingSpeed] = useState(100); // Speed for typing characters
  const [deletingSpeed, setDeletingSpeed] = useState(50); // Speed for deleting characters
  const [pauseBetweenMessages, setPauseBetweenMessages] = useState(1500); // Pause after typing a message

  useEffect(() => {
    let timer;
    const currentMessage = messages[currentMessageIndex];

    if (isDeleting) {
      // Deleting text
      timer = setTimeout(() => {
        setDisplayedText(prev => prev.slice(0, prev.length - 1));
      }, deletingSpeed);
    } else {
      // Typing text
      timer = setTimeout(() => {
        setDisplayedText(prev => currentMessage.slice(0, prev.length + 1));
      }, typingSpeed);
    }

    // Logic for when a message is fully typed or deleted
    if (!isDeleting && displayedText === currentMessage) {
      // Pause after typing, then start deleting
      timer = setTimeout(() => {
        setIsDeleting(true);
      }, pauseBetweenMessages);
    } else if (isDeleting && displayedText === "") {
      // Finished deleting, move to the next message
      setIsDeleting(false);
      setCurrentMessageIndex(prev => (prev + 1) % messages.length);
    }

    return () => clearTimeout(timer);
  }, [displayedText, isDeleting, currentMessageIndex, messages, typingSpeed, deletingSpeed, pauseBetweenMessages]);

  return (
  <div className="mb-6 sm:mb-8 text-left">
  <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-extrabold text-primary mb-2 sm:mb-3 md:mb-4">
    {displayedText}
    <span className="animate-pulse">|</span> {/* Simple blinking cursor */}
  </h1>
  <p className="text-base sm:text-lg md:text-xl text-base-content/80">
    You've conquered <span className="font-semibold text-accent">{conqueredChallenges} challenges</span>. Keep the momentum!
  </p>
</div>

  );
};

export default AnimatedCodingJourney;