import { createContext, useContext, useEffect, useState } from "react";
import { io } from "socket.io-client";
import { useAuth } from "./AuthContext";
import { getStoredToken } from "../api/http";

const SocketContext = createContext(null);

export const SocketProvider = ({ children }) => {
  const { user } = useAuth();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    if (!user) {
      setSocket((prev) => {
        if (prev) prev.disconnect();
        return null;
      });
      return;
    }

    const url = import.meta.env.VITE_SOCKET_URL || "http://localhost:5000";
    const instance = io(url, {
      withCredentials: true,
      auth: {
        token: getStoredToken() || undefined,
      },
      autoConnect: true,
    });

    setSocket(instance);

    return () => {
      instance.disconnect();
    };
  }, [user]);

  return <SocketContext.Provider value={socket}>{children}</SocketContext.Provider>;
};

export const useSocket = () => useContext(SocketContext);