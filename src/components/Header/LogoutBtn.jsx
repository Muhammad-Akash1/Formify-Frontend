import React from "react";
import { useDispatch } from "react-redux";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { logout } from "../../store/authSlice";

function LogoutBtn() {
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleOnClick = async () => {
    try {
      const response = await axios.post("http://localhost:8000/api/v1/users/logout", {}, {
        withCredentials: true
      });
      // console.log(response);
      dispatch(logout());
      // navigate("/");
    } catch (error) {
      console.log("error : ", error);
    }
  }
  
  return (
    <div>
      <button className="px-6 py-2 mx-2 bg-red-800 hover:bg-red-700 text-white rounded-lg font-bold transition-all"
      onClick={handleOnClick} >
        Logout
      </button>
    </div>
  );
}

export default LogoutBtn;
