// frontend/src/lib/socket.js
import { io } from "socket.io-client";
import dotenv from 'dotenv';

dotenv.config(); // Integracion de dotenv

const apiFrontend = process.env.URL_FRONTEND;

const socket = io(apiFrontend); // apunta al backend

export default socket;