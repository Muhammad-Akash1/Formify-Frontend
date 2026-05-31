import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { Provider } from 'react-redux'
import store from "./store/store.js"
import { createBrowserRouter, createRoutesFromElements, Route, RouterProvider } from 'react-router-dom'
import AuthLayout from "./components/AuthLayout.jsx"
import LandingPage from './pages/LandingPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import SignupPage from './pages/SignupPage.jsx'
import WorkoutPlansPage from './pages/WorkoutPlansPage.jsx'
import WorkoutHistoryPage from './pages/WorkoutHistoryPage.jsx'
import CreateCustomPlanPage from './pages/CreateCustomPlanPage.jsx'
import WorkoutSessionPage from "./pages/WorkoutSessionPage.jsx"
import WorkoutSummaryPage from "./pages/WorkoutSummaryPage.jsx"
import ForgotPassword from './components/ForgotPassword.jsx'
import Editplan from './components/Editplan.jsx';



const router = createBrowserRouter(
  createRoutesFromElements(
    <>
    <Route path='/' element={<App />}>
    <Route path='' element={<LandingPage />} />
    <Route path='login' element={<LoginPage />} />
    <Route path='signup' element={<SignupPage />} />
    <Route path='plans' element={<WorkoutPlansPage />} />
    <Route path='custom-plan' element={<CreateCustomPlanPage />} />
    <Route path="workout-session" element={<WorkoutSessionPage />} />
    <Route path="workout-summary" element={<WorkoutSummaryPage />} />
    <Route path='history' element={<WorkoutHistoryPage />} />
    <Route path='forgot-password' element={<ForgotPassword />} />
    <Route path="edit-plan/:id" element={<Editplan />} />
    </Route>
   </>
  )
)

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <Provider store={store}>
      <RouterProvider router={router} />
    </Provider>
  </StrictMode>,
)
