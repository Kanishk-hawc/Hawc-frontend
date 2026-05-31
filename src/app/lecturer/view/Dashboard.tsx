import React from "react";
import LiveClass from "./components/Live";
import UpcomingLive from "./components/UpcomingLive";
import MainJrClass from "./components/MainJrClass";

const Dashboard: React.FC = () => {
  const userData = localStorage.getItem("user");
  const user = userData ? JSON.parse(userData) : null;
  const role = (user?.role || "").toLowerCase();

  return (
    <div>
      {role === "jr_lecturer" && <MainJrClass />}
      <LiveClass />
      <UpcomingLive />
    </div>
  );
};

export default Dashboard;