interface ComingSoonPageProps {
  isDarkMode: boolean;
}

const ComingSoonPage: React.FC<ComingSoonPageProps> = ({ isDarkMode }) => {
  return (
    <div className={`
      min-h-screen flex items-center justify-center px-4
      ${isDarkMode 
        ? 'bg-transparent' 
        : 'bg-gradient-to-br from-blue-50 via-white to-purple-50 text-gray-900'
      }
      transition-all duration-500
    `}>
      <div className="text-center max-w-2xl">
        <div className="relative mb-12">
          <div className={`
            w-24 h-24 mx-auto rounded-full blur-xl opacity-70
            ${isDarkMode 
              ? 'bg-purple-500 animate-pulse' 
              : 'bg-blue-400 animate-pulse'
            }
          `}></div>
          <div className={`
            absolute inset-0 w-20 h-20 mx-auto mt-2 rounded-full border-2
            ${isDarkMode 
              ? 'border-purple-400' 
              : 'border-blue-400'
            }
            animate-spin-slow
          `}></div>
        </div>

        {/* Main Content */}
        <h1 className="
          text-5xl md:text-7xl lg:text-8xl font-bold mb-6 
          bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent
          animate-gradient-x
        ">
          Coming Soon
        </h1>
        
        <div className="relative inline-block mb-8">
          <p className="
            text-xl md:text-2xl opacity-90 font-light
            transform hover:scale-105 transition-transform duration-300
          ">
            We're working on something amazing!
          </p>
          <div className={`
            absolute -bottom-2 left-1/4 w-1/2 h-0.5 rounded-full
            ${isDarkMode 
              ? 'bg-gradient-to-r from-transparent via-purple-400 to-transparent' 
              : 'bg-gradient-to-r from-transparent via-blue-400 to-transparent'
            }
            animate-pulse
          `}></div>
        </div>

        {/* Progress Indicator */}
        <div className="mt-12">
          <div className={`
            w-48 h-1 mx-auto rounded-full
            ${isDarkMode ? 'bg-gray-700' : 'bg-gray-200'}
          `}>
            <div className={`
              h-full rounded-full
              ${isDarkMode 
                ? 'bg-gradient-to-r from-purple-400 to-pink-400' 
                : 'bg-gradient-to-r from-blue-400 to-purple-400'
              }
              animate-progress
            `}></div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ComingSoonPage;