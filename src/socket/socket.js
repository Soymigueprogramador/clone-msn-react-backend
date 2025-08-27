// frontend/src/lib/socket.js
import { io } from "socket.io-client";

const socket = io("http://localhost:3001"); // apunta al backend

export default socket;