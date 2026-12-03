export const getErrorMessage = (error, fallback = "Something went wrong") => {
  if (error?.code === "ECONNABORTED") {
    return "The request timed out. Please try again.";
  }

  if (!error?.response) {
    return "Cannot reach the server. Please check your connection.";
  }

  return error.response.data?.message || fallback;
};
