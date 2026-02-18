import React, { useState, useEffect } from 'react'
import { useDispatch } from "react-redux"
import { login, logout } from "./store/authSlice.js";
import './App.css'
import Header from './components/Header/Header.jsx';
import Footer from './components/Footer/Footer.jsx';
import Main from './components/Main.jsx';
import SelectExerciseCont from './components/SelectExerciseCont.jsx';
import WebcamFeed from './components/WebcamFeed.jsx';
import Container from './components/Container.jsx';
import FeedbackCont from './components/FeedbackCont.jsx';
import RepCount from './components/RepCount.jsx';
import Register from './components/Register.jsx';
import Login from './components/Login.jsx';

function App() {
  const [loading, setLoading] = useState(true);
  const dispatch = useDispatch();

  // useEffect(() => {
  //   async function fetchData() {
  //     const api = await fetch("http://localhost:8000/api/v1/users/get-current-user");
  //     console.log(api);
  //   }
  //   fetchData();
  // }, []);



  return (
    <>
    <Header />
    {/* <Main /> */}
    {/* <SelectExerciseCont />
    <WebcamFeed /> */}
    {/* <Container>
      <SelectExerciseCont />
      <WebcamFeed />
    </Container>
    <RepCount />
    <FeedbackCont />
    <Footer /> */}
    {/* <Register /> */}
    <Login />

    </>
  )
}

export default App


// Can make leftComp and rightComp in place of Main and WebcamFeed. It will be better.