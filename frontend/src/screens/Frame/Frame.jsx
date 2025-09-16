
import React, { useState, useEffect } from "react";
import { GroundwaterStatusSection } from "./sections/GroundwaterStatusSection/GroundwaterStatusSection";

// Screen size breakpoints
export const BREAKPOINTS = {
  xs: 0,      // Extra small devices (portrait phones, less than 576px)
  sm: 576,    // Small devices (landscape phones, 576px and up)
  md: 768,    // Medium devices (tablets, 768px and up)
  lg: 992,    // Large devices (desktops, 992px and up)
  xl: 1200,   // Extra large devices (large desktops, 1200px and up)
  xxl: 1400   // Extra extra large devices (larger desktops, 1400px and up)
};

export const Frame = () => {
  const [screenSize, setScreenSize] = useState({
    width: 0,
    height: 0,
    isMobile: false,
    isTablet: false,
    isDesktop: false,
    isLargeDesktop: false
  });
  const [isMounted, setIsMounted] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  useEffect(() => {
    // Set initial state only on client side
    const updateScreenSize = () => {
      const width = window.innerWidth;
      const height = window.innerHeight;
      
      setScreenSize({
        width,
        height,
        isMobile: width < BREAKPOINTS.md,
        isTablet: width >= BREAKPOINTS.md && width < BREAKPOINTS.lg,
        isDesktop: width >= BREAKPOINTS.lg && width < BREAKPOINTS.xl,
        isLargeDesktop: width >= BREAKPOINTS.xl
      });
    };

    // Initial update
    updateScreenSize();
    setIsMounted(true);

    // Debounce resize handler
    let resizeTimer;
    const handleResize = () => {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(updateScreenSize, 100);
    };

    // Add event listeners
    window.addEventListener('resize', handleResize, { passive: true });
    
    // Handle orientation changes for mobile devices
    window.addEventListener('orientationchange', updateScreenSize);
    
    // Cleanup
    return () => {
      clearTimeout(resizeTimer);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('orientationchange', updateScreenSize);
    };
  }, []);

  // Handle sidebar toggle
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  // Don't render anything on the server or before client-side hydration is complete
  if (!isMounted) {
    return (
      <div className="flex h-screen w-full bg-gray-100">
        <div className="m-auto text-gray-500">Loading...</div>
      </div>
    );
  }

  // Determine layout classes based on screen size
  const getLayoutClasses = () => {
    if (screenSize.isMobile) return "flex-col";
    if (screenSize.isTablet) return "flex-row";
    return "flex-row";
  };

  // Determine main content classes
  const getContentClasses = () => {
    if (screenSize.isMobile) return "w-full";
    if (screenSize.isTablet) return "w-full";
    return "w-full";
  };

  return (
    <div 
      className={`flex h-[100dvh] w-full bg-gray-100 overflow-hidden ${getLayoutClasses()}`}
      style={{
        '--safe-area-inset-bottom': 'env(safe-area-inset-bottom, 0px)',
        '--safe-area-inset-top': 'env(safe-area-inset-top, 0px)',
      }}
    >
      <div className={`flex-1 flex flex-col min-w-0 ${getContentClasses()}`}>
        <GroundwaterStatusSection 
          isMobile={screenSize.isMobile} 
          isSidebarOpen={isSidebarOpen}
          onToggleSidebar={toggleSidebar}
        />
      </div>
      
      {/* Add any additional layout components here */}
      
      {/* Safe area for mobile devices with notches/homescreen indicators */}
      <style jsx global>{`
        @supports (padding: max(0px)) {
          .safe-area-inset-bottom {
            padding-bottom: max(12px, env(safe-area-inset-bottom));
          }
          .safe-area-inset-top {
            padding-top: max(12px, env(safe-area-inset-top));
          }
        }
        
        /* Prevent zoom on mobile devices when focusing inputs */
        @media screen and (max-width: ${BREAKPOINTS.md}px) {
          input, select, textarea {
            font-size: 16px !important;
          }
        }
      `}</style>
    </div>
  );
};