
import React from "react";
import { GroundwaterStatusSection } from "./sections/GroundwaterStatusSection/GroundwaterStatusSection";


export const Frame = () => {
  return (
    <div className="flex h-screen w-full bg-gray-100 overflow-hidden">
      {/* Info Section - Fixed width, no scrolling */}
      {/* <div className="w-80 flex-shrink-0 h-full">
        <InfoSection />
      </div> */}
      
      {/* Groundwater Section - Takes remaining space with proper scrolling */}
      <div className="flex-1 flex flex-col min-w-0">
        <GroundwaterStatusSection />
      </div>
    </div>
  );
};