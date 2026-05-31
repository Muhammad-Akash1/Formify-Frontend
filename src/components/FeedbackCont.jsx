import React, { useEffect } from 'react'
import { useSelector } from 'react-redux'

// 1. Create a new utterance object with your text
// const msg = new SpeechSynthesisUtterance("Hello, welcome to my website!");

// 2. Tell the browser to speak it
// window.speechSynthesis.speak(msg);
const feedbackMsg = new SpeechSynthesisUtterance();

function FeedbackCont() {
  const feedback = useSelector((state) => state.feedback.feedback);
  useEffect(() => {
    if(feedback){
      window.speechSynthesis.cancel();
      feedbackMsg.text = feedback;
      // Optional: You can customize the voice, pitch, and rate here
      feedbackMsg.rate = 1.7;
      // feedbackMsg.pitch = 1;
      window.speechSynthesis.speak(feedbackMsg);
    }
    // console.log("Feedback:", feedback);
  },[feedback]);
  return (
    <div className="bg-slate-900/60 backdrop-blur-sm rounded-2xl border border-emerald-900/30 p-6 mt-2.5 min-w-sm ">
              <h3 className="text-lg font-bold text-emerald-400 mb-3 flex items-center">
                <span className="mr-2">💬</span>
                feedback
              </h3>
              <div className="bg-slate-950/50 rounded-xl p-4 flex items-center">
                <p className="text-white font-semibold text-lg">{feedback}</p>
              </div>
            </div>
  )
}

export default FeedbackCont
