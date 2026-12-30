import axios from 'axios';

const clienteAxios = axios.create({
    withCredentials: true,
    baseURL: `${import.meta.env.VITE_BACKEND_URL}/api`
})

export default clienteAxios;