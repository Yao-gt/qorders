import {
    signInWithEmailAndPassword
} from "firebase/auth";

import {
    useState
} from "react";

import {
    auth
} from "../services/firebase";

import {
    useLocation,
    useNavigate
} from "react-router-dom";

import toast from "react-hot-toast";

function LoginPage() {

    const [email, setEmail] =
        useState("");

    const [password, setPassword] =
        useState("");

    const navigate =
        useNavigate();

    const location =
        useLocation();

    const from =
        location.state?.from?.pathname ||
        "/admin";

    async function handleLogin(e) {

        e.preventDefault();

        try {

            await signInWithEmailAndPassword(
                auth,
                email,
                password
            );

            toast.success(
                "Bienvenido"
            );

            navigate(from, {
                replace: true
            });

        } catch (error) {

            toast.error(
                "Credenciales inválidas"
            );
        }
    }

    return (
        <div className="min-h-screen bg-zinc-950 flex items-center justify-center p-6">

            <form
                onSubmit={handleLogin}
                className="bg-zinc-900 p-8 rounded-3xl w-full max-w-md space-y-4"
            >

                <h1 className="text-3xl font-bold text-white">
                    Login
                </h1>

                <input
                    type="email"
                    placeholder="Correo"
                    value={email}
                    onChange={(e) =>
                        setEmail(e.target.value)
                    }
                    className="w-full bg-zinc-800 text-white p-4 rounded-2xl"
                />

                <input
                    type="password"
                    placeholder="Contraseña"
                    value={password}
                    onChange={(e) =>
                        setPassword(e.target.value)
                    }
                    className="w-full bg-zinc-800 text-white p-4 rounded-2xl"
                />

                <button
                    type="submit"
                    className="w-full bg-orange-500 py-4 rounded-2xl font-bold text-white"
                >
                    Ingresar
                </button>

            </form>
        </div>
    );
}

export default LoginPage;