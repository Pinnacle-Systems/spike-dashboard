import Roles from ".";
import UserCreation from "./Users";
import TimeAndActionReport from "../TimeAndActionReport";

const Pages = {
  "Time and Action Report": <TimeAndActionReport />,
  User: {
    label: "User Management",
    Children: {
      User: <UserCreation />,
      Roles: <Roles />,
    },
  },
};

export default Pages;
