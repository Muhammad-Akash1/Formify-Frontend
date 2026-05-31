import React from "react";
import { useSelector } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import LogoutBtn from "./LogoutBtn.jsx";

function Header() {
  const authStatus = useSelector((state) => state.auth.status);
  const navigate = useNavigate();

  const navItems = [
    {
      name: "Home",
      slug: "/",
      active: true,
    },
    {
      name: "Workout-Plans",
      slug: "/plans",
      active: true,
    },
    {
      name: "History",
      slug: "/history",
      active: true,
    },
    {
      name: "Login",
      slug: "/login",
      active: !authStatus,
    }
  ];

  return (
    <header className="border-b border-emerald-900/30 bg-slate-950/80 backdrop-blur-md sticky top-0 z-50">
      <div className="container mx-auto px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <div className="w-10 h-10 bg-linear-to-br from-emerald-400 to-teal-500 rounded-lg flex items-center justify-center">
              <span className="text-2xl">💪</span>
            </div>
            <h1 className="text-3xl font-black bg-linear-to-r from-emerald-400 to-teal-300 bg-clip-text text-transparent tracking-tight">
              FORMIFY
            </h1>
          </div>

          <nav className="hidden md:flex items-center space-x-8">
            <ul className="flex ml-auto">
              {navItems.map((item) =>
                item.active ? (
                  <li
                    key={item.name}
                    className="text-slate-300 hover:text-emerald-400 font-semibold transition-colors"
                  >
                    {item.name === "Login" ? (
                      <button className="px-6 py-2 mx-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-lg font-bold transition-all" onClick={() => navigate(item.slug)}>
                        {item.name}
                      </button>
                    ) : (
                      <button className="inline-block px-6 py-2 duration-200 text-slate-300 hover:text-emerald-400 font-semibold transition-colors" onClick={() => navigate(item.slug)}>
                        {item.name}
                      </button>
                    )}
                    {/* <button  className='inline-block px-6 py-2 duration-200 hover:bg-blue-100 rounded-full'>{item.name}</button> */}
                  </li>
                ) : null,
              )}
              {authStatus && (
                <li>
                  <LogoutBtn />
                </li>
              )}
            </ul>
            {/* <a href="#dashboard" className="text-slate-300 hover:text-emerald-400 font-semibold transition-colors">
                Dashboard
              </a>
              <a href="#plans" className="text-slate-300 hover:text-emerald-400 font-semibold transition-colors">
                Workout Plans
              </a>
              <a href="#history" className="text-slate-300 hover:text-emerald-400 font-semibold transition-colors">
                History
              </a> */}
            {/* {user ? (
                <button
                  onClick={() => setUser(null)}
                  className="px-6 py-2 bg-slate-800 hover:bg-slate-700 text-emerald-400 rounded-lg font-bold transition-all"
                >
                  Logout
                </button>
              ) : (
                <button
                  onClick={() => setUser({ name: 'Demo User' })}
                  className="px-6 py-2 bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-slate-950 rounded-lg font-bold transition-all shadow-lg shadow-emerald-500/30"
                >
                  Sign In
                </button>
              )} */}
          </nav>
        </div>
      </div>
    </header>
  );
}

export default Header;

// onClick={() => navigate(item.slug)}
