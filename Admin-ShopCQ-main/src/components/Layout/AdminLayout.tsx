

// import React, { useState } from 'react';
// import { Sidebar } from './Sidebar';
// import { Header } from './Header';

// interface AdminLayoutProps {
//   children: React.ReactNode;
// }

// export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
//   const [sidebarOpen, setSidebarOpen] = useState(false);
//   const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

//   return (
//     <div className="min-h-screen flex bg-gradient-to-br from-gray-50 to-gray-100 relative">

//       {/* Sidebar ABOVE the header (higher z-index) */}
//       <div className="z-50">
//         <Sidebar
//           sidebarOpen={sidebarOpen}
//           setSidebarOpen={setSidebarOpen}
//           collapsed={sidebarCollapsed}
//           setCollapsed={setSidebarCollapsed}
//         />
//       </div>

//       {/* Header BELOW sidebar */}
//       <div className="fixed top-0 left-0 w-full z-40">
//         <Header
//           setSidebarOpen={setSidebarOpen}
//           sidebarCollapsed={sidebarCollapsed}
//         />
//       </div>

//       {/* Main Content */}
//       <div className={`flex flex-col flex-1 transition-all duration-300 pt-16 ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'}`}>
//         <main className="flex-1 overflow-y-auto p-4 lg:p-6">
//           <div className="max-w-7xl mx-auto">
//             <div className="animate-fadeIn">
//               {children}
//             </div>
//           </div>
//         </main>
//       </div>

//       {/* Mobile overlay */}
//       {sidebarOpen && (
//         <div
//           className="fixed inset-0 bg-black bg-opacity-50 z-[60] lg:hidden"
//           onClick={() => setSidebarOpen(false)}
//         />
//       )}
//     </div>
//   );
// };
import React, { useState } from 'react';
import { Sidebar } from './Sidebar';
import { Header } from './Header';

interface AdminLayoutProps {
  children: React.ReactNode;
}

export const AdminLayout: React.FC<AdminLayoutProps> = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  return (
    <div className="min-h-screen w-full bg-gradient-to-br from-gray-50 to-gray-100 relative overflow-hidden">

      {/* Sidebar (on top layer) */}
      <div className="fixed top-0 left-0 z-50">
        <Sidebar
          sidebarOpen={sidebarOpen}
          setSidebarOpen={setSidebarOpen}
          collapsed={sidebarCollapsed}
          setCollapsed={setSidebarCollapsed}
        />
      </div>

      {/* Header (fixed and stretched full width) */}
      <div className="fixed top-0 left-0 w-full z-40">
        <Header
          setSidebarOpen={setSidebarOpen}
          sidebarCollapsed={sidebarCollapsed}
        />
      </div>

      {/* Main content area - no scrolling, fully visible */}
      <div
        className={`
          pt-16
          transition-all duration-300
          ${sidebarCollapsed ? 'lg:ml-20' : 'lg:ml-64'}
        `}
      >
        <main className="p-4 lg:p-6">
          <div className="max-w-7xl mx-auto">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile dark background overlay when sidebar opens */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 z-[60] lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};
