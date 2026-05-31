import React, { useState, useEffect } from 'react'
import { useDispatch } from "react-redux"
import { login, logout } from "./store/authSlice.js";
import './App.css'
import Header from './components/Header/Header.jsx';
import Footer from './components/Footer/Footer.jsx';
import SelectExerciseCont from './components/SelectExerciseCont.jsx';
import WebcamFeed from './components/WebcamFeed.jsx';
import Container from './components/Container.jsx';
import FeedbackCont from './components/FeedbackCont.jsx';
import RepCount from './components/RepCount.jsx';
import Register from './components/Register.jsx';
import Login from './components/Login.jsx';
import LandingPage from './pages/LandingPage.jsx';
import { Outlet } from 'react-router-dom';

function App() {
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();
  return (
    <>
    <Header />
    <main>
      <Outlet />
      </main>
    <Footer />
    </>
  )
}

export default App