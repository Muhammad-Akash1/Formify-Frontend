import React from 'react'
import Header from '../components/Header/Header.jsx'
import SelectExerciseCont from '../components/SelectExerciseCont.jsx'
import WebcamFeed from '../components/WebcamFeed.jsx'
import Container from '../components/Container.jsx'
import FeedbackCont from '../components/FeedbackCont.jsx'
import RepCount from '../components/RepCount.jsx'
import Footer from '../components/Footer/Footer.jsx'

function LandingPage() {
  return (
    <>
      <Container>
        <SelectExerciseCont />
        <WebcamFeed />
      <RepCount />
      <FeedbackCont />
      </Container>
    </>
  )
}

export default LandingPage
