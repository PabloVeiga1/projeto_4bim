import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { apiRequest } from "../services/api";

export default function RotaPrivada({ children }) {
  const [autenticado, setAutenticado] = useState(null);

  useEffect(() => {
    let ativo = true;
    const isVisitante = sessionStorage.getItem("modo_visitante") === "true";

    apiRequest("/auth/me")
      .then(() => {
        if (ativo) setAutenticado(true);
      })
      .catch(() => {
        if (ativo) setAutenticado(isVisitante);
      });

    return () => {
      ativo = false;
    };
  }, []);

  if (autenticado === null) {
    return null;
  }

  return autenticado ? children : <Navigate to="/login" replace />;
}
