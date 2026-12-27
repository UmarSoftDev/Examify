import { useMutation } from "@tanstack/react-query";
import { useNavigate } from "react-router-dom";
import { signupRequest } from "../services/authService";

/**
 * Creates an instructor or student account, then sends the user to login.
 * Does not set a JWT cookie — the user must log in after signup.
 */
export const useSignup = () => {
  const navigate = useNavigate();

  return useMutation({
    mutationFn: signupRequest,
    onSuccess: () => {
      navigate("/login", {
        replace: true,
        state: {
          successMessage: "Account created successfully. Please login.",
        },
      });
    },
  });
};
