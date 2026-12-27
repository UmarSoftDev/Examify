export const getDashboardPath = (role) => {
  if (role === "admin") {
    return "/admin";
  }
  if (role === "instructor") {
    return "/instructor";
  }
  if (role === "student") {
    return "/student";
  }
  return "/login";
};

export const formatRoleLabel = (role) => {
  if (!role) {
    return "";
  }
  return role.charAt(0).toUpperCase() + role.slice(1);
};
